import courses from "./playlists.json" with { type: "json" };
import { topics, video } from "./topics.ts";
export const languages = ["C++", "Java", "Python", "JavaScript"] as const;
export const spoken = ["English", "Hindi", "Hinglish"] as const;
export const tracks = [
  "Campus placements",
  "Interview revision",
  "Competitive programming",
  "Learn from scratch",
] as const;
export const trackOrder = [
  [0, 1, 15, 10, 2, 4, 3, 13, 11, 5, 14, 6, 12, 7, 8, 9],
  [0, 1, 15, 10, 2, 4, 3, 13, 11, 5, 14, 6, 12, 7, 8, 9],
  [0, 1, 15, 10, 4, 3, 13, 11, 5, 14, 6, 12, 2, 7, 8, 9],
  [0, 1, 15, 10, 2, 4, 3, 13, 11, 5, 14, 6, 12, 7, 8, 9],
];
const cpp = [
  "int total = 0;\nfor (int x : {1, 2, 3}) {\n    total += x;\n}\ncout << total;",
  "vector<int> a{4, 2, 7};\ncout << *max_element(a.begin(), a.end());",
  "unordered_map<char, int> count;\nfor (char ch : string(\"aba\")) ++count[ch];\ncout << count['a'] << \" \" << count['b'];",
  'vector<int> a{1, 3, 6};\nint l = 0, r = a.size() - 1;\nwhile (l < r) {\n    int sum = a[l] + a[r];\n    if (sum == 9) break;\n    if (sum < 9) ++l; else --r;\n}\ncout << l << " " << r;',
  "vector<int> a{2, 4, 7};\nauto i = lower_bound(a.begin(), a.end(), 5);\ncout << i - a.begin();",
  "stack<int> values;\nvalues.push(2);\nvalues.push(5);\ncout << values.top();\nvalues.pop();",
  "vector<vector<int>> tree{{1,2},{},{}};\nfunction<int(int)> height = [&](int v) {\n    int h = 0;\n    for (int w : tree[v]) h = max(h, height(w));\n    return 1 + h;\n};\ncout << height(0);",
  "vector<vector<int>> graph{{1},{0}};\nvector<bool> seen(graph.size());\nint reached = 0;\nfunction<void(int)> dfs = [&](int v) {\n    if (seen[v]) return;\n    seen[v] = true;\n    ++reached;\n    for (int w : graph[v]) dfs(w);\n};\ndfs(0);\ncout << reached;",
  "int a = 1, b = 1;\nfor (int i = 2; i <= 3; ++i) {\n    int next = a + b;\n    a = b;\n    b = next;\n}\ncout << b;",
  "vector<int> costs{5,1,3};\nsort(costs.begin(), costs.end());\ncout << costs[0] + costs[1];",
  "vector<int> a{4,1,3};\nsort(a.begin(), a.end());\nfor (int x : a) cout << x << ' ';",
  "struct Node { int x; Node* next; };\nNode tail{7,nullptr}, head{4,&tail};\nint total = 0;\nfor (Node* n=&head; n; n=n->next) total+=n->x;\ncout << total;",
  "priority_queue<int, vector<int>, greater<int>> q;\nfor (int x : {9,2,5}) q.push(x);\ncout << q.top();",
  "function<int(int)> count = [&](int i) {\n    if (i==2) return 1;\n    return count(i+1) + count(i+1);\n};\ncout << count(0);",
  "vector<int> a{1,3,2};\nint s=a[0]+a[1];\ncout << s;\nfor (int i=2; i<a.size(); ++i) {\n    s+=a[i]-a[i-2]; cout << ' ' << s;\n}",
];
const java = [
  "int total = 0;\nfor (int x : new int[]{1, 2, 3}) {\n    total += x;\n}\nSystem.out.println(total);",
  "int[] a = {4, 2, 7};\nSystem.out.println(Arrays.stream(a).max().getAsInt());",
  "Map<Character,Integer> counts = new HashMap<>();\nfor (char ch : \"aba\".toCharArray()) counts.merge(ch, 1, Integer::sum);\nSystem.out.println(counts.get('a') + \" \" + counts.get('b'));",
  'int[] a = {1, 3, 6};\nint l = 0, r = a.length - 1;\nwhile (l < r) {\n    int sum = a[l] + a[r];\n    if (sum == 9) break;\n    if (sum < 9) ++l; else --r;\n}\nSystem.out.println(l + " " + r);',
  "int[] a = {2,4,7};\nint lo=0, hi=a.length;\nwhile(lo<hi) {\n    int mid=lo+(hi-lo)/2;\n    if(a[mid]<5) lo=mid+1; else hi=mid;\n}\nSystem.out.println(lo);",
  "Deque<Integer> stack = new ArrayDeque<>();\nstack.push(2);\nstack.push(5);\nSystem.out.println(stack.pop());",
  "int[][] tree = {{1,2},{},{}};\nclass Tree {\n    int height(int v) {\n        int h = 0;\n        for (int w : tree[v]) h = Math.max(h, height(w));\n        return 1 + h;\n    }\n}\nSystem.out.println(new Tree().height(0));",
  "int[][] graph = {{1},{0}};\nboolean[] seen = new boolean[graph.length];\nint reached=1; seen[0]=true;\nDeque<Integer> q = new ArrayDeque<>();\nq.push(0);\nwhile (!q.isEmpty()) {\n    int v = q.pop();\n    for (int w : graph[v]) if (!seen[w]) {\n        seen[w]=true; ++reached; q.push(w);\n    }\n}\nSystem.out.println(reached);",
  "int a = 1, b = 1;\nfor (int i = 2; i <= 3; ++i) {\n    int next = a + b;\n    a = b;\n    b = next;\n}\nSystem.out.println(b);",
  "int[] costs = {5,1,3};\nArrays.sort(costs);\nSystem.out.println(costs[0] + costs[1]);",
  "int[] a = {4,1,3};\nArrays.sort(a);\nSystem.out.println(Arrays.toString(a));",
  "class Node { int x; Node next; Node(int v,Node n){x=v;next=n;} }\nNode head = new Node(4,new Node(7,null));\nint total = 0;\nfor (Node n=head; n!=null; n=n.next) total+=n.x;\nSystem.out.println(total);",
  "PriorityQueue<Integer> q = new PriorityQueue<>();\nfor (int x : new int[]{9,2,5}) q.add(x);\nSystem.out.println(q.peek());",
  "class Choices {\n    int count(int i){ return i==2 ? 1 : count(i+1)+count(i+1); }\n}\nSystem.out.println(new Choices().count(0));",
  "int[] a={1,3,2};\nint s=a[0]+a[1];\nSystem.out.println(s);\nfor (int i=2;i<a.length;++i){\n    s+=a[i]-a[i-2]; System.out.println(s);\n}",
];
const headers = [
  "iostream",
  "vector",
  "unordered_map",
  "algorithm",
  "stack",
  "functional",
  "set",
  "string",
  "queue",
];
const indent = (s, n) =>
  s
    .split("\n")
    .map((line) => " ".repeat(n) + line)
    .join("\n");
