import { Target } from "lucide-react";
import { Magnet, Workload } from "./Interactions";
import { goalLabel, addMonths, learningOrder } from "./engine.ts";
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
                ...(editing || c.track === x
                  ? {}
                  : {
                      platform: i === 2 ? "Codeforces" : "LeetCode",
                      kind: "Guided",
                      target: 0,
                      contest: "",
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
    next = learningOrder(c)[0];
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
  "What’s your goal?",
  "Set your study rhythm",
  "Choose your languages",
  "Bring in your history",
  "Where should we start?",
  "Your training plan",
];
const sub = [
  "Choose a path. You won’t need a problem count to get started.",
  "Pick one outcome. We’ll work out a practice load from your schedule.",
  "Leave room for classes, exams and time off.",
  "Your coding language and the language you learn in can be different.",
  "Optional. Use public handles to skip solved problems. No passwords needed.",
  "Choose only the skills you can use independently. Leave them blank to start from scratch.",
  "Check the pace, explore the calendar and adjust anything before you commit.",
];
const goals = [
  ["Guided", "Build my skills", "Use my available time. No fixed number."],
  ["Rating", "Reach a rating", "Work towards a platform rating."],
  ["Contest", "Prepare for a contest", "Choose your event and its date."],
  ["Problems", "Solve a set number", "Aim for a total solved count."],
];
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
  outline,
  editing,
  cancel,
  review,
}) {
  const [direction, slide] = useState(1),
    reduced = useReducedMotion();
  const profile = stats(s, c.platform),
    start = s.today;
  const sequence = editing ? [0, 1, 2, 3, 5, 6] : [0, 1, 2, 3, 4, 5, 6];
  const ix = sequence.indexOf(step);
  const noNumber = ["Contest", "Guided"].includes(c.kind);
  const valid =
    (step !== 1 ||
      ((noNumber ||
        (Number.isInteger(c.target) && c.target > 0 && c.target <= 10000)) &&
        (c.kind !== "Contest" || c.contest?.trim()) &&
        c.deadline >= (editing ? add(start, 1) : start) &&
        c.deadline <= add(start, 1095))) &&
    (step !== 2 ||
      (Number.isInteger(c.minutes) && c.minutes >= 30 && c.minutes <= 720));
  function navigate(n) {
    slide(n < step ? -1 : 1);
    S(n);
    window.scrollTo(0, 0);
  }
  function forward() {
    if (step === 4) return saveSetup();
    if (step === 6)
      return editing
        ? review()
        : api("plan", { config: c }, "Building your calendar…");
    navigate(sequence[ix + 1]);
  }
  const page = [
    <TrackPicker c={c} change={change} />,
    <>
      <div className="goalGrid">
        {goals.map(([kind, name, desc], i) => {
          let Icon = [Route, Target, Trophy, CodeXml][i];
          return (
            <button
              key={kind}
              aria-pressed={c.kind === kind}
              onClick={() => {
                if (c.kind !== kind) change({ kind, target: 0, contest: "" });
              }}
            >
              <Icon />
              <b>{name}</b>
              <small>{desc}</small>
            </button>
          );
        })}
      </div>
      <div className="goalFields">
        <label>
          Platform
          <select
            value={c.platform}
            onChange={(e) => change({ platform: e.target.value })}
          >
            <option>Codeforces</option>
            <option>LeetCode</option>
          </select>
        </label>
        {!noNumber && (
          <label>
            {c.kind === "Rating" ? "Target rating" : "Total problems solved"}
            <input
              type="number"
              inputMode="numeric"
              placeholder="Enter your target"
              min={1}
              max={10000}
              value={c.target || ""}
              onChange={(e) => change({ target: +e.target.value })}
            />
          </label>
        )}
        {c.kind === "Contest" && (
          <label>
            Contest name
            <input
              maxLength={96}
              value={c.contest || ""}
              placeholder="Name your round or qualifier"
              onChange={(e) => change({ contest: e.target.value })}
            />
          </label>
        )}
      </div>
      <div className="wrap duration">
        {[1, 2, 4, 6].map((n) => (
          <button
            key={n}
            aria-pressed={c.deadline === addMonths(start, n)}
            onClick={() => change({ deadline: addMonths(start, n) })}
          >
            {n} month{n === 1 ? "" : "s"}
          </button>
        ))}
      </div>
      {deadline}
    </>,
    <>
      <div className="wrap">
        {[30, 60, 90, 120, 180].map((n) => (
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
      <h3>Rest days</h3>
      {off}
      <p>{7 - c.off.length} study days per week</p>
      <Workload s={s} c={c} />
    </>,
    <>
      <h3>Code examples</h3>
      <Choices
        c={c}
        change={change}
        field="lang"
        items={languages}
        help={descriptions}
      />
      <h3>Lecture language</h3>
      <Choices
        c={c}
        change={change}
        field="spoken"
        items={spoken}
        help={[
          "English explanations",
          "Hindi with technical English",
          "Hindi and English together",
        ]}
      />
    </>,
    setup,
    <>
      {profile.count > 0 && (
        <p>
          {profile.count} solves recorded on {c.platform}. We’ll skip matched
          problems and let you decide what to revisit.
        </p>
      )}
      <Skills c={c} change={change} />
    </>,
    <>
      <Workload s={s} c={c} />
      <div className="wrap">
        <button onClick={() => navigate(1)}>Edit goal</button>
        <button onClick={() => navigate(2)}>Edit hours</button>
      </div>
      <StudyCalendar s={s} c={c} open={() => {}} preview />
      <details>
        <summary>See weekly milestones</summary>
        {outline}
      </details>
    </>,
  ][step];
  return (
    <main className={"journey v3journey " + (step === 6 ? "wide" : "")}>
      {step !== 6 && (
        <div className="blueprint spotlight">
          <div className="plateTitle">
            <span>TRAVERSE / DSA</span>
            <h2>{step === 0 ? "Build your path." : c.track}</h2>
          </div>
          <StackArt symbol={["</>", "{}", "01", "++", "@", "[]"][step]} />
          <div>
            <h3>{step === 0 ? "Your training plan" : goalLabel(c)}</h3>
            <p>
              {step === 0
                ? "Start with a goal. See your first week before committing."
                : c.platform + " · " + c.deadline}
            </p>
            {step > 0 && (
              <div className="summaryLines">
                {[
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
            )}
          </div>
        </div>
      )}
      <article>
        {editing && (
          <div className="wrap">
            <button onClick={cancel} className="bare">
              Cancel rebuild
            </button>
            <small>History and today stay locked.</small>
          </div>
        )}
        <div className="stage">
          <span>
            Step {ix + 1} of {sequence.length}
          </span>
          <div>
            {sequence.map((n) => (
              <i key={n} className={n <= step ? "on" : ""} />
            ))}
          </div>
        </div>
        <motion.div
          key={step}
          initial={reduced ? false : { opacity: 0, x: direction * 28 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          <h1>{titles[step]}</h1>
          <p>{sub[step]}</p>
          {page}
        </motion.div>
        <div className="actions">
          {step > 0 && (
            <button onClick={() => navigate(sequence[ix - 1])}>
              <ArrowLeft /> Back
            </button>
          )}
          <Magnet disabled={!!busy || !valid} onClick={forward}>
            {step === 6
              ? editing
                ? "Review changes"
                : "Start my plan"
              : step === 5
                ? "Preview calendar"
                : "Continue"}
          </Magnet>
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
