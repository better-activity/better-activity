import {
  Check,
  Copy,
  FolderPlus,
  KeyRound,
  LogIn,
  Pause,
  Play,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";

export function CopyButton({
  text,
  label,
  children,
}: {
  text: string;
  label: string;
  children?: ReactNode;
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), 1800);
    return () => clearTimeout(timer);
  }, [status]);
  return (
    <button
      type="button"
      aria-label={label}
      className={children ? "install" : "icon-button"}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setStatus("copied");
        } catch {
          setStatus("error");
        }
      }}
    >
      {children}
      {status === "idle" ? (
        <Copy size={15} />
      ) : status === "copied" ? (
        <Check size={16} color="#72e3ae" />
      ) : (
        <X size={16} />
      )}
      <span role="status" className="feedback">
        {status === "copied"
          ? "Copied!"
          : status === "error"
            ? "Copy failed"
            : ""}
      </span>
    </button>
  );
}

const events = [
  {
    entity: "user",
    action: "created",
    id: "usr_8f2a",
    icon: UserPlus,
    color: "#b19aff",
  },
  {
    entity: "project",
    action: "created",
    id: "prj_4d9b",
    icon: FolderPlus,
    color: "#7db8ff",
  },
  {
    entity: "team",
    action: "member_added",
    id: "tm_7e32",
    icon: Users,
    color: "#ff995c",
  },
  {
    entity: "user",
    action: "logged_in",
    id: "usr_23cd",
    icon: LogIn,
    color: "#64dbb2",
  },
  {
    entity: "key",
    action: "generated",
    id: "key_31fa",
    icon: KeyRound,
    color: "#ef88c3",
  },
  {
    entity: "user",
    action: "verified",
    id: "usr_47fe",
    icon: ShieldCheck,
    color: "#5cd1ef",
  },
];

const interval = 5;
const rowCount = 5;

export function Example({
  paused,
  onToggle,
}: {
  paused: boolean;
  onToggle: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!visible || paused) return;
    const timer = setInterval(() => setStep((n) => n + 1), interval * 1000);
    return () => clearInterval(timer);
  }, [paused, visible]);
  const feed = Array.from(
    { length: rowCount },
    (_, i) =>
      events[(i - (step % events.length) + events.length) % events.length],
  );
  const { entity, id, action } = feed[0];
  const snippet = `import { activity } from "./activity";

await activity.save({
  entity: "${entity}",
  entityId: "${id}",
  action: "${action}",
  actorId: "usr_1234",
});`;
  return (
    <div className="viewer-frame" ref={ref}>
      <div className="viewer">
        <section aria-label="TypeScript example">
          <div className="bar">
            <span className="ts">TS</span>events.ts
            <CopyButton text={snippet} label="Copy code" />
          </div>
          <pre>
            <code>
              {snippet.split("\n").map((line, i) => (
                <span className="code-line" key={line} data-line={i + 1}>
                  {line
                    .split(/("[^"]+"|\b(?:import|from|await|save)\b|\w+(?=:))/g)
                    .map((part, index) => {
                      if (index % 2 === 0) return part;
                      const token = part.startsWith('"')
                        ? "string"
                        : part === "save"
                          ? "method"
                          : line.includes(":")
                            ? "property"
                            : "keyword";
                      return (
                        <span key={part} className={token}>
                          {part}
                        </span>
                      );
                    })}
                  {"\n"}
                </span>
              ))}
            </code>
          </pre>
        </section>
        <section aria-label="Simulated activity feed">
          <div className="bar">
            <span className={paused ? "indicator paused" : "indicator"} />
            Activity feed
            <button
              type="button"
              className="icon-button"
              aria-label={paused ? "Play animation" : "Pause animation"}
              onClick={onToggle}
            >
              {paused ? <Play size={15} /> : <Pause size={15} />}
            </button>
          </div>
          <div className="feed" key={step}>
            {feed.map(({ icon: Icon, entity, action, id, color }, i) => (
              <motion.div
                key={id}
                className="event"
                initial={
                  step && !reduced
                    ? { y: "-100%", opacity: i === 0 ? 0 : 1 }
                    : false
                }
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.45, ease: [0.2, 0.75, 0.25, 1] }}
              >
                <span className="event-icon" style={{ color }}>
                  <Icon size={16} />
                </span>
                <span>
                  {entity}.{action}
                </span>
                <span className="entity-id">{id}</span>
                <span className="timestamp">
                  {i ? `${i * interval}s ago` : "just now"}
                </span>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
