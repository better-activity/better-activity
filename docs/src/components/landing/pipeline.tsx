import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Layers, Pause, Play, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

const steps = [
  {
    label: "Validate",
    title: "Check the action",
    description:
      "In strict mode, Better Activity checks that the user entity allows the logged_in action.",
    code: 'user: { actions: ["logged_in"] }',
  },
  {
    label: "beforeSave",
    title: "Attach request context",
    description:
      "A beforeSave hook adds the request ID to the event. The hook can also stop the write.",
    code: 'ctx.input.requestId = "req_8f2a"',
  },
  {
    label: "Redact",
    title: "Remove sensitive data",
    description:
      "With ip on the redaction list, the library replaces the original address before it reaches the adapter.",
    code: 'ip: "[redacted]"',
  },
  {
    label: "Write",
    title: "Persist the event",
    description:
      "The adapter saves the normalized record, including its ID, timestamp, and redacted IP address.",
    code: 'id: "act_1b72", requestId: "req_8f2a"',
  },
  {
    label: "afterSave",
    title: "Run post-write hooks",
    description:
      "An afterSave hook sends the stored record to analytics. It sees the masked IP address.",
    code: "await analytics.track(ctx.record)",
  },
  {
    label: "Subscribers",
    title: "Update the activity feed",
    description:
      "A subscriber pushes the saved login to the feed. If it fails, the save still succeeds.",
    code: "activity.subscribe(pushToFeed)",
  },
];

// Draw from the bottom up so each plate occludes the back of the next one.
const plates = steps.map((step, index) => ({ ...step, index })).reverse();
const face =
  "M 42 0 Q 32 -5 42 -10 L 165 -70 Q 180 -77 195 -70 L 318 -10 Q 328 -5 318 0 L 195 60 Q 180 67 165 60 Z";
const edge =
  "M37 -5 Q37 -2 42 0 L165 60 Q180 67 195 60 L318 0 Q323 -2 323 -5 V5 Q323 8 318 10 L195 70 Q180 77 165 70 L42 10 Q37 8 37 5Z";

function Stack({ current }: { current: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 540 450" fill="none">
      <defs>
        <linearGradient id="plate" x2=".25" y2="1">
          <stop stopColor="#0c0c0e" />
          <stop offset=".7" stopColor="#1c1c1f" />
          <stop offset="1" stopColor="#363639" />
        </linearGradient>
        <linearGradient id="copper" x2=".15" y2="1">
          <stop stopColor="#672006" />
          <stop offset=".65" stopColor="#e04d0d" />
          <stop offset="1" stopColor="#ff9d54" />
        </linearGradient>
        <linearGradient id="rim">
          <stop stopColor="#6b1e08" />
          <stop offset=".45" stopColor="#fa6b1b" />
          <stop offset=".5" stopColor="#ffb873" />
          <stop offset=".55" stopColor="#ad3306" />
          <stop offset="1" stopColor="#fa6318" />
        </linearGradient>
        <pattern
          id="surface"
          width="14"
          height="7"
          patternUnits="userSpaceOnUse"
        >
          <path
            stroke="#fff"
            strokeOpacity=".1"
            strokeWidth=".65"
            d="M0 0L14 7M0 7L14 0"
          />
        </pattern>
        <radialGradient id="halo">
          <stop stopColor="#fa5500" stopOpacity=".26" />
          <stop offset="1" stopColor="#fa5500" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M37 90V365M323 90V365M180 14V436"
        stroke="#666"
        strokeDasharray="2 5"
      />
      {plates.map(({ index, label }) => {
        const selected = index === current;
        return (
          <g key={label} transform={`translate(0 ${90 + index * 55})`}>
            <path
              d="M320 0H397"
              stroke={selected ? "#ff763f" : "#48484b"}
              strokeDasharray={selected ? "none" : "3 4"}
            />
            <circle cx="397" r="3" fill={selected ? "#ff905c" : "#666"} />
            <motion.g
              animate={{ y: selected ? -5 : 0 }}
              transition={{ duration: 0.32 }}
            >
              {selected && (
                <ellipse rx="196" ry="106" cx="180" fill="url(#halo)" />
              )}
              <path
                d={edge}
                fill={selected ? "url(#rim)" : "#111114"}
                stroke={selected ? "#ff8a42" : "#49494d"}
              />
              <path
                d={face}
                fill={selected ? "url(#copper)" : "url(#plate)"}
                stroke={selected ? "#ffd2a6" : "#66666a"}
              />
              <path d={face} fill="url(#surface)" />
              <path
                d="M46 -5L180 60L314 -5L180 -70Z"
                stroke="#fff"
                strokeOpacity=".16"
              />
              <path
                d="M60 13L78 22"
                stroke={selected ? "#fff2ca" : "#888"}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {index === 0 && (
                <path
                  transform="matrix(1.75 .85 -1.75 .85 180 -33)"
                  fill={selected ? "#fff4e6" : "#969699"}
                  d="M0 24 6 8h6L6 24zm8 6L19 2h6L14 30zm12-6 6-16h6l-6 16z"
                />
              )}
            </motion.g>
          </g>
        );
      })}
    </svg>
  );
}

export function Pipeline() {
  const [current, setCurrent] = useState(0);
  const [running, setRunning] = useState(false);
  const step = steps[current];
  const complete = current === steps.length - 1;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      if (current === steps.length - 2) setRunning(false);
      setCurrent(current + 1);
    }, 2600);
    return () => clearTimeout(timer);
  }, [running, current]);

  return (
    <section className="pipeline">
      <div className="wrap trace">
        <div className="trace-heading">
          <div className="eyebrow">
            <Layers size={16} />
            Event lifecycle
          </div>
          <h2>
            Inside <span>activity.save()</span>
          </h2>
          <p>
            Follow a login event through six stages. Select a layer to inspect
            it or run the full trace.
          </p>
        </div>
        <div className="layer-stack">
          <Stack current={current} />
          {steps.map(({ label }, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={current === i}
              style={{ top: `${((90 + i * 55) / 450) * 100}%` }}
              onClick={() => {
                setRunning(false);
                setCurrent(i);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="trace-details">
          <div className="inspection" aria-live="polite" aria-atomic="true">
            <motion.div
              key={step.label}
              initial={{ opacity: 0.5, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.23 }}
            >
              <h3>
                <span>0{current + 1} / 06</span>
                {step.title}
              </h3>
              <p>{step.description}</p>
              <code>{step.code}</code>
            </motion.div>
          </div>
          <div className="trace-controls">
            <button
              type="button"
              onClick={() => {
                if (complete) setCurrent(0);
                setRunning(!running);
              }}
            >
              {running ? (
                <Pause size={15} />
              ) : complete ? (
                <RotateCcw size={15} />
              ) : (
                <Play size={15} />
              )}
              {running
                ? "Pause trace"
                : complete
                  ? "Replay trace"
                  : current === 0
                    ? "Run trace"
                    : "Resume trace"}
            </button>
            <Link to="/docs/$" params={{ _splat: "hooks" }}>
              Explore hooks <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
