import fs from "node:fs";
const query = async (skip) => {
  const r = await fetch("https://leetcode.com/graphql/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Referer: "https://leetcode.com/",
    },
    body: JSON.stringify({
      query:
        '{problemsetQuestionList: questionList(categorySlug:"",limit:100,skip:' +
        skip +
        ",filters:{}){questions:data{title titleSlug difficulty isPaidOnly topicTags{name}}}}",
    }),
  });
  return (await r.json()).data.problemsetQuestionList.questions;
};
let tags = [
  "math",
  "array",
  "hash table",
  "two pointers",
  "binary search",
  "stack",
  "tree",
  "graph",
  "dynamic programming",
  "greedy",
  "sorting",
  "linked list",
  "heap",
  "backtracking",
  "sliding window",
];
let out = JSON.parse(fs.readFileSync("catalog.json", "utf8"));
function add(p, id, title, difficulty, list, url) {
  if (out.some((x) => x.id === id)) return;
  let i = tags.findIndex((t) => list.includes(t));
  for (let j = tags.length - 1; j >= 0; j--)
    if (list.includes(tags[j])) {
      i = j;
      break;
    }
  if (i < 0 || out.filter((x) => x.p === p && x.t === i).length >= 60) return;
  out.push({ p, id, title, difficulty, t: i, url });
}
const cf = (
  await (await fetch("https://codeforces.com/api/problemset.problems")).json()
).result.problems;
for (let x of cf
  .filter((x) => x.rating && x.contestId)
  .sort((a, b) => a.rating - b.rating || a.contestId - b.contestId))
  add(
    "Codeforces",
    "cf" + x.contestId + x.index,
    x.name,
    String(x.rating),
    x.tags.map(
      (t) =>
        ({
          sortings: "sorting",
          implementation: "array",
          trees: "tree",
          graphs: "graph",
          dp: "dynamic programming",
          "binary search": "binary search",
          "data structures": "data structures",
          hashing: "hash table",
        })[t] || t,
    ),
    "https://codeforces.com/problemset/problem/" + x.contestId + "/" + x.index,
  );
for (let i = 0; i < 1500; i += 100) {
  let data = await query(i);
  for (let x of data)
    if (!x.isPaidOnly)
      add(
        "LeetCode",
        x.titleSlug,
        x.title,
        x.difficulty,
        x.topicTags.map((t) =>
          t.name.toLowerCase().split(" (")[0].replace("graph theory", "graph"),
        ),
        "https://leetcode.com/problems/" + x.titleSlug + "/",
      );
  console.log(i, out.length);
  await new Promise((r) => setTimeout(r, 1200));
}
fs.writeFileSync(
  "catalog.json",
  JSON.stringify(
    out.sort(
      (a, b) =>
        ["Easy", "Medium", "Hard"].indexOf(a.difficulty) -
        ["Easy", "Medium", "Hard"].indexOf(b.difficulty),
    ),
    null,
    1,
  ),
);
