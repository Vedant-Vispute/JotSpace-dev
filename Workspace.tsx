import { Theory } from "./Theory";
import { topicPatterns } from "./Patterns";
import React, { useEffect, useState } from "react";
import { topics, prerequisites } from "./topics.ts";
import {
  ArrowRight,
  Check,
  Search,
  BookOpen,
  Play,
  Pause,
  RotateCcw,
  Bookmark,
  ArrowUpRight,
  Timer,
} from "lucide-react";
import { sample, lesson, runHelp } from "./languages.ts";
import { CodePanel } from "./CodePanel";
import { Lab } from "./Lab";
import { add, problems, plan, sum } from "./engine.ts";
const checks = [
  [
    "What changes if total starts at 5 instead of 0?",
    "The same loop adds 6. The final value is 11.",
  ],
  [
    "Why start a maximum with the first element?",
    "Starting at zero gives the wrong result on an all-negative array. Handle an empty input separately.",
  ],
  [
    "How many distinct keys does a, b, a create?",
    "Two. The final a updates its existing counter.",
  ],
  [
    "Why can you move the left pointer when the sum is too small?",
    "The array is sorted. Pairing that left value with any smaller right value cannot reach the target.",
  ],
  [
    "What is the first index with a value at least 5 in [2, 5, 5, 8]?",
    "Index 1. On a match, keep searching to the left for an earlier one.",
  ],
  [
    "Push 2, push 5, pop, then push 1. What is on top?",
    "1. The pop removed 5, and the last push covers 2.",
  ],
  [
    "How tall is a single node when height is counted in nodes?",
    "One. The empty child subtrees have height zero.",
  ],
  [
    "What stops a traversal cycling between two neighbours?",
    "Mark a vertex visited when you discover it. Only visit unseen neighbours.",
  ],
  [
    "If you can climb one or two steps, how many ways reach step 4?",
    "Five. There are three paths to step 3 and two to step 2.",
  ],
  [
    "Why does taking the cheapest two items minimise the sum?",
    "Any selected item that costs more than an unselected one can be swapped out to reduce the sum.",
  ],
  [
    "How many comparisons does a simple selection sort of four values make?",
    "Six. The passes compare 3, then 2, then 1 remaining values.",
  ],
  [
    "How can you sum the nodes without losing the head?",
    "Keep a separate cursor. Add its value and follow next until the cursor is null.",
  ],
  [
    "After removing the minimum from [9, 2, 5], what is the next minimum?",
    "5. A min-heap exposes the smallest remaining value at its root.",
  ],
  [
    "How many subsets exist for three distinct elements?",
    "Eight. Each of the three elements has two choices, include or exclude.",
  ],
  [
    "When [1, 3] slides right to [3, 2], how does its sum change?",
    "Subtract 1 and add 2. The sum increases from 4 to 5.",
  ],
  [
    "If n doubles, how much more work do two nested scans do?",
    "The number of pairs grows from n² to (2n)², four times as much.",
  ],
];
const traces = [
  ["total = 0", "0 + 1 = 1", "1 + 2 = 3", "3 + 3 = 6"],
  ["Start with 4", "2 < 4 → keep 4", "7 > 4 → keep 7"],
  ["{}", "a → 1", "a → 1, b → 1", "a → 2, b → 1"],
  ["left = 0, right = 2", "1 + 6 < 9 → move left", "3 + 6 = 9 → found"],
  [
    "Search [0, 3)",
    "4 < 5 → search [2, 3)",
    "7 ≥ 5 → search [2, 2)",
    "Stop at index 2",
  ],
  ["Push 2 → [2]", "Push 5 → [2, 5]", "Pop 5 → [2]"],
  [
    "Empty subtree → 0",
    "Left leaf → 1",
    "Right leaf → 1",
    "Root → 1 + max(1, 1) = 2",
  ],
  [
    "Visit 0",
    "Follow 0 → 1",
    "Skip 1 → 0, already visited",
    "2 vertices reached",
  ],
  ["ways[0] = 1", "ways[1] = 1", "ways[2] = 1 + 1 = 2", "ways[3] = 2 + 1 = 3"],
  ["Costs [5, 1, 3]", "Sort → [1, 3, 5]", "Choose 1", "Add 3 → total 4"],
  ["[4, 1, 3]", "Move 1 to the front → [1, 4, 3]", "Place 3 next → [1, 3, 4]"],
  ["cursor = 4, sum = 0", "cursor = 7, sum = 4", "cursor = null, sum = 11"],
  [
    "Insert 9 → root 9",
    "Insert 2 → root 2",
    "Insert 5 → root 2",
    "Remove 2 → root 5",
  ],
  [
    "Start with ∅",
    "Add a → ∅, {a}",
    "Copy each subset and include b",
    "∅, {a}, {b}, {a,b}",
  ],
  ["[1, 3] → 4", "Remove 1 → 3", "Add 2 → 5", "[3, 2] → 5"],
  ["n = 8", "One loop → 8", "Nested loops → 64", "Halve → 4, 2, 1"],
];
function Trace({ topic }) {
  const [step, S] = useState(0),
    rows = traces[topic];
  return (
    <div className="trace">
      <small>
        Step {step + 1} of {rows.length}
      </small>
      <h3 aria-live="polite">{rows[step]}</h3>
      <div className="wrap">
        <button disabled={!step} onClick={() => S(step - 1)}>
          Back
        </button>
        <button onClick={() => S((step + 1) % rows.length)}>
          {step + 1 === rows.length ? "Restart" : "Next step"}
        </button>
      </div>
    </div>
  );
}
export function LearnDesk({
  topic,
  c,
  s,
  learn,
  path,
  nextLesson,
  practice,
  link,
  note,
  video,
  go,
  tick,
}) {
  const [q, Q] = useState(""),
    [tab, T] = useState("Lecture"),
    [answer, A] = useState(false);
  const [pins, P] = useState<number[]>(() =>
    JSON.parse(localStorage.lessonPins || "[]"),
  );
  const [only, O] = useState(false),
    [pane, setPane] = useState("Lesson");
  const t = topics[topic],
    order = Array.from(new Set<number>([...path, ...topics.map((_, i) => i)]));
  const finished = new Set(
    s.days.flatMap((d) =>
      d.items
        .filter((x) => x.done && x.id.startsWith("lesson"))
        .map((x) => x.t),
    ),
  );
  const solved = new Set([
    ...Object.keys(s.profiles[c.platform]?.solves || {}),
    ...Object.keys(s.independent || {}),
    ...s.days.flatMap((d) => d.items.filter((x) => x.done).map((x) => x.id)),
  ]);
  const pick = (i) => {
    requestAnimationFrame(() =>
      document.querySelector(".lessonCore")?.scrollIntoView({ block: "start" }),
    );
    A(false);
    T("Lecture");
    setPane("Lesson");
    learn(i);
    document.querySelector(".lessonCore")?.scrollTo(0, 0);
    document.querySelector(".lessonSide")?.scrollTo(0, 0);
  };
  const task = s.days
    .at(-1)
    ?.items.find((x) => x.t === topic && x.id.startsWith("lesson"));
  const fav = pins.includes(topic);
  const matches = order.filter(
    (i) =>
      (!only || pins.includes(i)) &&
      topics[i][0].toLowerCase().includes(q.trim().toLowerCase()),
  );
  const tasks = practice
    .filter((x) => !solved.has(x.id))
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, 4);
  function rank(x) {
    return +x.difficulty || { Easy: 1, Medium: 2, Hard: 3 }[x.difficulty] || 4;
  }
  return (
    <div className="desk studyDesk" data-pane={pane}>
      <div className="paneSwitch">
        {["Path", "Lesson", "Practice & notes"].map((x) => (
          <button key={x} aria-pressed={pane === x} onClick={() => setPane(x)}>
            {x}
          </button>
        ))}
      </div>
      <section className="pathPanel">
        <div className="wrap">
          <h2 className="grow">My path</h2>
          <button
            aria-pressed={only}
            aria-label="Show saved lessons"
            onClick={() => O(!only)}
          >
            <Bookmark />
          </button>
        </div>
        <input
          value={q}
          type="search"
          aria-label="Search lessons"
          placeholder="Search lessons"
          onChange={(e) => Q(e.target.value)}
        />
        <small>
          {finished.size} of {topics.length} lessons completed
        </small>
        {matches.map((i) => (
          <button
            className="pathBtn"
            key={i}
            aria-pressed={topic === i}
            onClick={() => pick(i)}
          >
            <span>
              {finished.has(i) ? (
                <Check />
              ) : (
                String(order.indexOf(i) + 1).padStart(2, "0")
              )}
            </span>
            {topics[i][0]}
            {pins.includes(i) && <Bookmark />}
          </button>
        ))}
        {!matches.length && (
          <p>
            {only
              ? "Bookmark a lesson to save it here."
              : "No matching lesson."}
          </p>
        )}
      </section>
      <section className="lessonCore">
        <div className="lessonBand">
          <div className="wrap">
            <small className="grow">
              LESSON {String(order.indexOf(topic) + 1).padStart(2, "0")} /{" "}
              {order.length}　 ·　 {t[3]}
            </small>
            <button
              aria-label="Bookmark lesson"
              aria-pressed={fav}
              onClick={() => {
                const a = fav
                  ? pins.filter((i) => i !== topic)
                  : [...pins, topic];
                P(a);
                localStorage.lessonPins = JSON.stringify(a);
              }}
            >
              <Bookmark fill={fav ? "currentColor" : "none"} />
            </button>
          </div>
          <h2>{t[0]}</h2>
          <p>{t[1]}</p>
        </div>
        <div className="lessonTabs">
          {[
            "Lecture",
            "Theory",
            "Examples",
            "Patterns",
            ...([4, 10].includes(topic) ? ["Lab"] : []),
          ].map((x) => (
            <button key={x} aria-pressed={tab === x} onClick={() => T(x)}>
              {x}
            </button>
          ))}
        </div>
        {tab === "Theory" && <Theory topic={topic} key={topic} />}
        {tab === "Patterns" && (
          <div className="patternsList">
            <p>
              Core problem-solving patterns for {t[0].toLowerCase()}. Recognize
              the cue, protect the invariant, then practice.
            </p>
            {(topicPatterns[topic] || []).map((p) => (
              <div key={p.name} className="callout">
                <h3>{p.name}</h3>
                <p>
                  <b>When to spot it:</b> {p.cue}
                </p>
                <p>
                  <b>Key invariant:</b> {p.invariant}
                </p>
                <CodePanel lang="C++">{p.cpp}</CodePanel>
              </div>
            ))}
          </div>
        )}
        {tab === "Examples" && (
          <>
            {topic === 0 && <p>{runHelp[c.lang]}</p>}
            <p>{t[2]}</p>
            <CodePanel lang={c.lang}>{sample(topic, c.lang)}</CodePanel>
            <Trace key={topic} topic={topic} />
            <h3>Try a variation</h3>
            <p>{checks[topic][0]}</p>
            <button onClick={() => A(!answer)}>
              {answer ? "Hide explanation" : "Reveal explanation"}
            </button>
            {answer && <p className="callout">{checks[topic][1]}</p>}
          </>
        )}
        {tab === "Lecture" && video}
        {tab === "Lab" && (
          <Lab initial={topic === 4 ? "Binary search" : "Selection sort"} />
        )}
        <div className="wrap">
          <button className="primary" onClick={() => pick(nextLesson)}>
            Next · {topics[nextLesson][0]} <ArrowRight />
          </button>
        </div>
      </section>
      <div className="lessonSide rail" key={topic}>
        {task && (
          <section className="lessonDone">
            <div className="wrap">
              <b className="grow">Today’s lesson · {task.min} min</b>
              <button onClick={() => tick(task, { done: !task.done })}>
                {task.done ? (
                  <>
                    <Check />
                    Completed
                  </>
                ) : (
                  "Mark complete"
                )}
              </button>
            </div>
          </section>
        )}
        <section>
          <h2>Practice this topic</h2>
          <small>
            {practice.length - practice.filter((x) => !solved.has(x.id)).length}{" "}
            of {practice.length} solved · {c.platform}
          </small>
          {tasks.map((x) => (
            <div className="miniDay" key={x.id}>
              {link(x)}
            </div>
          ))}
          {!tasks.length && (
            <button onClick={() => go("Practice")}>Browse all problems</button>
          )}
        </section>
        <section>{note("note", "topic" + topic, "Lesson notes")}</section>
        <section>
          <h3>Before this lesson</h3>
          {prerequisites[topic].length ? (
            prerequisites[topic].map((i) => (
              <button key={i} onClick={() => pick(i)}>
                {topics[i][0]}
              </button>
            ))
          ) : (
            <p>No prior topics needed.</p>
          )}
        </section>
      </div>
    </div>
  );
}
export function HistoryBars({ s }) {
  const [span, N] = useState(7);
  const rows = Array.from({ length: span }, (_, i) => {
    const d = add(s.today, i + 1 - span),
      day = s.days.find((x) => x.date === d),
      extra = Object.values(s.independent || {})
        .filter((x: any) => x.date === d)
        .reduce((n: number, x: any) => n + (x.spent || 0), 0);
    return {
      d,
      min:
        (day?.items
          .filter((x) => x.done)
          .reduce((n, x) => n + (x.spent ?? x.min), 0) || 0) + extra,
    };
  });
  const peak = Math.max(1, ...rows.map((x) => x.min));
  return (
    <section>
      <div className="wrap">
        <h2 className="grow">Study time</h2>
        {[7, 14, 30].map((n) => (
          <button key={n} aria-pressed={span === n} onClick={() => N(n)}>
            {n}d
          </button>
        ))}
      </div>
      <p>{rows.reduce((n, x) => n + x.min, 0)} min logged</p>
      <svg
        className="activityLine"
        viewBox="0 0 300 85"
        role="img"
        aria-label={rows.map((x) => x.d + " " + x.min + " min").join(", ")}
      >
        {[12, 44, 76].map((y) => (
          <path
            key={y}
            d={"M4 " + y + "H296"}
            stroke="var(--line)"
            strokeDasharray="3 5"
          />
        ))}
        <polyline
          fill="none"
          stroke="var(--blue)"
          strokeWidth="3"
          strokeLinejoin="round"
          points={rows
            .map((x, i) =>
              [6 + (i * 288) / (span - 1), 76 - (x.min / peak) * 64].join(","),
            )
            .join(" ")}
        />
        {rows.map((x, i) => (
          <circle
            key={i}
            cx={6 + (i * 288) / (span - 1)}
            cy={76 - (x.min / peak) * 64}
            r={span === 30 ? 2 : 4}
            fill={i === span - 1 ? "var(--neon)" : "var(--paper)"}
            stroke="var(--blue)"
            strokeWidth="2"
          >
            <title>{x.d + " · " + x.min + " min"}</title>
          </circle>
        ))}
      </svg>
      <div className="miniDay">
        <small>{rows[0].d}</small>
        <small>Today</small>
      </div>
    </section>
  );
}
export function Recall({ s, start, c, link }) {
  const [q, Q] = useState(""),
    [range, R] = useState(7);
  const rows = [
    s.days.at(-1),
    ...plan({ ...s, today: null, config: c }, start, range - 1),
  ]
    .filter(Boolean)
    .flatMap((d) =>
      d.items
        .filter(
          (x) =>
            x.id.startsWith("review-") &&
            !x.done &&
            x.title.toLowerCase().includes(q.toLowerCase()),
        )
        .map((x) => ({ d: d.date, x })),
    );
  return (
    <section>
      <div className="wrap">
        <h2 className="grow">Recall queue</h2>
        {[1, 7, 14].map((n) => (
          <button key={n} aria-pressed={n === range} onClick={() => R(n)}>
            {n === 1 ? "Today" : n + " days"}
          </button>
        ))}
      </div>
      <input
        type="search"
        value={q}
        onChange={(e) => Q(e.target.value)}
        placeholder="Search scheduled reviews"
        aria-label="Search scheduled reviews"
      />
      <p>
        {rows.length} upcoming reviews · {rows.length * 10} minutes
      </p>
      {rows.map(({ d, x }) => (
        <div className="row" key={d + x.id}>
          <small>{d}</small>
          {link(problems.get(x.id.slice(7)))}
        </div>
      ))}
      {!rows.length && (
        <p>
          No matching reviews. New solves return after 1, 3, 7, 14 and 30 days.
        </p>
      )}
    </section>
  );
}
