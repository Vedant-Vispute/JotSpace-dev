import { horizon } from "./engine.ts";
import { GoalList } from "./Goals";
import React, { useEffect, useState, useRef, useId } from "react";
import {
  motion,
  animate,
  useMotionValue,
  useSpring,
  useReducedMotion,
  AnimatePresence,
} from "motion/react";
import {
  Undo2,
  ChevronRight,
  Check,
  X,
  Clock,
  BookOpen,
  ArrowRight,
  Target,
} from "lucide-react";
import {
  goalLabel,
  workload,
  stats,
  sum,
  problems,
  feasibility,
} from "./engine.ts";
import { topics } from "./topics.ts";
export const spring = {
  type: "spring" as const,
  stiffness: 545,
  damping: 32,
  mass: 0.7,
};
export function Counter({ n }) {
  const [text, set] = useState(0),
    pos = useRef(0),
    reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const ctl = animate(pos.current, n, {
      duration: 0.26,
      ease: "easeOut",
      onUpdate: (v) => {
        pos.current = v;
        set(Math.round(v));
      },
    });
    return () => ctl.stop();
  }, [n, reduce]);
  return <span aria-label={String(n)}>{reduce ? n : text}</span>;
}
export function Magnet({ children, onClick, disabled = false }) {
  const x = useSpring(0, spring),
    y = useSpring(0, spring),
    reduce = useReducedMotion();
  return (
    <motion.button
      className="primary magnet"
      style={{ x, y }}
      disabled={disabled}
      onClick={onClick}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set(
          Math.max(-5, Math.min(5, (e.clientX - r.left - r.width / 2) * 0.08)),
        );
        y.set((e.clientY - r.top - r.height / 2) * 0.16);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileTap={reduce ? {} : { scale: 0.965 }}
      transition={spring}
    >
      {children}
      <ArrowRight />
    </motion.button>
  );
}
export function Tabs({ value, options, onChange, label }) {
  const id = useId();
  return (
    <div className="switcher" role="group" aria-label={label}>
      {options.map((name) => (
        <button
          key={name}
          onClick={() => onChange(name)}
          aria-pressed={name === value}
        >
          {name === value && (
            <motion.span
              className="indicator"
              layoutId={id}
              transition={spring}
            />
          )}
          <b>{name}</b>
        </button>
      ))}
    </div>
  );
}
export function Expand({ title, children, initial = false }) {
  const [open, set] = useState(initial),
    red = useReducedMotion();
  return (
    <motion.div className="expand" layout="position" transition={spring}>
      <button
        className="reveal"
        aria-expanded={open}
        onClick={() => set(!open)}
      >
        <div className="grow">{title}</div>
        <motion.span animate={{ rotate: open ? 90 : 0 }} transition={spring}>
          <ChevronRight />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="inside"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={red ? { duration: 0 } : spring}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
export function UndoNotice({ notice, clear }) {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!notice) return;
    let timer = setTimeout(clear, 8000);
    return () => clearTimeout(timer);
  }, [notice]);
  return (
    <AnimatePresence>
      {notice && (
        <motion.div
          className="undo"
          role="status"
          key="notice"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 18 }}
          transition={spring}
        >
          <Check />
          {notice.title}
          <button
            onClick={() => {
              clear();
              notice.revert();
            }}
          >
            <Undo2 />
            Undo
          </button>
          <button aria-label="Dismiss undo" onClick={clear}>
            <X />
          </button>
          {!reduce && (
            <motion.i
              key={notice.time}
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 8, ease: "linear" }}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
export function Workload({ s, c }) {
  const a = React.useMemo(() => workload(s, c), [s, c]);
  const profile = stats(s, c.platform),
    gap = c.target - profile.count;
  return (
    <div className="workload">
      <b>
        <Target /> {c.platform} · {goalLabel(c)}
      </b>
      {c.goals?.length > 0 && <GoalList s={s} c={c} />}
      <div className="volumes">
        {[
          [a.count, "new problems"],
          [a.sessions, "study days"],
          [Math.round(a.minutes / 60), "study hours"],
        ].map(([n, label]) => (
          <div key={label}>
            <strong>
              <Counter n={n} />
            </strong>
            <small>{label}</small>
          </div>
        ))}
      </div>
      <small>
        Estimate through {horizon(c)}, assuming you complete the sessions.
        Includes {a.reviews} reviews.
      </small>
      <p>
        {c.kind === "Rating"
          ? feasibility(s, c, a.minutes)?.text ||
            "Your rating depends on contest performance. This is a practice budget, not a required solve count."
          : c.kind === "Problems"
            ? gap > a.mainCount
              ? "About " +
                (gap - a.mainCount) +
                " solves beyond your projected pace. Extend the deadline or lower the target."
              : gap <= 0
                ? "You already meet this goal."
                : "Within your projected practice budget."
            : c.kind === "Contest"
              ? "Reserve time for timed rounds and upsolving ahead of the event."
              : "Work through the topics at your own pace. No solve quota."}
      </p>
    </div>
  );
}
function summary(items) {
  const focus = items.find((x) => !x.id.startsWith("review-"));
  return focus ? topics[focus.t][0] : items.length ? "Revision" : "Rest";
}
export function Diff({ before, after, fmt }) {
  const diff = after
    .map((d, i) => ({ d, old: before[i] }))
    .filter(
      ({ d, old }) =>
        JSON.stringify(old.items.map((x) => [x.id, x.min, !!x.timed])) !==
        JSON.stringify(d.items.map((x) => [x.id, x.min, !!x.timed])),
    );
  const delta =
    sum(after.flatMap((x) => x.items)) - sum(before.flatMap((x) => x.items));
  return (
    <div className="diff">
      <h3>Next seven days</h3>
      <p>
        {diff.length
          ? diff.length +
            " changed " +
            (diff.length === 1 ? "day" : "days") +
            " · " +
            (delta > 0 ? "+" : "") +
            delta +
            " min overall"
          : "No task changes this week. Your new preferences can still apply."}
      </p>
      {diff.map(({ d, old }) => (
        <Expand
          key={d.date}
          title={
            <span className="changeTitle">
              <b>{fmt(d.date)}</b>
              <span>
                {summary(old.items) === summary(d.items)
                  ? summary(d.items)
                  : summary(old.items) + " → " + summary(d.items)}
              </span>
              <small>
                {sum(old.items)} → {sum(d.items)} min
              </small>
            </span>
          }
        >
          <div className="diffPair">
            {[old, d].map((day, i) => (
              <div key={i}>
                <strong>{i ? "After" : "Before"}</strong>
                {day.items.map((x) => (
                  <div key={x.id} className="diffLine">
                    <span>{x.title}</span>
                    <small>{x.min}m</small>
                  </div>
                ))}
                {!day.items.length && <p>Rest day</p>}
              </div>
            ))}
          </div>
        </Expand>
      ))}
    </div>
  );
}
