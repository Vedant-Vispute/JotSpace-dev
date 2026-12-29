import { Checkpoint } from "./Checkpoint";
import React, { useState, useEffect } from "react";
import { Play, Pause, RotateCcw, ArrowRight, BookOpen } from "lucide-react";
import { Theory } from "./Theory";
import { chapters, extensionCode } from "./course.ts";
import { coreRuns } from "./coreRuns.ts";
import { CodePanel } from "./CodePanel";
import { topics } from "./topics.ts";
import { runHelp, sample } from "./languages.ts";
import "./reader.css";

export function DryRun({
  steps,
  lines,
}: {
  steps: string[];
  lines?: string[];
}) {
  const [index, set] = useState(0),
    [playing, play] = useState(false),
    [delay, speed] = useState(2400);
  const last = steps.length - 1;
  function seek(i: number) {
    play(false);
    set(i);
  }
  useEffect(() => {
    if (!playing) return;
    if (index >= last) {
      play(false);
      return;
    }
    const timer = setTimeout(() => set(index + 1), delay);
    return () => clearTimeout(timer);
  }, [playing, index, delay, last]);
  const [state, note] = steps[index].split("|");
  const previous = steps[index - 1]?.split("|")[0].split(" ") || [];
  return (
    <div className="trace dryRun" role="group" aria-label="Animated dry run">
      <div className="wrap">
        <b className="grow">Dry run</b>
        <small>
          Step {index + 1} of {steps.length}
        </small>
        <select
          aria-label="Playback speed"
          value={delay}
          onChange={(e) => speed(+e.target.value)}
        >
          {[
            [4800, "0.5×"],
            [2400, "1×"],
            [1200, "2×"],
          ].map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </div>
      <div aria-live={playing ? "off" : "polite"}>
        <div className="runCells" aria-label={state}>
          {state.split(" ").map((v, i) => (
            <code
              key={i + "-" + v}
              data-change={index > 0 && previous[i] !== v}
            >
              {v}
              {i < state.split(" ").length - 1 ? " " : ""}
            </code>
          ))}
        </div>
        {lines && (
          <div className="activeLine">
            <code>{lines[index]}</code>
          </div>
        )}
        <p key={index}>{note}</p>
      </div>
      <input
        type="range"
        min={0}
        max={last}
        aria-label="Dry run step"
        value={index}
        onChange={(e) => seek(+e.target.value)}
      />
      <div className="wrap">
        <button disabled={!index} onClick={() => seek(index - 1)}>
          Back
        </button>
        <button
          className="primary"
          onClick={() => {
            if (index === last) set(0);
            play(!playing);
          }}
        >
          {playing ? <Pause /> : <Play />}
          {playing ? "Pause" : index === last ? "Replay" : "Play"}
        </button>
        <button disabled={index === last} onClick={() => seek(index + 1)}>
          Next step
        </button>
        <button aria-label="Restart dry run" onClick={() => seek(0)}>
          <RotateCcw />
        </button>
      </div>
    </div>
  );
}
function Cost({ time, space, why }) {
  return (
    <div className="costs">
      <div>
        <small>Time</small>
        <b>{time}</b>
      </div>
      <div>
        <small>Extra space</small>
        <b>{space}</b>
      </div>
      <p>{why}</p>
      <details>
        <summary>How to read these bounds</summary>
        <p>
          n usually counts input items. O(1) means the work stays bounded as n
          grows. O(n) grows roughly in proportion to n. O(log n) appears when
          each step shrinks the remaining search by a constant factor. Extra
          space counts additional working storage, including active calls.
        </p>
      </details>
    </div>
  );
}
export function Chapter({ topic, examples, go }) {
  const d = chapters[topic];
  return (
    <div className="readingText">
      <h3>{d.title}</h3>
      <p>{d.foundation}</p>
      {topic === 0 && (
        <button onClick={() => go("Languages")}>
          <BookOpen />
          Start with language basics
        </button>
      )}
      <h3>Build the algorithm</h3>
      <p>{d.method}</p>
      <Theory topic={topic} embedded />
      <h3>Why it works</h3>
      <p>{d.proof}</p>
      <h3>Cost of the first example</h3>
      <Cost time={d.time} space={d.space} why={d.cost} />
      <h3>Where it breaks</h3>
      <p>{d.edge}</p>
      <h3>Apply it in a contest</h3>
      <p>{d.contest}</p>
      <Checkpoint topic={topic} />
      <button className="primary" onClick={examples}>
        Work through both examples <ArrowRight />
      </button>
    </div>
  );
}
export function Worked({ topic, lang }) {
  const [second, choose] = useState(false);
  const d = chapters[topic],
    e = d.extension;
  const code = second ? extensionCode(topic) : sample(topic, lang);
  return (
    <div className="readingText">
      <div
        className="wrap examplePicker"
        role="group"
        aria-label="Worked examples"
      >
        <button aria-pressed={!second} onClick={() => choose(false)}>
          {d.name}
        </button>
        <button aria-pressed={second} onClick={() => choose(true)}>
          {e.label}
        </button>
      </div>
      <div key={String(second)}>
        <p>{second ? e.prompt : topics[topic][2]}</p>
        {!second && topic === 0 && (
          <details>
            <summary>How to run this program</summary>
            <p>{runHelp[lang]}</p>
          </details>
        )}
        {second && lang !== "C++" && (
          <small>
            This extension uses C++17. Follow the dry run in plain English
            below.
          </small>
        )}
        <CodePanel lang={second ? "C++" : lang}>{code}</CodePanel>
        <h3>Read the code</h3>
        <p>{second ? e.reason : d.explain}</p>
        <DryRun
          steps={second ? e.steps : coreRuns[topic]}
          lines={
            second
              ? e.lines.map((n) => e.code.split("\n")[n - 1].trim())
              : undefined
          }
        />
        {second && (
          <p>
            Expected output <code>{e.output}</code>
          </p>
        )}
        <Cost
          time={second ? e.run : d.time}
          space={second ? e.memory : d.space}
          why={second ? extensionCosts[topic] : d.cost}
        />
      </div>
    </div>
  );
}
const extensionCosts = [
  "Every remainder check is constant work. The number of counters is independent of input length.",
  "Each prefix cell depends only on its predecessor and one input item. Each query uses two reads and one subtraction.",
  "Two hash operations per value take expected constant time. Collisions can give quadratic worst-case time. Up to two new keys per item may be stored.",
  "The write index moves at most once per input and writes into the original array.",
  "One feasibility check walks all n packages. Each check halves the range of possible capacities. No partition list needs to be stored.",
  "Every bracket causes at most one stack operation. A prefix of all openings forces the maximum depth.",
  "Every tree edge contributes one child result. The stored answers and the active call path account for all extra memory.",
  "Each vertex enters the queue once. Its outgoing edges are read once. The distance array and queue each hold at most V entries.",
  "Each positive target amount tries every denomination. The table contains target + 1 entries.",
  "Sorting by finish time dominates one forward pass. The scan keeps just the last accepted finish and the count.",
  "On reverse input, the ith insertion shifts i items. Their sum is n(n−1)/2. On sorted input the inner loop does no shifts.",
  "Each node has its link rewritten once. The same three pointers are reused.",
  "Each insertion and eviction travels at most the height of a heap with k+1 entries. With k fixed at two the scan is linear.",
  "There are two choices per position. Printing each of the 2ⁿ leaves costs n character writes. Only one path and its active calls stay live.",
  "Both boundaries move only to the right. At most n additions and n removals occur, even though one loop sits inside another.",
  "Each division removes one binary digit. The step counter and current value occupy a fixed number of machine words.",
];
