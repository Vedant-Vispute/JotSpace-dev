import { DesktopUpdates } from "./DesktopUpdates";
import { Focus, Tools } from "./Chrome";
import { Lecture } from "./Lecture";
import { Foundations, unit as langUnit } from "./Foundations";
import { offlineHint } from "./Patterns";
import { languages } from "./languages.ts";
import { LearnDesk, HistoryBars, Recall } from "./Workspace";
import { CodePanel } from "./CodePanel";
import { GoalEditor, GoalList, validGoals } from "./Goals";
import { allGoals, horizon } from "./engine.ts";
import { Lab } from "./Lab";
import { addMonths } from "./engine.ts";
import { Practice, LogPractice, Upsolving } from "./Practice";
import {
  Counter,
  Workload,
  Diff,
  UndoNotice,
  Expand,
  Magnet,
} from "./Interactions";
import { goalLabel, learningOrder } from "./engine.ts";
import { Dumbbell } from "lucide-react";

import { calendar, download } from "./tools.ts";
import React, { useState as use, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  MountainSnow,
  Maximize2,
  Minimize2,
  Star,
  ArrowRight,
  Check,
  Menu,
  X,
  BookOpen,
  CodeXml,
  CalendarDays,
  LayoutDashboard,
  Map,
  ChartNoAxesCombined,
  RotateCcw,
  Trophy,
  Settings,
  MessagesSquare,
  ArrowUpRight,
  Clock3,
  KeyRound,
} from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/dm-sans/index.css";
import "./style.css";
import "./v3.css";
import "./next.css";
import "./desk.css";
import "./jot.css";
import "./palette.css";
import { Theory } from "./Theory";
const palettes = [
  "Graphite",
  "Iris",
  "Juniper",
  "Bordeaux",
  "Sapphire",
  "Ember",
];
import { StudyCalendar } from "./Calendar";
import { Journey, Preferences, routeFor } from "./Journey";
import { lesson, sample, runHelp, tracks, trackOrder } from "./languages.ts";
import {
  Layers,
  SlidersHorizontal,
  ChevronRight,
  Target,
  Flame,
  Languages,
} from "lucide-react";
import { topics, video } from "./topics.ts";
import {
  add,
  date,
  defaults,
  plan,
  score,
  sum,
  stats,
  problems,
  streak,
  phaseInfo,
} from "./engine.ts";
const platforms = ["LeetCode", "Codeforces"],
  days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const fmt = (d) =>
  new Date(d + "T12:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    weekday: "short",
  });
const mean = (a) =>
  a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : "—";
