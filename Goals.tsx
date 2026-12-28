import React from "react";
import { Trophy, Target, CodeXml, Route, Plus, X } from "lucide-react";
import { addMonths, add, stats, goalLabel, allGoals } from "./engine.ts";
const kinds = ["Guided", "Rating", "Contest", "Problems"];
const labels = [
  "Build my skills",
  "Reach a rating",
  "Prepare for a contest",
  "Solve a set number",
];
const icons = [Route, Target, Trophy, CodeXml];
const desc = [
  "Start without a quota.",
  "Track your platform rating.",
  "Add a round or qualifier.",
  "Track your total solves.",
];
export function validGoals(c, start, end) {
  return allGoals(c).every(
    (g, i) =>
      g.platform.trim() &&
      (g.manual == null ||
        (Number.isInteger(g.manual) && g.manual >= 0 && g.manual <= 1000000)) &&
      g.deadline >= start &&
      g.deadline <= end &&
      (g.kind === "Guided" ||
        (g.kind === "Contest"
          ? g.contest?.trim()
          : Number.isInteger(g.target) && g.target > 0 && g.target <= 10000)),
  );
}
export function GoalEditor({ c, change, s, editing }) {
  const rows = allGoals(c),
    start = editing ? add(s.today, 1) : s.today,
    end = add(s.today, 1095);
  const commit = ([first, ...goals]: any[]) => change({ ...first, goals });
  const patch = (i, x) =>
    commit(rows.map((g, j) => (i === j ? { ...g, ...x } : g)));
  const addGoal = (kind) => {
    const goal = {
      platform: c.platform,
      kind,
      target: 0,
      contest: "",
      deadline: c.deadline,
    };
    if (c.kind === "Guided" && kind !== "Guided") patch(0, goal);
    else if (kind === "Guided") patch(0, goal);
    else {
      commit([...rows, goal]);
      requestAnimationFrame(() =>
        Array.from(document.querySelectorAll(".targetCard"))
          .at(-1)
          ?.scrollIntoView({ block: "nearest" }),
      );
    }
  };
  return (
    <>
      <div className="goalGrid">
        {kinds.map((kind, i) => {
          const Icon = icons[i],
            n = rows.filter((g) => g.kind === kind).length;
          return (
            <button
              type="button"
              key={kind}
              disabled={i !== 0 && rows.length >= 32}
              aria-pressed={!!n}
              onClick={() => addGoal(kind)}
            >
              <Icon />
              <b>{labels[i]}</b>
              <small>{n && i ? n + " selected · Add another" : desc[i]}</small>
            </button>
          );
        })}
      </div>
      <p className="goalHelp">
        Your first goal sets the practice platform. Add more rounds or
        milestones with the buttons below. They share your study hours.
      </p>
      {rows.map((g, i) => {
        const extra = i > 0,
          external = !["Codeforces", "LeetCode"].includes(g.platform);
        const set = (x) => patch(i, x);
        const due = (
          <label>
            {g.kind === "Contest" ? "Contest date" : "Finish by"}
            <input
              type="date"
              min={start}
              max={end}
              value={g.deadline}
              onChange={(e) => set({ deadline: e.target.value })}
            />
          </label>
        );
        return (
          <div className="targetCard" key={i}>
            <div className="wrap">
              <b className="grow">
                {extra ? "Goal " + (i + 1) : "Main goal"} ·{" "}
                {g.kind === "Problems" ? "Solve count" : g.kind}
              </b>
              {extra && !external && c.kind !== "Guided" && (
                <button
                  className="bare"
                  onClick={() => commit([g, ...rows.filter((_, j) => j !== i)])}
                >
                  Make main
                </button>
              )}
              {extra && (
                <button
                  aria-label={"Remove goal " + (i + 1)}
                  className="bare"
                  onClick={() => commit(rows.filter((_, j) => j !== i))}
                >
                  <X />
                </button>
              )}
            </div>
            <div className="goalFields">
              {!extra && (
                <label>
                  Goal type
                  <select
                    value={g.kind}
                    onChange={(e) =>
                      set({ kind: e.target.value, target: 0, contest: "" })
                    }
                  >
                    {kinds.map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                Platform
                <select
                  value={external ? "Other" : g.platform}
                  onChange={(e) =>
                    set({
                      platform:
                        e.target.value === "Other" ? "" : e.target.value,
                      manual: undefined,
                    })
                  }
                >
                  <option>Codeforces</option>
                  <option>LeetCode</option>
                  {extra && <option value="Other">Other platform</option>}
                </select>
              </label>
              {external && (
                <label>
                  Platform name
                  <input
                    value={g.platform}
                    placeholder="CodeChef, AtCoder, ICPC…"
                    maxLength={60}
                    onChange={(e) => set({ platform: e.target.value })}
                  />
                </label>
              )}
              {g.kind === "Contest" ? (
                <label>
                  Contest name
                  <input
                    value={g.contest || ""}
                    maxLength={96}
                    placeholder="Round or qualifier"
                    onChange={(e) => set({ contest: e.target.value })}
                  />
                </label>
              ) : (
                g.kind !== "Guided" && (
                  <label>
                    {g.kind === "Rating"
                      ? "Target rating"
                      : "Total problems solved"}
                    <input
                      type="number"
                      inputMode="numeric"
                      placeholder="Enter your target"
                      min={1}
                      max={10000}
                      value={g.target || ""}
                      onChange={(e) => set({ target: +e.target.value })}
                    />
                  </label>
                )
              )}
              {external && g.target > 0 && (
                <label>
                  Current {g.kind === "Rating" ? "rating" : "solves"} (manual)
                  <input
                    type="number"
                    value={g.manual ?? ""}
                    min={0}
                    max={1000000}
                    onChange={(e) =>
                      set({
                        manual:
                          e.target.value === "" ? undefined : +e.target.value,
                      })
                    }
                  />
                </label>
              )}
              {extra && due}
            </div>
            {!extra && (
              <div className="wrap duration">
                {[1, 2, 4, 6].map((n) => (
                  <button
                    key={n}
                    aria-pressed={g.deadline === addMonths(s.today, n)}
                    onClick={() => set({ deadline: addMonths(s.today, n) })}
                  >
                    {n} month{n === 1 ? "" : "s"}
                  </button>
                ))}
              </div>
            )}
            {!extra && due}
          </div>
        );
      })}
      {!validGoals(c, start, end) && (
        <p role="status">
          Complete each goal and choose dates between {start} and {end}.
        </p>
      )}
      <div className="wrap addGoals">
        {kinds.slice(1).map((k) => (
          <button
            disabled={rows.length >= 32}
            key={k}
            onClick={() => addGoal(k)}
          >
            <Plus />
            {k === "Problems" ? "Solve count" : k}
          </button>
        ))}
      </div>
    </>
  );
}
export function GoalList({ s, c, contests = false, onManual = null }) {
  const rows = allGoals(c)
    .map((g, idx) => ({ ...g, goalIndex: idx - 1 }))
    .filter((g) => !contests || g.kind === "Contest")
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
  return (
    <div className="milestones">
      {rows.map((g, i) => {
        const synced = ["LeetCode", "Codeforces"].includes(g.platform),
          p = stats(s, g.platform);
        const value = synced
          ? g.kind === "Rating"
            ? p.rating
            : p.count
          : g.manual;
        const days = (Date.parse(g.deadline) - Date.parse(s.today)) / 86400000;
        return (
          <div key={i}>
            <strong>{goalLabel(g)}</strong>
            <small>
              {g.platform} · {g.deadline}
            </small>
            {g.target > 0 && value != null && (
              <span
                className="goalOrbit"
                role="progressbar"
                aria-label={goalLabel(g)}
                aria-valuenow={Math.min(value, g.target)}
                aria-valuemin={0}
                aria-valuemax={g.target}
                style={
                  {
                    "--achieved": Math.min(100, (value / g.target) * 100) + "%",
                  } as any
                }
              >
                <b>{Math.min(100, Math.round((value / g.target) * 100))}%</b>
              </span>
            )}
            <small>
              {g.target > 0
                ? (value == null
                    ? synced
                      ? "Awaiting sync"
                      : "Manual tracking"
                    : value +
                      " / " +
                      g.target +
                      (value >= g.target ? " · Reached" : "")) + " · "
                : ""}
              {days > 0
                ? days + " days left"
                : days === 0
                  ? "Today"
                  : "Date passed"}
            </small>
            {!synced && g.target > 0 && g.goalIndex >= 0 && onManual && (
              <form
                className="wrap"
                onSubmit={(e) => {
                  e.preventDefault();
                  const v = Number(new FormData(e.currentTarget).get("manual"));
                  if (Number.isInteger(v) && v >= 0 && v <= 1000000)
                    onManual(g.goalIndex, v);
                }}
              >
                <input
                  name="manual"
                  type="number"
                  min={0}
                  max={1000000}
                  defaultValue={g.manual ?? ""}
                  aria-label={"Update " + g.platform + " progress"}
                  placeholder="Current"
                  style={{ width: "6.5rem" }}
                />
                <button type="submit">Update</button>
              </form>
            )}
          </div>
        );
      })}
    </div>
  );
}