cpp.push("int steps = 0;\nfor (int i=0; i<8; ++i) ++steps;\ncout << steps;");
java.push(
  "int steps = 0;\nfor (int i=0; i<8; ++i) ++steps;\nSystem.out.println(steps);",
);
export function sample(i, lang) {
  if (lang === "C++")
    return (
      headers
        .filter((_, j) =>
          [
            [0],
            [0, 1, 3],
            [0, 2, 7],
            [0, 1],
            [0, 1, 3],
            [0, 4],
            [0, 1, 3, 5],
            [0, 1, 5],
            [0],
            [0, 1, 3],
            [0, 1, 3],
            [0],
            [0, 1, 5, 8],
            [0, 5],
            [0, 1],
            [0],
          ][i].includes(j),
        )
        .map((h) => "#include <" + h + ">")
        .join("\n") +
      "\nusing namespace std;\n\nint main() {\n" +
      indent(cpp[i], 4) +
      "\n    return 0;\n}"
    );
  if (lang === "Java")
    return (
      "import java.util.*;\n\nclass Main {\n    public static void main(String[] args) {\n" +
      indent(java[i], 8) +
      "\n    }\n}"
    );
  return topics[i][lang === "Python" ? 5 : 6];
}
export const runHelp = {
  "C++":
    "Save as main.cpp. Run g++ -std=c++17 main.cpp -o main, then run the main executable. The loop adds each number to total and cout prints 6.",
  Java: "Save as Main.java. Run javac Main.java, then java Main. The loop adds each number to total and println prints 6.",
  Python:
    "Save as main.py and run python main.py. The range ends just before 4, so the sum is 6.",
  JavaScript:
    "Save as main.js and run node main.js. The accumulator starts at zero and grows to 6.",
};

export function lesson(i, c, subject = "DSA") {
  const h = Number(c.spoken === "Hindi" || c.spoken === "Hinglish");
  const course = courses[subject][h];
  const series =
    subject === "DSA"
      ? h
        ? "CodeHelp · Placement DSA"
        : "Striver · A2Z DSA"
      : (h ? "CodeWithHarry" : "Bro Code") + " · " + subject;
  const rawChapters = course.chapters?.[i];
  const chapters = rawChapters
    ? rawChapters.map(([position, id, title]: [number, string, string]) => ({
        position,
        id,
        title,
      }))
    : [
        {
          position: course.positions[i],
          id: course.ids[i],
          title: "Core lecture",
        },
      ];
  const stlChapters = course.stl
    ? course.stl.map(([position, id, title]: [number, string, string]) => ({
        position,
        id,
        title,
      }))
    : [];
  return {
    id: course.ids[i],
    playlist: course.playlist,
    position: course.positions[i],
    series,
    label: h ? "Hindi / English" : "English",
    backup: courses[subject][1 - h].ids[i],
    backupLabel: h ? "English" : "Hindi / English",
    chapters,
    stlChapters,
  };
}
