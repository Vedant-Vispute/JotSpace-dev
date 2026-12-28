export type SubPattern = {
  name: string;
  cue: string;
  invariant: string;
  cpp: string;
};

export const topicPatterns: SubPattern[][] = [
  // 0: First programs
  [
    {
      name: "Fast I/O & 64-bit safety",
      cue: "Codeforces problems with n up to 2e5 or sums exceeding 2e9.",
      invariant:
        "Untie cin/cout, use '\\n' instead of endl, and store products or sums in long long.",
      cpp: "ios::sync_with_stdio(false);\ncin.tie(nullptr);\nlong long total = 0;",
    },
    {
      name: "Simulation & edge cases",
      cue: "Direct step-by-step rules on small inputs or multi-test-case problems.",
      invariant:
        "Reset every variable inside the test-case loop and test n = 1, 0, and negative values.",
      cpp: "int T; cin >> T;\nwhile (T--) {\n    int n; cin >> n;\n    // solve fresh\n}",
    },
  ],
  // 1: Arrays & strings
  [
    {
      name: "Prefix sums & range queries",
      cue: "Repeated subarray sum queries or zero-sum subarray detection.",
      invariant:
        "pref[0] = 0; sum of [l, r] (0-indexed) is pref[r + 1] - pref[l] in O(1).",
      cpp: "vector<long long> pref(n + 1, 0);\nfor (int i = 0; i < n; ++i) pref[i + 1] = pref[i] + a[i];",
    },
    {
      name: "Difference array",
      cue: "Many range-add updates [l, r] += val followed by a final array readout.",
      invariant:
        "Add +val at l and -val at r + 1, then take one prefix sum at the end.",
      cpp: "diff[l] += val;\ndiff[r + 1] -= val;",
    },
    {
      name: "Frequency & character counts",
      cue: "Anagrams, palindromes, or string rearrangement constraints.",
      invariant:
        "Use array<int, 26> for lowercase letters instead of hash maps for speed and simplicity.",
      cpp: "array<int, 26> cnt{};\nfor (char ch : s) ++cnt[ch - 'a'];",
    },
  ],
  // 2: Hash tables
  [
    {
      name: "Prefix sum + map",
      cue: "Count subarrays with sum K or equal counts of two values.",
      invariant:
        "Store count or earliest index of each prefix sum before updating with the current prefix.",
      cpp: "map<long long, int> seen;\nseen[0] = 1;\nfor (long long x : a) {\n    cur += x;\n    ans += seen[cur - k];\n    ++seen[cur];\n}",
    },
    {
      name: "Ordered map vs unordered_map",
      cue: "Codeforces inputs up to 2e5 where unordered_map can be hacked to O(n^2).",
      invariant:
        "Prefer std::map (O(log n)) or sort + compress; if using unordered_map on CF, use a custom splitmix64 hash.",
      cpp: "map<int, int> freq;\nfor (int x : a) ++freq[x];",
    },
  ],
  // 3: Two pointers
  [
    {
      name: "Opposite-ends squeeze",
      cue: "Sorted array asking for a pair sum, container area, or palindrome check.",
      invariant:
        "Every step discards an entire row/column of impossible pairs while keeping the optimum inside [l, r].",
      cpp: "int l = 0, r = n - 1;\nwhile (l < r) {\n    if (a[l] + a[r] < target) ++l;\n    else --r;\n}",
    },
    {
      name: "Fast & slow / merge scan",
      cue: "Merging two sorted sequences or deduplicating in-place.",
      invariant:
        "Write pointer only advances when keeping an element; both pointers move monotonically O(n).",
      cpp: "int w = 0;\nfor (int r = 0; r < n; ++r)\n    if (w == 0 || a[r] != a[w - 1]) a[w++] = a[r];",
    },
  ],
  // 4: Binary search
  [
    {
      name: "Binary search on answer",
      cue: "Minimize the maximum / maximize the minimum where feasibility is monotonic.",
      invariant:
        "Write ok(mid) in O(n), verify lo is impossible and hi is possible (or vice versa), and avoid mid overflow.",
      cpp: "long long lo = 0, hi = 1e18;\nwhile (lo + 1 < hi) {\n    long long mid = lo + (hi - lo) / 2;\n    if (ok(mid)) hi = mid; else lo = mid;\n}",
    },
    {
      name: "lower_bound & upper_bound",
      cue: "Count elements in [L, R] or find the first element >= x in sorted data.",
      invariant:
        "upper_bound(R) - lower_bound(L) gives the exact count of values in [L, R].",
      cpp: "auto cnt = upper_bound(a.begin(), a.end(), R)\n         - lower_bound(a.begin(), a.end(), L);",
    },
  ],
  // 5: Stacks
  [
    {
      name: "Monotonic stack (next greater / smaller)",
      cue: "Nearest larger/smaller element to the left or right, histogram area, subarray min/max sums.",
      invariant:
        "Store indices (not values). Each index is pushed once and popped at most once -> O(n).",
      cpp: "vector<int> st;\nfor (int i = 0; i < n; ++i) {\n    while (!st.empty() && a[st.back()] <= a[i]) st.pop_back();\n    st.push_back(i);\n}",
    },
    {
      name: "Bracket & expression matching",
      cue: "Valid parentheses, nested structure parsing, or adjacent cancellation.",
      invariant:
        "Check !st.empty() before reading st.back() and verify the stack is empty at the end.",
      cpp: "string st;\nfor (char ch : s) {\n    if (!st.empty() && matches(st.back(), ch)) st.pop_back();\n    else st.push_back(ch);\n}",
    },
  ],
  // 6: Trees
  [
    {
      name: "Tree DFS with parent parameter",
      cue: "Subtree sizes, depths, diameter, or path queries on an undirected tree.",
      invariant:
        "Pass (u, parent) instead of a visited array; skip w == parent.",
      cpp: "function<int(int,int)> dfs = [&](int u, int p) {\n    int sz = 1;\n    for (int v : g[u]) if (v != p) sz += dfs(v, u);\n    return sz;\n};",
    },
    {
      name: "Diameter & rerooting intuition",
      cue: "Longest path in a tree or farthest node from every vertex.",
      invariant:
        "Two BFS/DFS passes find the tree diameter: farthest from 0 gives u, farthest from u gives v.",
      cpp: "// 1. BFS from 0 -> farthest node u\n// 2. BFS from u -> farthest node v (dist[v] is diameter)",
    },
  ],
  // 7: Graphs
  [
    {
      name: "BFS for unweighted shortest path",
      cue: "Minimum moves on a grid or unweighted graph, or multi-source spread.",
      invariant:
        "Set dist[v] = dist[u] + 1 at push time (not pop time) so nodes aren't enqueued twice.",
      cpp: "vector<int> dist(n, -1);\nqueue<int> q; dist[src] = 0; q.push(src);\nwhile (!q.empty()) {\n    int u = q.front(); q.pop();\n    for (int v : g[u]) if (dist[v] == -1) { dist[v] = dist[u] + 1; q.push(v); }\n}",
    },
    {
      name: "Dijkstra (non-negative weights)",
      cue: "Shortest path with positive edge weights up to 1e9.",
      invariant:
        "Use a min-heap of (dist, node) with long long distances; skip stale entries where d > dist[u].",
      cpp: "using P = pair<long long, int>;\npriority_queue<P, vector<P>, greater<P>> pq;\npq.push({0, src});",
    },
    {
      name: "DSU (Disjoint Set Union) & components",
      cue: "Dynamic connectivity, cycle detection in undirected graphs, Kruskal MST.",
      invariant:
        "Path compression + union by size gives nearly O(1) amortized find/unite.",
      cpp: "int find(int x) { return p[x] == x ? x : p[x] = find(p[x]); }",
    },
  ],
  // 8: Dynamic programming
  [
    {
      name: "1D / 2D state design & knapsack",
      cue: "Count ways, minimum cost, or subset sum with bounded capacity/index.",
      invariant:
        "Write state meaning in plain words first, then transitions and base cases. For 0/1 knapsack, loop weight backwards.",
      cpp: "vector<long long> dp(W + 1, 0);\nfor (auto [w, v] : items)\n    for (int c = W; c >= w; --c)\n        dp[c] = max(dp[c], dp[c - w] + v);",
    },
    {
      name: "LIS in O(n log n)",
      cue: "Longest increasing or non-decreasing subsequence with n up to 2e5.",
      invariant:
        "tails[k] holds the smallest possible tail of an increasing subsequence of length k + 1.",
      cpp: "vector<int> tails;\nfor (int x : a) {\n    auto it = lower_bound(tails.begin(), tails.end(), x);\n    if (it == tails.end()) tails.push_back(x); else *it = x;\n}",
    },
  ],
  // 9: Greedy choices
  [
    {
      name: "Sort by end time / exchange argument",
      cue: "Interval scheduling, task ordering, or minimizing penalties.",
      invariant:
        "Prove that swapping any adjacent pair out of your sort order cannot improve the answer.",
      cpp: "sort(ev.begin(), ev.end(), [](auto& a, auto& b) {\n    return a.second < b.second;\n});",
    },
    {
      name: "Greedy + priority queue (regret greedy)",
      cue: "Take items in order, and if a budget is exceeded, drop the worst item taken so far.",
      invariant:
        "Maintain a max-heap of chosen costs so you can undo the costliest choice in O(log n).",
      cpp: "priority_queue<long long> pq;\n// push cost; while (sum > budget) { sum -= pq.top(); pq.pop(); }",
    },
  ],
  // 10: Sorting
  [
    {
      name: "Custom comparator & tie-breaking",
      cue: "Sorting structs/pairs by a derived key (ratio, deadline, coordinate).",
      invariant:
        "Comparators must define a strict weak ordering: return false when a and b are equal (never <=).",
      cpp: "sort(a.begin(), a.end(), [](const auto& x, const auto& y) {\n    return x.first != y.first ? x.first < y.first : x.second > y.second;\n});",
    },
    {
      name: "Coordinate compression",
      cue: "Values up to 1e9 that only matter by their relative order.",
      invariant:
        "Copy, sort, unique, and map each value with lower_bound in O(n log n).",
      cpp: "auto vals = a;\nsort(vals.begin(), vals.end());\nvals.erase(unique(vals.begin(), vals.end()), vals.end());",
    },
  ],
  // 11: Linked lists
  [
    {
      name: "Dummy head & pointer reversal",
      cue: "Deleting the head, merging lists, or reversing a sublist.",
      invariant:
        "A dummy node before head removes special cases; save next before overwriting cur->next.",
      cpp: "Node dummy{0, head}, *prev = &dummy, *cur = head;\nwhile (cur) { Node* nxt = cur->next; cur->next = prev; prev = cur; cur = nxt; }",
    },
    {
      name: "Floyd's cycle & midpoint",
      cue: "Finding the middle node or detecting a cycle in O(1) space.",
      invariant:
        "Check fast && fast->next before advancing fast by two steps.",
      cpp: "while (fast && fast->next) {\n    slow = slow->next;\n    fast = fast->next->next;\n}",
    },
  ],
  // 12: Heaps
  [
    {
      name: "Top-K & streaming median",
      cue: "Maintain k largest/smallest elements or dynamic median as values arrive.",
      invariant:
        "Keep a min-heap of size k for top-k largest; use two balanced heaps for streaming median.",
      cpp: "priority_queue<int, vector<int>, greater<int>> pq;\nfor (int x : a) {\n    pq.push(x);\n    if ((int)pq.size() > k) pq.pop();\n}",
    },
    {
      name: "Lazy deletion with priority_queue",
      cue: "Need to remove arbitrary elements from a heap without std::multiset.",
      invariant:
        "Track deleted items in a second heap or count map, popping stale tops before reading.",
      cpp: "while (!pq.empty() && del[pq.top()] > 0) {\n    --del[pq.top()]; pq.pop();\n}",
    },
  ],
  // 13: Recursion & backtracking
  [
    {
      name: "Choose / skip & bitmask enumeration",
      cue: "Generate subsets, permutations, or try all combinations for n <= 20.",
      invariant:
        "For n <= 20, iterating mask from 0 to (1 << n) - 1 is often cleaner and faster than recursion.",
      cpp: "for (int mask = 0; mask < (1 << n); ++mask) {\n    for (int i = 0; i < n; ++i)\n        if (mask & (1 << i)) { /* include i */ }\n}",
    },
    {
      name: "Pruning invalid branches early",
      cue: "Constraint satisfaction (N-Queens, Sudoku, target sum) where naive search TLEs.",
      invariant:
        "Sort candidates, check bounds before recursing, and undo every mutation after the call returns.",
      cpp: "if (curSum > target) return; // prune\npath.push_back(x); dfs(i + 1, curSum + x); path.pop_back();",
    },
  ],
  // 14: Sliding window
  [
    {
      name: "Variable window (at most / longest valid)",
      cue: "Longest subarray/substring satisfying a monotonic condition (sum <= K, <= K distinct).",
      invariant:
        "Expand right by 1, shrink left while invalid, then update the answer with r - l + 1.",
      cpp: "int l = 0;\nfor (int r = 0; r < n; ++r) {\n    add(a[r]);\n    while (!valid()) remove(a[l++]);\n    best = max(best, r - l + 1);\n}",
    },
    {
      name: "Monotonic deque (sliding window max)",
      cue: "Maximum or minimum of every contiguous subarray of fixed size k.",
      invariant:
        "Pop indices <= i - k from the front and smaller values from the back; front is always the max.",
      cpp: "deque<int> dq;\nfor (int i = 0; i < n; ++i) {\n    while (!dq.empty() && dq.front() <= i - k) dq.pop_front();\n    while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();\n    dq.push_back(i);\n}",
    },
  ],
  // 15: Time & space complexity
  [
    {
      name: "Constraint-to-complexity map (CP rule of thumb)",
      cue: "Reading n <= 20, 500, 2000, 2e5, or 1e18 on Codeforces.",
      invariant:
        "~1e8 simple ops/sec: n<=20 -> O(2^n), n<=500 -> O(n^3), n<=5000 -> O(n^2), n<=2e5 -> O(n log n), n<=1e18 -> O(log n) or O(1).",
      cpp: "// n <= 2e5 -> aim for O(n) or O(n log n)\n// n <= 1e18 -> binary search, math, or matrix expo",
    },
    {
      name: "Amortized & hidden log factors",
      cue: "Nested loops that still run in O(n), or std::map inside an O(n log n) loop.",
      invariant:
        "Count total pushes/pops across the whole run (two pointers, monotonic stack, DSU) rather than worst-case single iteration.",
      cpp: "// Total inner-loop steps across all i <= n -> O(n) amortized",
    },
  ],
];

