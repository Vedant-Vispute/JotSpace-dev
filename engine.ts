import catalog from "./catalog.json" with { type: "json" };
import courses from "./playlists.json" with { type: "json" };
import { topics, templates, prerequisites } from "./topics.ts";
export const problems = new Map(catalog.map((x) => [x.id, x]));
export const add = (d, n) =>
  new Date(Date.parse(d) + 86400000 * n).toISOString().slice(0, 10);
export const date = (zone, ms = Date.now()) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: zone }).format(ms);
export const sum = (a) => a.reduce((s, x) => s + x.min, 0);
export const score = (a) =>
  a.length ? Math.min(5, (5 * sum(a.filter((x) => x.done))) / sum(a)) : null;
export const due = (d, n) => add(d, [1, 3, 7, 14, 30][Math.min(n, 4)]);
export function ratingHoursNeeded(startR: number, targetR: number, platform = "Codeforces") {
  if (targetR <= startR) return 0;
  let hours = 0;
  for (let r = startR; r < targetR; r += 50) {
    const step = Math.min(50, targetR - r);
    const ratePer100 =
      platform === "Codeforces"
        ? r < 1200
          ? 22
          : r < 1500
            ? 42
            : r < 1800
              ? 65
              : 95
        : r < 1600
          ? 18
          : r < 1900
            ? 36
            : 65;
    hours += (step / 100) * ratePer100;
  }
  return Math.round(hours);
}
export function feasibility(s, c, projectedMinutes: number) {
  if (c.kind !== "Rating" || !c.target) return null;
  const current =
    stats(s, c.platform).rating ??
    (c.platform === "Codeforces" ? 800 : 1400);
  if (c.target <= current)
    return {
      status: "reached",
      needed: 0,
      planned: Math.round(projectedMinutes / 60),
      text: "You have already reached or passed this rating target.",
    };
  const needed = ratingHoursNeeded(current, c.target, c.platform);
  const planned = Math.round(projectedMinutes / 60);
  if (planned >= needed * 0.95)
    return {
      status: "good",
      needed,
      planned,
      text: `On track · ~${needed}h typical for ${current} → ${c.target} (${planned}h planned). Pair daily ladder solves with weekly virtuals and upsolving.`,
    };
  if (planned >= needed * 0.65)
    return {
      status: "tight",
      needed,
      planned,
      text: `Ambitious timeline · ~${needed}h typical for ${current} → ${c.target} vs ${planned}h planned. Protect daily consistency and upsolve every missed round problem.`,
    };
  return {
    status: "low",
    needed,
    planned,
    text: `Time budget warning · ${current} → ${c.target} typically takes ~${needed}h (${planned}h planned). Consider adding daily study hours or extending your deadline.`,
  };
}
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
    ...Object.keys(s.independent || {}).filter(
      (id) => problems.get(id)?.p === p,
    ),
    ...s.days.flatMap((d) =>
      d.items
        .filter((i) => i.done && problems.get(i.id)?.p === p)
        .map((i) => i.id),
    ),
  ]);
  return {
    ...profile,
    rating: profile.rating ?? s.config?.ratings?.[p],
    count: Math.max(
      ids.size,
      (profile.count || 0) +
        [...ids].filter(
          (id) =>
            !profile.solves?.[id] &&
            (s.independent?.[id]?.date >= (profile.asof || "9999") ||
              s.days.some(
                (d) =>
                  d.date >= (profile.asof || "9999") &&
                  d.items.some((x) => x.id === id && x.done),
              )),
        ).length,
    ),
  };
}
export const sessionFloor = [1, 5, 3, 4, 5, 3, 5, 6, 7, 4, 3, 3, 4, 5, 4, 1];
export function learningOrder(c) {
  const raw = c.order.length
    ? c.order
    : templates[Number(c.platform === "Codeforces")];
  const order: number[] = [];
  const visit = (t: number) => {
    if (
      order.includes(t) ||
      t < c.level ||
      c.skip.includes(t) ||
      (c.strengths?.includes(t) && t !== c.focus)
    )
      return;
    for (let dep of prerequisites[t]) visit(dep);
    order.push(t);
  };
  if (c.focus >= 0) visit(c.focus);
  for (let t of raw) {
    visit(t);
    if (t === 1 && !raw.includes(15)) visit(15);
  }
  return order;
}
export function addMonths(d, n) {
  const dt = new Date(d),
    day = dt.getUTCDate();
  dt.setUTCDate(1);
  dt.setUTCMonth(dt.getUTCMonth() + n);
  const end = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + 1, 0));
  dt.setUTCDate(Math.min(day, end.getUTCDate()));
  return dt.toISOString().slice(0, 10);
}
export const allGoals = ({
  platform,
  kind,
  contest = "",
  target,
  deadline,
  goals = [],
}) => [{ platform, kind, contest, target, deadline }, ...goals];
export const horizon = (c) =>
  allGoals(c).reduce(
    (end, g) => (g.deadline > end ? g.deadline : end),
    c.deadline,
  );
