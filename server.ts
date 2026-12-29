import { languages, spoken, tracks } from "./languages.ts";
import { coach, materials } from "./ai.ts";
import { sync } from "./sync.ts";
import http from "node:http";
import fs from "node:fs";
import { z } from "zod";
import { read, write, key, clear } from "./db.ts";
import { advance, date, defaults, add, problems } from "./engine.ts";
import pathTools from "node:path";
const port = Number(process.env.PORT || 4317);
const root = process.env.JOT_APP_ROOT || process.cwd();
const base = pathTools.join(root, "dist");
let host = "127.0.0.1:" + port;
const fresh = () => ({
  version: 1,
  zone: "Asia/Kolkata",
  days: [],
  profiles: {},
  names: { LeetCode: "", Codeforces: "" },
  notes: {},
  mistakes: {},
  versions: [],
  contests: [],
  practice: {},
  chat: [],
});
const topic = z.int().min(0).max(15),
  text = z.string().max(10000),
  platform = z.enum(["LeetCode", "Codeforces"]);
const additionalGoal = z
  .object({
    platform: z.string().trim().min(1).max(60),
    kind: z.enum(["Rating", "Problems", "Contest"]),
    target: z.int().min(0).max(10000),
    contest: z.string().trim().max(96).optional(),
    deadline: z.iso.date(),
    manual: z.int().min(0).max(1000000).optional(),
  })
  .refine((g) => (g.kind === "Contest" ? !!g.contest : g.target > 0));
