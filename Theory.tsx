import React, { useState, useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import { topics } from "./topics";
const models = [
  [
    "Accumulate a result",
    "A variable holds the answer so far. Each pass adds one input. Before the first pass the sum is zero, so even an empty input has a defined result.",
    "Adding one more value costs one addition. Storing only the total takes constant extra space.",
    ["0", "0 + 1 = 1", "1 + 2 = 3", "3 + 3 = 6"],
  ],
  [
    "Keep the best value so far",
    "Start with the first element. After visiting index i, best is the largest value from index 0 through i. When the next value is smaller, keep the old maximum.",
    "Reading by index is constant time. Finding the maximum requires seeing every element. Strings use similar scans, but their indexing rules depend on the language.",
    ["4 | 2 7", "4 2 | 7", "4 2 7 |", "max = 7"],
  ],
  [
    "Map a key to its count",
    "A hash function maps a key to a bucket. A lookup still checks equality because different keys may land in the same bucket. Read the old frequency and add one.",
    "For n inputs and k distinct keys, counting usually takes O(n) time and O(k) space. Poor hashing can make individual operations linear.",
    ["a b a", "a:1", "a:1 b:1", "a:2 b:1"],
  ],
  [
    "Eliminate one endpoint",
    "On sorted input, a sum below the target rules out the current left value. Even the largest partner was too small. If the sum is too high, move the right end instead.",
    "Each move shortens the interval, giving at most n moves. Sorting first costs extra time.",
    ["1 3 6", "1 + 6 < 9", "3 6", "3 + 6 = 9"],
  ],
  [
    "Maintain a search interval",
    "For a lower bound, keep all possible answers in [lo, hi], with hi initially n. Compare the middle value to the target. Values below it are ruled out through mid. Otherwise mid may still be the answer.",
    "Each comparison at least halves the remaining search range. When lo equals hi, return lo. If it equals n, no qualifying value exists.",
    ["2 4 7", "4 < 5", "7 ≥ 5", "index 2"],
  ],
  [
    "Last in, first out",
    "Only the top of a stack is accessible. Push an opening bracket. A closing bracket must match the latest unmatched opener, so compare it to the top before popping.",
    "Each bracket enters and leaves at most once. A full scan costs O(n), and deeply nested input can use O(n) memory.",
    ["empty", "2", "2 5", "pop → 5", "2"],
  ],
  [
    "Combine subtree answers",
    "A tree node can have smaller trees as children. Compute each child height, take the larger, then add one for the current node. An empty subtree has height zero.",
    "Each node is visited once. The active calls use space proportional to height h, up to n on a chain.",
    ["root", "left = 1", "right = 1", "1 + 1 = 2"],
  ],
  [
    "Visit each vertex once",
    "Breadth-first search puts new neighbours at the back of a queue. Mark them on discovery so a cycle cannot add the same node again. Each layer is one edge farther from the start.",
    "With adjacency lists, traversal inspects each reachable vertex and its outgoing edges. Extra state for the queue and visited set is O(V).",
    ["queue 0", "visit 0", "queue 1", "visit 1", "skip 0"],
  ],
  [
    "Reuse overlapping answers",
    "Define ways[i] as the number of ways to reach step i. Every path arrives from i−1 or i−2. Those groups are disjoint, so add their counts. There is one way to stay at step zero.",
    "Compute from small to large. Keeping just the previous two counts reduces extra storage to O(1).",
    ["1", "1 1", "1 1 2", "1 1 2 3", "1 1 2 3 5"],
  ],
  [
    "Justify the local choice",
    "To minimise the sum of two distinct purchases, pick the two lowest prices. If a selection skips a cheaper price, exchanging a more expensive choice for it cannot increase the total.",
    "An exchange argument explains why the local choice is safe. A different objective or constraint may break that argument.",
    ["5 1 3", "1 3 5", "take 1", "take 3", "cost 4"],
  ],
  [
    "Grow a sorted prefix",
    "Selection sort finds the smallest element of the unsorted suffix and swaps it into its final position. After each pass the sorted prefix grows by one.",
    "Selection sort uses O(n²) comparisons. Merge sort divides and merges in O(n log n) time, normally using an extra array.",
    ["4 1 3", "min 1", "1 | 4 3", "1 3 | 4", "1 3 4"],
  ],
  [
    "Follow references",
    "A node stores a value and a reference to its successor. Walk with a separate cursor to preserve the head. End at null. When reversing, save the successor before changing a link.",
    "Index access requires a walk. Inserting after a known node needs only a constant number of link updates.",
    ["4 → 7", "sum 4", "7 → null", "sum 11"],
  ],
  [
    "Expose the smallest key",
    "In a min-heap every parent is no larger than its children. Insert at the end and move up until the order holds. To pop, replace the root with the last item and move it down.",
    "The minimum is available in O(1). Insert and removal follow a single path in a complete tree, costing O(log n).",
    ["9", "9 2", "2 9", "2 9 5", "5 9"],
  ],
  [
    "Choose, explore, undo",
    "For each element, recurse once without it and once with it. Restore the partial selection after returning so siblings start from the same state. Stop when every position has a decision.",
    "There are 2ⁿ leaves for n binary decisions. Copying all subsets can cost O(n · 2ⁿ), with O(n) active recursion depth.",
    ["∅", "∅ a", "∅ a b ab", "4 subsets"],
  ],
  [
    "Update only the boundaries",
    "For a fixed-width sum, remove the outgoing value and add the incoming value. The overlap stays unchanged. Start by summing the first complete window.",
    "A scan takes O(n) instead of recomputing every window. Verify that the width is positive and at most n.",
    ["1 3 | 2", "sum 4", "4 − 1", "3 + 2", "sum 5"],
  ],
  [
    "Count work as the input grows",
    "Let n be the number of elements. A direct lookup does one unit of work. A scan does n. Two nested full scans do n². Halving a range until one item remains takes about log₂ n steps.",
    "Big O bounds growth as n increases. Sequential loops add costs. Nested loops multiply only when the inner work repeats fully. Count extra memory separately, including recursion frames.",
    ["1", "2", "4", "8", "16", "32", "64"],
  ],
];
export function Theory({ topic, embedded = false }) {
  const [title, why, cost, frames] = models[topic] as [
    string,
    string,
    string,
    string[],
  ];
  const [k, K] = useState(0),
    [playing, P] = useState(false),
    reduce = useReducedMotion();
  useEffect(() => {
    if (!playing) return;
    let id = setTimeout(() => {
      if (k === frames.length - 1) P(false);
      else K(k + 1);
    }, 1350);
    return () => clearTimeout(id);
  }, [k, playing]);
  const n = 2 ** k;
  return (
    <div className="theory">
      {!embedded && (
        <>
          <h3>{title}</h3>
          <p>{why}</p>
        </>
      )}
      <div className="diagram">
        <small>
          {topic === 15
            ? "Input size n = " + n
            : "Step " + (k + 1) + " / " + frames.length}
        </small>
        {topic === 15 ? (
          ["O(1)", "O(log n)", "O(n)", "O(n²)"].map((name, j) => {
            const v = [1, k, n, n * n][j];
            return (
              <div className="growth" key={name}>
                <b>{name}</b>
                <div>
                  <motion.i
                    animate={{ width: (100 * v) / (n * n) + "%" }}
                    transition={{ duration: reduce ? 0 : 0.45 }}
                  />
                </div>
                <strong>{v}</strong>
              </div>
            );
          })
        ) : (
          <div className="blocks">
            {frames[k].split(" ").map((v, i) => (
              <motion.b
                key={v + i}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {v}
              </motion.b>
            ))}
          </div>
        )}
        <div className="wrap">
          <button
            disabled={!k}
            onClick={() => {
              P(false);
              K(k - 1);
            }}
          >
            Back
          </button>
          <button
            className="primary"
            onClick={() => {
              if (k === frames.length - 1) K(0);
              P(!playing);
            }}
          >
            {playing ? "Pause" : "Play"}
          </button>
          <button
            onClick={() => {
              P(false);
              K((k + 1) % frames.length);
            }}
          >
            {k === frames.length - 1 ? "Restart" : "Next step"}
          </button>
        </div>
      </div>
      {!embedded && (
        <>
          <h3>Cost and trade-offs</h3>
          <p>{cost}</p>
          <small>{topics[topic][3]}</small>
        </>
      )}
    </div>
  );
}
