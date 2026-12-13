import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Braces,
  Check,
  CircleAlert,
  CodeXml,
  Pencil,
  ShieldCheck,
  Waypoints,
} from "lucide-react";
import { motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { CopyButton } from "./example";

const scenarios = [
  { icon: Waypoints, title: "Transform a value", value: "42" },
  { icon: CodeXml, title: "Catch a type error", value: 42 },
  { icon: ShieldCheck, title: "Reject invalid data", value: "forty" },
] as const;

// Load only the selected library, and only as the example approaches the viewport.
function lazySchema<T>(load: () => Promise<T>) {
  let pending: Promise<T> | undefined;
  return () => (pending ??= load());
}

const libraries = {
  Zod: {
    source: ["z.string()", String.raw`.regex(/^\d+$/).transform(Number)`],
    wrap: "z.object",
    load: lazySchema(async () => {
      const { z } = await import("zod");
      return z.object({ amount: z.string().regex(/^\d+$/).transform(Number) });
    }),
  },
  ArkType: {
    source: ['type("string.digits")', ".pipe(Number)"],
    wrap: "type",
    load: lazySchema(async () => {
      const { type } = await import("arktype");
      return type({ amount: type("string.digits").pipe(Number) });
    }),
  },
};

type Library = keyof typeof libraries;
type Result = { output: number } | { error: string };

function SchemaPreview({ library }: { library: Library }) {
  const { wrap, source } = libraries[library];
  const lines = [
    "const order = defineEntity({",
    '  actions: ["paid", "refunded"],',
    `  metadata: ${wrap}({`,
    `    amount: ${source[0]}`,
    `      ${source[1]},`,
    "  }),",
    "});",
  ];
  const snippet = [
    'import { defineEntity } from "better-activity";',
    library === "Zod"
      ? 'import { z } from "zod";'
      : 'import { type } from "arktype";',
    "",
    ...lines,
  ].join("\n");
  return (
    <>
      <div className="bar">
        <span className="ts">TS</span>order.ts
        <CopyButton text={snippet} label="Copy entity definition" />
      </div>
      <pre>
        <code>
          {lines.map((line, i) => (
            <span className="code-line" key={line} data-line={i + 1}>
              {line
                .split(/("[^"]+"|\/[^/]+\/|\bconst\b|\w+(?=:)|\w+(?=\())/g)
                .map((part, index, parts) => {
                  if (index % 2 === 0) return part;
                  const token =
                    part === "const"
                      ? "keyword"
                      : parts[index + 1].startsWith(":")
                        ? "property"
                        : parts[index + 1].startsWith("(")
                          ? "method"
                          : "string";
                  return (
                    <span className={token} key={part}>
                      {part}
                    </span>
                  );
                })}
              {i < lines.length - 1 && "\n"}
            </span>
          ))}
        </code>
      </pre>
    </>
  );
}

export function TypeSafety() {
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref, { once: true, margin: "200px" });
  const [library, setLibrary] = useState<Library>("Zod");
  const [value, setValue] = useState<string | number>("42");
  const [result, setResult] = useState<Result>();
  const wrongType = typeof value === "number";

  useEffect(() => {
    if (!visible || typeof value === "number") return;
    let current = true;
    const validate = async () => {
      const schema = await libraries[library].load();
      const checked = await schema["~standard"].validate({ amount: value });
      if (!current) return;
      setResult(
        checked.issues
          ? { error: "Use digits only. The event won’t be saved." }
          : { output: checked.value.amount },
      );
    };
    validate().catch(() => {
      if (current)
        setResult({
          error: "Couldn’t load the validator. Reload to try again.",
        });
    });
    return () => {
      current = false;
    };
  }, [library, value, visible]);

  // The number preset illustrates a compiler diagnostic. Editable strings
  // go through the selected Standard Schema validator in the browser.
  const error = wrongType
    ? "Type 'number' is not assignable to type 'string'."
    : result && "error" in result
      ? result.error
      : null;
  const output = result && "output" in result ? result.output : null;
  const status = wrongType
    ? "TypeScript · TS2322"
    : error
      ? "Runtime validation"
      : output === null
        ? "Checking metadata…"
        : "Validated";
  function changeValue(next: string | number) {
    if (next === value) return;
    setResult(undefined);
    setValue(next);
  }

  return (
    <section
      id="type-safety"
      className="type-safety"
      ref={ref}
      aria-labelledby="safety-title"
    >
      <div className="wrap safety-layout">
        <div className="safety-copy">
          <div className="safety-intro">
            <div className="eyebrow">
              <Braces size={16} />
              Standard Schema v1
            </div>
            <h2 id="safety-title">
              One schema.
              <br />
              <span>Two inferred types.</span>
            </h2>
            <p>
              TypeScript infers the input to <code>save()</code> and the
              metadata on the returned event. Zod or ArkType checks each value
              before it reaches your database.
            </p>
          </div>
          <fieldset className="safety-presets" aria-label="Metadata examples">
            {scenarios.map(({ icon: Icon, title, value: sample }) => (
              <button
                type="button"
                key={title}
                aria-pressed={value === sample}
                onClick={() => changeValue(sample)}
              >
                <Icon size={17} />
                {title}
                <code>{JSON.stringify(sample)}</code>
              </button>
            ))}
          </fieldset>
          <Link
            to="/docs/$"
            params={{ _splat: "entities" }}
            hash="validate-event-metadata"
          >
            Explore typed metadata <ArrowRight size={16} />
          </Link>
        </div>
        <div className="safety-studio">
          <fieldset className="schema-switch" aria-label="Schema library">
            {(["Zod", "ArkType"] as const).map((name) => (
              <button
                type="button"
                key={name}
                aria-pressed={library === name}
                onClick={() => {
                  if (library !== name) {
                    setResult(undefined);
                    setLibrary(name);
                  }
                }}
              >
                {name}
              </button>
            ))}
          </fieldset>
          <div className="schema-panel">
            <SchemaPreview library={library} />
            <div className="type-flow" data-error={!!error}>
              <div>
                <label htmlFor="amount-example">
                  Input · <code>{typeof value}</code>
                </label>
                <label className="amount-field" htmlFor="amount-example">
                  {!wrongType && '"'}
                  <input
                    id="amount-example"
                    aria-label="Order amount"
                    value={value}
                    maxLength={12}
                    aria-invalid={!!error}
                    aria-describedby="amount-result"
                    spellCheck={false}
                    onChange={(event) => changeValue(event.target.value)}
                    style={{ width: `${Math.max(2, String(value).length)}ch` }}
                  />
                  {!wrongType && '"'}
                  <Pencil size={12} aria-hidden="true" />
                </label>
              </div>
              <div className="type-path" aria-hidden="true">
                <motion.span
                  key={library + JSON.stringify(value)}
                  initial={{ scale: 0.85 }}
                  animate={{ scale: 1 }}
                >
                  {error ? <CircleAlert size={19} /> : <ArrowRight size={19} />}
                </motion.span>
              </div>
              <div>
                <span>
                  Output · <code>number</code>
                </span>
                <output htmlFor="amount-example">{output ?? "—"}</output>
              </div>
            </div>
            <div
              id="amount-result"
              className="safety-status"
              data-error={!!error}
              role="status"
            >
              {error ? (
                <CircleAlert size={16} />
              ) : output !== null ? (
                <Check size={16} />
              ) : null}
              <div>
                <strong>{status}</strong>
                <span>
                  {error ??
                    (output !== null ? "event.metadata.amount" : "order.paid")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
