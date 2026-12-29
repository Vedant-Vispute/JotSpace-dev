// Each row pairs the changing state with the operation that caused it.
export const coreRuns = [
  [
    "total = 0|Initialize before entering the loop. An empty sum is zero.",
    "0 + 1 = 1|Read 1 and add it to the previous total.",
    "1 + 2 = 3|Use the saved 1, not the original zero.",
    "3 + 3 = 6|The loop ends. Print 6 once.",
  ],
  [
    "4|Initialize best with the first item.",
    "4 2|2 is smaller. Keep 4.",
    "4 2 7|7 replaces the previous best. Return 7.",
  ],
  [
    "∅|Begin with no keys.",
    "a:1|Missing a starts at zero. Increment it.",
    "a:1 b:1|The first b creates a separate entry.",
    "a:2 b:1|Increment a again. The number of keys stays two.",
  ],
  [
    "1 3 6|Start at indices 0 and 2.",
    "1 + 6 < 9|Even the largest partner is too small for 1. Discard it.",
    "3 + 6 = 9|The remaining endpoints work. Return indices 1 and 2.",
  ],
  [
    "lo:0 hi:3|Begin with all three values in [0,3).",
    "mid:1 value:4|4 is below 5. Set lo to 2 and keep hi at 3.",
    "mid:2 value:7|7 qualifies. Set hi to 2 without discarding that candidate.",
    "lo:2 hi:2|The range is empty. Index 2 is the insertion point.",
  ],
  [
    "2|Push 2. It is now the top.",
    "2 5|Push 5 above 2.",
    "2|Read and remove 5. The earlier value is still present.",
  ],
  [
    "root:0|Start a height calculation at the root.",
    "left:1|The left leaf has no children, so its height is one.",
    "left:1 right:1|The right leaf returns the same height.",
    "1 + max(1,1) = 2|Count the root once, then take the longer child path.",
  ],
  [
    "0|Discover vertex 0 and mark it.",
    "0 → 1|Reach 1 through the outgoing edge.",
    "1 → 0|Vertex 0 is already marked. Do not explore it again.",
    "seen:2|There are no unexplored neighbours. Count two vertices.",
  ],
  [
    "a:1 b:1|One way to reach zero, one way to reach one.",
    "1 + 1 = 2|Step two is reachable by a single jump or two short jumps.",
    "a:1 b:2|Move the two stored answers forward.",
    "1 + 2 = 3|The three choices are 1+1+1, 1+2 and 2+1.",
  ],
  [
    "5 1 3|Start with all available prices.",
    "1 3 5|Put them in increasing order.",
    "1|Pick the cheapest price.",
    "1 + 3 = 4|The next cheapest completes the required pair.",
  ],
  [
    "4 1 3|Start with the first value as a sorted prefix.",
    "1 4 3|Insert 1 before 4 in this illustrative ordering.",
    "1 3 4|Insert 3 between the two values. The final order is sorted.",
  ],
  [
    "4 → 7 → null|The cursor starts at the head with total zero.",
    "total:4 cursor:7|Add 4 before following the first link.",
    "total:11 cursor:null|Add 7. The null link stops the loop.",
  ],
  [
    "9|Insert the first item at the root.",
    "2 9|The new value 2 rises above 9.",
    "2 9 5|5 needs no swap because its parent is 2.",
    "minimum:2|Read the root. No deletion is needed.",
  ],
  [
    "i:0|Two decisions remain. Branch on the first position.",
    "skip → i:1|The second position can be skipped or taken. Two leaves contribute one each.",
    "take → i:1|The other first choice has two completions as well.",
    "2 + 2 = 4|Sum the disjoint branches. The empty subset counts.",
  ],
  [
    "1 3|The first two elements sum to 4. Report that sum.",
    "4 − 1 = 3|Discard the outgoing element.",
    "3 + 2 = 5|Include the next value. The second sum is 5.",
  ],
  [
    "steps:0|The counter starts at zero.",
    "steps:1|The first iteration increments the counter.",
    "steps:2|The second iteration does one more increment.",
    "steps:4|After two more increments half the input is processed.",
    "steps:8|Four further iterations finish the scan. Print 8.",
  ],
];