export const goalLabel = (c) =>
  c.kind === "Contest"
    ? c.contest || "Contest prep"
    : c.kind === "Guided"
      ? "Guided practice"
      : (c.target || "Choose a") + " " + c.kind.toLowerCase();
export const cost = (x, limit = 60) =>
  Math.min(
    limit,
    x.difficulty === "Hard" || +x.difficulty >= 1700
      ? 60
      : x.difficulty === "Medium" || +x.difficulty >= 1200
        ? 45
        : 30,
  );
export function workload(s, c) {
  const start = s.config ? add(s.today, 1) : s.today;
  const n = Math.max(
    0,
    Math.min(1096, 1 + (Date.parse(horizon(c)) - Date.parse(start)) / 86400000),
  );
  const days = plan({ ...s, config: c }, start, n);
  const items = days.flatMap((d) => d.items);
  return {
    mainCount: days
      .filter((d) => d.date <= c.deadline)
      .flatMap((d) => d.items)
      .filter((x) => problems.has(x.id)).length,
    sessions: days.filter((d) => d.items.length).length,
    count: items.filter((x) => problems.has(x.id)).length,
    minutes: sum(items),
    reviews: items.filter((x) => x.id.startsWith("review-")).length,
    first: items.find((x) => !x.id.startsWith("review-"))?.t,
  };
}
const langTitles = [
  "First program",
  "Variables & types",
  "Decisions",
  "Loops",
  "Functions",
  "Arrays & lists",
  "Core idioms",
  "Memory & objects",
  "Classes & state",
  "Polymorphism & errors",
  "Templates & generics",
  "CP & STL mastery",
];
export function langLessonCount(lang: string) {
  return lang === "C++" ? 12 : 11;
}
export function needsLanguageTrack(c) {
  return (
    c?.track === "Learn from scratch" ||
    (Array.isArray(c?.stars) && c.stars.every((n) => n === 1))
  );
}
export function phaseInfo(s) {
  const c = s.config;
  if (!c) return { phase: 1, label: "Setup", detail: "" };
  const order = learningOrder(c);
  const doneLessons = new Set(
    s.days.flatMap((d) =>
      d.items
        .filter(
          (x) =>
            x.done &&
            x.id.startsWith("lesson") &&
            !/^lesson\d+-p\d+$/.test(x.id) &&
            !x.id.startsWith("lesson-trace-"),
        )
        .map((x) => x.t),
    ),
  );
  const langIdx = ["C++", "Java", "Python", "JavaScript"].indexOf(c.lang);
  const totalLang = langLessonCount(c.lang);
  const doneLang = new Set<number>();
  for (let d of s.days)
    for (let x of d.items)
      if (x.done && x.id.startsWith("lang-"))
        doneLang.add(x.id === "lang-stl" ? 11 : Number(x.id.slice(5)));
  for (let k of Object.keys(s.notes || {}))
    if (
      langIdx >= 0 &&
      k.startsWith("language-" + langIdx + "-") &&
      s.notes[k] === "complete"
    )
      doneLang.add(Number(k.split("-").at(-1)));
  if (needsLanguageTrack(c) && doneLang.size < totalLang)
    return {
      phase: 1,
      label: "Phase 1 · Language & Foundations",
      detail: `${c.lang} ${doneLang.size}/${totalLang} · Building syntax, STL & core basics`,
    };
  const remaining = order.filter((t) => !doneLessons.has(t));
  if (remaining.length)
    return {
      phase: 2,
      label: "Phase 2 · Core DSA Topics",
      detail: `${order.length - remaining.length}/${order.length} topics introduced · Next: ${topics[remaining[0]][0]}`,
    };
  const solvedCount = new Set([
    ...Object.keys(s.independent || {}),
    ...s.days.flatMap((d) =>
      d.items.filter((x) => x.done && problems.has(x.id)).map((x) => x.id),
    ),
  ]).size;
  const base = Math.max(
    800,
    Math.floor(
      ((s.profiles[c.platform]?.rating ?? c.ratings?.[c.platform] ?? 800) /
        100),
    ) * 100,
  );
  const cfGoal = allGoals(c).find(
    (g) => g.platform === "Codeforces" && g.kind === "Rating" && g.target >= 800,
  );
  const ceiling = cfGoal
    ? Math.min(2400, Math.max(base + 100, Math.round(cfGoal.target / 100) * 100 + 100))
    : Math.min(2100, Math.max(1600, base + 400));
  const band = Math.min(
    ceiling,
    Math.max(base + 100, base + 200) +
      Math.floor(Math.max(0, solvedCount - 35) / 14) * 100,
  );
  return {
    phase: 3,
    label: "Phase 3 · Tag-Blind Rating Ladder",
    detail:
      c.platform === "Codeforces"
        ? `Growth band ~${band} (target ceiling ${ceiling}) · Mixed weakness-weighted problems + weekly virtuals`
        : "Tag-blind mixed topic rotation + spaced recall & timed rounds",
  };
}
export function plan(s, start, n = 14) {
  const c = s.config,
    order = learningOrder(c),
    end = horizon(c),
    goals = allGoals(c);
  const done = new Set<string>(
    Object.values(s.profiles).flatMap((p: any) =>
      Object.keys(p.solves || {}).filter((id) => p.solves[id] < start),
    ),
  );
  const sessions = topics.map(() => 0),
    solves = topics.map(() => 0),
    extra = topics.map(() => 0);
  const reviews = new Map<string, any>();
  const langIdx = ["C++", "Java", "Python", "JavaScript"].indexOf(c.lang);
  const totalLang = langLessonCount(c.lang);
  const langDone = new Set<number>();
  for (let k of Object.keys(s.notes || {}))
    if (
      langIdx >= 0 &&
      k.startsWith("language-" + langIdx + "-") &&
      s.notes[k] === "complete"
    )
      langDone.add(Number(k.split("-").at(-1)));
  const useLangTrack = needsLanguageTrack(c);
  const baseRating = Math.max(
    800,
    Math.floor(
      ((s.profiles[c.platform]?.rating ?? c.ratings?.[c.platform] ?? 800) /
        100),
    ) * 100,
  );
  const cfRatingGoal = goals.find(
    (g) =>
      g.platform === "Codeforces" && g.kind === "Rating" && g.target >= 800,
  );
  const targetCeiling = cfRatingGoal
    ? Math.min(
        2400,
        Math.max(
          baseRating + 100,
          Math.round(cfRatingGoal.target / 100) * 100 + 100,
        ),
      )
    : Math.min(2100, Math.max(1600, baseRating + 400));
  const firstPlanDay = s.days[0]?.date || start;
  const totalCalDays = Math.max(
    1,
    1 + Math.round((Date.parse(end) - Date.parse(firstPlanDay)) / 86400000),
  );
  const totalStudyDays = Math.max(
    14,
    Math.round((totalCalDays * Math.max(1, 7 - c.off.length)) / 7),
  );
  const horizonScale =
    totalStudyDays >= 95 ? 1 : Math.max(0.45, totalStudyDays / 115);
  let ladderSolves = 0;
  let phase3Days = 0;
  let ladderStartDate = "";
  const allowedPlatforms = new Set([
    c.platform,
    ...goals
      .map((g) => g.platform)
      .filter((p) => p === "LeetCode" || p === "Codeforces"),
  ]);
  const otherPlatform =
    c.platform === "LeetCode"
      ? allowedPlatforms.has("Codeforces")
        ? "Codeforces"
        : ""
      : allowedPlatforms.has("LeetCode")
        ? "LeetCode"
        : "";
  const record = (d, items) => {
    let practiced = new Set<number>();
    for (const x of items) {
      done.add(x.id);
      if (x.id.startsWith("lang-")) {
        langDone.add(x.id === "lang-stl" ? 11 : Number(x.id.slice(5)));
        continue;
      }
      if (x.id.startsWith("virtual-")) continue;
      if (x.id.startsWith("lesson")) {
        practiced.add(x.t);
        continue;
      }
      const key = x.id.replace("review-", ""),
        p = problems.get(key);
      if (!p || !allowedPlatforms.has(p.p)) continue;
      if (x.id === key) {
        practiced.add(x.t);
        solves[x.t]++;
      }
      if (x.feedback === "Synced") {
        reviews.delete(key);
        continue;
      }
      const struggled = x.feedback === "Hard" || x.feedback === "Assisted";
      if (struggled) extra[x.t] = Math.min(3, extra[x.t] + 1);
      const prevStage = reviews.get(key)?.stage ?? -1;
      const easyWarmup =
        p.difficulty === "Easy" ||
        (Number(p.difficulty) > 0 &&
          Number(p.difficulty) <= Math.max(900, baseRating));
      const step =
        x.feedback === "Unaided" ? (easyWarmup ? 2 : prevStage >= 1 ? 2 : 1) : 1;
      const stage = struggled ? 0 : prevStage + step;
      if (stage >= (easyWarmup && !struggled ? 3 : 5)) {
        reviews.delete(key);
        continue;
      }
      const coldRecode = struggled && stage === 0;
      reviews.set(key, {
        id: "review-" + key,
        t: x.t,
        title: (coldRecode ? "Cold re-code · " : "Recall · ") + p.title,
        min: coldRecode ? Math.min(25, Math.max(10, c.minutes - 10)) : 10,
        stage,
        date: due(d, stage),
      });
    }
    for (let t of practiced) sessions[t]++;
  };
  const history = new Map<string, any[]>();
  for (let d of s.days)
    history.set(
      d.date,
      d.items.filter((x) => x.done || (d.date === s.today && start > d.date)),
    );
  const scheduled = new Set([...history.values()].flat().map((x) => x.id));
  for (let [id, x] of Object.entries(s.independent || {}) as any) {
    if (!problems.has(id) || scheduled.has(id)) continue;
    if (!history.has(x.date)) history.set(x.date, []);
    history.get(x.date)!.push({ ...x, id, t: problems.get(id).t });
  }
  for (const d of [...history.keys()].sort()) record(d, history.get(d));
  const rank = (x) =>
    ({ Easy: 1, Medium: 2, Hard: 3 })[x.difficulty] || Number(x.difficulty);
  const lists = topics.map((_, t) =>
    catalog
      .filter((x) => x.t === t && x.p === c.platform && !done.has(x.id))
      .sort(
        (a, b) =>
          rank(a) - rank(b) ||
          (c.preferred.indexOf(a.id) + 1 || 9999) -
            (c.preferred.indexOf(b.id) + 1 || 9999),
      ),
  );
  const secondaryLists = otherPlatform
    ? topics.map((_, t) =>
        catalog
          .filter((x) => x.t === t && x.p === otherPlatform && !done.has(x.id))
          .sort(
            (a, b) =>
              rank(a) - rank(b) ||
              (c.preferred.indexOf(a.id) + 1 || 9999) -
                (c.preferred.indexOf(b.id) + 1 || 9999),
          ),
      )
    : null;
  const lessonId = (t) =>
    "lesson" + t + (c.focus === t ? "-" + (c.repeat || 0) : "");
  const floor = (t) =>
    Math.max(
      1,
      Math.ceil(
        sessionFloor[t] *
          [1, 1, 0.72, 0.46][c.stars?.[t] || 1] *
          horizonScale,
      ),
    );
  const hasInScope = (t: number) =>
    c.platform !== "Codeforces"
      ? lists[t].length > 0
      : lists[t].some((x) => Number(x.difficulty) <= targetCeiling + 100);
  const unfinished = (t) =>
    !done.has(lessonId(t)) ||
    (hasInScope(t) &&
      (sessions[t] < floor(t) + extra[t] ||
        solves[t] < Math.min(3, floor(t)))) ||
    (c.focus === t && sessions[t] < floor(t));
  const upsolveQueue = Object.keys(s.practice || {}).filter(
    (id) => problems.has(id) && !done.has(id),
  );
  const closestIdx = (pool: any[], desired: number) => {
    let best = 0,
      bestScore = Infinity;
    for (let k = 0; k < pool.length; k++) {
      const r = Number(pool[k].difficulty) || 0;
      const dist =
        Math.abs(r - desired) +
        (r < desired - 100 ? (desired - r) * 3 : 0) +
        (r > targetCeiling + 100 ? (r - targetCeiling) * 5 : 0);
      if (dist < bestScore) {
        bestScore = dist;
        best = k;
      }
    }
    return best;
  };
  let previousReviewOnly = s.days
    .findLast((d) => d.items.length)
    ?.items.every((x) => x.id.startsWith("review-"));
  const days = [],
    startMs = Date.parse(start);
  let practicedDays = s.days.filter((d) =>
    d.items.some((i) => problems.has(i.id) && (i.done || d.date === s.today)),
  ).length;
  let rotation = 0;
  for (let i = 0; i < n; i++) {
    const d = add(start, i),
      items: any[] = [];
    if (
      d <= end &&
      !c.off.includes(new Date(startMs + 86400000 * i).getUTCDay()) &&
      !c.breaks.includes(d)
    ) {
      let left = c.minutes;
      let t = order.find(unfinished);
      const inLadder = t === undefined;
      if (inLadder && !ladderStartDate) ladderStartDate = d;
      if (inLadder) {
        const available = order.filter((k) => lists[k].length);
        if (available.length) t = available[rotation % available.length];
      }
      const fresh = t !== undefined && !done.has(lessonId(t));
      const dueNow = [...reviews.values()]
        .filter((r) => r.date <= d)
        .sort((a, b) => a.date.localeCompare(b.date));
      const wantVirtual =
        inLadder &&
        c.minutes >= 75 &&
        goals.some(
          (g) => ["Contest", "Rating"].includes(g.kind) && g.deadline >= d,
        ) &&
        (phase3Days + 1) % 6 === 0;
      const limit = wantVirtual
        ? Math.max(0, Math.floor((c.minutes - 75) / 10))
        : Math.max(1, Math.min(4, Math.floor(c.minutes / 40)));
      for (const r of dueNow) {
        const rMin = r.min || 10;
        if (items.length >= limit || left < rMin + (fresh ? 20 : 0)) break;
        if (
          t !== undefined &&
          !fresh &&
          lists[t].length &&
          left < rMin + cost(lists[t][0], c.minutes) &&
          (r.date === d || previousReviewOnly)
        )
          break;
        items.push(r);
        left -= rMin;
      }
      const nextLang = useLangTrack
        ? Array.from({ length: totalLang }, (_, j) => j).find(
            (j) => !langDone.has(j),
          )
        : undefined;
      if (inLadder) phase3Days++;
      if (wantVirtual && left >= 75) {
        const vMin = Math.min(90, left);
        items.push({
          id: "virtual-" + d,
          t: order[0] ?? 0,
          title: "Virtual contest + upsolve · " + c.platform,
          min: vMin,
          timed: true,
        });
        left -= vMin;
      }
      while (upsolveQueue.length) {
        const uid = upsolveQueue[0],
          up = problems.get(uid)!;
        if (done.has(uid)) {
          upsolveQueue.shift();
          continue;
        }
        const uMin = cost(up, c.minutes);
        if (left < uMin + (fresh ? 20 : 0)) break;
        upsolveQueue.shift();
        for (const arr of [lists[up.t], secondaryLists?.[up.t]]) {
          const ix = arr?.findIndex((x) => x.id === uid) ?? -1;
          if (ix >= 0) arr!.splice(ix, 1);
        }
        items.push({
          id: up.id,
          t: up.t,
          title: "Upsolve · " + up.title,
          min: uMin,
        });
        left -= uMin;
        break;
      }
      if (t !== undefined) {
        const dsaChapters =
          courses.DSA[Number(c.spoken === "Hindi" || c.spoken === "Hinglish")]
            ?.chapters?.[t] || [];
        if (fresh) {
          items.push({ id: lessonId(t), t, title: topics[t][0], min: 20 });
          left -= 20;
        }
        const minProblem = lists[t]?.[0] ? cost(lists[t][0], c.minutes) : 30;
        if (!fresh && !inLadder && dsaChapters.length > 1) {
          const nextPart = Array.from(
            { length: dsaChapters.length - 1 },
            (_, k) => k + 1,
          ).find((k) => !done.has("lesson" + t + "-p" + k));
          if (nextPart !== undefined && left >= 15 + minProblem) {
            items.push({
              id: "lesson" + t + "-p" + nextPart,
              t,
              part: nextPart,
              title:
                topics[t][0] +
                " · Part " +
                (nextPart + 1) +
                ": " +
                dsaChapters[nextPart][2],
              min: 15,
            });
            left -= 15;
          }
        }
        if (nextLang !== undefined && left >= 15 + minProblem) {
          items.push({
            id: nextLang === 11 ? "lang-stl" : "lang-" + nextLang,
            t: order[0] ?? 0,
            title: c.lang + " · " + langTitles[nextLang],
            min: 15,
          });
          left -= 15;
        }
        if (!inLadder) {
          let activeT = t;
          let list = lists[activeT];
          if (!list.length && !fresh && c.focus === activeT && left >= 20) {
            items.push({
              id: "lesson-trace-" + activeT + "-" + sessions[activeT],
              t: activeT,
              title:
                [
                  "Explain the example",
                  "Trace by hand",
                  "Code from memory",
                  "Test edge cases",
                  "Review complexity",
                ][Math.min(sessions[activeT], 4)] +
                " · " +
                topics[activeT][0],
              min: 20,
            });
            left -= 20;
          }
          if (!hasInScope(activeT)) {
            const fallbackT = order.find(hasInScope);
            if (fallbackT !== undefined) {
              activeT = fallbackT;
              list = lists[activeT];
            }
          }
          let count = 0;
          const cap =
            t === 0
              ? 1
              : Math.min(
                  4,
                  1 +
                    Math.floor(sessions[activeT] / 2) +
                    (c.minutes >= 120 ? 1 : 0),
                );
          const secondaryActive =
            !!otherPlatform &&
            goals.some((g) => g.platform === otherPlatform && g.deadline >= d);
          const secondary = secondaryActive ? secondaryLists![activeT] : [];
          const phase2Cap = Math.max(
            baseRating,
            Math.min(
              targetCeiling - 100,
              baseRating +
                Math.round(((targetCeiling - baseRating) * 0.55) / 100) * 100,
            ),
          );
          while ((list.length || secondary.length) && count < cap) {
            const useSecondary =
              secondary.length > 0 &&
              (!list.length ||
                count === 1 ||
                (count === 0 && practicedDays % 3 === 2));
            const pool = useSecondary ? secondary : list;
            const desired = Math.min(
              phase2Cap,
              baseRating + sessions[activeT] * 100,
            );
            const pickIdx =
              c.platform === "Codeforces" && pool !== secondary
                ? closestIdx(pool, desired)
                : 0;
            const x = pool[pickIdx];
            if (
              c.platform === "Codeforces" &&
              pool !== secondary &&
              Number(x.difficulty) > targetCeiling + 100 &&
              order.some(hasInScope)
            )
              break;
            const min = cost(x, c.minutes);
            if (left < min) break;
            items.push({ id: x.id, t: activeT, title: x.title, min });
            left -= min;
            pool.splice(pickIdx, 1);
            count++;
          }
        } else {
          // Phase 3: True tag-blind, distinct-topic, 60/40 weakness-weighted Rating Ladder
          const phase3Start = Math.max(
            baseRating + 100,
            Math.min(
              targetCeiling,
              baseRating +
                Math.round(((targetCeiling - baseRating) * 0.35) / 100) * 100,
            ),
          );
          const spanMs = Math.max(
            86400000,
            (Date.parse(end) - Date.parse(ladderStartDate)) * 0.85,
          );
          const prog = Math.max(
            0,
            Math.min(1, (Date.parse(d) - Date.parse(ladderStartDate)) / spanMs),
          );
          const desired =
            Math.round(
              (phase3Start + prog * (targetCeiling - phase3Start)) / 100,
            ) * 100;
          const cap = Math.min(4, 2 + (c.minutes >= 120 ? 1 : 0) + (c.minutes >= 180 ? 1 : 0));
          const usedToday = new Set<number>();
          const secondaryActive =
            !!otherPlatform &&
            goals.some((g) => g.platform === otherPlatform && g.deadline >= d);
          let count = 0;
          while (count < cap) {
            if (
              secondaryActive &&
              count === 1 &&
              secondaryLists!.some((arr) => arr.length > 0)
            ) {
              const secT = order.find((k) => secondaryLists![k].length > 0);
              if (secT !== undefined) {
                const x = secondaryLists![secT][0];
                const min = cost(x, c.minutes);
                if (left >= min) {
                  items.push({
                    id: x.id,
                    t: secT,
                    title: x.title,
                    min,
                    blind: true,
                  });
                  left -= min;
                  secondaryLists![secT].shift();
                  usedToday.add(secT);
                  count++;
                  ladderSolves++;
                  continue;
                }
              }
            }
            let candidates = order.filter(
              (k) => lists[k].length > 0 && !usedToday.has(k),
            );
            if (!candidates.length)
              candidates = order.filter((k) => lists[k].length > 0);
            if (!candidates.length) break;
            if (c.platform === "Codeforces") {
              const inBand = candidates.filter((k) =>
                lists[k].some(
                  (x) => Math.abs(Number(x.difficulty) - desired) <= 100,
                ),
              );
              if (inBand.length) candidates = inBand;
              else {
                const underCap = candidates.filter((k) =>
                  lists[k].some(
                    (x) => Number(x.difficulty) <= targetCeiling + 100,
                  ),
                );
                if (underCap.length) candidates = underCap;
              }
            }
            let chosenT: number;
            if (ladderSolves % 5 < 3) {
              // 60%: weakness-weighted (highest extra struggles or fewest solves)
              chosenT = candidates
                .slice()
                .sort(
                  (a, b) =>
                    extra[b] * 3 - solves[b] - (extra[a] * 3 - solves[a]),
                )[0];
            } else {
              // 40%: broad mixed rotation
              chosenT = candidates[rotation++ % candidates.length];
            }
            const pool = lists[chosenT];
            const pickIdx =
              c.platform === "Codeforces" ? closestIdx(pool, desired) : 0;
            const x = pool[pickIdx];
            if (
              c.platform === "Codeforces" &&
              Number(x.difficulty) > targetCeiling + 100 &&
              order.some(hasInScope)
            )
              break;
            const min = cost(x, c.minutes);
            if (left < min) break;
            items.push({
              id: x.id,
              t: chosenT,
              title: x.title,
              min,
              blind: true,
            });
            left -= min;
            pool.splice(pickIdx, 1);
            usedToday.add(chosenT);
            count++;
            ladderSolves++;
          }
        }
      }
      if (
        nextLang !== undefined &&
        !items.some((x) => x.id.startsWith("lang-")) &&
        left >= 15
      ) {
        items.push({
          id: nextLang === 11 ? "lang-stl" : "lang-" + nextLang,
          t: order[0] ?? 0,
          title: c.lang + " · " + langTitles[nextLang],
          min: 15,
        });
        left -= 15;
      }
      if (!items.length && dueNow.length) items.push(dueNow[0]);
      const practice = items.find((x) => problems.has(x.id));
      if (
        practice &&
        ++practicedDays %
          (goals.some((g) => g.kind === "Contest" && g.deadline >= d)
            ? 3
            : 6) ===
          0 &&
        goals.some(
          (g) => ["Contest", "Rating"].includes(g.kind) && g.deadline >= d,
        )
      ) {
        practice.timed = true;
        practice.title = "Timed · " + practice.title;
      }
      if (items.length)
        previousReviewOnly = items.every((x) => x.id.startsWith("review-"));
      record(d, items);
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
