import { NonRetriableError } from "inngest";
import { inngest } from "./client";
import prisma from "@/lib/db";
import { topologicalSort } from "./utils";
import { ExecutionStatus, NodeType } from "@/generated/prisma";
import { getUserPlan, tryConsumeExecution } from "@/lib/entitlements";
import { getExecutor } from "@/features/executions/lib/executor-registry";

// Execution quota is enforced centrally inside sendWorkflowExecution()
// (see src/inngest/utils.ts) — the single shared entry point used by
// both the manual "Run" button (via workflowsRouter.execute) and the
// webhook routes (Google Form, Stripe), which call it directly and do
// NOT go through the tRPC mutation. By the time this function runs,
// quota has already been checked and consumed — no separate check
// needed here, and adding one would double-count against the quota.

export const executeWorkflow = inngest.createFunction(
  {
    id: "execute-workflow",
    retries: process.env.NODE_ENV === "production" ? 3 : 0,
    onFailure: async ({ event, step }) => {
      return prisma.execution.updateMany({
        where: { inngestEventId: event.data.event.id },
        data: {
          status: ExecutionStatus.FAILED,
          error: event.data.error.message,
          errorStack: event.data.error.stack,
        },
      });
    },
  },
  { event: "workflows/execute.workflow" },
  async ({ event, step, publish }) => {
    const inngestEventId = event.id;
    const workflowId = event.data.workflowId;

    if (!inngestEventId || !workflowId) {
      throw new NonRetriableError("Event ID or workflow ID is missing");
    }

    const userId = await step.run("find-user-id", async () => {
      const workflow = await prisma.workflow.findUniqueOrThrow({
        where: { id: workflowId },
        select: {
          userId: true,
        },
      });

      return workflow.userId;
    });

    await step.run("create-execution", async () => {
      const plan = await getUserPlan(userId);
      return prisma.$transaction(async (tx) => {
        const existing = await tx.execution.findUnique({
          where: { inngestEventId },
        });
        if (existing) return existing;

        const allowed = await tryConsumeExecution(userId, plan, tx);
        if (!allowed) {
          throw new NonRetriableError(`Monthly execution limit reached on the ${plan} plan.`);
        }

        return tx.execution.create({
          data: { workflowId, inngestEventId },
        });
      });
    });

    const sortedNodes = await step.run("prepare-workflow", async () => {
      const workflow = await prisma.workflow.findUniqueOrThrow({
        where: { id: workflowId },
        include: {
          nodes: true,
          connections: true,
        },
      });

      return topologicalSort(workflow.nodes, workflow.connections);
    });

    let context = event.data.initialData || {};

    for (const node of sortedNodes) {
      const executor = getExecutor(node.type as NodeType);
      context = await executor({
        data: node.data as Record<string, unknown>,
        nodeId: node.id,
        userId,
        context,
        step,
        publish,
      });
    }

    await step.run("update-execution", async () => {
      return prisma.execution.update({
        where: { inngestEventId, workflowId },
        data: {
          status: ExecutionStatus.SUCCESS,
          completedAt: new Date(),
          output: context,
        },
      });
    });

    return {
      workflowId,
      result: context,
    };
  },
);