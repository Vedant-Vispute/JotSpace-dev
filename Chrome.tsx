import React, { useState, useEffect, useSyncExternalStore } from "react";
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  ArrowUpRight,
  Flame,
  Command,
  Search,
  Check,
  Star,
} from "lucide-react";
import { topics } from "./topics";
import { streak, learningOrder } from "./engine";
const key = "jotspace.focus";
let state = JSON.parse(localStorage.getItem(key) || "null") || {
  until: 0,
  seconds: 1500,
  duration: 1500,
};
const subs = new Set<() => void>();
function update(delta) {
  state = { ...state, ...delta };
  localStorage.setItem(key, JSON.stringify(state));
  subs.forEach((f) => f());
}
function subscribe(f) {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
}
export function useFocus() {
  const { until, seconds, duration } = useSyncExternalStore(
    subscribe,
    () => state,
  );
  const [, now] = useState(0);
  useEffect(() => {
    if (!until) return;
    const id = setInterval(() => {
      if (Date.now() >= until) update({ until: 0, seconds: 0 });
      else now(Date.now());
    }, 250);
    return () => clearInterval(id);
  }, [until]);
  const left = until
    ? Math.max(0, Math.ceil((until - Date.now()) / 1000))
    : seconds;
  const elapsed = Math.max(0, duration - left);
  const toggle = () =>
    update(
      until
        ? { until: 0, seconds: left }
        : { until: Date.now() + (left || duration) * 1000 },
    );
  const time = [Math.floor(left / 60), left % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  return { time, left, elapsed, until, duration, toggle };
}
export function Focus() {
  const { time, left, until, duration, toggle } = useFocus();
  return (
    <section className="focusCard">
      <h2>Focus timer</h2>
      <div
        className="dial"
        style={{ "--sweep": 100 * (1 - left / duration) + "%" } as any}
      >
        <strong className="clockFace">{time}</strong>
      </div>
      <div className="wrap">
        {[15, 25, 45, 60].map((n) => (
          <button
            key={n}
            aria-pressed={duration === n * 60}
            onClick={() =>
              update({ until: 0, seconds: n * 60, duration: n * 60 })
            }
          >
            {n} min
          </button>
        ))}
      </div>
      <div className="wrap">
        <button className="primary" onClick={toggle}>
          {until ? <Pause /> : <Play />}
          {until
            ? "Pause"
            : left === duration
              ? "Start focus"
              : left
                ? "Resume"
                : "Start again"}
        </button>
        <button
          aria-label="Reset timer"
          onClick={() => update({ until: 0, seconds: duration })}
        >
          <RotateCcw />
        </button>
      </div>
      <small>
        {left
          ? "The timer follows you across pages."
          : "Session complete. Log your time on a task."}
      </small>
    </section>
  );
}
export function Tools({ s, day, go, learn, pages }) {
  const { time, left, until, toggle } = useFocus(),
    [q, Q] = useState(""),
    [show, S] = useState(false);
  useEffect(() => {
    function on(e) {
      if (e.key === "Escape") S(false);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        S((x) => !x);
      }
    }
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);
  const options = [
    ...[...pages, "Languages", "Goals"].map((n) => [n, () => go(n)]),
    ...topics.map(([n], i) => [n, () => learn(i)]),
  ].filter(([n]) => n.toLowerCase().includes(q.toLowerCase()));
  function choose(fn) {
    S(false);
    Q("");
    fn?.();
  }
  return (
    <>
      <button className="quickFind" onClick={() => S(true)}>
        <Search />
        Jump to… <kbd>Ctrl K</kbd>
      </button>
      <button className="headStat" onClick={() => go("Today")}>
        <Check />
        {day.filter((x) => x.done).length}/{day.length} tasks
      </button>
      <button className="headStat" onClick={() => go("Progress")}>
        <Flame />
        {streak(day.some((x) => x.done) ? s.days : s.days.slice(0, -1))} days
      </button>
      <button
        onClick={toggle}
        className="topClock"
        aria-label={(until ? "Pause" : "Start") + " focus timer " + time}
      >
        {until ? <Pause /> : <Timer />}
        {left ? time : "Done"}
      </button>
      {show && (
        <div className="findShade" onClick={() => S(false)}>
          <section
            role="dialog"
            aria-label="Jump to"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              autoFocus
              type="search"
              placeholder="Find a page or lesson"
              value={q}
              onChange={(e) => Q(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && options.length) choose(options[0][1]);
              }}
            />
            {options.slice(0, 6).map(([n, f]) => (
              <button key={n} onClick={() => choose(f)}>
                {n}
                <ArrowUpRight />
              </button>
            ))}
            {!options.length && <p>No match</p>}
            <button onClick={() => S(false)}>Close</button>
          </section>
        </div>
      )}
    </>
  );
}
export function Baseline({ c, change, s }) {
  const stars =
    c.stars || topics.map((_, i) => (c.strengths?.includes(i) ? 3 : 1));
  const set = (stars) => change({ stars, strengths: [], level: 0 });
  return (
    <div className="baseSkills">
      <div className="goalFields">
        {["Codeforces", "LeetCode"].map((p) => (
          <label key={p}>
            Current {p} rating
            <input
              inputMode="numeric"
              type="number"
              min={0}
              max={10000}
              placeholder="Unrated or unknown"
              value={
                c.ratings && Object.hasOwn(c.ratings, p)
                  ? (c.ratings[p] ?? "")
                  : (s?.profiles[p]?.rating ?? "")
              }
              onChange={(e) =>
                change({
                  ratings: {
                    ...c.ratings,
                    [p]:
                      e.target.value === ""
                        ? undefined
                        : Math.max(
                            0,
                            Math.min(10000, Math.trunc(+e.target.value)),
                          ),
                  },
                })
              }
            />
          </label>
        ))}
      </div>
      <p>Optional starting ratings. Synced results take priority.</p>
      <div className="wrap">
        {["Beginner", "Intermediate", "Advanced"].map((x, i) => (
          <button
            key={i}
            aria-pressed={stars.every((n) => n === i + 1)}
            onClick={() => set(topics.map(() => i + 1))}
          >
            {x}
          </button>
        ))}
      </div>
      <p>
        Set a starting level, then adjust each topic. More stars shorten its
        practice block.
      </p>
      <div className="starsGrid">
        {[0, 1, 15, 10, 4, 2, 3, 14, 11, 5, 13, 6, 12, 7, 9, 8].map((i) => (
          <div key={i}>
            <b>{topics[i][0]}</b>
            {[1, 2, 3].map((n) => (
              <button
                type="button"
                key={n}
                aria-label={topics[i][0] + " " + n + " stars"}
                aria-pressed={stars[i] === n}
                onClick={() => set(stars.map((v, j) => (i === j ? n : v)))}
              >
                <Star fill={stars[i] >= n ? "#ffca28" : "none"} />
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
