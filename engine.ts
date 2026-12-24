import catalog from "./catalog.json" with { type: "json" };
import { topics, templates } from "./topics.ts";
export const problems = new Map(catalog.map((x) => [x.id, x]));
export const add = (d, n) =>
  new Date(Date.parse(d) + 86400000 * n).toISOString().slice(0, 10);
export const date = (zone, ms = Date.now()) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: zone }).format(ms);
export const sum = (a) => a.reduce((s, x) => s + x.min, 0);
export const score = (a) =>
  a.length ? Math.min(5, (5 * sum(a.filter((x) => x.done))) / sum(a)) : null;
export const due = (d, n) => add(d, [1, 3, 7, 14, 30][Math.min(n, 4)]);
export const defaults = {
  platform: "LeetCode",
  kind: "Problems",
  target: 50,
  minutes: 60,
  off: [0],
  lang: "C++",
  spoken: "Hinglish",
  track: "Campus placements",
  strengths: [],
  level: 0,
  skip: [],
  focus: -1,
  breaks: [],
  resources: [],
  order: [],
  preferred: [],
};
export function stats(s, p) {
  const profile = s.profiles[p] || {};
  const ids = new Set([
    ...Object.keys(profile.solves || {}),
    ...s.days.flatMap((d) =>
      d.items
        .filter((i) => i.done && problems.get(i.id)?.p === p)
        .map((i) => i.id),
    ),
  ]);
  return {
    ...profile,
    count: Math.max(
      ids.size,
      (profile.count || 0) +
        [...ids].filter(
          (id) =>
            !profile.solves?.[id] &&
            s.days.some(
              (d) =>
                d.date >= (profile.asof || "9999") &&
                d.items.some((x) => x.id === id && x.done),
            ),
        ).length,
    ),
  };
}
export function plan(s, start, n = 14) {
  const c = s.config,
    done = new Set<string>(
      Object.values(s.profiles).flatMap((p: any) =>
        Object.keys(p.solves || {}).filter((id) => p.solves[id] < start),
      ),
    ),
    reviews = new Map<string, any>();
  for (let d of s.days)
    for (let i of d.items)
      if (i.done || (d.date === s.today && start > d.date)) {
        done.add(i.id);
        if (i.id.startsWith("lesson")) continue;
        let key = i.id.replace("review-", ""),
          stage =
            i.feedback === "Hard" ? 0 : (reviews.get(key)?.stage ?? -1) + 1;
        reviews.set(key, {
          id: "review-" + key,
          t: i.t,
          title: "Recall · " + problems.get(key)?.title,
          min: 10,
          stage,
          date: due(d.date, stage),
        });
      }
  let order = (
    c.order.length ? c.order : templates[Number(c.platform === "Codeforces")]
  ).filter(
    (t) => t >= c.level && !c.skip.includes(t) && !c.strengths?.includes(t),
  );
  if (c.focus >= 0) order = [c.focus, ...order.filter((t) => t !== c.focus)];
  const queue: any[] = [],
    lists = order.map((t) =>
      catalog
        .filter((x) => x.t === t && x.p === c.platform)
        .sort(
          (a, b) =>
            (c.preferred.indexOf(a.id) + 1 || 9999) -
            (c.preferred.indexOf(b.id) + 1 || 9999),
        ),
    );
  let quota = Math.max(
    1,
    Math.min(
      8,
      Math.ceil(
        (c.kind === "Problems" ? c.target : 60) / Math.max(1, order.length),
      ),
    ),
  );
  for (let k = 0; k < 60; k += quota)
    order.forEach((t, j) => {
      // Keep the first programming block short so arrays follow the first solve.
      const from = t === 0 && k > 0 ? k - quota + 1 : k;
      const to =
        t === 0 ? Math.min(60, k + quota >= 60 ? 60 : k + 1) : k + quota;
      const block = lists[j].slice(from, to);
      let id = "lesson" + t + (c.focus === t ? "-" + (c.repeat || 0) : "");
      if (
        !done.has(id) &&
        ((!k && (!lists[j].length || c.focus === t)) ||
          block.some((x) => !done.has(x.id)))
      ) {
        queue.push({ id, t, title: topics[t][0], min: 20 });
        done.add(id);
      }
      for (let x of block)
        if (!done.has(x.id))
          queue.push({
            id: x.id,
            t,
            title: x.title,
            min: Math.min(
              c.minutes,
              x.difficulty === "Hard" || +x.difficulty >= 1700
                ? 60
                : x.difficulty === "Medium" || +x.difficulty >= 1200
                  ? 40
                  : 30,
            ),
          });
    });
  const days = [];
  for (let i = 0; i < n; i++) {
    const d = add(start, i),
      items = [];
    if (
      d <= c.deadline &&
      !c.off.includes(new Date(d).getUTCDay()) &&
      !c.breaks.includes(d)
    ) {
      let left = c.minutes;
      for (let r of reviews.values())
        if (
          r.date <= d &&
          left >= r.min &&
          (left >= r.min + (queue[0]?.min || 0) || d > r.date) &&
          items.length < 2
        ) {
          items.push(r);
          left -= r.min;
          reviews.delete(r.id.slice(7));
        }
      while (queue.length && left >= queue[0].min) {
        let x = queue.shift();
        items.push(x);
        left -= x.min;
      }
      for (let [id, r] of reviews)
        if (r.date <= d && left >= 10) {
          items.push(r);
          left -= 10;
          reviews.delete(id);
        }
    }
    days.push({ date: d, items });
  }
  return days;
}
export function advance(s, today) {
  if (!s.config) return;
  for (
    let d = s.days.length ? add(s.days.at(-1).date, 1) : today;
    d <= today;
    d = add(d, 1)
  ) {
    let day = plan(s, d, 1)[0];
    s.days.push(day);
    for (let i of day.items) {
      let x = problems.get(i.id);
      if (x && s.profiles[x.p]?.solves?.[i.id] === d) {
        i.done = true;
        i.feedback = "Synced";
      }
    }
  }
}
export function credit(s, p, solves) {
  for (let day of s.days)
    for (let item of day.items)
      if (
        !item.done &&
        solves[item.id] === day.date &&
        problems.get(item.id)?.p === p
      ) {
        item.done = true;
        item.feedback = "Synced";
      }
}
export function average(days) {
  let valid = days.map((d) => score(d.items)).filter((x) => x !== null);
  return valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : null;
}
export function streak(days) {
  let n = 0;
  for (let d of days.slice().reverse()) {
    let r = score(d.items);
    if (r === 0) break;
    if (r) n++;
  }
  return n;
}