const config = z.object({
  goals: z.array(additionalGoal).max(31).optional(),
  platform,
  kind: z.enum(["Problems", "Rating", "Contest", "Guided"]),
  contest: z.string().trim().max(96).optional(),
  target: z.int().min(0).max(10000),
  minutes: z.int().min(30).max(720),
  off: z.array(z.int().min(0).max(6)).max(6),
  lang: z.enum(languages),
  spoken: z.enum(spoken).optional(),
  track: z.enum(tracks).optional(),
  strengths: z.array(topic).max(16).optional(),
  stars: z.array(z.int().min(1).max(3)).length(16).optional(),
  ratings: z
    .object({
      LeetCode: z.int().min(0).max(10000).optional(),
      Codeforces: z.int().min(0).max(10000).optional(),
    })
    .optional(),
  level: z.int().min(0).max(2),
  deadline: z.iso.date(),
  skip: z.array(topic).max(15),
  focus: z.int().min(-1).max(15),
  repeat: z.int().optional(),
  breaks: z.array(z.iso.date()),
  resources: z.array(materials),
  order: z.array(topic),
  preferred: z.array(text),
});
const dict = z.record(z.string().regex(/^[\w-]+$/), text);
const safeURL = z.url({
  protocol: /^https$/,
  hostname:
    /^(www\.youtube\.com|youtu\.be|cp-algorithms\.com|usaco\.guide|cses\.fi|takeuforward\.org|codeforces\.com|leetcode\.com|docs\.python\.org|developer\.mozilla\.org)$/,
});
const backup = z.object({
  version: z.literal(1),
  zone: z.string().max(80),
  days: z.array(
    z.object({
      date: z.iso.date(),
      items: z.array(
        z.object({
          id: text,
          title: text,
          t: topic,
          part: z.int().nonnegative().optional(),
          min: z.int().positive(),
          timed: z.boolean().optional(),
          blind: z.boolean().optional(),
          done: z.boolean().optional(),
          feedback: text.optional(),
          spent: z.int().optional(),
        }),
      ),
    }),
  ),
  profiles: z.partialRecord(
    platform,
    z.object({
      rating: z.number().optional(),
      count: z.int().nonnegative(),
      history: z.array(z.tuple([z.iso.date(), z.number()])),
      solves: z.record(z.string(), z.iso.date()).optional(),
      asof: z.iso.date(),
      synced: z.number().optional(),
      manual: z.boolean().optional(),
    }),
  ),
  names: z.record(platform, z.string().regex(/^[\w.-]{0,40}$/)),
  notes: dict,
  mistakes: dict,
  config,
  versions: z.array(
    z.object({ date: z.iso.date(), before: config.optional(), after: config }),
  ),
  contests: z.array(
    z.object({ p: platform, title: text, time: z.number(), url: safeURL }),
  ),
  practice: dict,
  queue: z
    .array(z.string().refine((id) => problems.has(id)))
    .max(1500)
    .optional(),
  independent: z
    .record(
      z.string().refine((id) => problems.has(id)),
      z.object({
        date: z.iso.date(),
        feedback: z.enum(["Unaided", "Assisted", "Hard"]),
        spent: z.int().min(0).max(1440),
      }),
    )
    .optional(),
  chat: z.array(z.array(text)),
});
let lock = Promise.resolve();
async function action(b) {
  let s = read("user") || fresh(),
    today = date(s.zone);
  if (
    b.op === "load" &&
    s.config &&
    s.days.at(-1)?.date < today &&
    Object.values(s.names).some(Boolean)
  )
    await sync(s, today);
  advance(s, today);
  if (b.op === "setup") {
    if (b.key !== undefined) key(z.string().trim().max(500).parse(b.key));
    for (let p of Object.keys(s.names)) {
      let name = z
        .string()
        .regex(/^[\w.-]{0,40}$/)
        .parse(b.names[p]);
      if (name !== s.names[p]) delete s.profiles[p];
      s.names[p] = name;
    }
  }
  if (["chat", "hint", "personalize"].includes(b.op)) {
    if (!s.config || !key()) throw Error();
    let result = await coach(s, b, today);
    if (b.op !== "hint")
      s.chat.push([b.message || "Personalize plan", result.answer]);
    write("user", s);
    return { ...s, today, hasKey: true, result };
  }
  if (b.op === "sync") await sync(s, today);
  if (b.op === "note" || b.op === "mistake" || b.op === "practice") {
    const id = z
      .string()
      .regex(/^[\w-]+$/)
      .parse(b.id);
    const group =
      s[{ note: "notes", mistake: "mistakes", practice: "practice" }[b.op]];
    if (b.value) group[id] = text.parse(b.value);
    else delete group[id];
  }
  if (b.op === "queue") {
    s.queue = [
      ...new Set(
        z
          .array(z.string().refine((id) => problems.has(id)))
          .max(1500)
          .parse(b.ids),
      ),
    ];
  }
  if (b.op === "solve") {
    const id = z
      .string()
      .refine((id) => problems.has(id))
      .parse(b.id);
    const entry = {
      feedback: z.enum(["Unaided", "Assisted", "Hard"]).parse(b.feedback),
      spent: z.int().min(0).max(1440).parse(b.spent),
    };
    const todayItem = s.days.at(-1)?.items.find((x) => x.id === id);
    if (todayItem && !todayItem.done)
      Object.assign(todayItem, entry, { done: true });
    else if (
      !todayItem &&
      !s.days.some((d) => d.items.some((x) => x.id === id && x.done))
    ) {
      s.independent ??= {};
      s.independent[id] ??= { ...entry, date: today };
    }
  }
  if (b.op === "unlog" && s.independent?.[b.id]?.date === today)
    delete s.independent[b.id];
  if (b.op === "manual") {
    let p = platform.parse(b.platform),
      old = s.profiles[p] || {},
      rating = z.int().nonnegative().parse(b.rating);
    s.profiles[p] = {
      ...old,
      rating,
      count: z.int().nonnegative().parse(b.count),
      asof: today,
      manual: true,
      history: [...(old.history || []), [today, rating]],
    };
  }
  if (b.op === "goalManual" && s.config?.goals) {
    const index = z.int().min(0).max(30).parse(b.index);
    const val = z.int().min(0).max(1000000).parse(b.manual);
    if (!s.config.goals[index]) throw Error();
    s.config.goals[index].manual = val;
  }
  if (b.op === "zone") {
    const local = date(b.zone);
    if (local < today) throw Error();
    s.zone = z.string().max(80).parse(b.zone);
    advance(s, local);
  }
  if (b.op === "import") {
    s = backup.parse(b.data);
    today = date(s.zone);
    if (
      !s.days.length ||
      s.days.at(-1).date > today ||
      s.days.at(-1).date < add(today, -3650)
    )
      throw Error();
    advance(s, today);
  }
  if (b.op === "plan" || b.op === "undo") {
    let c = config.parse(
      b.op === "undo" ? s.versions.at(-1)?.before : b.config,
    );
    if (
      b.op === "plan" &&
      ([c, ...(c.goals || [])].some((g) => g.deadline > add(today, 1095)) ||
        [c, ...(c.goals || [])].every((g) => g.deadline < today))
    )
      throw Error();
    if (
      (["Problems", "Rating"].includes(c.kind) && !c.target) ||
      (c.kind === "Contest" && !c.contest)
    )
      throw Error();
    s.versions.push({ date: today, before: s.config, after: c });
    s.config = c;
    advance(s, today);
  }
  if (b.op === "tick") {
    if (b.date && b.date !== today) throw Error();
    const i = s.days.at(-1).items.find((x) => x.id === b.id);
    Object.assign(i, {
      done: z.boolean().parse(b.done),
      spent: z.int().min(0).max(1440).parse(b.spent),
      feedback: z
        .enum(["Unaided", "Assisted", "Hard", "Synced", ""])
        .parse(b.feedback),
    });
  }
  if (b.op === "reset") {
    clear();
    key("");
    s = fresh();
  }
  write("user", s);
  return { ...s, today: date(s.zone), hasKey: !!key() };
}
export const server = http
  .createServer(async (req, res) => {
    const fail = (n = 400) => {
      res.writeHead(n);
      res.end("Request failed");
    };
    if (req.headers.host !== host) return fail(403);
    if (
      process.env.JOT_DESKTOP_TOKEN &&
      req.headers["x-jotspace"] !== process.env.JOT_DESKTOP_TOKEN
    )
      return fail(403);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-src https://www.youtube-nocookie.com; frame-ancestors 'none'; object-src 'none'; base-uri 'none'",
    );
    try {
      if (req.url === "/api") {
        if (
          req.method !== "POST" ||
          req.headers.origin !== "http://" + host ||
          req.headers["content-type"] !== "application/json"
        )
          return fail(403);
        let raw = "";
        req.setEncoding("utf8");
        for await (const part of req) {
          raw += part;
          if (raw.length > 8000000) return fail(413);
        }
        let task = lock.then(() => action(JSON.parse(raw)));
        lock = task.then(
          () => {},
          () => {},
        );
        let result = await task;
        res.writeHead(200, {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        });
        res.end(JSON.stringify(result));
        return;
      }
      let path = req.url === "/" ? "/index.html" : req.url;
      if (
        !/^\/(assets\/)?[\w.-]+\.(js|css|html|woff2|svg)$/.test(path) ||
        !fs.existsSync(base + path)
      )
        return fail(404);
      res.setHeader(
        "Content-Type",
        {
          js: "text/javascript",
          css: "text/css",
          html: "text/html",
          woff2: "font/woff2",
          svg: "image/svg+xml",
        }[path.split(".").pop()],
      );
      fs.createReadStream(base + path).pipe(res);
    } catch {
      fail();
    }
  })
  .listen(port, "127.0.0.1", () => {
    const address = server.address();
    if (address && typeof address !== "string")
      host = "127.0.0.1:" + address.port;
    console.log("JotSpace at http://" + host);
  });
