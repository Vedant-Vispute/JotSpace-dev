import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  BriefcaseBusiness,
  GraduationCap,
  Trophy,
  BookOpen,
  Check,
  ArrowLeft,
  ArrowRight,
  CodeXml,
  CalendarDays,
  Languages,
  Flag,
  Clock3,
  ChevronRight,
  Shapes,
  Settings2,
  Route,
} from "lucide-react";
import { languages, spoken, tracks, trackOrder } from "./languages.ts";
import { topics, templates } from "./topics.ts";
import { add, stats } from "./engine.ts";
import { StudyCalendar } from "./Calendar.tsx";

export function StackArt({ symbol = "</>" }) {
  return (
    <svg className="art" aria-hidden="true" viewBox="0 0 420 260">
      <defs>
        <linearGradient id="top" x2="1" y2="1">
          <stop stopColor="#91a6ff" />
          <stop offset="1" stopColor="#3645e2" />
        </linearGradient>
        <linearGradient id="face">
          <stop stopColor="#2831b8" />
          <stop offset=".5" stopColor="#4e5cf9" />
          <stop offset="1" stopColor="#202897" />
        </linearGradient>
        <pattern id="grid" width="48" height="24" patternUnits="userSpaceOnUse">
          <path
            d="M0 0L48 24M48 0L0 24"
            stroke="#8493ee"
            strokeWidth=".7"
            opacity=".34"
          />
        </pattern>
      </defs>
      <rect width="420" height="260" fill="url(#grid)" />
      <g stroke="#6874ed" strokeWidth="2" fill="none">
        <path
          d="M0 192L86 149L177 195L275 146L348 182L420 146M0 72L72 108L180 54L290 109L420 44"
          strokeDasharray="5 4"
        />
      </g>
      {[
        [70, 107, 0.26],
        [345, 184, 0.3],
        [214, 181, 1.03],
        [214, 140, 1.03],
        [214, 98, 1.03],
      ].map(([x, y, z], i) => (
        <g
          key={i}
          transform={"translate(" + x + " " + y + ") scale(" + z + ")"}
        >
          <path
            d="M-99 0V15Q-99 20 -90 24L-11 64Q0 69 11 64L90 24Q99 20 99 15V0Z"
            fill={i === 3 ? "#9aa8f9" : "url(#face)"}
          />
          <path
            d="M-93 -6L-11 -47Q0 -52 11 -47L93 -6Q105 0 93 6L11 47Q0 52 -11 47L-93 6Q-105 0 -93 -6Z"
            stroke="#e3e9ff"
            strokeWidth="1.6"
            fill={
              i === 3
                ? "#e6edff"
                : i === 0
                  ? "#6ce4bf"
                  : i === 1
                    ? "#ffd06b"
                    : "url(#top)"
            }
          />
        </g>
      ))}
      <text
        x="0"
        y="14"
        transform="matrix(.92 .46 -.86 .43 214 98)"
        textAnchor="middle"
        fontSize="50"
        fontWeight="900"
        fill="white"
      >
        {symbol}
      </text>
      {[
        [92, 48],
        [307, 52],
        [104, 207],
        [359, 110],
      ].map(([x, y], i) => (
        <path
          key={x}
          transform={"translate(" + x + " " + y + ")"}
          d="M0 -11Q1 -1 10 0Q1 1 0 11Q-1 1 -10 0Q-1 -1 0 -11"
          fill={i % 2 ? "#575dee" : "#e69925"}
        />
      ))}
    </svg>
  );
}
const trackHelp = [
  "Build from core topics to placement problems.",
  "Refresh patterns and revisit weak topics.",
  "Work towards rated rounds and upsolving.",
  "Start with syntax, loops and your first solve.",
];
const skills = [
  "Write loops and functions",
  "Traverse an array and find its maximum",
  "Count frequencies with a map",
  "Find a pair with two pointers",
  "Implement binary search",
  "Match brackets with a stack",
  "Traverse a tree",
  "Use BFS or DFS on a graph",
  "Write a DP recurrence",
  "Justify a greedy choice",
  "Sort an array using a comparator",
  "Reverse a linked list",
  "Use a priority queue",
  "Generate subsets recursively",
  "Maintain a sliding window",
];
const icon = [GraduationCap, BriefcaseBusiness, Trophy, BookOpen];
const descriptions = [
  "C++17 · STL",
  "Java · Collections",
  "Python 3",
  "Modern JavaScript",
];
export const routeFor = (c) =>
  c.order.length ? c.order : templates[Number(c.platform === "Codeforces")];
