import { credit, date, advance } from "./engine.ts";
import { read, write } from "./db.ts";
async function json(url, opts = {}) {
  let r = await fetch(url, { ...opts, signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw Error();
  return r.json();
}
async function cf(path) {
  const wait = Number(read("lastCF")) + 2200 - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  write("lastCF", Date.now());
  const r = await json("https://codeforces.com/api/" + path);
  if (r.status !== "OK") throw Error();
  return r.result;
}
async function lc(query, username = "") {
  let r = await json("https://leetcode.com/graphql/", {
    method: "POST",
    headers: {
      Referer: "https://leetcode.com/",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables: { username } }),
  });
  if (!r.data) throw Error();
  return r.data;
}
export async function sync(s, today) {
  const messages = [];
  await Promise.all(
    ["LeetCode", "Codeforces"].map(async (p) => {
      let u = s.names[p],
        old = s.profiles[p] || {},
        solves = { ...old.solves },
        history = [],
        rating,
        count,
        accepted = [];
      let day = (sec) => date(s.zone, Number(sec) * 1000);
      if (u)
        try {
          if (p === "LeetCode") {
            let r = await lc(
              "query($username:String!){matchedUser(username:$username){submitStatsGlobal{acSubmissionNum{difficulty count}}} userContestRanking(username:$username){rating} userContestRankingHistory(username:$username){attended rating contest{startTime}} recentAcSubmissionList(username:$username,limit:20){titleSlug timestamp}}",
              u,
            );
            count = r.matchedUser.submitStatsGlobal.acSubmissionNum.find(
              (x) => x.difficulty === "All",
            ).count;
            rating = Math.round(r.userContestRanking?.rating) || undefined;
            history = (r.userContestRankingHistory || [])
              .filter((x) => x.attended)
              .map((x) => [day(x.contest.startTime), Math.round(x.rating)]);
            accepted = r.recentAcSubmissionList.map((x) => [
              x.titleSlug,
              day(x.timestamp),
            ]);
          } else {
            rating = (await cf("user.info?handles=" + u))[0].rating;
            history = (await cf("user.rating?handle=" + u)).map((x) => [
              day(x.ratingUpdateTimeSeconds),
              x.newRating,
            ]);
            let list = await cf("user.status?handle=" + u);
            accepted = list
              .filter((x) => x.verdict === "OK")
              .map((x) => [
                "cf" + x.problem.contestId + x.problem.index,
                day(x.creationTimeSeconds),
              ]);
            count = new Set(accepted.map((a) => a[0])).size;
          }
          for (let [id, d] of accepted)
            if (!solves[id] || d < solves[id]) solves[id] = d;
          s.profiles[p] = {
            count,
            rating,
            history,
            solves,
            asof: today,
            synced: Date.now(),
          };
          const byDate = new Map();
          for (let [id, d] of accepted) {
            if (!byDate.has(d)) byDate.set(d, {});
            byDate.get(d)[id] = d;
          }
          for (let ids of byDate.values()) credit(s, p, ids);
        } catch {
          messages.push(
            p +
              " profile unavailable. Check the username or enter totals manually.",
          );
        }
      try {
        const events =
          p === "LeetCode"
            ? (
                await lc("{topTwoContests{title titleSlug startTime}}")
              ).topTwoContests.map((x) => ({
                p,
                title: x.title,
                time: x.startTime * 1000,
                url: "https://leetcode.com/contest/" + x.titleSlug + "/",
              }))
            : (await cf("contest.list?gym=false"))
                .filter((x) => x.phase === "BEFORE" || x.phase === "FINISHED")
                .slice(0, 26)
                .map((x) => ({
                  p,
                  title: x.name,
                  time: x.startTimeSeconds * 1000,
                  url: "https://codeforces.com/contest/" + x.id,
                }));
        s.contests = s.contests.filter((x) => x.p !== p).concat(events);
      } catch {
        messages.push(
          p + " calendar unavailable. Last saved entries retained.",
        );
      }
    }),
  );
  s.messages = messages;
  s.lastSync = Date.now();
}
