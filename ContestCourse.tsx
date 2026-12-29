import React, { useState } from "react";
import tracks from "./contestCourses.json";
import { chapters } from "./course";
import { ArrowUpRight } from "lucide-react";
const tasks = [
  [
    1068,
    "Weird Algorithm",
    "Simulate the rules on paper first. Which intermediate value could overflow?",
  ],
  [
    1069,
    "Repetitions",
    "Compare neighbours and keep the current run separate from the best run.",
  ],
  [
    1621,
    "Distinct Numbers",
    "After inserting a repeated key, what changes about the number of keys?",
  ],
  [
    1640,
    "Sum of Two Values",
    "Keep each value attached to its original position before sorting.",
  ],
  [
    1620,
    "Factory Machines",
    "Can the machines complete at least the target by time t? What happens to this answer as t increases?",
  ],
  [
    1645,
    "Nearest Smaller Values",
    "If a new value is smaller, which older candidates can never be the nearest smaller one again?",
  ],
  [
    1674,
    "Subordinates",
    "A subtree size includes its root. Does a boss count as their own subordinate?",
  ],
  [
    1667,
    "Message Route",
    "Save the predecessor at first discovery and follow the links back from the destination.",
  ],
  [
    1634,
    "Minimizing Coins",
    "Try every legal last coin. How will you distinguish unreachable amounts?",
  ],
  [
    1629,
    "Movie Festival",
    "Try replacing the first meeting of an optimum schedule by the one that finishes earliest.",
  ],
  [
    1621,
    "Distinct Numbers",
    "After sorting, count the starts of runs. Compare memory and time with a set.",
  ],
  [
    null,
    "Remove the middle node",
    "Use a slow pointer and a fast one. Retain the previous slow node so you can bypass the middle. For an even length remove the second middle.",
  ],
  [
    null,
    "Merge sorted streams",
    "Keep one entry per nonempty stream in a min-heap. When an entry leaves, insert its successor from that same stream.",
  ],
  [
    1622,
    "Creating Strings",
    "How can you skip duplicate permutations when equal letters are available at the same depth?",
  ],
  [
    1141,
    "Playlist",
    "When you encounter a repeated value, the new left boundary must move past its earlier occurrence without ever moving backwards.",
  ],
  [
    1083,
    "Missing Number",
    "Can you do this in one scan with a wide running total? Check the type of the multiplication before the division.",
  ],
] as const;
export function Training({ topic, go }) {
  const [id, title, hint] = tasks[topic];
  return (
    <div className="readingText">
      <h3>From lesson to contest</h3>
      <p>{chapters[topic].contest}</p>
      <h3>{title}</h3>
      {id ? (
        <a
          href={"https://cses.fi/problemset/task/" + id}
          target="_blank"
          rel="noreferrer"
        >
          Try on CSES <ArrowUpRight />
        </a>
      ) : (
        <p>
          {topic === 11
            ? "Given 4 → 8 → 3 → 9, unlink 3 without copying the list into an array. What should happen to a one-node list?"
            : "Merge [1,7], [2,3] and [4,8] without repeatedly scanning every stream. Aim for O(n log k) time for n values across k streams."}
        </p>
      )}
      <details>
        <summary>Hint after an attempt</summary>
        <p>{hint}</p>
      </details>
      <h3>Try it without a topic hint</h3>
      <ol>
        <li>
          Explain the limit on input size. Write a slow solution for tiny inputs
          and use it to check the faster one.
        </li>
        <li>
          Try a recent virtual round with tags hidden. Record the first wrong
          assumption or failed test, even if you eventually solve it.
        </li>
        <li>
          After the round, retry the nearest miss. If stuck, read just enough of
          the editorial to identify the missing idea. Close it, implement from
          memory and solve again on another day.
        </li>
      </ol>
      <div className="wrap">
        <button onClick={() => go("Contests")}>Open contests</button>
        <button onClick={() => go("Practice")}>Practice library</button>
      </div>
      <details>
        <summary>What stopped you in the last round?</summary>
        <p>
          <b>I misunderstood the problem.</b> Write the input and output in your
          own words. Make a smallest case, a tie and a boundary case before
          writing any code.
        </p>
        <p>
          <b>I had no idea.</b> Solve a tiny instance by hand. Write a slow
          method. List what changes after one operation and what stays fixed.
          Look for a repeated calculation or a property that rules out choices.
        </p>
        <p>
          <b>I had an idea but got a wrong answer.</b> Compare your solution
          with brute force on tiny cases. Keep the smallest failing input and
          explain which assumption it breaks.
        </p>
        <p>
          <b>I ran out of time.</b> Separate reading, deciding and coding time.
          Repeat a short virtual round with fresh tasks and focus on the slowest
          stage.
        </p>
      </details>
      <h3>Choose your next problem</h3>
      <p>
        If most attempts require an editorial, return to a simpler variant. When
        problems feel routine, try one a little harder or remove the topic hint.
        Track independent solves and time to a correct submission separately.
      </p>
      <ul>
        {[
          [
            "CP-31 · Codeforces practice by difficulty",
            "https://www.tle-eliminators.com/cp-sheet",
          ],
          ["CSES · practice by topic", "https://cses.fi/problemset/"],
          [
            "AtCoder · Educational DP Contest",
            "https://atcoder.jp/contests/dp/tasks",
          ],
          [
            "USACO Guide · how to practice",
            "https://usaco.guide/general/practicing?lang=cpp",
          ],
          [
            "Competitive Programmer’s Handbook",
            "https://cses.fi/book/book.pdf",
          ],
        ].map(([label, url]) => (
          <li key={url}>
            <a href={url} target="_blank" rel="noreferrer">
              {label} <ArrowUpRight />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
export function CoursePlayer({ topic, c, video, part, custom }) {
  const preferred = c.spoken === "English" ? 1 : 0;
  const matches = (k: number) =>
    tracks[k].videos.findIndex((v) => v.topic === topic);
  const [mode, select] = useState(
    c.track === "Competitive programming" &&
      !custom &&
      !part &&
      matches(preferred) >= 0
      ? preferred
      : -1,
  );
  const idx = mode < 0 ? preferred : mode;
  const track = tracks[idx],
    list = track.videos,
    key = "jot-cp-" + track.playlist;
  const [offsets, update] = useState<Record<number, number>>({});
  const saved = list.findIndex((v) => v.id === localStorage.getItem(key));
  const match =
    idx === 0 && topic === 4
      ? list.findIndex((v) => v.position === 50)
      : matches(idx);
  const index = offsets[idx] ?? (match >= 0 ? match : Math.max(saved, 0));
  const chosen = list[index];
  function jump(n: number) {
    update({ ...offsets, [idx]: n });
    localStorage.setItem(key, list[n].id);
  }
  const url = "https://www.youtube.com/playlist?list=" + track.playlist;
  return (
    <div className="coursePlayer">
      <label>
        Lecture series
        <select
          aria-label="Lecture series"
          value={mode}
          onChange={(e) => select(+e.target.value)}
        >
          <option value={-1}>
            {custom
              ? "AI selection"
              : preferred
                ? "Striver · A2Z DSA"
                : "CodeHelp · Placement DSA"}{" "}
            (scheduled)
          </option>
          {tracks.map((t, i) => (
            <option key={t.playlist} value={i}>
              {t.name} · {i ? "English" : "Hindi"}
            </option>
          ))}
        </select>
      </label>
      {mode < 0 ? (
        video
      ) : (
        <>
          {chosen.topic !== topic && (
            <p>
              This is a separate contest playlist. Switch to the scheduled
              series for the current lesson.
            </p>
          )}
          <label>
            Contest lesson
            <select
              aria-label="Contest lesson"
              value={index}
              onChange={(e) => jump(+e.target.value)}
            >
              {list.map((v, i) => (
                <option key={v.id} value={i}>
                  #{v.position} · {v.title}
                </option>
              ))}
            </select>
          </label>
          <div className="videoLesson">
            <iframe
              title="Lecture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              allow="encrypted-media; fullscreen; picture-in-picture"
              src={
                "https://www.youtube-nocookie.com/embed/" +
                chosen.id +
                "?rel=0&list=" +
                track.playlist +
                "&index=" +
                chosen.position
              }
            />
            <div className="wrap">
              <button disabled={!index} onClick={() => jump(index - 1)}>
                Previous
              </button>
              <button
                disabled={index === list.length - 1}
                onClick={() => jump(index + 1)}
              >
                Next video
              </button>
              <a
                target="_blank"
                rel="noreferrer"
                href={
                  "https://www.youtube.com/watch?v=" +
                  chosen.id +
                  "&list=" +
                  track.playlist
                }
              >
                Open video <ArrowUpRight />
              </a>
              <a target="_blank" rel="noreferrer" href={url}>
                Full playlist <ArrowUpRight />
              </a>
            </div>
          </div>
          {match >= 0 && chosen.topic !== topic && (
            <button onClick={() => jump(match)}>Back to this topic</button>
          )}
          <small>
            Selected lessons in playlist order. The contest series does not
            change your scheduled chapters.
          </small>
        </>
      )}
    </div>
  );
}
