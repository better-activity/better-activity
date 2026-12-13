import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ChartNoAxesColumn,
  Database,
  HardDrive,
  Layers,
  LockKeyhole,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import drizzle from "simple-icons/icons/drizzle.svg";
import mongo from "simple-icons/icons/mongodb.svg";
import mysql from "simple-icons/icons/mysql.svg";
import postgres from "simple-icons/icons/postgresql.svg";
import prisma from "simple-icons/icons/prisma.svg";
import sqlite from "simple-icons/icons/sqlite.svg";
import { CopyButton } from "./example";

const adapters = [
  { name: "PostgreSQL", logo: postgres, hash: "postgres", driver: "pg" },
  { name: "Drizzle", logo: drizzle, hash: "drizzle", driver: "drizzle-orm" },
  { name: "MySQL", logo: mysql, hash: "mysql", driver: "mysql2" },
  { name: "Prisma", logo: prisma, hash: "prisma", driver: "@prisma/client" },
  { name: "SQLite", logo: sqlite, hash: "sqlite", driver: "better-sqlite3" },
  { name: "Kysely", icon: Layers, hash: "kysely", driver: "kysely" },
  { name: "MongoDB", logo: mongo, hash: "mongodb", driver: "mongodb" },
  { name: "In-memory", icon: HardDrive, hash: "in-memory", driver: "" },
];

const reveal = {
  initial: { y: 22 },
  whileInView: { y: 0 },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 0.55 },
} as const;

export function AdapterMap() {
  const [active, select] = useState(adapters[0]);
  const command = `pnpm add better-activity ${active.driver}`.trim();
  return (
    <motion.section {...reveal} className="wrap adapter-map">
      <div className="adapter-info">
        <div className="eyebrow">
          <Database size={16} />
          Database adapters
        </div>
        <h2>
          One API.
          <br />
          Eight adapters.
        </h2>
        <p>
          Keep your database and query tools. Select an adapter to get its
          install command and setup guide.
        </p>
      </div>
      <div className="network">
        <svg
          aria-hidden="true"
          viewBox="0 0 600 360"
          preserveAspectRatio="none"
          fill="none"
        >
          {adapters.map(({ hash }, i) => {
            const right = i % 2 === 1;
            const y = 45 + 90 * Math.floor(i / 2);
            const path = `M300 180 C${right ? 410 : 190} 180 ${right ? 360 : 240} ${y} ${right ? 472 : 128} ${y}`;
            return (
              <g key={hash}>
                <path d={path} stroke="#393939" strokeWidth="1.5" />
                {active.hash === hash && (
                  <motion.path
                    d={path}
                    stroke="#ff763f"
                    strokeWidth="2"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.45 }}
                  />
                )}
              </g>
            );
          })}
        </svg>
        <div className="hub">
          <img src="/mark.svg" width="40" height="36" alt="Better Activity" />
        </div>
        {adapters.map((adapter) => {
          const Icon = adapter.icon;
          return (
            <button
              key={adapter.name}
              type="button"
              aria-pressed={active === adapter}
              onClick={() => select(adapter)}
            >
              {Icon ? (
                <Icon size={22} />
              ) : (
                <img src={adapter.logo} alt="" width="23" height="23" />
              )}
              {adapter.name}
            </button>
          );
        })}
      </div>
      <div className="adapter-setup" aria-live="polite">
        <CopyButton
          key={active.name}
          text={command}
          label={`Copy ${active.name} command`}
        >
          <Terminal size={16} />
          <code>{command}</code>
        </CopyButton>
        <Link to="/docs/$" params={{ _splat: "adapters" }} hash={active.hash}>
          {active.name} setup <ArrowRight size={15} />
        </Link>
      </div>
    </motion.section>
  );
}

const fields = [
  { path: "ip", value: "192.0.2.48" },
  { path: "metadata.email", value: "ava@example.com" },
  { path: "metadata.plan", value: "Pro" },
];

function Redaction() {
  const [hidden, setHidden] = useState(["ip", "metadata.email"]);
  return (
    <motion.section {...reveal} className="demo-module">
      <div className="eyebrow">
        <ShieldCheck size={16} />
        PII redaction
      </div>
      <h3>Choose what gets stored.</h3>
      <p>
        Toggle a field to see how Better Activity masks its value before writing
        the event.
      </p>
      <div className="field-list">
        {fields.map(({ path, value }) => {
          const on = hidden.includes(path);
          return (
            <button
              type="button"
              role="switch"
              aria-checked={on}
              aria-label={`Redact ${path}`}
              key={path}
              onClick={() =>
                setHidden(
                  on
                    ? hidden.filter((item) => item !== path)
                    : [...hidden, path],
                )
              }
            >
              <span className="toggle">
                <motion.span
                  animate={{ x: on ? 14 : 0 }}
                  transition={{ duration: 0.16 }}
                />
              </span>
              {path}
              <motion.span
                className="stored"
                key={String(on)}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {on ? (
                  <>
                    <LockKeyhole size={12} />
                    [redacted]
                  </>
                ) : (
                  value
                )}
              </motion.span>
            </button>
          );
        })}
      </div>
      <div className="sample-line">
        <code>redact: [{hidden.map((path) => `"${path}"`).join(", ")}]</code>
      </div>
    </motion.section>
  );
}

const series = {
  user: [
    2, 2, 1, 0, 2, 3, 5, 8, 12, 10, 7, 6, 8, 11, 14, 12, 9, 7, 5, 8, 6, 4, 3, 2,
  ],
  project: [
    1, 0, 0, 1, 0, 2, 3, 3, 5, 7, 9, 8, 5, 3, 5, 6, 8, 11, 7, 4, 3, 2, 1, 0,
  ],
};
const hours = series.user.map((user, hour) => ({
  hour,
  user,
  project: series.project[hour],
  all: user + series.project[hour],
}));
const filters = ["all", "user", "project"] as const;
function QueryPreview() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("all");
  const total = hours.reduce((sum, row) => sum + row[filter], 0);
  const query = filter === "all" ? "" : `{ entity: "${filter}" }`;
  return (
    <motion.section {...reveal} className="demo-module">
      <div className="eyebrow">
        <ChartNoAxesColumn size={16} />
        Event queries
      </div>
      <h3>Filter the audit trail.</h3>
      <p>
        Explore a day of sample activity. Switch entities to see the matching
        records by hour.
      </p>
      <div className="chart">
        <div className="chart-controls">
          <span>
            <strong aria-live="polite">{total}</strong> events
          </span>
          <div>
            {filters.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={key === filter}
                onClick={() => setFilter(key)}
              >
                {key}
              </button>
            ))}
          </div>
        </div>
        <div
          className="histogram"
          role="img"
          aria-label={`Hourly ${filter} event counts from midnight: ${hours.map((row) => row[filter]).join(", ")}`}
        >
          {hours.map((row) => (
            <motion.div
              title={`${row.hour}:00 · ${row[filter]} events`}
              key={row.hour}
              initial={false}
              animate={{ height: `${row[filter] * 5}%` }}
              transition={{ duration: 0.32, delay: row.hour * 0.008 }}
            />
          ))}
        </div>
        <div className="axis">
          <span>00:00</span>
          <span>06:00</span>
          <span>12:00</span>
          <span>18:00</span>
          <span>24:00</span>
        </div>
      </div>
      <div className="sample-line">
        <code>activity.count({query})</code>
      </div>
    </motion.section>
  );
}

export function EventDemos() {
  return (
    <div className="demos">
      <QueryPreview />
      <Redaction />
    </div>
  );
}