export function TrackPicker({ c, change, editing = false }) {
  return (
    <div className="picks">
      {tracks.map((x, i) => {
        let Icon = icon[i];
        return (
          <button
            key={x}
            aria-pressed={c.track === x}
            onClick={() =>
              change({
                track: x,
                order: trackOrder[i],
                ...(editing
                  ? {}
                  : {
                      platform: i === 2 ? "Codeforces" : "LeetCode",
                      kind: i === 2 ? "Rating" : "Problems",
                      target: [100, 50, 1200, 30][i],
                    }),
              })
            }
          >
            <span className={"mark k" + i}>
              <Icon />
            </span>
            <span>
              <b>{x}</b>
              <small>{trackHelp[i]}</small>
            </span>
            <i>{c.track === x && <Check />}</i>
          </button>
        );
      })}
    </div>
  );
}
export function Choices({ c, change, field, items, help = [] }) {
  return (
    <div className={"picks " + (items.length === 4 ? "two" : "")}>
      {items.map((v, i) => (
        <button
          key={v}
          aria-pressed={c[field] === v}
          onClick={() => change({ [field]: v })}
        >
          <span>
            <b>{v}</b>
            {help[i] && <small>{help[i]}</small>}
          </span>
          <i>{c[field] === v && <Check />}</i>
        </button>
      ))}
    </div>
  );
}
export function Skills({ c, change }) {
  const list = c.strengths || [],
    next = routeFor(c).find((i) => !list.includes(i) && !c.skip.includes(i));
  return (
    <>
      <div className="skillGrid">
        {skills.map((x, i) => (
          <button
            key={x}
            aria-pressed={list.includes(i)}
            disabled={
              !list.includes(i) &&
              next === i &&
              list.length + c.skip.length >= topics.length - 1
            }
            onClick={() =>
              change({
                level: 0,
                strengths: list.includes(i)
                  ? list.filter((n) => n !== i)
                  : [...list, i],
              })
            }
          >
            <i>{list.includes(i) && <Check />}</i>
            {x}
          </button>
        ))}
      </div>
      <p className="callout">
        Recommended start · <b>{topics[next ?? 0][0]}</b>
      </p>
    </>
  );
}
export function Preferences({ c, propose }) {
  const [draft, set] = useState({
    ...c,
    lang: c.spoken ? c.lang : "C++",
    track: c.track || tracks[0],
    spoken: c.spoken || "English",
    strengths: c.strengths ?? Array.from({ length: c.level }, (_, i) => i),
  });
  const change = (x) => set((d) => ({ ...d, ...x }));
  return (
    <section className="prefs">
      <h2>Study preferences</h2>
      <p>
        Keep past sessions and today’s checklist. Update your examples, lectures
        and future path.
      </p>
      <h3>Programming language</h3>
      <Choices
        c={draft}
        change={change}
        field="lang"
        items={languages}
        help={descriptions}
      />
      <h3>Lecture language</h3>
      <Choices
        c={draft}
        change={change}
        field="spoken"
        items={spoken}
        help={[
          "English explanations",
          "Hindi with technical English",
          "Hindi and English together",
        ]}
      />
      <h3>Preparation goal</h3>
      <TrackPicker c={draft} change={change} editing />
      <h3>What can you solve without help?</h3>
      <p>Choose skills to skip during practice. All lessons stay available.</p>
      <Skills c={draft} change={change} />
      <button
        className="primary"
        onClick={() =>
          propose({
            ...draft,
            level: 0,
            focus: -1,
            resources:
              draft.spoken !== c.spoken || draft.lang !== c.lang
                ? []
                : draft.resources,
          })
        }
      >
        Review preferences <ArrowRight />
      </button>
    </section>
  );
}
const titles = [
  "What are you preparing for?",
  "Which platform tracks your goal?",
  "What would you like to reach?",
  "When do you want to get there?",
  "How long can you study each day?",
  "Which days are for rest?",
  "What do you code in?",
  "How do you like lectures explained?",
  "What can you solve without help?",
  "Try a quick check",
  "Connect your accounts",
  "Does this pace work?",
  "Your study calendar",
];
const sub = [
  "Choose a goal to shape the order of your topics.",
  "You can connect both accounts later.",
  "Use a total solved count or a contest rating.",
  "Pick an interview date, a contest or your own deadline.",
  "Choose a budget you can keep on a busy college day.",
  "Select days to leave free each week.",
  "We’ll use this for examples, templates and hints.",
  "This is separate from your programming language. Some teachers mix languages.",
  "Mark every skill you already have. Leave all blank to start with your first program.",
  "Optional. Try this without running code.",
  "Optional. Public handles help us avoid problems you’ve already solved.",
  "Review the workload before we schedule your sessions.",
  "Select a day to see its tasks. Your plan adapts as you check off work.",
];
const checks = [
  [
    "After adding 1, 2 and 3 to a total that starts at 0, what is the total?",
    ["3", "6", "7"],
    1,
    0,
  ],
  ["Which value occurs most often in [3, 1, 3, 2, 3]?", ["1", "2", "3"], 2, 1],
  [
    "Which structure lets you look up a frequency by value in constant time on average?",
    ["Hash map", "Stack", "Sorted list"],
    0,
    2,
  ],
  [
    "In a sorted array, the sum at the two ends is too small. Which pointer moves?",
    ["Left pointer advances", "Right pointer retreats", "Both move"],
    0,
    3,
  ],
  [
    "How many halvings take a search range from 1,024 candidates to one?",
    ["10", "32", "512"],
    0,
    4,
  ],
] as const;
export function Journey({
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
  need,
  capacity,
  short,
  required,
  outline,
  editing,
  cancel,
  review,
}) {
  const [answer, choose] = useState(-1),
    reduced = useReducedMotion();
  const diag =
    [...checks].reverse().find((a) => c.strengths.includes(a[3])) || checks[0];
  const profile = stats(s, c.platform),
    start = s.today;
  function navigate(n) {
    choose(-1);
    S(n);
    window.scrollTo(0, 0);
  }
  function forward() {
    if (step === 9 && answer >= 0 && answer !== diag[2])
      change({ strengths: c.strengths.filter((i) => i !== diag[3]) });
    if (step === 10) return saveSetup();
    if (step === 12 && editing) return review();
    if (step === 12)
      return api("plan", { config: c }, "Building your calendar…");
    navigate(step === 9 && editing ? 11 : step + 1);
  }
  const page = [
    <TrackPicker c={c} change={change} editing={editing} />,
    <Choices
      c={c}
      change={change}
      field="platform"
      items={["LeetCode", "Codeforces"]}
      help={[
        "Interview and placement practice",
        "Rated rounds and competitive programming",
      ]}
    />,
    <>
      <div className="wrap">
        {["Problems", "Rating"].map((k) => (
          <button
            key={k}
            aria-pressed={c.kind === k}
            onClick={() =>
              change({ kind: k, target: k === "Rating" ? 1200 : 100 })
            }
          >
            {k}
          </button>
        ))}
      </div>
      <label>
        Target {c.kind.toLowerCase()}
        <input
          type="number"
          min="1"
          max="10000"
          value={c.target || ""}
          onChange={(e) => change({ target: +e.target.value })}
        />
      </label>
    </>,
    <>
      <div className="wrap">
        {[30, 60, 90, 180].map((n) => (
          <button
            key={n}
            aria-pressed={c.deadline === add(start, n)}
            onClick={() => change({ deadline: add(start, n) })}
          >
            {n} days
          </button>
        ))}
      </div>
      {deadline}
    </>,
    <>
      <div className="wrap">
        {[30, 60, 90, 120].map((n) => (
          <button
            key={n}
            aria-pressed={c.minutes === n}
            onClick={() => change({ minutes: n })}
          >
            {n} min
          </button>
        ))}
      </div>
      {hours}
    </>,
    <>
      {off}
      <p>{7 - c.off.length} study days each week</p>
    </>,
    <Choices
      c={c}
      change={change}
      field="lang"
      items={languages}
      help={descriptions}
    />,
    <Choices
      c={c}
      change={change}
      field="spoken"
      items={spoken}
      help={[
        "English explanations",
        "Hindi with technical English",
        "A natural mix of Hindi and English",
      ]}
    />,
    <Skills c={c} change={change} />,
    <>
      <h3>{diag[0]}</h3>
      <div className="wrap">
        {diag[1].map((x, i) => (
          <button key={x} onClick={() => choose(i)} aria-pressed={answer === i}>
            {x}
          </button>
        ))}
      </div>
      {answer >= 0 && (
        <p>
          {answer === diag[2]
            ? "Correct. We’ll keep your selected starting point."
            : "The answer is " +
              diag[1][diag[2]] +
              ". We’ll include " +
              topics[diag[3]][0] +
              " in your practice."}
        </p>
      )}
    </>,
    setup,
    <>
      <h3>{short ? "You may need more time" : "Within your time budget"}</h3>
      <p>
        {profile.count} recorded solves · {capacity} study days ·{" "}
        {Math.floor((capacity * c.minutes) / 60)} hours available
      </p>
      <p>
        Allow about {Math.ceil(required / 60)} hours at{" "}
        {c.kind === "Problems"
          ? "50 minutes per new solve including review."
          : "20 hours per 100 rating points. This is a rough guide. A rating is never guaranteed."}
      </p>
      {s.messages?.map((x) => (
        <p key={x}>{x}</p>
      ))}
      {short && (
        <>
          {hours}
          {deadline}
          <button onClick={() => navigate(2)}>Lower target</button>
        </>
      )}
    </>,
    <>
      <StudyCalendar s={s} c={c} open={() => {}} preview />
      {outline}
    </>,
  ][step];
  const valid =
    c.minutes >= 30 &&
    c.minutes <= 720 &&
    Number.isInteger(c.minutes) &&
    c.target > 0 &&
    Number.isInteger(c.target) &&
    c.target <= 10000 &&
    c.deadline >= (editing ? add(start, 1) : start) &&
    c.deadline <= add(start, 1095);
  return (
    <main className={"journey " + (step === 12 ? "wide" : "")}>
      {step !== 12 && (
        <div className="blueprint">
          <StackArt
            symbol={
              [
                "</>",
                "{}",
                "++",
                "01",
                "//",
                "<>",
                "++",
                "{}",
                "[]",
                "?",
                "@",
                "✓",
              ][step]
            }
          />
          <div>
            <h2>{c.track}</h2>
            <p>
              {c.platform} · {c.target} {c.kind.toLowerCase()}
            </p>
            <div className="summaryLines">
              {[
                [CalendarDays, c.deadline],
                [Clock3, c.minutes + " minutes a day"],
                [CodeXml, c.lang],
                [Languages, c.spoken],
              ].map(([Icon, x]: any, i) => (
                <div key={i}>
                  <Icon />
                  {x}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      <article>
        {editing && (
          <div className="wrap">
            <button onClick={cancel} className="bare">
              Cancel rebuild
            </button>
            <small>Today and your history stay locked.</small>
          </div>
        )}
        <div className="stage">
          <span>
            Step {step + 1 - (editing && step > 10 ? 1 : 0)} of{" "}
            {editing ? 12 : 13}
          </span>
          <div>
            {titles.map((_, i) => (
              <i className={i <= step ? "on" : ""} key={i} />
            ))}
          </div>
        </div>
        <motion.div
          key={step}
          initial={reduced ? false : { opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.19 }}
        >
          <h1>{titles[step]}</h1>
          <p>{sub[step]}</p>
          {page}
        </motion.div>
        <div className="actions">
          {step > 0 && (
            <button
              onClick={() => navigate(editing && step === 11 ? 9 : step - 1)}
            >
              <ArrowLeft /> Back
            </button>
          )}
          <button
            className="primary"
            disabled={!!busy || (!valid && [2, 3, 4, 11, 12].includes(step))}
            onClick={forward}
          >
            {step === 12
              ? editing
                ? "Review changes"
                : "Start my plan"
              : step === 9 && answer === -1
                ? "Skip check"
                : step === 11
                  ? "Preview calendar"
                  : "Continue"}{" "}
            <ArrowRight />
          </button>
        </div>
        {step === 0 && !editing && (
          <label className="restore">
            Restore a backup
            <input
              type="file"
              accept=".json"
              onChange={async (e) => {
                try {
                  let data = JSON.parse(await e.target.files[0].text());
                  if (confirm("Restore backup?")) await api("import", { data });
                } catch {
                  alert("Invalid backup");
                }
              }}
            />
          </label>
        )}
      </article>
    </main>
  );
}