export function offlineHint(topicIndex: number, difficulty: string) {
  const patterns = topicPatterns[topicIndex] || [];
  const hard =
    difficulty === "Hard" || Number(difficulty) >= 1500;
  const medium =
    difficulty === "Medium" ||
    (Number(difficulty) >= 1100 && Number(difficulty) < 1500);
  const picked = patterns[hard && patterns.length > 1 ? 1 : 0] || patterns[0];
  return {
    pattern: picked
      ? `${picked.name}: ${picked.cue}`
      : "Identify the core invariant before coding.",
    checklist: picked
      ? `${picked.invariant}${
          hard
            ? " Check for 64-bit overflow (long long), tight time limits, and corner cases (n = 1, duplicates, all equal)."
            : medium
              ? " Trace a small tricky example by hand before submitting."
              : " Test empty/single-element inputs and boundary indices."
        }`
      : "Trace a small example by hand before writing code.",
    cpp: picked?.cpp || "",
  };
}

export const cppMastery = [
  {
    title: "Fast I/O & 64-bit Overflow",
    summary:
      "Most early Codeforces WA/TLE bugs come from int overflow (max ~2.1e9) or flushing stdout with endl.",
    code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int t;
    cin >> t;
    while (t--) {
        long long n;
        cin >> n;
        cout << n * (n + 1) / 2 << '\\n';
    }
}`,
    pitfall:
      "Even if the destination is long long, `int * int` overflows before assignment. Cast with `1LL * a * b`.",
  },
  {
    title: "Vectors, Pairs & Structured Bindings (C++17)",
    summary:
      "Prefer std::vector over raw arrays. Use structured bindings for clean, bug-free loops over pairs and maps.",
    code: `vector<pair<int, int>> pts = {{3, 10}, {1, 5}, {2, 8}};
sort(pts.begin(), pts.end());
for (auto [x, y] : pts) {
    cout << x << " -> " << y << '\\n';
}`,
    pitfall:
      "Avoid `v.size() - 1` when `v` might be empty — `size()` is unsigned, so `0 - 1` wraps to ~1.8e19. Cast `(int)v.size()`.",
  },
  {
    title: "Sorting, Lambdas & Binary Search",
    summary:
      "Custom lambdas + lower_bound/upper_bound cover 80% of Codeforces 1000–1400 problems.",
    code: `vector<int> a = {5, 2, 5, 1, 9};
sort(a.begin(), a.end(), [](int x, int y) { return x < y; });
int ge5 = a.end() - lower_bound(a.begin(), a.end(), 5); // count >= 5`,
    pitfall:
      "A comparator must return `false` for equal elements (`x < y`, never `x <= y`), or std::sort invokes undefined behavior.",
  },
  {
    title: "Ordered set, multiset & map",
    summary:
      "Balanced BST containers keep keys sorted with O(log n) insert, erase, and lower_bound.",
    code: `multiset<int> ms = {4, 4, 7};
auto it = ms.find(4);
if (it != ms.end()) ms.erase(it); // removes ONE copy of 4
// ms.erase(4) would remove ALL copies!`,
    pitfall:
      "Never call `std::lower_bound(s.begin(), s.end(), x)` on a set/map — that's O(n). Always use `s.lower_bound(x)` for O(log n).",
  },
  {
    title: "Priority Queue (Min-Heap & Max-Heap)",
    summary:
      "Essential for Dijkstra, greedy scheduling, and top-K problems.",
    code: `priority_queue<int> maxHeap;
priority_queue<int, vector<int>, greater<int>> minHeap;
minHeap.push(9); minHeap.push(2); minHeap.push(5);
cout << minHeap.top(); // 2`,
    pitfall:
      "Always check `!pq.empty()` before `pq.top()` or `pq.pop()`.",
  },
  {
    title: "Bitmasks & Modular Arithmetic",
    summary:
      "Clean bit tricks for subsets (n <= 20) and safe modulo math for DP/combinatorics.",
    code: `const long long MOD = 1'000'000'007;
auto modPow = [&](long long a, long long e) {
    long long r = 1;
    for (a %= MOD; e > 0; e >>= 1) {
        if (e & 1) r = r * a % MOD;
        a = a * a % MOD;
    }
    return r;
};`,
    pitfall:
      "Use `1LL << k` (not `1 << k`) when `k >= 31`, and normalize negative remainders with `(x % MOD + MOD) % MOD`.",
  },
];
