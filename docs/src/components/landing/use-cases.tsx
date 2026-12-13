import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Boxes,
  Building2,
  CodeXml,
  GitBranch,
  History,
  ShoppingBag,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { CopyButton } from "./example";

const cases = [
  {
    name: "SaaS dashboards",
    icon: Building2,
    question: "Who gave Dan admin access?",
    pitch:
      "Let workspace owners review permissions without opening a support ticket. Filter events by member to show who granted access and when.",
    title: "Dan Morgan · Access history",
    entity: "membership",
    id: "member_dan",
    events: [
      {
        at: "14:32",
        actor: "Sarah Johnson",
        action: "role_changed",
        detail: "changed Dan’s role",
        from: "Editor",
        to: "Admin",
      },
      {
        at: "10:15",
        actor: "Dan Morgan",
        action: "joined",
        detail: "joined the workspace",
      },
      {
        at: "09:41",
        actor: "Mike Davis",
        action: "invited",
        detail: "invited Dan as an editor",
      },
    ],
  },
  {
    name: "Team workspaces",
    icon: Users,
    question: "What changed while I was away?",
    pitch:
      "Help teammates catch up without reading every comment. Log edits, approvals, and status changes against one document, then show its history alongside the work.",
    title: "Launch brief · Document history",
    entity: "document",
    id: "doc_launch",
    events: [
      {
        at: "16:20",
        actor: "Emily Wilson",
        action: "approved",
        detail: "approved the brief",
        from: "In review",
        to: "Approved",
      },
      {
        at: "13:50",
        actor: "James Miller",
        action: "edited",
        detail: "updated the launch date",
      },
      {
        at: "11:03",
        actor: "Sarah Johnson",
        action: "submitted",
        detail: "requested a review",
      },
    ],
  },
  {
    name: "Online stores",
    icon: ShoppingBag,
    question: "Why did this order get refunded?",
    pitch:
      "Put payment and fulfillment events on one order timeline. Support can explain a refund using the reason your app saved with the event.",
    title: "Order #1042 · Order history",
    entity: "order",
    id: "order_1042",
    events: [
      {
        at: "12:18",
        actor: "Mike Davis",
        action: "refunded",
        detail: "refunded $84 for a damaged item",
        from: "Paid",
        to: "Refunded",
      },
      {
        at: "11:36",
        actor: "Jessica Brown",
        action: "reported_damage",
        detail: "reported a broken item",
      },
      {
        at: "10:12",
        actor: "Parcel Sync",
        action: "delivered",
        detail: "confirmed delivery",
      },
    ],
  },
  {
    name: "Developer tools",
    icon: GitBranch,
    question: "Which release went live?",
    pitch:
      "Give on-call engineers a deployment history for each service. Record the version and actor for every release so the team can trace a rollback in seconds.",
    title: "Payments API · Production",
    entity: "service",
    id: "svc_payments",
    events: [
      {
        at: "15:06",
        actor: "James Miller",
        action: "rolled_back",
        detail: "rolled back production",
        from: "v2.8.1",
        to: "v2.8.0",
      },
      {
        at: "14:59",
        actor: "Deploy Bot",
        action: "deployed",
        detail: "deployed v2.8.1",
      },
      {
        at: "14:52",
        actor: "Emily Wilson",
        action: "approved",
        detail: "approved v2.8.1",
      },
    ],
  },
];

function exampleFor({ entity, id, events }: (typeof cases)[number]) {
  const actions = events.map((event) => `"${event.action}"`).join(", ");
  const records = events
    .map(
      ({ actor, action, at, detail, from, to }) => `  {
    entity: "${entity}",
    entityId: "${id}",
    actorId: "${actor.toLowerCase().replace(" ", "_")}",
    action: "${action}",
    createdAt: new Date("2026-01-15T${at}:00Z"),
    metadata: ${JSON.stringify({ actor, detail, from, to }, null, 2).replaceAll("\n", "\n    ")},
  },`,
    )
    .reverse()
    .join("\n");
  return `import { betterActivity } from "better-activity";
import { memoryAdapter } from "better-activity/adapters/memory";

// This example keeps events in memory for a single run.
const activity = betterActivity({
  database: memoryAdapter({}),
  entities: {
    ${entity}: {
      actions: [${actions}],
    },
  },
});

await activity.saveMany([
${records}
]);

const history = await activity.list({
  entity: "${entity}",
  entityId: "${id}",
});

console.log(history);`;
}

export function UseCases() {
  const [active, select] = useState(cases[0]);
  const [showCode, toggleCode] = useState(false);
  const example = exampleFor(active);
  return (
    <section className="wrap use-cases" aria-labelledby="use-case-title">
      <div className="eyebrow">
        <Boxes size={16} />
        Use cases
      </div>
      <h2 id="use-case-title">Where Better Activity fits.</h2>
      <div className="case-options">
        {cases.map((item) => (
          <button
            key={item.name}
            type="button"
            aria-pressed={item === active}
            onClick={() => select(item)}
          >
            <item.icon size={18} />
            {item.name}
            {item === active && (
              <motion.span
                layoutId="case-underline"
                transition={{ type: "spring", stiffness: 390, damping: 36 }}
              />
            )}
          </button>
        ))}
      </div>
      <div className="case-content">
        <motion.div
          key={active.entity}
          className="case-copy"
          initial={{ y: 6, opacity: 0.65 }}
          animate={{ y: 0, opacity: 1 }}
          aria-live="polite"
        >
          <h3>{active.question}</h3>
          <p>{active.pitch}</p>
          <Link to="/docs/$" params={{ _splat: "getting-started" }}>
            Build this with Better Activity <ArrowRight size={16} />
          </Link>
        </motion.div>
        <div className="case-stage">
          <div className="case-window">
            <div className="bar">
              <span>{showCode ? `${active.entity}.ts` : active.title}</span>
              <button
                type="button"
                className="case-switch"
                onClick={() => toggleCode(!showCode)}
              >
                {showCode ? (
                  <>
                    <History size={15} />
                    History
                  </>
                ) : (
                  <>
                    <CodeXml size={15} />
                    Code
                  </>
                )}
              </button>
              {showCode && (
                <CopyButton
                  key={active.entity}
                  text={example}
                  label="Copy TypeScript example"
                />
              )}
            </div>
            {showCode ? (
              <pre
                key={active.entity}
                // biome-ignore lint/a11y/noNoninteractiveTabindex: Allow keyboard users to scroll the full example.
                tabIndex={0}
              >
                <code>{example}</code>
              </pre>
            ) : (
              <ol key={active.entity}>
                {active.events.map(({ actor, detail, from, to, at }, index) => (
                  <motion.li
                    key={at}
                    initial={{ opacity: 0.6, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.08 }}
                  >
                    <span aria-hidden="true" className="initials">
                      {actor
                        .split(" ")
                        .map((part) => part[0])
                        .join("")}
                    </span>
                    <div>
                      <strong>{actor}</strong> {detail}
                      {from && (
                        <div className="change">
                          <span>{from}</span>
                          <ArrowRight size={13} />
                          <span>{to}</span>
                        </div>
                      )}
                    </div>
                    <time>{at}</time>
                  </motion.li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
