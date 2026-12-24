import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Play,
  Pause,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { spring, Tabs } from "./Interactions";
const values = [16, 4, 23, 9, 2, 11, 7];
const sorted = [...values].sort((a, b) => a - b);
function sortSteps() {
  const a = [...values];
  const steps = [
    {
      a: [...a],
      hi: -1,
      lo: 0,
      end: 6,
      note: "Selection sort finds the smallest remaining value and moves it to the front.",
    },
  ];
  for (let i = 0; i < a.length - 1; i++) {
    const smallest = Math.min(...a.slice(i)),
      j = a.indexOf(smallest);
    steps.push({
      a: [...a],
      hi: j,
      lo: i,
      end: 6,
      note:
        "The smallest value from index " + i + " onward is " + smallest + ".",
    });
    [a[i], a[j]] = [a[j], a[i]];
    steps.push({
      a: [...a],
      hi: i,
      lo: i + 1,
      end: 6,
      note:
        i === a.length - 2
          ? "Sorted. You can now use binary search."
          : i === j
            ? "Already in place. Move the boundary right."
            : "Swap indices " + i + " and " + j + ". The prefix is sorted.",
    });
  }
  return steps;
}
function searchSteps(goal) {
  const steps = [];
  let lo = 0,
    end = sorted.length - 1;
  while (lo <= end) {
    const hi = Math.floor((lo + end) / 2),
      v = sorted[hi];
    steps.push({
      a: sorted,
      hi,
      lo,
      end,
      note:
        "Check index " +
        hi +
        ". " +
        (goal === v
          ? "Found " + v + " in " + (steps.length + 1) + " comparisons."
          : goal < v
            ? v + " is too large. Discard it and everything to its right."
            : v + " is too small. Discard it and everything to its left."),
    });
    if (goal === v) return steps;
    if (goal < v) end = hi - 1;
    else lo = hi + 1;
  }
  steps.push({
    a: sorted,
    hi: -1,
    lo,
    end,
    note: "The range is empty. The target is absent.",
  });
  return steps;
}
export function Lab({ initial = "Binary search" }) {
  const [mode, select] = useState(initial),
    [goal, target] = useState(16),
    [idx, step] = useState(0),
    [play, run] = useState(false);
  const steps = mode === "Binary search" ? searchSteps(goal) : sortSteps(),
    last = steps.length - 1,
    frame = steps[idx];
  useEffect(() => {
    if (!play) return;
    if (idx === last) {
      run(false);
      return;
    }
    let t = setTimeout(() => step(idx + 1), 1600);
    return () => clearTimeout(t);
  }, [idx, play, last]);
  function reset() {
    step(0);
    run(false);
  }
  return (
    <div className="lab">
      <Tabs
        label="Algorithm"
        options={["Selection sort", "Binary search"]}
        value={mode}
        onChange={(x) => {
          reset();
          select(x);
        }}
      />
      {mode === "Binary search" && (
        <label>
          Find a value in the sorted array
          <select
            value={goal}
            onChange={(e) => {
              reset();
              target(+e.target.value);
            }}
          >
            {[...sorted, 12].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      )}
      <div className="tiles">
        {frame.a.map((v, i) => (
          <motion.div
            key={v}
            layout
            transition={spring}
            className={
              frame.hi === i
                ? "mid"
                : i < frame.lo || i > frame.end
                  ? "out"
                  : ""
            }
          >
            {v}
            <small>{i}</small>
          </motion.div>
        ))}
      </div>
      <p aria-live="polite">{frame.note}</p>
      <div className="wrap">
        <button aria-label="Reset demonstration" onClick={reset}>
          <RotateCcw />
        </button>
        <button
          aria-label="Previous step"
          disabled={!idx}
          onClick={() => {
            run(false);
            step(idx - 1);
          }}
        >
          <ChevronLeft />
        </button>
        <button
          onClick={() => {
            if (idx === last) step(0);
            run(!play);
          }}
        >
          {play ? <Pause /> : <Play />}
          {play ? "Pause" : "Play"}
        </button>
        <button
          aria-label="Next step"
          disabled={idx === last}
          onClick={() => {
            run(false);
            step(idx + 1);
          }}
        >
          <ChevronRight />
        </button>
        <small>
          {idx + 1} / {last + 1}
        </small>
      </div>
    </div>
  );
}
