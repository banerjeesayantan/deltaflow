<div align="center">

# DeltaFlow

### Build and run AI-powered workflows visually.

Connect triggers, AI models, APIs, and team notifications in a visual workflow builder. DeltaFlow executes workflows in the background and keeps a history of their results.

[Open DeltaFlow](https://deltaflow-lime.vercel.app) · [Report an issue](https://github.com/banerjeesayantan/deltaflow/issues)

</div>

---

<div align="center">

<img src="https://raw.githubusercontent.com/banerjeesayantan/deltaflow/main/public/logos/logo.svg" alt="DeltaFlow" width="180" />

</div>

<div align="center">

**Connect your tools. Build workflows. Automate the work.**

<a href="https://github.com/banerjeesayantan/deltaflow"><img src="https://raw.githubusercontent.com/banerjeesayantan/deltaflow/main/public/logos/googleform.svg" alt="Google Forms" height="34" /></a>&nbsp;&nbsp;
<a href="https://stripe.com"><img src="https://raw.githubusercontent.com/banerjeesayantan/deltaflow/main/public/logos/stripe.svg" alt="Stripe" height="34" /></a>&nbsp;&nbsp;
<a href="https://openai.com"><img src="https://raw.githubusercontent.com/banerjeesayantan/deltaflow/main/public/logos/openai.svg" alt="OpenAI" height="34" /></a>&nbsp;&nbsp;
<a href="https://anthropic.com"><img src="https://raw.githubusercontent.com/banerjeesayantan/deltaflow/main/public/logos/anthropic.svg" alt="Anthropic" height="34" /></a>&nbsp;&nbsp;
<a href="https://gemini.google.com"><img src="https://raw.githubusercontent.com/banerjeesayantan/deltaflow/main/public/logos/gemini.svg" alt="Google Gemini" height="34" /></a>&nbsp;&nbsp;
<a href="https://slack.com"><img src="https://raw.githubusercontent.com/banerjeesayantan/deltaflow/main/public/logos/slack.svg" alt="Slack" height="34" /></a>&nbsp;&nbsp;
<a href="https://discord.com"><img src="https://raw.githubusercontent.com/banerjeesayantan/deltaflow/main/public/logos/discord.svg" alt="Discord" height="34" /></a>

<sub>Supported workflow integrations</sub>

</div>

## Product preview

<div align="center">

<img src="https://github.com/user-attachments/assets/e7e7c519-5596-41a7-888a-401c58bcdfd7" alt="DeltaFlow workflow builder interface" width="100%" />

<sub>Build and connect workflow steps on the visual canvas.</sub>

<br /><br />

<img src="https://github.com/user-attachments/assets/38380952-4547-4cbe-bf8e-cc527903dd6e" alt="DeltaFlow workflow execution and dashboard interface" width="100%" />

<sub>Manage workflows and review their execution results.</sub>

</div>

---

## What is DeltaFlow?

DeltaFlow is a visual workflow automation application. Instead of writing a separate integration for every task, you create a workflow by connecting nodes on a canvas.

A workflow starts with a trigger, passes data through connected steps, and produces an outcome. For example, a workflow can receive a Google Form submission, send information to an AI provider, make an HTTP request, and notify a Slack or Discord channel.

## Integrations

<div align="center">

**Triggers**

Google Forms · Stripe · Manual run

**AI providers**

OpenAI · Anthropic · Google Gemini

**Actions**

HTTP requests · Slack · Discord

**Workflow execution and platform services**

Inngest · PostgreSQL · Polar · Better Auth

</div>

These are the node types and platform services currently represented in the application. Availability of a provider may require its credentials and service configuration.

## What you can do

- **Create workflows visually** — arrange nodes and connect them to define the order in which work runs.
- **Start workflows from different triggers** — run a workflow manually or use the Google Forms and Stripe trigger nodes.
- **Use AI in a workflow** — add OpenAI, Anthropic, or Gemini nodes.
- **Connect external services** — make HTTP requests or send messages through Slack and Discord nodes.
- **Run work in the background** — Inngest handles workflow execution, retries, and execution steps.
- **Review execution results** — inspect execution status, errors, and recorded output.
- **Manage provider credentials** — save credentials for supported AI providers and use them in workflow nodes.
- **Manage your subscription** — account registration, sign-in, checkout, and the customer portal are integrated with Better Auth and Polar.

## How to use DeltaFlow

1. **Create an account.** Register with email and password, or use the configured Google or GitHub sign-in option.
2. **Create a workflow.** Open the workflow builder and give your workflow a name.
3. **Add a trigger.** Choose a manual trigger, Google Forms trigger, or Stripe trigger.
4. **Add action nodes.** Add the AI, HTTP, Slack, or Discord steps your workflow needs.
5. **Connect the nodes.** Draw connections to define how data moves through the workflow.
6. **Configure each node.** Enter the required settings and select the credentials it needs.
7. **Run and inspect.** Start a manual run or send an event to a configured trigger, then review the execution result.

The exact fields required depend on the node and the external service you connect.

## Example workflow

This is an illustrative workflow showing how the available node types can be combined:

```text
Google Form submission
        |
        v
     OpenAI
        |
        v
   HTTP request
        |
        v
   Slack message
```

A form submission starts the workflow. The AI step processes the incoming information, the HTTP step sends data to another service, and the Slack step posts a notification. Each external step must be configured with the appropriate endpoint, provider settings, or credentials.

## Plans and usage limits

DeltaFlow currently defines these plan limits:

| Limit | Free | Pro | Business |
|---|---:|---:|---:|
| Workflows | 5 | Unlimited | Unlimited |
| Executions per month | 500 | 20,000 | 100,000 |
| Saved credentials | 3 | 100 | Unlimited |

The application checks plan entitlements on the server. Execution usage is counted per calendar month (UTC). Plan availability and checkout are connected to the configured Polar products.

## How workflow execution works

At a high level:

1. A trigger requests a workflow execution.
2. The application sends the workflow event to Inngest.
3. The background function loads the workflow and its connected nodes.
4. Nodes are ordered according to their connections and run through the matching executor.
5. The execution record is updated with its final status and output.

Inngest is configured with retries in production. Execution records store the workflow, status, start and completion times, errors, and output.

## Technology

| Area | Technology |
|---|---|
| Web application | Next.js, React, TypeScript |
| Workflow canvas | React Flow (`@xyflow/react`) |
| API | tRPC, TanStack Query |
| Database and ORM | PostgreSQL, Prisma |
| Authentication | Better Auth |
| Subscription billing | Polar |
| Background execution | Inngest |
| AI integration | Vercel AI SDK, OpenAI, Anthropic, Google Gemini |
| UI | Tailwind CSS, Radix UI, Lucide |
| Monitoring | Sentry |
| Code quality | Biome |

## Run locally

### Requirements

- Node.js and npm
- A PostgreSQL database
- An Inngest development environment for running background workflows
- Credentials for any external providers or integrations you want to test

### 1. Clone the repository

```bash
git clone https://github.com/banerjeesayantan/deltaflow.git
cd deltaflow
npm install
```

### 2. Configure environment variables

Create a local `.env` file in the project root. At minimum, configure the database and authentication settings:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `BETTER_AUTH_SECRET` | Secret used by Better Auth |
| `BETTER_AUTH_URL` | Base URL of the application |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | GitHub sign-in OAuth application |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in OAuth application |
| `POLAR_ACCESS_TOKEN` | Polar API access |
| `POLAR_PRODUCT_FREE`, `POLAR_PRODUCT_PRO`, `POLAR_PRODUCT_BUSINESS` | Polar product IDs used to identify plans |
| `POLAR_SUCCESS_URL` | Checkout success redirect |
| `POLAR_SERVER` | Set to `production` to use Polar production; otherwise the SDK uses its sandbox |
| `ENCRYPTION_KEY` | Encryption key used for stored integration credentials and workflow webhook secrets |
| `NEXT_PUBLIC_APP_URL` | Public application URL used when displaying webhook URLs |
| `INNGEST_EVENT_KEY`, `INNGEST_SIGNING_KEY` | Inngest event and webhook configuration |

For local development, use the credentials and callback URLs configured for your own services. Add any provider-specific credentials required by the integrations you intend to run. Do not commit your `.env` file or real secrets.

### 3. Prepare the database

```bash
npx prisma db push
```

This synchronizes the Prisma schema with your configured PostgreSQL database.

### 4. Start the application

To start the Next.js application:

```bash
npm run dev
```

To start the application and the Inngest development server together:

```bash
npm run dev:local
```

Open [http://localhost:3000](http://localhost:3000).

Webhook-based triggers need a publicly reachable application URL so the external service can send events to your local development environment. The repository also includes an `ngrok:dev` script for a configured ngrok tunnel.

## Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Next.js development server |
| `npm run dev:local` | Start the app and Inngest development server together |
| `npm run inngest:dev` | Start the Inngest development server |
| `npm run build` | Generate the Prisma client and build the app |
| `npm run start` | Start the production Next.js server |
| `npm run lint` | Run Biome checks |
| `npm run format` | Format files with Biome |
| `npm run ngrok:dev` | Start the configured ngrok tunnel |
| `npm run dev:all` | Start the configured local process manager |

## Repository structure

The application is organized around these main areas:

- `src/features/` — feature-specific application code, including workflow nodes and execution components.
- `src/inngest/` — Inngest client, workflow execution function, and execution utilities.
- `src/lib/` — shared services such as database access, authentication, billing, and plan entitlements.
- `prisma/` — database schema and Prisma configuration.

## Security and configuration notes

- Authentication and workflow operations are handled by the application server.
- Plan limits are enforced server-side rather than relying on values supplied by the browser.
- Monthly execution usage is incremented with a database operation inside a transaction.
- Stripe webhook requests are verified using Stripe's signature mechanism.
- Google Forms trigger endpoints use workflow-specific secrets rather than one shared application-wide secret.
- Keep API keys, OAuth secrets, webhook secrets, and encryption keys private. Use separate credentials for development and production.

## Contributing

Issues and pull requests are welcome. When proposing a change, include a clear description of the behavior being changed and the steps used to verify it.

## License

No license is currently specified in this repository. Contact the repository owner before redistributing or using the project as a third-party package.

---

<div align="center">

**DeltaFlow** · [GitHub repository](https://github.com/banerjeesayantan/deltaflow) · [Live application](https://deltaflow-lime.vercel.app)

</div>
