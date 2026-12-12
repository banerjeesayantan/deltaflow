import { Connection, Node } from "@/generated/prisma";
import toposort from "toposort";
import { inngest } from "./client";
import { createId } from "@paralleldrive/cuid2";

export const topologicalSort = (
  nodes: Node[],
  connections: Connection[],
): Node[] => {
  const nodeIds = new Set(nodes.map((node) => node.id));
  const edges: [string, string][] = connections.map((connection) => [
    connection.fromNodeId,
    connection.toNodeId,
  ]);

  for (const edge of edges) {
    if (!nodeIds.has(edge[0]) || !nodeIds.has(edge[1])) {
      throw new Error("Workflow connection references a missing node");
    }
  }

  try {
    const sortedIds = toposort(edges);
    const included = new Set(sortedIds);
    // toposort only returns vertices present in edges; append isolated nodes.
    for (const node of nodes) {
      if (!included.has(node.id)) sortedIds.push(node.id);
    }
    return sortedIds
      .filter((id) => nodeIds.has(id))
      .map((id) => nodes.find((node) => node.id === id)!);
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes("cyclic")) {
      throw new Error("Workflow contains a cycle");
    }
    throw error;
  }
};

export class ExecutionLimitError extends Error {}

/**
 * Enqueue only. Quota is consumed transactionally when the Inngest worker
 * creates the execution record, so a failed enqueue cannot spend quota.
 * Supplying a stable eventId makes provider webhook retries idempotent.
 */
export const sendWorkflowExecution = async (data: {
  workflowId: string;
  eventId?: string;
  [key: string]: any;
}) => {
  const { eventId, ...eventData } = data;
  return inngest.send({
    name: "workflows/execute.workflow",
    data: eventData,
    id: eventId || createId(),
  });
};
