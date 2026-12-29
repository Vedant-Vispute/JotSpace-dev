export type SubPattern = {
  name: string;
  cue: string;
  invariant: string;
  cpp: string;
};

export const topicPatterns: SubPattern[][] = [
  // 0: First programs & Number Theory foundations
  [
    {
      name: "Fast I/O & 64-bit safety",
      cue: "Codeforces problems with n up to 2e5 or sums exceeding 2e9.",
      invariant:
        "Untie cin/cout, use '\\n' instead of endl, and store products or sums in long long.",
      cpp: "ios::sync_with_stdio(false);\ncin.tie(nullptr);\nlong long total = 0;",
    },
    {
      name: "Number theory: GCD, LCM & O(sqrt(n)) divisors",
      cue: "Divisibility, common periods, pairing factors, or prime factorization up to 1e12.",
      invariant:
        "lcm(a, b) = (a / std::gcd(a, b)) * b (divide BEFORE multiplying to avoid overflow!); factors come in pairs (d, n / d).",
      cpp: "long long g = std::gcd(a, b), l = (a / g) * b;\nfor (long long d = 1; d * d <= n; ++d)\n    if (n % d == 0) { /* d and n/d */ }",
    },
    {
      name: "Sieve of Eratosthenes & modular inverse",
      cue: "Many primality/factor queries up to 1e6, or division modulo prime 1e9+7.",
      invariant:
        "Start crossing multiples at p * p (O(n log log n)). Under prime MOD, a / b % MOD = a * modPow(b, MOD - 2) % MOD.",
      cpp: "vector<bool> prime(N + 1, true); prime[0] = prime[1] = false;\nfor (int p = 2; 1LL * p * p <= N; ++p)\n    if (prime[p]) for (int x = p * p; x <= N; x += p) prime[x] = false;",
    },
  ],
  // 1: Arrays, strings & constructive invariants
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
      name: "Constructive parity & invariants",
      cue: "Build an array/grid meeting constraints, or determine if operations can reach a target state.",
      invariant:
        "Check parity (sum % 2, XOR, count of inversions/negatives) and extreme cases (n = 1, 2, even vs odd) before coding.",
      cpp: "// Operation adds +1 to two elements -> sum parity never changes!\nif (totalSum % 2 != 0 || maxElem * 2 > totalSum) cout << \"NO\\n\";",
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
  // 13: Recursion, backtracking & bitmasks
  [
    {
      name: "Choose / skip & bitmask enumeration",
      cue: "Generate subsets, permutations, or try all combinations for n <= 20.",
      invariant:
        "For n <= 20, iterating mask from 0 to (1 << n) - 1 is often cleaner and faster than recursion.",
      cpp: "for (int mask = 0; mask < (1 << n); ++mask) {\n    for (int i = 0; i < n; ++i)\n        if (mask & (1 << i)) { /* include i */ }\n}",
    },
    {
      name: "Bitwise XOR & independent bit contribution",
      cue: "Subarray XOR, pairwise XOR sums, or toggling bits across ranges.",
      invariant:
        "x ^ x = 0 and x ^ 0 = x (prefix XOR answers range XOR in O(1)!). For sum of AND/OR/XOR, solve each bit 0..29 independently.",
      cpp: "for (int b = 0; b < 30; ++b) {\n    long long ones = 0;\n    for (int x : a) if ((x >> b) & 1) ++ones;\n    ans += ones * (n - ones) * (1LL << b); // pairwise XOR sum\n}",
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

    long long n = 100000;
    cout << n * (n + 1) / 2 << '\\n';
}`,
    pitfall:
      "Even if the destination is long long, `int * int` overflows before assignment. Cast with `1LL * a * b`.",
    easyQ: "What does `n * (n + 1) / 2` print for `long long n = 100000`?",
    out: "5000050000",
    medQ: "Why does `int n = 100000; long long s = n * (n + 1) / 2;` produce Wrong Answer?",
    medA: "`n * (n + 1)` multiplies two 32-bit ints first (10^10 > 2.14e9), overflowing before converting to `long long`. Write `1LL * n * (n + 1) / 2`.",
    hardQ: "Write a multi-test-case C++17 main loop with fast I/O that reads `n` up to 10^9 and prints the sum of multiples of `k` <= `n` in O(1) without overflow.",
    hardA: "Let `long long m = n / k;` and print `k * m * (m + 1) / 2` (or use `__int128` if `k * m * m` can exceed 9e18). Use `'\\n'`, never `endl`.",
  },
  {
    title: "Vectors, Pairs & 2D Adjacency Lists",
    summary:
      "Prefer std::vector over raw arrays. Use structured bindings and `vector<vector<int>>` for dynamic graphs.",
    code: `vector<pair<int, int>> pts = {{3, 10}, {1, 5}, {2, 8}};
sort(pts.begin(), pts.end());
cout << pts[0].second;`,
    pitfall:
      "Avoid `v.size() - 1` when `v` might be empty — `size()` is unsigned, so `0 - 1` wraps to ~1.8e19. Cast `(int)v.size()`.",
    easyQ: "What value is printed by `cout << pts[0].second;` after sorting?",
    out: "5",
    medQ: "Why should a multi-test-case graph problem use `vector<vector<int>> g(n + 1)` inside the loop instead of a global `vector<int> g[200005]`?",
    medA: "A local `vector<vector<int>> g(n + 1)` allocates only `O(n)` per test case (safe when sum of n <= 2e5) and can never forget to clear an old test case's edges.",
    hardQ: "Read `m` undirected weighted edges `(u, v, w)` into an adjacency list `g` and iterate over neighbors of `u` using C++17 structured bindings.",
    hardA: "`vector<vector<pair<int,long long>>> g(n + 1);` push `{v, w}` and `{u, w}`, then `for (auto [to, w] : g[u]) { ... }`.",
  },
  {
    title: "Sorting, Lambdas & Binary Search",
    summary:
      "Custom lambdas + lower_bound/upper_bound cover 80% of Codeforces 1000–1400 problems.",
    code: `vector<int> a = {5, 2, 5, 1, 9};
sort(a.begin(), a.end());
cout << (a.end() - lower_bound(a.begin(), a.end(), 5));`,
    pitfall:
      "A comparator must return `false` for equal elements (`x < y`, never `x <= y`), or std::sort invokes undefined behavior.",
    easyQ: "How many elements >= 5 does the snippet print?",
    out: "3",
    medQ: "How do you count elements strictly inside `[L, R]` in a sorted vector `a` in O(log n)?",
    medA: "`upper_bound(a.begin(), a.end(), R) - lower_bound(a.begin(), a.end(), L)`.",
    hardQ: "Sort a `vector<pair<int,int>>` by `.first` ascending, breaking ties by `.second` descending, without UB.",
    hardA: "`sort(v.begin(), v.end(), [](const auto& a, const auto& b) { return a.first != b.first ? a.first < b.first : a.second > b.second; });`",
  },
  {
    title: "Ordered set, multiset & map",
    summary:
      "Balanced BST containers keep keys sorted with O(log n) insert, erase, and lower_bound.",
    code: `multiset<int> ms = {4, 4, 7};
ms.erase(ms.find(4));
cout << ms.size();`,
    pitfall:
      "Never call `std::lower_bound(s.begin(), s.end(), x)` on a set/map — that's O(n). Always use `s.lower_bound(x)` for O(log n).",
    easyQ: "What does `cout << ms.size();` print after erasing `ms.find(4)`?",
    out: "2",
    medQ: "What happens if you call `ms.erase(4)` vs `ms.erase(ms.find(4))` when `4` is NOT in the multiset?",
    medA: "`ms.erase(4)` deletes ALL copies (or 0 if absent). `ms.erase(ms.end())` is undefined behavior/crash — always check `auto it = ms.find(4); if (it != ms.end()) ms.erase(it);`.",
    hardQ: "Given ticket prices in a `multiset<int>` and a customer max budget `x`, find and remove the largest ticket `<= x` in O(log n).",
    hardA: "`auto it = ms.upper_bound(x); if (it == ms.begin()) cout << -1; else { --it; cout << *it; ms.erase(it); }` (CSES Concert Tickets pattern).",
  },
  {
    title: "Priority Queue (Min-Heap & Max-Heap)",
    summary:
      "Essential for Dijkstra, regret-greedy scheduling, and top-K problems.",
    code: `priority_queue<int, vector<int>, greater<int>> pq;
for (int x : {9, 2, 5}) pq.push(x);
pq.pop();
cout << pq.top();`,
    pitfall:
      "Always check `!pq.empty()` before `pq.top()` or `pq.pop()`.",
    easyQ: "What value is printed by `cout << pq.top();` after one `pop()`?",
    out: "5",
    medQ: "In Dijkstra with `priority_queue<pair<long long,int>, ..., greater<>>`, why do we write `if (d != dist[u]) continue;` after popping `(d, u)`?",
    medA: "Because `std::priority_queue` has no decrease-key; pushing better distances leaves stale pairs in the heap. Skipping `d != dist[u]` guarantees O((V + E) log V).",
    hardQ: "Maintain the `k` largest numbers seen in a stream of `n` integers in O(n log k) time and O(k) memory.",
    hardA: "Use a min-heap `pq`; push each `x`, and `if ((int)pq.size() > k) pq.pop();`. The heap keeps the `k` largest values with the k-th largest at `pq.top()`.",
  },
  {
    title: "Bitmasks & Modular Arithmetic",
    summary:
      "Clean bit tricks for subsets (n <= 20) and safe modulo math for DP/combinatorics.",
    code: `int mask = (1 << 3) | (1 << 1);
cout << __builtin_popcount(mask);`,
    pitfall:
      "Use `1LL << k` (not `1 << k`) when `k >= 31`, and normalize negative remainders with `(x % MOD + MOD) % MOD`.",
    easyQ: "What does `__builtin_popcount(mask)` print?",
    out: "2",
    medQ: "Why does `(a - b) % MOD` fail in C++ when `a < b`, and how do you fix it?",
    medA: "C++ `%` preserves negative sign (e.g. `-3 % 7 == -3`). Always write `((a - b) % MOD + MOD) % MOD`.",
    hardQ: "Iterate over all non-empty submasks of a bitmask `m` in O(3^n) total across all masks.",
    hardA: "`for (int sub = m; sub > 0; sub = (sub - 1) & m) { /* process sub */ }`.",
  },
];
