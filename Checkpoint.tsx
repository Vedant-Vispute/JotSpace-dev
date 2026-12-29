import React, { useState } from "react";
const review = [
  [
    "Start at 2. Add only the even values in [5, 4, 2, 1]. What is the final total?",
    8,
    "Ignore 5 and 1. The initial 2 still counts, so 2 + 4 + 2 = 8.",
  ],
  [
    "For [3, −2, 8, 4], what is the sum from index 1 through 2 inclusive?",
    6,
    "The first three sum to 9. Subtract the first value 3, leaving 6.",
  ],
  [
    "How many index pairs i < j sum to 6 in [3, 3, 3, 3]?",
    6,
    "The four positions find 0, 1, 2 and 3 earlier partners. Add them to get 6.",
  ],
  [
    "In [1, 4, 6, 9], target 10, how many comparisons does the endpoint method need to find any pair?",
    1,
    "The initial endpoints 1 and 9 already work. Stop immediately.",
  ],
  [
    "What zero-based insertion index does lower bound return for target 8 in [2, 4, 7]?",
    3,
    "Every tested value is too small. Index 3 means the end, not an element you can read.",
  ],
  [
    "How many openings remain after reading (()(() from left to right?",
    2,
    "Track depths 1, 2, 1, 2, 3 and 2. A positive final depth means unmatched openings.",
  ],
  [
    "A root has two children. One child has a single leaf below it. What is the height measured in nodes?",
    3,
    "The longer path contains the root, its child and that child’s leaf. Count nodes, not edges.",
  ],
  [
    "Edges are 0→1, 0→2, 1→2 and 2→3. What is the shortest distance from 0 to 3 in edges?",
    2,
    "BFS discovers 1 and 2 at distance one. From 2 it reaches 3 in one more edge.",
  ],
  [
    "With steps of one or two, how many ways lead to step 5?",
    8,
    "Starting at zero, the counts are 1, 1, 2, 3, 5, 8. Each combines the previous two.",
  ],
  [
    "With budget 9 and independent costs [6, 4, 3, 2], what is the maximum number of items?",
    3,
    "Take 2, 3 and 4. They sum to 9. All four cost 15.",
  ],
  [
    "How many existing elements shift right when inserting 3 into the sorted prefix [1, 4, 7, 9]?",
    3,
    "Shift 9, 7 and 4 once each. The 1 stays in its position.",
  ],
  [
    "For 8 → 5 → 2 → null, what is the new head value after reversal?",
    2,
    "The last non-null node becomes the new head. Its successor is now 5.",
  ],
  [
    "Keep only the largest three entries of [8, 2, 6, 9, 5] in a min-heap. What is at the root?",
    6,
    "The retained entries are 6, 8 and 9. The smallest retained entry is the third largest.",
  ],
  [
    "How many length-three binary strings exist, counting leading zeroes?",
    8,
    "Each of three positions has two choices. The eight paths include 000.",
  ],
  [
    "What is the largest sum of exactly two consecutive values in [−3, −1, −4, −2]?",
    -4,
    "The sums are −4, −5 and −6. Zero cannot win because an empty range is forbidden.",
  ],
  [
    "For n = 32, how many integer halvings take n to 1?",
    5,
    "The values are 32, 16, 8, 4, 2, 1. Count the five transitions.",
  ],
] as const;
export function Checkpoint({ topic }) {
  const [q, expected, reason] = review[topic];
  const [answer, set] = useState(""),
    [result, show] = useState("");
  return (
    <form
      className="checkpoint"
      onSubmit={(e) => {
        e.preventDefault();
        show(
          Number(answer) === expected
            ? "Correct. " + reason
            : "Try another trace. Check the starting value and count each operation once.",
        );
      }}
    >
      <h3>Check your understanding</h3>
      <label>
        {q}
        <input
          required
          type="number"
          step="1"
          value={answer}
          onChange={(e) => {
            set(e.target.value);
            show("");
          }}
          placeholder="Your answer"
        />
      </label>
      <div className="wrap">
        <button type="submit" disabled={!answer}>
          Check result
        </button>
        <button type="button" onClick={() => show(reason)}>
          Explain the answer
        </button>
      </div>
      <p role="status">{result}</p>
    </form>
  );
}