const pages = [
  "Home",
  "Today",
  "Learn",
  "Practice",
  "Roadmap",
  "Revision",
  "Contests",
  "Progress",
  "Coach",
  "Settings",
];
const icons = [
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  Dumbbell,
  Map,
  RotateCcw,
  Trophy,
  ChartNoAxesCombined,
  MessagesSquare,
  Settings,
];
function App() {
  const [notice, setNotice] = use<any>(null);
  const notify = (title, revert) =>
    setNotice({ time: Date.now(), title, revert });
  const [returnTo, backTo] = use("Today");
  useEffect(() => {
    const spotlight = (e) => {
      let el = e.target.closest?.(".spotlight");
      if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      let r = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - r.left + "px");
      el.style.setProperty("--my", e.clientY - r.top + "px");
    };
    document.addEventListener("pointermove", spotlight);
    return () => document.removeEventListener("pointermove", spotlight);
  }, []);

  const [online, O] = use(navigator.onLine),
    [origin, G] = use("50% 50%");
  useEffect(() => {
    const update = () => O(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  const [density, dense] = use(localStorage.density || "Regular");
  const [editing, edit] = use(false);
  const [course, setCourse] = use(
    location.hash === "#languages" ? "Languages" : "DSA",
  );
  const [langDrill, setLangDrill] = use<any>(null);
  const [revealProblem, setRevealProblem] = use("");
  const [lecturePart, setLecturePart] = use(0);
  const [hint, H] = use<any>({}),
    [request, R] = use(""),
    [draft, F] = use<any>(null);
  const [s, set] = use<any>(null),
    [c, C] = use<any>({
      ...defaults,
      kind: "Guided",
      target: 0,
      order: trackOrder[0],
      deadline: add(date("Asia/Kolkata"), 90),
    }),
    [step, S] = use(0),
    [page, P] = use(
      location.hash === "#languages"
        ? "Learn"
        : [...pages, "Goals"].find(
            (p) => p.toLowerCase() === location.hash.slice(1),
          ) || "Home",
    ),
    [reading, setReading] = use(false),
    [theme, T] = use(
      palettes.includes(localStorage.theme)
        ? localStorage.theme
        : localStorage.theme === "Light"
          ? "Iris"
          : "Graphite",
    ),
    [err, E] = use(""),
    [busy, B] = use(""),
    [names, N] = use({ LeetCode: "", Codeforces: "" }),
    [secret, K] = use(""),
    [menu, M] = use(false),
    [item, I] = use<any>(null),
    [dialog, D] = use(""),
    [topic, U] = use(0);
  useEffect(() => {
    const jump = () => {
      if (location.hash === "#languages") {
        go("Languages");
        return;
      }
      const target = [...pages, "Goals"].find(
        (p) => p.toLowerCase() === location.hash.slice(1),
      );
      if (target) go(target);
    };
    window.addEventListener("hashchange", jump);
    return () => window.removeEventListener("hashchange", jump);
  }, [s]);
  const loadedDraft = React.useRef("");
  useEffect(() => {
    function preview() {
      const m = /^#rating-(\d{1,4})-(\d{1,2})$/.exec(location.hash);
      if (
        !s?.config ||
        !m ||
        !+m[1] ||
        !+m[2] ||
        +m[2] > 24 ||
        loadedDraft.current === location.hash
      )
        return;
      loadedDraft.current = location.hash;
      C({
        ...s.config,
        kind: "Rating",
        target: Number(m[1]),
        deadline: addMonths(s.today, +m[2]),
      });
      go("Review changes");
    }
    preview();
    window.addEventListener("hashchange", preview);
    return () => window.removeEventListener("hashchange", preview);
  }, [s]);
  function go(p) {
    const languagesPage = p === "Languages";
    if (languagesPage || p === "Learn") {
      setCourse(languagesPage ? "Languages" : "DSA");
      p = "Learn";
    }
    if (pages.includes(p) || p === "Goals") loadedDraft.current = "";
    if (pages.includes(p) || p === "Goals")
      window.history.replaceState(
        null,
        "",
        languagesPage ? "#languages" : "#" + p.toLowerCase(),
      );
    edit(false);

    if (p !== "Review changes" && s?.config) C(s.config);
    P(p);
    document.querySelector(".viewBody")?.scrollTo(0, 0);
    M(false);
    window.scrollTo(0, 0);
  }
  async function api(op = "load", data: any = {}, label = "Saving…") {
    B(label);
    E("");
    try {
      let r = await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ op, ...data }),
      });
      if (!r.ok) throw Error();
      let v = await r.json();
      set(v);
      if (v.config && ["load", "import", "plan", "undo"].includes(op))
        C(v.config);
      if (["load", "reset", "setup", "import"].includes(op)) N(v.names);
      return v;
    } catch {
      E(
        "Could not save or load. Check your entries and local server, then try again.",
      );
    } finally {
      B("");
    }
  }
  useEffect(() => {
    if (s?.config) sessionStorage.setItem("shown" + s.today, "1");
  }, [!!s?.config, s?.today]);
  useEffect(() => {
    if (!s?.config || !online) return;
    const refresh = () => {
      if (Date.now() - (s.lastSync || 0) > 3600000)
        api("sync", {}, "Updating calendar…");
    };
    refresh();
    let timer = setInterval(refresh, 60000);
    return () => clearInterval(timer);
  }, [!!s?.config, s?.lastSync, online]);
  useEffect(() => {
    if (!s) api();
    let t = setInterval(() => {
      if (s && date(s.zone) !== s.today) api();
    }, 30000);
    return () => clearInterval(t);
  }, [s?.today]);
  useEffect(() => {
    document.documentElement.dataset.theme =
      theme === "Graphite" ? "Dark" : "Light";
    document.documentElement.dataset.palette = theme;
    localStorage.theme = theme;
    window.dispatchEvent(new Event("traverse-code-theme"));
  }, [theme]);
  if (!s)
    return (
      <main>
        {err || "Opening your study desk…"}
        {err && <button onClick={() => api()}>Retry</button>}
      </main>
    );
  const today = s.today,
    active = !!s.config,
    day = s.days.at(-1)?.items || [],
    next = day.find((x) => !x.done),
    past = s.days.slice(0, -1),
    scores = past.filter((d) => d.items.length).map((d) => score(d.items)),
    pct = Math.round((score(day) || 0) * 20);
  const change = (x) => C({ ...c, ...x }),
    start = active ? add(today, 1) : today,
    future = plan({ ...s, config: c }, start),
    profile = stats(s, c.platform);
  const capacity = Array.from(
    {
      length: Math.max(
        0,
        Math.min(
          1096,
          1 + (Date.parse(horizon(c)) - Date.parse(start)) / 86400000,
        ),
      ),
    },
    (_, i) => add(start, i),
  ).filter(
    (d) => !c.off.includes(new Date(d).getUTCDay()) && !c.breaks.includes(d),
  ).length;
  const hours = (
    <label>
      Hours per study day
      <input
        type="number"
        min=".5"
        max="12"
        step=".5"
        value={c.minutes / 60 || ""}
        onChange={(e) => change({ minutes: +e.target.value * 60 })}
      />
    </label>
  );
  const deadline = (
    <label>
      Finish by
      <input
        type="date"
        min={start}
        max={add(today, 1095)}
        value={c.deadline}
        onChange={(e) => change({ deadline: e.target.value })}
      />
    </label>
  );
  const off = (
    <div className="wrap">
      {days.map((d, i) => (
        <button
          key={d}
          aria-pressed={c.off.includes(i)}
          onClick={() =>
            change({
              off: c.off.includes(i)
                ? c.off.filter((x) => x !== i)
                : c.off.length < 6
                  ? [...c.off, i]
                  : c.off,
            })
          }
        >
          {d}
        </button>
      ))}
    </div>
  );
  const setup = (
    <>
      {platforms.map((p, i) => (
        <label key={p}>
          <span>
            {i ? <ChartNoAxesCombined /> : <CodeXml />}
            {p} username
          </span>
          <input
            autoComplete="off"
            value={names[p]}
            maxLength={40}
            placeholder="Public username"
            onChange={(e) => N({ ...names, [p]: e.target.value.trim() })}
          />
        </label>
      ))}
      <label>
        <span>
          <KeyRound />
          OpenAI API key
        </span>
        <input
          autoComplete="off"
          type="password"
          placeholder={
            s.hasKey ? "Key saved locally" : "Optional · for AI coaching"
          }
          value={secret}
          onChange={(e) => K(e.target.value)}
        />
      </label>
    </>
  );
  async function saveSetup() {
    let v = await api("setup", { names, key: secret || undefined });
    if (v) {
      K("");
      if (!active) {
        S(5);
        window.scrollTo(0, 0);
      }
      if (Object.values(names).some(Boolean))
        api("sync", {}, "Checking public profiles…");
    }
  }
  const brand = (
    <strong className="brand">
      <span>
        <Layers />
      </span>
      JotSpace
    </strong>
  );
  function open(x) {
    backTo(page);
    if (x.id.startsWith("lang-")) {
      const stl = x.id === "lang-stl";
      setLangDrill({
        lang: c.lang,
        i: stl ? 10 : Number(x.id.slice(5)),
        tab: stl ? "CP & STL" : "Lecture",
        ts: Date.now(),
      });
      go("Languages");
      return;
    }
    if (x.id.startsWith("virtual-")) {
      go("Contests");
      return;
    }
    setCourse("DSA");
    const pm = /^lesson\d+-p(\d+)$/.exec(x.id);
    setLecturePart(pm ? Number(pm[1]) : x.part || 0);
    U(x.t);
    I(x);
    go(x.id.startsWith("lesson") ? "Learn" : "Problem");
  }
  async function tick(x, changes) {
    const updated = await api("tick", {
      date: today,
      id: x.id,
      spent: x.spent ?? x.min,
      feedback: x.feedback || "",
      done: !!x.done,
      ...changes,
    });
    if (updated && changes.done === true)
      notify("Task completed", () =>
        api("tick", {
          id: x.id,
          date: today,
          spent: x.spent ?? x.min,
          feedback: x.feedback || "",
          done: false,
        }),
      );
  }
  function finish(e, x) {
    if (!x.done && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
      let a = e.currentTarget.getBoundingClientRect(),
        b = document.querySelector(".ring").getBoundingClientRect(),
        dot = document.createElement("span");
      dot.className = "spark";
      document.body.append(dot);
      let pos = (x, y) => "translate(" + x + "px," + y + "px)";
      dot.animate(
        [
          { transform: pos(a.x + 20, a.y + 20) },
          { transform: pos((a.x + b.x) / 2, a.y - 70) },
          { transform: pos(b.x + 30, b.y + 16), opacity: 0 },
        ],
        { duration: 280, easing: "ease-in-out" },
      ).onfinish = () => dot.remove();
    }
    tick(x, { done: !x.done });
  }
  const list = (
    <>
      {day.map((x, i) => (
        <motion.div
          key={x.id}
          className="task"
          initial={
            !sessionStorage.getItem("shown" + today)
              ? { opacity: 0, y: 5 }
              : false
          }
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, delay: Math.min(i, 4) * 0.035 }}
        >
          <button
            className="check"
            aria-label={"Complete " + x.title}
            aria-pressed={!!x.done}
            onClick={(e) => finish(e, x)}
          >
            {x.done && <Check />}
          </button>
          <button className="grow bare" onClick={() => open(x)}>
            <small>
              {x.id.startsWith("lesson")
                ? "Lesson"
                : x.id.startsWith("lang-")
                  ? "Language"
                  : x.id.startsWith("virtual-")
                    ? "Virtual contest"
                    : x.id.startsWith("review")
                      ? "Revision"
                      : x.timed
                        ? "Timed practice"
                        : c.platform}{" "}
              · {x.min} min
            </small>
            <b>{x.title}</b>
          </button>
          <details>
            <summary>Log</summary>
            <label>
              Minutes
              <input
                type="number"
                defaultValue={x.spent ?? x.min}
                onBlur={(e) => tick(x, { spent: +e.target.value })}
              />
            </label>
            <select
              aria-label="Difficulty"
              value={x.feedback || ""}
              onChange={(e) => tick(x, { feedback: e.target.value })}
            >
              <option value="">Feedback</option>
              {["Unaided", "Assisted", "Hard", "Synced"].map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </details>
        </motion.div>
      ))}
    </>
  );
  const dailyLesson = day.find((x) => x.id.startsWith("lesson"));
  const session = (
    <>
      <section className="hero">
        <div>
          <small>{next ? "Up next · " + c.lang : "Today"}</small>
          <h2>
            {next ? next.title : day.length ? "Day complete" : "Time to rest"}
          </h2>
          <p>
            {next
              ? sum(day.filter((x) => !x.done)) + " minutes left today"
              : (day.length ? "Finished " + day.at(-1).title + ". " : "") +
                "Tomorrow · " +
                (future[0].items[0]?.title || "Rest")}
          </p>
          {next && (
            <button className="primary" onClick={() => open(next)}>
              {next.id.startsWith("lesson") || next.id.startsWith("lang-")
                ? "Start lesson"
                : next.id.startsWith("virtual-")
                  ? "Open virtual contest"
                  : next.id.startsWith("review")
                    ? "Review problem"
                    : "Open problem"}{" "}
              <ArrowRight />
            </button>
          )}
        </div>
        <div
          className={"ring " + (pct === 100 ? "complete" : "")}
          style={{ "--amount": pct + "%" } as React.CSSProperties}
        >
          <b>
            <span>
              <Counter n={pct} />%
            </span>
          </b>
        </div>
      </section>
      <section className="taskcard">
        <div className="wrap">
          <h2 className="grow">Today’s session</h2>
          <small>
            {day.filter((x) => x.done).length} / {day.length} done
          </small>
        </div>
        {list}
        {!day.length && (
          <button onClick={() => go("Roadmap")}>
            See upcoming days <ArrowRight />
          </button>
        )}
      </section>
    </>
  );
  const material = c.resources.find((x) => x.id === topic);
  const t = topics[topic],
    problem = problems.get(item?.id.replace("review-", ""));
  const screens: any = {
    Goals: (
      <section>
        <GoalEditor {...{ s, c, change }} editing />
        <div className="actions">
          <button onClick={() => go("Home")}>Cancel</button>
          <button
            className="primary"
            disabled={!validGoals(c, start, add(today, 1095))}
            onClick={() => go("Review changes")}
          >
            Review changes
          </button>
        </div>
      </section>
    ),
    Home: session,
    Today: session,

    Problem: problem && (
      <>
        <h2>{problem.title}</h2>
        <a href={problem.url} target="_blank">
          Open on {problem.p} <ArrowUpRight />
        </a>
      </>
    ),
    Settings: (
      <>
        {setup}
        <button onClick={saveSetup}>Save connections</button>
      </>
    ),
  };
  async function ask(op) {
    F(null);
    let v = await api(
      op,
      { message: request },
      op === "personalize"
        ? "Planning and checking resources…"
        : "Reviewing your progress…",
    );
    if (v) {
      F(v.result.change);
      R("");
    }
  }
  const coach = (
    <section>
      <h2>Study coach</h2>
      {s.chat.map(([q, a], i) => (
        <div key={i}>
          <b>{q}</b>
          <p style={{ whiteSpace: "pre-wrap" }}>{a}</p>
        </div>
      ))}
      {!s.hasKey ? (
        <>
          <p>
            Connect OpenAI in Settings for chat, detailed hints and resource
            discovery. You can adjust your schedule without a key.
          </p>
          <button onClick={() => go("Settings")}>Connect OpenAI</button>{" "}
          <button onClick={() => go("Roadmap")}>Adjust plan</button>
        </>
      ) : (
        <>
          <label>
            Ask about your plan
            <textarea
              rows={4}
              maxLength={2000}
              value={request}
              placeholder="I have exams next week. Can we move practice?"
              onChange={(e) => R(e.target.value)}
            />
          </label>
          <button
            className="primary"
            disabled={!!busy || !request.trim()}
            onClick={() => ask("chat")}
          >
            Send
          </button>
          {draft && (
            <button onClick={() => propose(draft)}>Review suggestion</button>
          )}
          <details>
            <summary>Personalize with web search</summary>
            <p>
              GPT-5.4 mini · estimated $0.04–$0.18 per run including up to three
              searches and one retry. Actual cost depends on tokens. Sends your
              plan, recent study history and catalog to OpenAI.
            </p>
            <button disabled={!!busy} onClick={() => ask("personalize")}>
              Generate proposal
            </button>
          </details>
        </>
      )}
    </section>
  );
  function hints(x) {
    const off = offlineHint(x.t, x.difficulty);
    return (
      <>
        <details>
          <summary>Pattern reminder</summary>
          <p>{topics[x.t][1]}</p>
          <p>
            <b>Hint 1 · Recognition:</b> {off.pattern}
          </p>
        </details>
        <details>
          <summary>Key invariant &amp; pitfalls (offline)</summary>
          <p>{off.checklist}</p>
          {off.cpp && <CodePanel lang="C++">{off.cpp}</CodePanel>}
        </details>
        {s.hasKey ? (
          <>
            <div className="wrap">
              {["Nudge", "Approach", "Pseudocode", "Solution"].map((stage) => (
                <button
                  key={stage}
                  disabled={!!busy}
                  onClick={async () => {
                    H({});
                    let r = await api(
                      "hint",
                      { stage, id: x.id },
                      "Preparing " + stage.toLowerCase() + "…",
                    );
                    if (r) H({ id: x.id, body: r.result.answer });
                  }}
                >
                  {stage}
                </button>
              ))}
            </div>
            {hint.id === x.id && <CodePanel>{hint.body}</CodePanel>}
          </>
        ) : (
          <p>
            Built-in hints work offline. Connect OpenAI in Settings for
            problem-specific nudges, pseudocode, or full solutions.
          </p>
        )}
      </>
    );
  }
  const current = s.config || c,
    history = [
      ...s.days.flatMap((d) => d.items.filter((x) => x.done)),
      ...Object.entries(s.independent || {}).map(([id, x]: any) => ({
        ...x,
        id,
        t: problems.get(id)?.t,
        done: true,
      })),
    ],
    weak = topics
      .map((t, i) => {
        const a = history.filter((x) => x.t === i && problems.has(x.id)),
          n = a.filter((x) => x.feedback === "Unaided").length;
        return {
          i,
          n,
          total: a.length,
          hard: a.filter(
            (x) => x.feedback === "Hard" || x.feedback === "Assisted",
          ).length,
        };
      })
      .sort((a, b) => b.hard - a.hard || a.n - b.n);
  const when = (ms) =>
    new Date(ms).toLocaleString("en-IN", {
      timeZone: s.zone,
      dateStyle: "medium",
      timeStyle: "short",
    });
  const events = s.contests
    .filter((x) => x.time > Date.now())
    .sort((a, b) => a.time - b.time);
  const eventsList = (arr, pastRounds = false) =>
    arr.length ? (
      arr.map((x) => (
        <div key={x.url} className="row">
          <a className="grow" target="_blank" href={x.url}>
            {x.title} <ArrowUpRight />
          </a>
          <small>
            {x.p} · {when(x.time)}
          </small>
          {!pastRounds && x.time > Date.now() && page === "Contests" && (
            <button
              disabled={
                (c.goals || []).length >= 31 ||
                allGoals(c).some((g) => g.contest === x.title)
              }
              onClick={() =>
                propose({
                  goals: [
                    ...(c.goals || []),
                    {
                      kind: "Contest",
                      target: 0,
                      platform: x.p,
                      contest: x.title.slice(0, 96),
                      deadline: date(s.zone, x.time),
                    },
                  ],
                })
              }
            >
              {allGoals(c).some((g) => g.contest === x.title)
                ? "Targeted"
                : "Target"}
            </button>
          )}
        </div>
      ))
    ) : pastRounds ? (
      <p>No past rounds saved. Sync to find virtual practice.</p>
    ) : (
      <p>No upcoming contests saved. Refresh the calendar when online.</p>
    );
  const refresh = (
    <button
      disabled={!!busy}
      onClick={() => api("sync", {}, "Checking public records…")}
    >
      Sync now
    </button>
  );
  const profiles = (
    <section>
      <div className="wrap">
        <h2 className="grow">Platform records</h2>
        {refresh}
      </div>
      {platforms.map((p) => {
        const v = stats(s, p);
        return (
          <div key={p} className="row">
            <div className="grow">
              <b>{p}</b>
              <br />
              <small>
                {v.manual
                  ? "Manual entry"
                  : v.synced
                    ? "Synced " + when(v.synced)
                    : s.names[p] || "Local tracking"}
              </small>
            </div>
            <span>{v.count} solved</span>
            <span>{v.rating ?? "—"} rating</span>
          </div>
        );
      })}
      {s.messages?.map((m) => (
        <p key={m}>{m}</p>
      ))}
    </section>
  );
  const learn = (i) => {
    setCourse("DSA");
    setLecturePart(0);
    U(i);
    I(null);
    go("Learn");
  };
  const note = (op, id, name) => {
    let value = s[op === "note" ? "notes" : "mistakes"][id] || "";
    return (
      <form
        key={op + id + value}
        onSubmit={(e) => {
          e.preventDefault();
          api(op, { id, value: new FormData(e.currentTarget).get("value") });
        }}
      >
        <label>
          {name}
          <textarea
            name="value"
            maxLength={9000}
            rows={3}
            defaultValue={value}
          />
        </label>
        <button>Save {name.toLowerCase()}</button>
      </form>
    );
  };
  const practice = Array.from(problems.values()).filter(
    (x) => x.p === c.platform && x.t === topic,
  );
  const showProblem = (x) => {
    backTo(page);
    I(x);
    U(x.t);
    go("Problem");
  };
  const link = (x) => (
    <button className="bare" key={x.id} onClick={() => showProblem(x)}>
      {x.title} · {x.difficulty}
    </button>
  );
  const outline =
    ((!active && step === 6) ||
      (editing && step === 6) ||
      page === "Roadmap") &&
    (() => {
      const days = plan(
        { ...s, config: c },
        start,
        Math.max(
          0,
          Math.min(
            1096,
            1 + (Date.parse(horizon(c)) - Date.parse(start)) / 86400000,
          ),
        ),
      );
      return (
        <section className="milestones">
          <h2>Weekly milestones</h2>
          <p>
            Projected from your current pace and available study days. Each week
            adapts to your progress.
          </p>
          {Array.from({ length: Math.ceil(days.length / 7) }, (_, i) => {
            const week = days.slice(7 * i, 7 * i + 7),
              work = week.flatMap((d) => d.items),
              ids = Array.from(new Set(work.map((x) => x.t)));
            return (
              <div className="row" key={i}>
                <b>Week {i + 1}</b>
                <span className="grow">
                  <b>
                    {ids.map((n) => topics[n][0]).join(" · ") ||
                      "No scheduled work"}
                  </b>
                  <br />
                  <small>
                    {fmt(week[0].date)} – {fmt(week.at(-1).date)}
                  </small>
                </span>
                <small>
                  {work.filter((x) => problems.has(x.id)).length} problems ·{" "}
                  {sum(work)} min
                </small>
              </div>
            );
          })}
        </section>
      );
    })();
  const propose = (patch) => {
    C({ ...current, ...patch });
    go("Review changes");
  };
  const savePlan = async () => {
    if (await api("plan", { config: c })) {
      F(null);
      notify("Plan updated", () => api("undo"));
      window.history.replaceState(null, "", "#today");
      P("Today");
      window.scrollTo(0, 0);
    }
  };
  const changes = (
    <section>
      <h2>Adjust future days</h2>
      <p>Today stays locked. Changes begin {fmt(start)}.</p>
      {hours}
      {deadline}
      <p>Rest days</p>
      {off}
      <label>
        Topic
        <select value={topic} onChange={(e) => U(+e.target.value)}>
          {topics.map((x, i) => (
            <option key={i} value={i}>
              {x[0]}
            </option>
          ))}
        </select>
      </label>
      <div className="wrap">
        <button onClick={() => propose({ breaks: [...current.breaks, start] })}>
          Rest tomorrow
        </button>
        <button
          onClick={() =>
            propose({ focus: -1, skip: [...new Set([...current.skip, topic])] })
          }
        >
          Skip topic
        </button>
        <button
          onClick={() =>
            propose({ focus: topic, repeat: (current.repeat || 0) + 1 })
          }
        >
          Repeat topic
        </button>
        <button className="primary" onClick={() => go("Review changes")}>
          Preview schedule
        </button>
      </div>
    </section>
  );
  const oldWeek = active && page === "Review changes" ? plan(s, start, 7) : [];
  const compare = active && page === "Review changes" && (
    <>
      <section>
        <h2>From {fmt(start)}</h2>
        {[
          "platform",
          "kind",
          "target",
          "track",
          "lang",
          "spoken",
          "contest",
        ].map(
          (k, i) =>
            current[k] !== c[k] && (
              <p key={k}>
                {
                  [
                    "Platform",
                    "Target type",
                    "Target",
                    "Goal",
                    "Code",
                    "Lectures",
                    "Contest",
                  ][i]
                }{" "}
                · {current[k] || "Unset"} → {c[k]}
              </p>
            ),
        )}
        {JSON.stringify(current.strengths) !== JSON.stringify(c.strengths) && (
          <p>
            Skills covered ·{" "}
            {c.strengths?.map((i) => topics[i][0]).join(", ") ||
              "Start with the basics"}
          </p>
        )}
        {c.breaks.map(
          (d) => !current.breaks.includes(d) && <p key={d}>Rest on {fmt(d)}</p>,
        )}
        {current.breaks.map(
          (d) => !c.breaks.includes(d) && <p key={d}>Study on {fmt(d)}</p>,
        )}
        {current.resources.length > 0 && !c.resources.length && (
          <p>Restore the JotSpace curriculum and playlist.</p>
        )}
        {JSON.stringify(current.stars) !== JSON.stringify(c.stars) && (
          <p>
            Practice pace · {c.stars?.filter((n) => n === 1).length} beginner,{" "}
            {c.stars?.filter((n) => n === 2).length} intermediate,{" "}
            {c.stars?.filter((n) => n === 3).length} advanced
          </p>
        )}
        {JSON.stringify(current.ratings) !== JSON.stringify(c.ratings) && (
          <p>
            Starting ratings · Codeforces {c.ratings?.Codeforces ?? "—"} ·
            LeetCode {c.ratings?.LeetCode ?? "—"}
          </p>
        )}
        {c.resources.map((r) => (
          <p key={r.id}>
            {topics[r.id][0]} · {r.lectures.map((l) => l.title).join(" / ")} ·{" "}
            {r.references[0].title}
          </p>
        ))}
        {current.minutes !== c.minutes && (
          <p>
            {current.minutes} → {c.minutes} minutes per day
          </p>
        )}
        {current.deadline !== c.deadline && (
          <p>
            Deadline {current.deadline} → {c.deadline}
          </p>
        )}
        {current.focus !== c.focus && c.focus >= 0 && (
          <p>Focus on {topics[c.focus][0]}</p>
        )}
        {c.skip.map((i) => (
          <p key={i}>Skip {topics[i][0]}</p>
        ))}
        {c.off.join() !== current.off.join() && (
          <p>Rest days · {c.off.map((i) => days[i]).join(", ") || "None"}</p>
        )}
        {JSON.stringify(current.goals || []) !==
          JSON.stringify(c.goals || []) && (
          <>
            <h3>Additional goals</h3>
            {[
              ["Before", current],
              ["After", c],
            ].map(([name, v]) => (
              <div key={name}>
                <b>{name}</b>
                {v.goals?.length ? (
                  v.goals.map((g, i) => (
                    <p key={i}>
                      {goalLabel(g)} · {g.platform} · {g.deadline}
                      {g.manual != null ? " · Current " + g.manual : ""}
                    </p>
                  ))
                ) : (
                  <p>None</p>
                )}
              </div>
            ))}
          </>
        )}
        {(JSON.stringify(current.goals || []) !==
          JSON.stringify(c.goals || []) ||
          current.deadline !== c.deadline ||
          current.target !== c.target ||
          c.minutes !== current.minutes) && <Workload s={s} c={c} />}
        <Diff before={oldWeek} after={future.slice(0, 7)} fmt={fmt} />
        <div className="actions">
          <button
            onClick={() => {
              C(current);
              go("Roadmap");
            }}
          >
            Cancel
          </button>
          <button
            disabled={
              c.minutes < 30 ||
              c.minutes > 720 ||
              horizon(c) < start ||
              c.deadline > add(today, 1095) ||
              !!busy
            }
            className="primary"
            onClick={savePlan}
          >
            Apply changes
          </button>
        </div>
      </section>
    </>
  );
  const completed = history.filter((x) => problems.has(x.id)),
    weekly = s.days.slice(-7).flatMap((x) => x.items),
    hit = weekly.filter((x) => x.done),
    rate =
      hit.filter((x) => problems.has(x.id)).length /
      Math.max(1, s.days.slice(-7).filter((d) => d.items.length).length);
  const trend = profile.history?.slice(-6) || [],
    weeksLeft = Math.max(
      0,
      (Date.parse(c.deadline) - Date.parse(today)) / 604800000,
    ),
    ratingEstimate =
      trend.length < 2
        ? null
        : Math.round(
            trend.at(-1)[1] +
              (trend.at(-1)[1] - trend[0][1]) *
                Math.min(
                  1,
                  weeksLeft /
                    Math.max(
                      1,
                      (Date.parse(trend.at(-1)[0]) - Date.parse(trend[0][0])) /
                        604800000,
                    ),
                ),
          );
  const weeklyReview = (
    <section>
      <h2>Weekly review</h2>
      <p>
        {hit.length} of {weekly.length} items completed in the last seven days.{" "}
        {hit.reduce((n, x) => n + (x.spent ?? x.min), 0)} minutes logged.
      </p>
      {weak[0].hard ? (
        <button
          onClick={() =>
            propose({ focus: weak[0].i, repeat: (c.repeat || 0) + 1 })
          }
        >
          Review {topics[weak[0].i][0]}
        </button>
      ) : (
        <button
          onClick={() =>
            propose({
              minutes: Math.max(
                30,
                Math.min(
                  720,
                  c.minutes + (hit.length < weekly.length ? -15 : 15),
                ),
              ),
            })
          }
        >
          Preview a {hit.length < weekly.length ? "lighter" : "longer"} session
        </button>
      )}
    </section>
  );
  function rebuild() {
    const base = s.config;
    C({
      ...base,
      lang: base.spoken ? base.lang : "C++",
      track: base.track || tracks[0],
      spoken: base.spoken || "English",
      order: base.order.length
        ? base.order
        : trackOrder[base.platform === "Codeforces" ? 2 : 0],
      strengths:
        base.strengths || Array.from({ length: base.level }, (_, i) => i),
      level: 0,
      skip: [],
      resources: [],
      preferred: [],
      focus: -1,
      deadline: base.deadline <= today ? add(today, 90) : base.deadline,
    });
    S(0);
    edit(true);
    M(false);
    window.scrollTo(0, 0);
  }
  const settings = (
    <div className="desk thirds">
      <div className="rail">
        <section className="rebuild">
          <h2>Rebuild your plan</h2>
          <p>
            Choose a new preparation goal, platform, pace and starting point.
            Past results and today’s tasks stay locked. This replaces custom
            topic skips and AI recommendations after you review.
          </p>
          <button onClick={rebuild}>
            Rebuild plan <ArrowRight />
          </button>
        </section>
        <Preferences
          s={s}
          c={current}
          propose={propose}
          key={s.versions.length}
        />
      </div>
      <div className="rail">
        <section>
          <h2>Connections</h2>
          {setup}
          <button className="primary" onClick={saveSetup}>
            Save connections
          </button>
          {s.hasKey && (
            <button onClick={() => api("setup", { names, key: "" })}>
              Remove key
            </button>
          )}
          <p>
            Only public profile data is read. LeetCode matching covers recent
            accepted submissions. Your key is saved in a local file and sent
            only to OpenAI.
          </p>
          <label>
            Time zone
            <select
              value={s.zone}
              onChange={(e) => api("zone", { zone: e.target.value })}
            >
              {Array.from(
                new Set([
                  "Asia/Kolkata",
                  "UTC",
                  ...Intl.supportedValuesOf("timeZone"),
                ]),
              ).map((z) => (
                <option key={z}>{z}</option>
              ))}
            </select>
          </label>
        </section>
        {profiles}
        {platforms.map((p) => (
          <details key={p} className="panel">
            <summary>Enter {p} totals</summary>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                let f = new FormData(e.currentTarget);
                api("manual", {
                  platform: p,
                  count: Number(f.get("count")),
                  rating: Number(f.get("rating")),
                });
              }}
            >
              <label>
                Solved
                <input
                  name="count"
                  type="number"
                  required
                  min="0"
                  defaultValue={stats(s, p).count}
                />
              </label>
              <label>
                Rating
                <input
                  name="rating"
                  type="number"
                  required
                  min="0"
                  defaultValue={stats(s, p).rating}
                />
              </label>
              <button>Save totals</button>
            </form>
          </details>
        ))}
      </div>
      <div className="rail">
        <DesktopUpdates inline />
        <section>
          <h2>Workspace</h2>
          <div className="wrap">
            {["Regular", "Compact"].map((x) => (
              <button
                key={x}
                aria-pressed={density === x}
                onClick={() => {
                  dense(x);
                  localStorage.density = x;
                }}
              >
                {x}
              </button>
            ))}
          </div>
          <p>Adjust spacing for lists and panels on this browser.</p>
          <button onClick={() => go("Goals")}>Manage goals</button>
        </section>
        <section>
          <h2>Data & reminders</h2>
          <button onClick={() => download("jotspace.json", JSON.stringify(s))}>
            Export backup
          </button>
          <button onClick={() => calendar([s.days.at(-1), ...future])}>
            Calendar file
          </button>
          <label>
            Restore a backup
            <input
              type="file"
              accept=".json"
              onChange={async (e) => {
                try {
                  const data = JSON.parse(await e.target.files[0].text());
                  if (confirm("Replace all study data with this backup?"))
                    await api("import", { data });
                } catch {
                  E("Invalid backup file.");
                }
              }}
            />
          </label>
          <button
            onClick={async () => {
              if (
                confirm(
                  "Delete all saved plans, history, notes and the API key? Export a backup first.",
                )
              ) {
                if (await api("reset")) location.reload();
              }
            }}
          >
            Reset all data
          </button>
        </section>
      </div>
    </div>
  );
  const path = learningOrder(c).filter(
    (i) => i >= c.level && !c.skip.includes(i) && !c.strengths?.includes(i),
  );
  const nextLesson = path[(path.indexOf(topic) + 1) % path.length] ?? 0;
  const learnPage = (
    <LearnDesk
      {...{
        s,
        c,
        topic,
        learn,
        path,
        nextLesson,
        practice,
        link,
        note,
        go,
        tick,
      }}
      lecturePart={lecturePart}
      video={<Lecture i={topic} c={c} part={lecturePart} material={material} />}
    />
  );

  const tomorrow = future.find((d) => d.items.length);
  const upNext = (
    <section>
      <h2>Next study day</h2>
      {(() => {
        const d = future.find((d) => d.items.length);
        return d ? (
          <>
            <p>
              {fmt(d.date)} · {sum(d.items)} min
            </p>
            {d.items.map((x) => (
              <div key={x.id} className="miniDay">
                <b>{x.title}</b>
                <small>{x.min}m</small>
              </div>
            ))}
          </>
        ) : (
          <p>No scheduled work in the next fortnight.</p>
        );
      })()}
      <button onClick={() => go("Roadmap")}>View roadmap</button>
    </section>
  );
  Object.assign(screens, {
    Today: (
      <div className="desk todayDesk">
        <div className="rail">
          {session}
          {dailyLesson && (
            <section className="previewLesson">
              <div className="wrap">
                <h2 className="grow">{topics[dailyLesson.t][0]}</h2>
                <button onClick={() => learn(dailyLesson.t)}>
                  Open lesson <ArrowRight />
                </button>
              </div>
              <Theory key={dailyLesson.t} topic={dailyLesson.t} />
            </section>
          )}
        </div>
        <div className="rail">
          <Focus />
          <section>{note("note", "day" + today, "Daily notes")}</section>
          <section className="nextCompact">
            <details>
              <summary>
                Next study day{" "}
                <small>
                  {tomorrow
                    ? fmt(tomorrow.date) + " · " + sum(tomorrow.items) + " min"
                    : "Unscheduled"}
                </small>
              </summary>
              {tomorrow?.items.map((x) => (
                <div className="miniDay" key={x.id}>
                  <b>{x.title}</b>
                  <small>{x.min}m</small>
                </div>
              ))}
              <button onClick={() => go("Roadmap")}>View roadmap</button>
            </details>
          </section>
          <HistoryBars s={s} />
        </div>
      </div>
    ),
    Home: (
      <div className="desk homeDesk">
        <div className="rail">
          {session}
          <HistoryBars s={s} />
          {profiles}
        </div>
        <div className="rail">
          <section className="goal">
            <div className="wrap">
              <Target />
              <b>{c.track || "Current goal"}</b>
            </div>
            <p className="callout">
              <b>{phaseInfo(s).label}</b>
              <br />
              <small>{phaseInfo(s).detail}</small>
            </p>
            <GoalList
              s={s}
              c={c}
              onManual={(index, manual) => api("goalManual", { index, manual })}
            />
            <button onClick={() => go("Roadmap")}>
              Open calendar <ArrowRight />
            </button>
          </section>
          <section>
            <h3>Up this week</h3>
            {future.slice(0, 5).map((d) => (
              <div className="miniDay" key={d.date}>
                <small>{fmt(d.date)}</small>
                <b>
                  {d.items.length
                    ? (topics[
                        d.items.find((x) => !x.id.startsWith("review-"))?.t
                      ]?.[0] ?? "Revision")
                    : "Rest"}
                </b>
              </div>
            ))}
          </section>
          <Expand title={<b>How much should I practice?</b>}>
            <Workload s={s} c={c} />
            <button onClick={() => go("Practice")}>
              Browse practice <ArrowRight />
            </button>
          </Expand>
          <section>
            <h2>Upcoming contests</h2>
            {eventsList(events.slice(0, 3))}
          </section>
        </div>
      </div>
    ),
    Practice: <Practice s={s} api={api} show={showProblem} notify={notify} />,
    Learn: (
      <>
        <div className="courseBar">
          <div className="wrap">
            {["DSA", "Languages"].map((n) => (
              <button
                key={n}
                aria-pressed={n === course}
                onClick={() => go(n === "Languages" ? "Languages" : "Learn")}
              >
                {n}
              </button>
            ))}
          </div>
          {course === "DSA" && (
            <details className="courseAI">
              <summary>
                {c.resources.length ? "AI resources" : "JotSpace curriculum"}
              </summary>
              <p>
                Default lessons use one playlist and built-in theory. AI can
                suggest alternate resources and a revised sequence.
              </p>
              {c.resources.length > 0 && (
                <button
                  onClick={() =>
                    propose({
                      resources: [],
                      preferred: [],
                      order: trackOrder[Math.max(0, tracks.indexOf(c.track))],
                    })
                  }
                >
                  Reset to default
                </button>
              )}
              {s.hasKey ? (
                <>
                  <p>
                    Requests send plan context and history to OpenAI. API and
                    web search charges apply.
                  </p>
                  <button disabled={!!busy} onClick={() => ask("personalize")}>
                    Request AI proposal
                  </button>
                  {draft?.resources && (
                    <button onClick={() => propose(draft)}>
                      Review AI lessons
                    </button>
                  )}
                </>
              ) : (
                <button onClick={() => go("Settings")}>
                  Connect an API key
                </button>
              )}
            </details>
          )}
        </div>
        {course === "DSA" ? (
          learnPage
        ) : (
          <Foundations c={c} s={s} api={api} initial={langDrill} tick={tick} />
        )}
      </>
    ),
    Settings: settings,
    "Review changes": compare,
    Problem:
      problem &&
      (() => {
        const alreadySolved =
          s.independent?.[problem.id] ||
          s.profiles[problem.p]?.solves?.[problem.id] ||
          s.days.some((d) =>
            d.items.some((i) => i.id === problem.id && i.done),
          );
        const tagBlind =
          !alreadySolved &&
          revealProblem !== problem.id &&
          (item?.blind || item?.timed || phaseInfo(s).phase === 3);
        return (
          <div className="desk halves">
            <section>
              {screens.Problem}
              <p>
                {problem.difficulty} ·{" "}
                {tagBlind
                  ? "Topic hidden (contest mode)"
                  : topics[problem.t][0]}
              </p>
              {item?.timed && (
                <p className="callout">
                  Timed round · Try for {item.min} minutes before checking a
                  hint. Log the outcome, then revisit any missed approach.
                </p>
              )}
              <LogPractice
                key={problem.id}
                x={problem}
                s={s}
                api={api}
                notify={notify}
              />
              <button onClick={() => go(returnTo)}>Return to {returnTo}</button>
            </section>
            <section>
              <h3>Hint ladder</h3>
              {tagBlind ? (
                <div className="callout">
                  <p>
                    <b>Tag-blind practice (45-minute struggle rule):</b> In real
                    contests no one tells you the algorithm tag. Spend serious
                    unaided thought writing observations on paper before
                    revealing the topic or hints.
                  </p>
                  <button onClick={() => setRevealProblem(problem.id)}>
                    Reveal topic &amp; hints
                  </button>
                </div>
              ) : (
                hints(problem)
              )}
              {note("note", problem.id, "Notes")}
              {note("mistake", problem.id, "Mistake log")}
            </section>
          </div>
        );
      })(),
    Roadmap: (
      <div className="desk mapDesk">
        <StudyCalendar s={s} c={current} open={open} propose={propose} />
        <div className="rail">
          <details className="panel">
            <summary>Weekly milestones</summary>
            {outline}
          </details>
          <details className="panel" id="adjust">
            <summary>Adjust schedule</summary>
            {changes}
          </details>
          <section>
            <h2>Plan history</h2>
            {s.versions.map((v, i) => (
              <div className="row" key={i}>
                Version {i + 1} · {v.date} · {v.after.minutes} min ·{" "}
                {v.after.deadline}
                {v.before && (
                  <button
                    onClick={() => {
                      C(v.before);
                      go("Review changes");
                    }}
                  >
                    Undo v{i + 1}
                  </button>
                )}
              </div>
            ))}
          </section>
        </div>
      </div>
    ),
    Revision: (
      <div className="desk thirds">
        <Recall {...{ s, c, start, link }} />
        <section>
          <h2>Mistake log</h2>
          {Object.keys(s.mistakes).length === 0 && (
            <p>Open a problem to record what went wrong.</p>
          )}
          {Object.entries(s.mistakes).map(
            ([id, v]) =>
              problems.has(id) && (
                <div key={id}>
                  {link(problems.get(id))}
                  <p>{String(v)}</p>
                </div>
              ),
          )}
        </section>
        <div className="rail">
          <section>
            <h2>Language revision</h2>
            {(() => {
              const saved = Object.entries(s.notes || {})
                .filter(([k, v]) => k.startsWith("retry-language-") && v)
                .map(([k, diff]) => {
                  const parts = k.split("-");
                  const lIdx = Number(parts[2]),
                    uIdx = Number(parts[3]);
                  const lang = languages[lIdx];
                  return lang && uIdx >= 0 && uIdx < 11
                    ? { key: k, lang, i: uIdx, diff: String(diff) }
                    : null;
                })
                .filter(Boolean);
              return saved.length ? (
                saved.map((d: any) => (
                  <button
                    key={d.key}
                    className="pathBtn"
                    onClick={() => {
                      setLangDrill({
                        lang: d.lang,
                        i: d.i,
                        diff: d.diff,
                        ts: Date.now(),
                      });
                      go("Languages");
                    }}
                  >
                    {d.lang} · {langUnit(d.lang, d.i)[0]} · {d.diff}
                  </button>
                ))
              ) : (
                <p>
                  Save a language drill under Learn → Languages to review it
                  here.
                </p>
              );
            })()}
          </section>
          <section>
            <h2>Retry with less help</h2>
            <p>Topics where you needed a hint or marked a problem hard.</p>
            {weak
              .filter((x) => x.hard)
              .map((w) => (
                <button key={w.i} onClick={() => learn(w.i)}>
                  {topics[w.i][0]} · {w.hard}
                </button>
              ))}
            {!weak.some((x) => x.hard) && (
              <p>No difficult attempts logged yet.</p>
            )}
          </section>
          {weeklyReview}
        </div>
      </div>
    ),
    Contests: (
      <div className="desk thirds">
        <div className="rail">
          <section>
            <div className="wrap">
              <h2 className="grow">My contests</h2>
              <button onClick={() => go("Goals")}>Manage goals</button>
            </div>
            {allGoals(c).some((g) => g.kind === "Contest") ? (
              <GoalList s={s} c={c} contests />
            ) : (
              <p>Add the rounds you’re preparing for to see them here.</p>
            )}
          </section>
          <section>
            {refresh}
            <p>Times shown in {s.zone}</p>
            {eventsList(events)}
          </section>
        </div>
        <section>
          <h2>Virtual practice</h2>
          {(() => {
            const vTask = day.find((x) => x.id.startsWith("virtual-"));
            return vTask ? (
              <p className="callout">
                <b>Today’s scheduled virtual contest · {vTask.min} min</b>{" "}
                <button onClick={() => tick(vTask, { done: !vTask.done })}>
                  {vTask.done ? "Completed ✓" : "Mark complete"}
                </button>
              </p>
            ) : null;
          })()}
          <p>
            Open a previous round and select virtual participation on
            Codeforces.
          </p>
          {eventsList(
            s.contests
              .filter(
                (x) => x.time < Date.now() - 86400000 && x.p === "Codeforces",
              )
              .slice(0, 6),
            true,
          )}
        </section>
        <Upsolving s={s} api={api} link={link} />
      </div>
    ),
    Progress: (
      <div className="desk thirds">
        <div className="rail">
          <HistoryBars s={s} />
          {c.goals?.length > 0 && (
            <section>
              <h2>My goals</h2>
              <GoalList
                s={s}
                c={c}
                onManual={(index, manual) =>
                  api("goalManual", { index, manual })
                }
              />
            </section>
          )}
          <section>
            <h2>
              {profile.count} solved on {c.platform}
            </h2>
            <p>
              {streak(day.some((x) => x.done) ? s.days : past)} day streak ·{" "}
              {mean(scores)} / 5 consistency
            </p>
            <h3>Forecast · estimate</h3>
            <p>
              {c.kind === "Problems"
                ? completed.length
                  ? profile.count +
                    Math.round(capacity * rate) +
                    " solves at your recent pace"
                  : "Complete a problem to begin estimating your pace."
                : c.kind !== "Rating"
                  ? "Use the study calendar to track your pace."
                  : ratingEstimate !== null
                    ? "Estimated rating " +
                      ratingEstimate +
                      " from your recent contest trend, capped at one more comparable period. No rating is guaranteed."
                    : "More contests needed to estimate a trend."}{" "}
              · {goalLabel(c)}
            </p>
          </section>
          {weeklyReview}
        </div>
        <section>
          <h2>Mastery map</h2>
          <p>
            Unaided solves out of logged problems. Hard or assisted attempts
            appear first.
          </p>
          {weak.map((w) => (
            <div key={w.i} className="row">
              <button className="bare grow" onClick={() => learn(w.i)}>
                {topics[w.i][0]}
              </button>
              <span
                className="masteryDots"
                role="img"
                aria-label={w.n + " unaided solves"}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <i key={n} className={n <= w.n ? "earned" : ""} />
                ))}
              </span>
              <span>
                {w.n} / {w.total} · {w.hard} to retry
              </span>
            </div>
          ))}
        </section>
        <div className="rail">
          {profiles}
          {platforms.map((p) => (
            <details className="panel" key={p}>
              <summary>{p} rating history</summary>
              {stats(s, p).history?.length ? (
                stats(s, p)
                  .history.slice()
                  .reverse()
                  .map(([d, n], i) => (
                    <div className="row" key={i}>
                      {d} · {n}
                    </div>
                  ))
              ) : (
                <p>Sync a rated account or enter totals in Settings.</p>
              )}
            </details>
          ))}
        </div>
      </div>
    ),
    Coach: (
      <div className="desk thirds">
        <div className="rail">
          <section>
            <h2>What to do next</h2>
            <p>
              {next
                ? next.title + " · " + next.min + " min"
                : "Today’s scheduled work is clear."}
            </p>
            <button
              className="primary"
              onClick={() => (next ? open(next) : go("Practice"))}
            >
              {next ? "Resume task" : "Explore practice"}
            </button>
          </section>
          {weeklyReview}
        </div>
        {coach}
        <div className="rail">
          <section>
            <h2>Adjust your pace</h2>
            <p>
              Your daily budget is {c.minutes} minutes. Preview how a change
              would affect your week.
            </p>
            <div className="wrap">
              {[-15, 15].map((n) => (
                <button
                  key={n}
                  disabled={c.minutes + n < 30 || c.minutes + n > 720}
                  onClick={() => propose({ minutes: c.minutes + n })}
                >
                  {n > 0 ? "+" : ""}
                  {n} min
                </button>
              ))}
            </div>
          </section>
          {upNext}
        </div>
      </div>
    ),
  });

  return (
    <>
      <header className={active ? "signed" : ""}>
        {brand}
        <DesktopUpdates />
        <div className="grow" />
        {active && !editing && <Tools {...{ s, day, go, learn, pages }} />}
        {active && !editing && (
          <button className="languageBar" onClick={() => go("Settings")}>
            <CodeXml />
            {s.config.lang} <span>· {s.config.spoken || "English"}</span>
          </button>
        )}
        <select
          aria-label="Color palette"
          className="palettePick"
          value={theme}
          onChange={(e) => T(e.target.value)}
        >
          {palettes.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <button
          className="rating"
          aria-label={"Consistency · " + mean(scores) + " out of 5"}
          onClick={(e) => {
            G(e.clientX + "px " + e.clientY + "px");
            D("Consistency");
          }}
        >
          <Star />
          {mean(scores)} / 5
        </button>
        {active && !editing && (
          <button
            className="mobile"
            aria-label="Menu"
            aria-expanded={menu}
            onClick={() => M(!menu)}
          >
            <Menu />
          </button>
        )}
      </header>
      {!online && (
        <div role="status" className="offline">
          Offline · Local work is saved. Sync, videos and coaching need
          internet.
        </div>
      )}
      {busy && (
        <div className="status" role="status">
          {busy}
        </div>
      )}
      {err && (
        <div role="alert" className="status">
          {err}
          <button onClick={() => E("")}>Dismiss</button>
        </div>
      )}
      {!active || editing ? (
        <Journey
          {...{
            s,
            c,
            change,
            step,
            S,
            api,
            busy,
            setup,
            saveSetup,
            hours,
            deadline,
            off,

            outline,
            editing,
          }}
          cancel={() => go("Settings")}
          review={() => go("Review changes")}
        />
      ) : (
        <div className="shell" data-density={density}>
          <nav className={menu ? "shown" : ""}>
            <small>Workspace</small>
            {pages.map((p, i) => {
              let Icon = icons[i];
              return (
                <button
                  aria-current={page === p ? "page" : undefined}
                  key={p}
                  onClick={() => {
                    if (p === "Learn") U(next?.t || 0);
                    go(p);
                  }}
                >
                  <Icon />
                  {p}
                </button>
              );
            })}
          </nav>
          <main
            data-screen={page}
            data-reading={page === "Learn" && reading}
            className={
              page === "Roadmap" || page === "Home" || page === "Practice"
                ? "full"
                : ""
            }
          >
            <div className="titleRow">
              <div className="grow">
                <h1>{page === "Home" ? "Study overview" : page}</h1>
                <p>
                  {
                    {
                      Goals:
                        "Choose the milestones you want to track together.",
                      Home: fmt(today) + " · " + (c.track || c.platform),
                      Today: fmt(today) + " · " + sum(day) + " min planned",
                      Roadmap:
                        c.platform +
                        " · " +
                        goalLabel(c) +
                        " by " +
                        fmt(c.deadline),
                      Practice:
                        "Find your next problem or build a personal queue.",
                      Learn: "Study a language or follow your DSA path.",
                      Progress: "Your practice history and next steps",
                      Revision: "Recall and revisit past mistakes",
                      Contests: "Live rounds, virtual practice and upsolving",
                      Coach: "Personal advice and plan changes",
                      Settings: "Languages, study preferences and connections",
                    }[page]
                  }
                </p>
              </div>
              {page === "Roadmap" && (
                <button
                  onClick={() => {
                    const el =
                      document.querySelector<HTMLDetailsElement>("#adjust");
                    el.open = true;
                    el.scrollIntoView({ block: "start" });
                  }}
                >
                  <SlidersHorizontal />
                  Adjust plan
                </button>
              )}
              {page === "Learn" && (
                <button
                  className="readingToggle"
                  aria-pressed={reading}
                  onClick={() => setReading(!reading)}
                >
                  {reading ? <Minimize2 /> : <Maximize2 />}
                  {reading ? "Show panels" : "Reading mode"}
                </button>
              )}
              {page === "Home" && (
                <button onClick={() => go("Goals")}>
                  <SlidersHorizontal />
                  Edit goals
                </button>
              )}
            </div>
            {active && !s.config.spoken && page === "Home" && (
              <button className="upgrade" onClick={rebuild}>
                <Languages />
                Change goal, pace or languages <ChevronRight />
              </button>
            )}
            <div className="viewBody">
              {page === "Practice" ||
              (page === "Problem" && returnTo === "Practice") ? (
                <div hidden={page !== "Practice"}>{screens.Practice}</div>
              ) : null}
              {page !== "Practice" && (
                <React.Fragment key={page}>{screens[page]}</React.Fragment>
              )}
            </div>
          </main>
        </div>
      )}
      <UndoNotice notice={notice} clear={() => setNotice(null)} />
      {dialog && (
        <dialog
          aria-label="Consistency"
          style={{ transformOrigin: origin }}
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => D("")}
        >
          <button onClick={() => D("")} aria-label="Close">
            <X />
          </button>
          <h2>{dialog}</h2>
          {[7, 30].map((n) => (
            <p key={n}>
              {n} days ·{" "}
              {mean(
                past
                  .slice(-n)
                  .filter((d) => d.items.length)
                  .map((d) => score(d.items)),
              )}
            </p>
          ))}
          <h3>Daily scores</h3>
          {!past.length && <p>The first score appears after today ends.</p>}
          <div className="calendar">
            {past.map((d) => (
              <div key={d.date}>
                <small>{fmt(d.date)}</small>
                <br />
                {score(d.items)?.toFixed(1) ?? "Rest"}
              </div>
            ))}
          </div>
        </dialog>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
);
