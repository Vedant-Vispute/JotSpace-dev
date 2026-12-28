import { Lab } from "./Lab";
import { useFocus } from "./Chrome";
import React, { useState, useEffect } from "react";
import {
  motion,
  Reorder,
  useDragControls,
  AnimatePresence,
} from "motion/react";
import {
  GripVertical,
  ArrowUp,
  ArrowDown,
  Check,
  Plus,
  ArrowUpRight,
  Search,
  Shuffle,
  Clock3,
  Bookmark,
  Trash2,
  Play,
  Pause,
  RotateCcw,
} from "lucide-react";
import { problems, cost, learningOrder } from "./engine.ts";
import { topics } from "./topics.ts";
import { Counter, Tabs, Expand, spring } from "./Interactions";
const catalog = Array.from(problems.values());
const rank = (x) =>
  ({ Easy: 800, Medium: 1400, Hard: 2000 })[x.difficulty] || +x.difficulty;
function Mark({ on }) {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <motion.path
        animate={{ d: on ? "M4 12 L10 18 L20 6" : "M4 12 L12 12 L20 12" }}
        transition={spring}
      />
      <motion.path
        animate={{
          d: on ? "M10 18 L10 18" : "M12 4 L12 20",
          opacity: on ? 0 : 1,
        }}
        transition={spring}
      />
    </motion.svg>
  );
}
function QueueRow({ id, ids, move, show, remove, end }) {
  const drag = useDragControls(),
    x = problems.get(id),
    i = ids.indexOf(id);
  return (
    <Reorder.Item
      value={id}
      onDragEnd={end}
      dragListener={false}
      dragControls={drag}
      className="qrow"
      whileDrag={{ scale: 1.02, zIndex: 4 }}
      transition={spring}
    >
      <span className="handle" onPointerDown={(e) => drag.start(e)}>
        <GripVertical />
      </span>
      <button className="bare grow" onClick={() => show(x)}>
        {x.title}
      </button>
      <button
        disabled={!i}
        aria-label={"Move up " + x.title}
        onClick={() => move(i, -1)}
      >
        <ArrowUp />
      </button>
      <button
        disabled={i === ids.length - 1}
        aria-label={"Move down " + x.title}
        onClick={() => move(i, 1)}
      >
        <ArrowDown />
      </button>
      <button aria-label={"Remove " + x.title} onClick={() => remove(id)}>
        <Trash2 />
      </button>
    </Reorder.Item>
  );
}
export function Practice({ s, api, show, notify }) {
  const [filters, F] = useState(false);
  const [tab, tabTo] = useState("Library"),
    [q, query] = useState(""),
    [p, platform] = useState(s.config.platform),
    [t, topic] = useState("All"),
    [level, difficulty] = useState("Any"),
    [sort, by] = useState("Recommended"),
    [max, limit] = useState(15),
    [hide, filter] = useState(true),
    [ids, setIds] = useState<string[]>(s.queue || []);
  const solved = new Set([
    ...Object.keys(s.independent || {}),
    ...s.days.flatMap((d) => d.items.filter((x) => x.done).map((x) => x.id)),
    ...Object.values(s.profiles).flatMap((v: any) =>
      Object.keys(v.solves || {}),
    ),
  ]);
  const path = learningOrder(s.config),
    next =
      s.days.at(-1).items.find((x) => !x.done && !x.id.startsWith("review-"))
        ?.t ?? path[0];
  const list = catalog.filter(
    (x) =>
      x.p === p &&
      (!hide || !solved.has(x.id)) &&
      (t === "All" || x.t === +t) &&
      (level === "Any" || level === x.difficulty) &&
      [x.title, x.id, topics[x.t][0]]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  const priority = (x) =>
    x.t === next ? -1 : path.includes(x.t) ? path.indexOf(x.t) : 100;
  list.sort((a, b) =>
    sort === "Title"
      ? a.title.localeCompare(b.title)
      : sort === "Hardest"
        ? rank(b) - rank(a)
        : sort === "Easiest"
          ? rank(a) - rank(b)
          : priority(a) - priority(b) || rank(a) - rank(b),
  );
  const levels = Array.from(
    new Set(catalog.filter((x) => x.p === p).map((x) => x.difficulty)),
  ).sort((a, b) => rank({ difficulty: a }) - rank({ difficulty: b }));
  async function save(nextIds, title = "Queue updated") {
    const prior = ids;
    setIds(nextIds);
    if (await api("queue", { ids: nextIds }))
      notify(title, async () => {
        if (await api("queue", { ids: prior })) setIds(prior);
      });
    else setIds(prior);
  }
  function toggle(id) {
    const on = ids.includes(id);
    save(
      on ? ids.filter((x) => x !== id) : [...ids, id],
      on ? "Removed from queue" : "Added to queue",
    );
  }
  function move(i, n) {
    let a = ids.slice();
    a.splice(i + n, 0, ...a.splice(i, 1));
    save(a);
  }
  const queueRef = React.useRef(ids);
  queueRef.current = ids;
  const [dragging, setDragging] = useState(false);
  function end() {
    setDragging(false);
    const before = s.queue || [],
      after = queueRef.current;
    if (after.join() !== before.join())
      api("queue", { ids: after }).then((v) =>
        v
          ? notify("Order saved", async () => {
              if (await api("queue", { ids: before })) setIds(before);
            })
          : setIds(before),
      );
  }
  useEffect(() => {
    if (!dragging) setIds(s.queue || []);
  }, [s.queue]);
  return (
    <div className="practice">
      <div className="practiceHead">
        <Tabs
          label="Practice view"
          options={["Library", "My queue", "Lab"]}
          value={tab}
          onChange={tabTo}
        />
        <b>
          <Bookmark /> <Counter n={ids.length} /> saved
        </b>
      </div>
      {tab === "Lab" ? (
        <section>
          <h2>Algorithm lab</h2>
          <p>
            See why binary search needs sorted input. Use the arrows to inspect
            each comparison.
          </p>
          <Lab />
        </section>
      ) : tab === "My queue" ? (
        <section>
          <h2>Your practice queue</h2>
          <p>
            Drag the handles or use the arrows to reorder. Practice outside your
            plan won’t change the daily score.
          </p>
          {!ids.length ? (
            <button onClick={() => tabTo("Library")}>Browse problems</button>
          ) : (
            <div
              onPointerDownCapture={(e) => {
                if ((e.target as Element).closest(".handle")) setDragging(true);
              }}
              onPointerUpCapture={() => setDragging(false)}
              onPointerCancelCapture={() => setDragging(false)}
            >
              <Reorder.Group
                values={ids}
                onReorder={(a) => {
                  queueRef.current = a;
                  setIds(a);
                }}
                axis="y"
              >
                {ids.map((id) => (
                  <QueueRow
                    key={id}
                    {...{ id, ids, move, show, remove: toggle, end }}
                  />
                ))}
              </Reorder.Group>
            </div>
          )}
        </section>
      ) : (
        <>
          <div className="desk browseDesk">
            <div className="rail">
              <div className="practiceHero spotlight">
                <div>
                  <small>Recommended next</small>
                  <h2>{list[0]?.title || "No matching problems"}</h2>
                  <span>
                    {list[0]
                      ? topics[list[0].t][0] +
                        " · " +
                        list[0].difficulty +
                        " · about " +
                        cost(list[0]) +
                        " min"
                      : "Try a different filter."}
                  </span>
                </div>
                <button
                  className="primary"
                  disabled={!list.length}
                  onClick={() => show(list[0])}
                >
                  Start practice <ArrowUpRight />
                </button>
              </div>
              <section className="library" data-filters={filters}>
                <div className="searchline">
                  <label>
                    <Search />
                    <input
                      placeholder="Search problems or topics"
                      aria-label="Search practice"
                      value={q}
                      onChange={(e) => query(e.target.value)}
                    />
                  </label>
                  <button
                    disabled={!list.length}
                    onClick={() =>
                      show(list[Math.floor(Math.random() * list.length)])
                    }
                  >
                    <Shuffle /> Surprise me
                  </button>
                </div>
                <button
                  className="filterToggle"
                  aria-expanded={filters}
                  onClick={() => F(!filters)}
                >
                  {filters ? "Hide filters" : "Filters · " + p}
                </button>
                <div className="filters">
                  {[
                    [
                      "Platform",
                      p,
                      (v) => {
                        platform(v);
                        difficulty("Any");
                      },
                      ["LeetCode", "Codeforces"],
                    ],
                    [
                      "Topic",
                      t,
                      topic,
                      ["All", ...topics.map((_, i) => String(i))],
                    ],
                    ["Difficulty", level, difficulty, ["Any", ...levels]],
                    [
                      "Sort by",
                      sort,
                      by,
                      ["Recommended", "Easiest", "Hardest", "Title"],
                    ],
                  ].map(([label, value, set, options]: any) => (
                    <label key={label}>
                      {label}
                      <select
                        value={value}
                        onChange={(e) => {
                          set(e.target.value);
                          limit(15);
                        }}
                      >
                        {options.map((x) => (
                          <option key={x} value={x}>
                            {label === "Topic" && x !== "All"
                              ? topics[+x][0]
                              : x}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
                <button
                  onClick={() => {
                    query("");
                    platform(s.config.platform);
                    topic("All");
                    difficulty("Any");
                    by("Recommended");
                    filter(true);
                  }}
                >
                  Reset filters
                </button>
                <button
                  onClick={() => {
                    topic(String(next));
                    difficulty("Any");
                    query("");
                  }}
                  disabled={next == null}
                >
                  Today’s topic
                </button>
              </section>
            </div>
            <section className="libraryResults">
              <div className="wrap">
                <b className="grow">
                  <Counter n={list.length} /> results
                </b>
                <label className="tickbox">
                  <input
                    type="checkbox"
                    checked={hide}
                    onChange={(e) => filter(e.target.checked)}
                  />{" "}
                  Hide solved
                </label>
              </div>
              {!list.length && (
                <p>
                  No problems match this combination. Some topics have no
                  exercises on the selected platform.
                </p>
              )}
              <motion.div layoutScroll>
                {list.slice(0, max).map((x) => (
                  <motion.div
                    className="pRow"
                    initial={{ y: 8, opacity: 0.6 }}
                    animate={{ y: 0, opacity: 1 }}
                    key={x.id}
                    layout="position"
                    transition={spring}
                  >
                    <button className="bare grow" onClick={() => show(x)}>
                      <b>
                        {solved.has(x.id) ? "✓ " : ""}
                        {x.title}
                      </b>
                      <small>
                        {topics[x.t][0]} · {cost(x)} min
                      </small>
                    </button>
                    <span
                      className={
                        "tag " +
                        (rank(x) < 1200 ? "k1" : rank(x) < 1700 ? "k3" : "k2")
                      }
                    >
                      {x.difficulty}
                    </span>
                    <button
                      className="saveBtn"
                      aria-pressed={ids.includes(x.id)}
                      aria-label={
                        (ids.includes(x.id) ? "Remove " : "Save ") + x.title
                      }
                      onClick={() => toggle(x.id)}
                    >
                      <Mark on={ids.includes(x.id)} />
                      <span>{ids.includes(x.id) ? "Saved" : "Save"}</span>
                    </button>
                  </motion.div>
                ))}
              </motion.div>
              {max < list.length && (
                <button onClick={() => limit(max + 15)}>Show more</button>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
export function LogPractice({ s, x, api, notify }) {
  const review = s.days
    .at(-1)
    ?.items.find((i) => i.id === "review-" + x.id && !i.done);
  const { elapsed } = useFocus();
  const focusMins = Math.max(1, Math.round(elapsed / 60));
  const [feedback, set] = useState("Unaided"),
    [seconds, tick] = useState(0),
    [running, run] = useState(false),
    [spent, minutes] = useState(review ? review.min : cost(x));
  useEffect(() => {
    if (!running) return;
    const origin = Date.now() - seconds * 1000;
    const timer = setInterval(
      () => tick(Math.floor((Date.now() - origin) / 1000)),
      500,
    );
    return () => clearInterval(timer);
  }, [running]);
  const done =
    s.independent?.[x.id] ||
    s.profiles[x.p]?.solves?.[x.id] ||
    s.days.some((d) => d.items.some((i) => i.id === x.id && i.done));
  if (!review && done)
    return <p className="callout">Solved · Recorded in your history</p>;
  return (
    <div className="logPractice">
      {review && (
        <p className="callout">
          Scheduled review due today · Try recalling the approach unaided before
          checking notes.
        </p>
      )}
      <div className="wrap">
        <b className="grow">
          <Clock3 /> {Math.floor(seconds / 60)}:
          {String(seconds % 60).padStart(2, "0")}
        </b>
        <button
          onClick={() => {
            if (running) minutes(Math.max(1, Math.ceil(seconds / 60)));
            run(!running);
          }}
        >
          {running ? <Pause /> : <Play />}
          {running ? "Pause" : "Start timer"}
        </button>
        <button
          aria-label="Reset timer"
          onClick={() => {
            run(false);
            tick(0);
            minutes(review ? review.min : cost(x));
          }}
        >
          <RotateCcw />
        </button>
        {elapsed >= 60 && !running && (
          <button type="button" onClick={() => minutes(focusMins)}>
            Use focus timer ({focusMins}m)
          </button>
        )}
      </div>
      <div className="wrap">
        <label>
          Minutes
          <input
            type="number"
            min="1"
            max="1440"
            value={running ? Math.max(1, Math.ceil(seconds / 60)) : spent || ""}
            onChange={(e) => minutes(+e.target.value)}
            disabled={running}
          />
        </label>
        <label>
          How did it go?
          <select value={feedback} onChange={(e) => set(e.target.value)}>
            {["Unaided", "Assisted", "Hard"].map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </label>
      </div>
      <button
        className="primary"
        disabled={
          !running && (!Number.isInteger(spent) || spent < 1 || spent > 1440)
        }
        onClick={async () => {
          const mins = running ? Math.max(1, Math.ceil(seconds / 60)) : spent;
          if (review) {
            const v = await api("tick", {
              id: review.id,
              date: s.today,
              done: true,
              spent: mins,
              feedback,
            });
            if (v) {
              run(false);
              notify("Review recorded", () =>
                api("tick", {
                  ...review,
                  done: false,
                  feedback: review.feedback || "",
                  spent: review.spent ?? review.min,
                  date: s.today,
                }),
              );
            }
            return;
          }
          const v = await api("solve", {
            id: x.id,
            spent: mins,
            feedback,
          });
          if (v) {
            run(false);
            const old = s.days.at(-1).items.find((y) => y.id === x.id);
            notify("Solve recorded", () =>
              old
                ? api("tick", {
                    ...old,
                    done: false,
                    feedback: old.feedback || "",
                    spent: old.spent ?? old.min,
                    date: s.today,
                  })
                : api("unlog", { id: x.id }),
            );
          }
        }}
      >
        <Check />
        {review ? "Log review" : "Log solve"}
      </button>
    </div>
  );
}
export function Upsolving({ s, api, link }) {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const matches = needle
    ? catalog
        .filter(
          (x) =>
            !s.practice[x.id] &&
            [x.title, x.id, x.p, topics[x.t][0]]
              .join(" ")
              .toLowerCase()
              .includes(needle),
        )
        .slice(0, 8)
    : [];
  return (
    <section>
      <h2>Upsolving</h2>
      <label>
        Add an unsolved problem
        <input
          type="search"
          value={q}
          placeholder="Search catalog by title, topic or platform"
          onChange={(e) => setQ(e.target.value)}
        />
      </label>
      {matches.map((x) => (
        <div key={x.id} className="row">
          <span className="grow">
            {x.p} · {x.title}
          </span>
          <button
            onClick={() => {
              api("practice", { id: x.id, value: "queued" });
              setQ("");
            }}
          >
            <Plus /> Add
          </button>
        </div>
      ))}
      {needle && !matches.length && <p>No matching problems found.</p>}
      {Object.keys(s.practice).map(
        (id) =>
          problems.has(id) && (
            <div key={id} className="row">
              {link(problems.get(id))}
              <button onClick={() => api("practice", { id, value: "" })}>
                Remove
              </button>
            </div>
          ),
      )}
    </section>
  );
}
