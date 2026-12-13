import { createFileRoute, Link } from "@tanstack/react-router";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import {
  ArrowRight,
  ArrowUpRight,
  Braces,
  Globe,
  ListFilter,
  Menu,
  Radio,
  Search,
  ShieldCheck,
  Terminal,
  X,
} from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import { useState, useSyncExternalStore } from "react";
import { GithubIcon } from "@/components/icons/github-icon";
import { XIcon } from "@/components/icons/x-icon";
import { CopyButton, Example } from "@/components/landing/example";
import { AdapterMap, EventDemos } from "@/components/landing/modules";
import { Pipeline } from "@/components/landing/pipeline";
import { Stream } from "@/components/landing/stream";
import { TypeSafety } from "@/components/landing/type-safety";
import { UseCases } from "@/components/landing/use-cases";
import { appName, gitConfig } from "@/lib/shared";
import css from "@/styles/landing.css?url";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => ({ links: [{ rel: "stylesheet", href: css }] }),
});

const github = `https://github.com/${gitConfig.user}/${gitConfig.repo}`;
const install = "pnpm add better-activity";
const nav = [
  ["Docs", ""],
  ["API Reference", "api"],
  ["Adapters", "adapters"],
];
const features = [
  {
    icon: Braces,
    title: "Type-safe events",
    body: "Define actions and metadata per entity. Catch invalid events before they reach your database.",
    slug: "entities",
  },
  {
    icon: ListFilter,
    title: "Queryable history",
    body: "Filter by actor, entity, or time range. Page through results as new events arrive.",
    slug: "api",
  },
  {
    icon: ShieldCheck,
    title: "Sensitive data redaction",
    body: "Strip secrets and personal data from metadata before writing a record.",
    slug: "redaction",
  },
  {
    icon: Radio,
    title: "Hooks and subscriptions",
    body: "Enrich events before saving or notify subscribers when a write succeeds.",
    slug: "hooks",
  },
];

function Header() {
  const { setOpenSearch } = useSearchContext();
  const [open, setOpen] = useState(false);
  return (
    <header>
      <div className="wrap topbar">
        <Link to="/" className="brand">
          <img src="/mark.svg" alt="" width="34" height="30" />
          {appName}
        </Link>
        <nav id="navigation" className={open ? "expanded" : ""}>
          {nav.map(([name, slug]) => (
            <Link key={name} to="/docs/$" params={{ _splat: slug }}>
              {name}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          aria-label="Search docs"
          className="search-docs"
          onClick={() => {
            setOpen(false);
            setOpenSearch(true);
          }}
        >
          <Search size={15} />
          <span>Search docs...</span>
          <kbd>⌘ K</kbd>
        </button>
        <a className="github" href={github} aria-label="GitHub repository">
          <GithubIcon className="size-6" />
        </a>
        <button
          type="button"
          aria-controls="navigation"
          aria-label="Toggle navigation"
          aria-expanded={open}
          className="menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

function GetStarted() {
  return (
    <Link to="/docs/$" params={{ _splat: "getting-started" }} className="start">
      Get started <ArrowRight size={17} />
    </Link>
  );
}

const motionPreference = "(prefers-reduced-motion: reduce)";
function subscribeToMotionPreference(onChange: () => void) {
  const query = window.matchMedia(motionPreference);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function Home() {
  const reduced = useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia(motionPreference).matches,
    () => true,
  );
  const [paused, setPaused] = useState<boolean>();
  const stopped = paused ?? reduced;
  return (
    <MotionConfig reducedMotion="user">
      <div className="landing">
        <Header />
        <main>
          <div className="hero">
            <Stream paused={stopped} />
            <motion.div
              className="intro"
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.085 } } }}
            >
              <motion.h1 variants={enter}>
                Type-safe activity logs
                <br />
                for <span className="highlight">TypeScript</span>
              </motion.h1>
              <motion.p variants={enter}>
                An open-source library for activity feeds and audit logs.
                <br className="desktop" /> Works with any framework and your
                existing database.
              </motion.p>
              <motion.div variants={enter} className="actions">
                <GetStarted />
                <CopyButton text={install} label="Copy install command">
                  <Terminal size={16} />
                  <code>{install}</code>
                </CopyButton>
              </motion.div>
            </motion.div>
          </div>
          <motion.div
            className="wrap"
            initial={{ y: 18 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.75, ease: "easeOut" }}
          >
            <Example paused={stopped} onToggle={() => setPaused(!stopped)} />
          </motion.div>
          <UseCases />
          <TypeSafety />
          <AdapterMap />
          <section className="features">
            <div className="wrap">
              <h2>
                From the first event
                <br />
                to the full audit trail.
              </h2>
              <EventDemos />
              <div className="feature-grid">
                {features.map(({ icon: Icon, title, body, slug }, i) => (
                  <motion.div
                    key={slug}
                    initial={{ y: 14 }}
                    whileInView={{ y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.06 }}
                  >
                    <Link to="/docs/$" params={{ _splat: slug }}>
                      <Icon size={24} />
                      <h3>
                        {title} <ArrowUpRight size={16} />
                      </h3>
                      <p>{body}</p>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
          <Pipeline />
          <section className="wrap closing">
            <div>
              <h2>Log your first event.</h2>
              <div className="actions">
                <GetStarted />
                <a href={github}>
                  <GithubIcon className="size-5" />
                  View on GitHub
                </a>
              </div>
            </div>
            <div className="author">
              <img src="/dan.png" alt="" width="46" height="46" />
              <div>
                Maintained by <strong>Dan Zabrotski</strong>
              </div>
              <a
                href="https://github.com/dan-speekl"
                aria-label="Dan on GitHub"
              >
                <GithubIcon className="size-5" />
              </a>
              <a href="https://x.com/dantechceo" aria-label="Dan on X">
                <XIcon className="size-4" />
              </a>
              <a href="https://danzabrotski.com/" aria-label="Dan’s website">
                <Globe size={17} />
              </a>
            </div>
          </section>
        </main>
        <footer>
          <div className="wrap footer-row">
            <img src="/mark.svg" width="28" height="25" alt="" />
            {appName}
            <a href={`${github}/blob/main/LICENSE`}>MIT License</a>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

const enter = {
  hidden: { opacity: 0.65, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.48 } },
};
