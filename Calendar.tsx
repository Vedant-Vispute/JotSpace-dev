import { horizon, allGoals } from "./engine.ts";
import React, { useState, useMemo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Clock3,
  ArrowUpRight,
  CalendarDays,
  Coffee,
  BookOpen,
  Code2,
  RefreshCw,
  Trophy,
  Flag,
} from "lucide-react";
import { goalLabel, plan, add, sum, date } from "./engine.ts";
import { topics } from "./topics.ts";
const labels = [
  "Basics",
  "Arrays",
  "Hashing",
  "2 pointers",
  "Binary search",
  "Stacks",
  "Trees",
  "Graphs",
  "DP",
  "Greedy",
  "Sorting",
  "Lists",
  "Heaps",
  "Recursion",
  "Window",
  "Complexity",
];
const fmt = (day, options) =>
  new Date(day + "T12:00:00").toLocaleDateString("en-IN", options);
const type = (x) =>
  x.id.startsWith("lesson") || x.id.startsWith("lang-")
    ? 0
    : x.id.startsWith("review-")
      ? 2
      : x.id.startsWith("virtual-")
        ? 3
        : 1;
const kinds = ["Lesson", "Practice", "Revision", "Contest"];
const glyphs = [BookOpen, Code2, RefreshCw, Trophy];
export function monthCells(first) {
  const weekday = (new Date(first).getUTCDay() + 6) % 7;
  const length = new Date(
    Date.UTC(+first.slice(0, 4), +first.slice(5, 7), 0),
  ).getUTCDate();
  return Array.from({ length: Math.ceil((weekday + length) / 7) * 7 }, (_, i) =>
    add(first, i - weekday),
  );
}
export function StudyCalendar({ s, c, open, preview = false, propose = null }) {
  const today = s.today;
  const [selected, select] = useState(today),
    [hover, peek] = useState(""),
    [first, setMonth] = useState(today.slice(0, 7) + "-01");
  const [rolling, roll] = useState(true),
    [anchor, setAnchor] = useState(today);
  const monday = add(anchor, -((new Date(anchor).getUTCDay() + 6) % 7));
  const dates = rolling
      ? Array.from({ length: 28 }, (_, i) => add(monday, i))
      : monthCells(first),
    reduced = useReducedMotion();
  const start = s.config ? add(today, 1) : today;
  const rows = useMemo(
    () =>
      new Map<string, any[]>(
        [
          ...s.days,
          ...plan(
            { ...s, config: c },
            start,
            Math.max(
              0,
              1 + (Date.parse(dates.at(-1)) - Date.parse(start)) / 86400000,
            ),
          ),
        ].map((d) => [d.date, d.items]),
      ),
    [s, c, first, rolling, anchor],
  );
  const events = useMemo(() => {
    let map = new Map();
    for (let e of s.contests) {
      let key = date(s.zone, e.time);
      map.set(key, [...(map.get(key) || []), e]);
    }
    return map;
  }, [s.contests, s.zone]);
  const detail = (d) => {
    let items = rows.get(d) || [],
      contests = events.get(d) || [];
    let rest =
      d <= horizon(c) &&
      rows.has(d) &&
      (c.off.includes(new Date(d).getUTCDay()) || c.breaks.includes(d));
    let empty =
      d > horizon(c)
        ? "After deadline"
        : !rows.has(d)
          ? "Before plan"
          : rest
            ? "Rest day"
            : "No tasks";
    return { items, contests, empty };
  };
  const current = detail(selected),
    limit = horizon(c) < today ? today : horizon(c);
  function move(d) {
    setAnchor(d);
    setMonth(d.slice(0, 7) + "-01");
    select(d);
    peek("");
  }
  const spring = reduced
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 490, damping: 22, mass: 0.72 };
  return (
    <div className={"planner " + (preview ? "preview" : "")}>
      <section className="month">
        <div className="monthTop">
          <h2 aria-live="polite">
            {rolling
              ? fmt(dates[0], { month: "short", day: "numeric" }) +
                " – " +
                fmt(dates.at(-1), {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : fmt(first, { month: "long", year: "numeric" })}
          </h2>
          <div>
            <button
              onClick={() => {
                move(selected);
                roll(!rolling);
              }}
            >
              {rolling ? "Month" : "4 weeks"}
            </button>
            <button onClick={() => move(today)}>Today</button>
            <button
              aria-label="Previous month"
              disabled={
                rolling
                  ? dates[0] <= (s.days[0]?.date || today)
                  : first.slice(0, 7) <= (s.days[0]?.date || today).slice(0, 7)
              }
              onClick={() => move(rolling ? add(monday, -28) : add(first, -1))}
            >
              <ChevronLeft />
            </button>
            <button
              aria-label="Next month"
              disabled={
                rolling
                  ? dates.at(-1) >= limit
                  : first.slice(0, 7) >= limit.slice(0, 7)
              }
              onClick={() =>
                move(
                  rolling
                    ? add(monday, 28)
                    : add(first, 32).slice(0, 7) + "-01",
                )
              }
            >
              <ChevronRight />
            </button>
          </div>
        </div>
        <div className="weekdays">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <div className="dateGrid" onMouseLeave={() => peek("")}>
          {dates.map((d, i) => {
            const { items, contests, empty } = detail(d),
              active = d === selected,
              out = !rolling && d.slice(0, 7) !== first.slice(0, 7),
              list = Array.from(new Set(items.map((x) => labels[x.t]))),
              title = list.join(" + ") || empty;
            let k = items.length ? type(items[0]) : contests.length ? 3 : -1;
            return (
              <div
                className={
                  "box " +
                  (out ? "outside " : "") +
                  (hover === d ? "hovered" : "")
                }
                key={d}
                onMouseEnter={(e) => {
                  if (matchMedia("(hover:hover)").matches) peek(d);
                }}
                onMouseLeave={() => peek("")}
              >
                <motion.button
                  transition={spring}
                  animate={{ scale: !reduced && hover === d ? 1.065 : 1 }}
                  whileTap={reduced ? {} : { scale: 0.96 }}
                  className={
                    "dateTile " +
                    (today === d ? "now " : "") +
                    (active ? "selected" : "")
                  }
                  aria-pressed={active}
                  aria-label={d + " · " + title + " · " + sum(items) + " min"}
                  onClick={() => {
                    select(d);
                    peek("");
                  }}
                  onFocus={() => peek(d)}
                  onBlur={() => peek("")}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") peek("");
                  }}
                >
                  <span className="dateNo">
                    <b>{Number(d.slice(-2))}</b>
                    {allGoals(c).some((g) => g.deadline === d) ? (
                      <Flag />
                    ) : items.length > 0 && items.every((x) => x.done) ? (
                      <Check />
                    ) : contests.length > 0 ? (
                      <Trophy />
                    ) : null}
                  </span>
                  {k >= 0 ? (
                    <>
                      <span className={"chip k" + k}>
                        {k === 2 ? "Recall" : list[0] || "Contest"}
                        {list.length > 1 ? " +" + (list.length - 1) : ""}
                      </span>
                      <span className="dots">
                        {[
                          ...new Set([
                            ...items.map(type),
                            ...(contests.length ? [3] : []),
                          ]),
                        ].map((j) => (
                          <i key={j} className={"k" + j} />
                        ))}
                      </span>
                    </>
                  ) : empty === "Rest day" ? (
                    <span className="rest">Rest</span>
                  ) : null}
                </motion.button>
                <AnimatePresence>
                  {hover === d && (
                    <motion.div
                      className={
                        "flyout " +
                        (i % 7 > 4 ? "right " : "") +
                        (i >= dates.length - 14 ? "above" : "")
                      }
                      initial={{ opacity: 0, scale: 0.72 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{
                        opacity: 0,
                        scale: 0.92,
                        transition: { duration: 0.1 },
                      }}
                      transition={spring}
                      aria-hidden="true"
                    >
                      <strong>
                        {fmt(d, {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                        })}{" "}
                        · {sum(items)} min
                      </strong>
                      <b>
                        {Array.from(
                          new Set(items.map((x) => topics[x.t][0])),
                        ).join(" + ") || title}
                      </b>
                      {items.slice(0, 4).map((x) => (
                        <span key={x.id}>
                          {kinds[type(x)]} · {x.title}
                        </span>
                      ))}
                      {items.length > 4 && (
                        <span>+ {items.length - 4} more</span>
                      )}
                      {allGoals(c)
                        .filter((g) => g.deadline === d)
                        .map((g, i) => (
                          <span key={i}>
                            {g.platform} · {goalLabel(g)}
                          </span>
                        ))}
                      {contests.map((e) => (
                        <span key={e.url}>{e.title}</span>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
        <div className="key">
          {kinds.map((k, i) => (
            <span key={k}>
              <i className={"k" + i} />
              {k}
            </span>
          ))}
        </div>
      </section>
      <section className="agenda" aria-label="Selected day">
        {!preview && (
          <label className="jumpDate">
            Jump to date
            <input
              type="date"
              min={s.days[0]?.date || today}
              max={limit}
              value={selected}
              onChange={(e) => {
                let d = e.target.value;
                if (d && d >= (s.days[0]?.date || today) && d <= limit) move(d);
              }}
            />
          </label>
        )}
        <div className="agendaTop">
          <CalendarDays />
          {selected === today
            ? "Today"
            : selected < today
              ? "History"
              : "Scheduled"}
        </div>
        <motion.div
          key={selected}
          initial={reduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={spring}
        >
          <h2>
            {fmt(selected, { weekday: "long", day: "numeric", month: "short" })}
          </h2>
          {allGoals(c)
            .filter((g) => g.deadline === selected)
            .map((g, i) => (
              <p key={i}>
                <Flag /> {g.platform} · {goalLabel(g)}
              </p>
            ))}
          {current.items.length ? (
            <p>
              {sum(current.items)} min · {current.items.length} task
              {current.items.length === 1 ? "" : "s"}
            </p>
          ) : (
            <p>{current.empty}</p>
          )}
          {current.items.map((x) => {
            let k = type(x),
              Icon = x.done ? Check : glyphs[k];
            return (
              <button
                disabled={preview}
                className="agendaItem"
                key={x.id}
                onClick={() => open(x)}
              >
                <span className={"k" + k}>
                  <Icon />
                </span>
                <span>
                  <small>
                    {kinds[k]} · {x.min} min
                  </small>
                  <b>{x.title}</b>
                </span>
                {!preview && <ArrowUpRight />}
              </button>
            );
          })}
          {current.contests.map((e) => (
            <a key={e.url} className="agendaItem" href={e.url} target="_blank">
              <span className="k3">
                <Trophy />
              </span>
              {e.title}
            </a>
          ))}
          {propose &&
            selected > today &&
            selected <= horizon(c) &&
            !c.off.includes(new Date(selected).getUTCDay()) && (
              <button
                className="break"
                onClick={() =>
                  propose({
                    breaks: c.breaks.includes(selected)
                      ? c.breaks.filter((x) => x !== selected)
                      : [...c.breaks, selected],
                  })
                }
              >
                <Coffee />
                {c.breaks.includes(selected)
                  ? "Restore study day"
                  : "Make this a rest day"}
              </button>
            )}
        </motion.div>
      </section>
    </div>
  );
}
