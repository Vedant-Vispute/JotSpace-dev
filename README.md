# Traverse

Plan data structures and algorithms practice around your available time. One learner, one local SQLite database. Works without an API key.

![Calendar](docs/calendar.png)

Hover or focus a date under Roadmap to expand its topics. Tap a day to pin its agenda. Use Month for a full calendar month. Settings lets returning learners change preferences or rebuild the path while preserving history.

See [the teaching and design choices for version 3](PRODUCT-V3.md).

## Run locally

Install Node.js 24. Run these commands in a terminal.

```sh
git clone https://github.com/Vedant-Vispute/dsa-study-path.git
cd dsa-study-path
npm ci
npm run build
npm start
```

Open [Traverse](http://127.0.0.1:4317). Keep the terminal open. Press Ctrl+C to stop. On later visits run `npm start` from the same folder. Rebuild after pulling changes. Windows PowerShell users can use `npm.cmd` if script execution is disabled.

## First session

1. Choose a preparation track. Guided practice estimates a workload without a quota. Combine ratings, named contests and solve counts with separate deadlines. The main goal selects the practice library. All goals share one time budget through the latest deadline. Public handles and the AI key are optional.
2. Choose a platform, goal, deadline, study hours, rest days, language and experience. Choose C++17, Java, Python or JavaScript. Pick English, Hindi or Hinglish separately for lectures. Mark skills you can demonstrate. Leave today selected as a study day for immediate practice.
3. Review the time estimate and preview. Select **Start my plan**.
4. Open **Today**, follow the first lesson and return to check the circle. Open the next problem on its platform. Use **Log** for actual time and assistance. Record mistakes on the problem page.
5. Use **Roadmap** for a break or schedule change. Review the comparison before applying. Undo from plan history. **Settings** exports a backup or the next fortnight of calendar reminders.

6. Open **Practice** to search problems, sort by difficulty, build a queue and log extra solves. Drag a handle or use the arrow controls to reorder. Extra solves enter spaced review without changing the denominator for today’s score.
7. In **Lab**, step through selection sort or binary search. Use **Home → Edit goals** to preview a new pace. Expand a changed day to compare tasks.

## Dashboard and lessons

Desktop panels scroll separately. **Settings → Workspace** switches between regular and compact spacing. On smaller screens, **Learn** has separate views for the path, lesson, and practice with notes.

- Search or bookmark any of the 15 lessons. Open **Walkthrough** to trace the example and try a variation. Binary search and sorting also have interactive labs.
- Choose Paper, Graphite or Sand in a code block. The code theme, lesson bookmarks and density stay in browser storage. The focus timer runs while **Today** is open.
- Use **Contests → Target** to preview adding a round. In **Edit goals**, choose Other platform on an additional goal to track a custom platform manually. Codeforces and LeetCode support public profile sync. The plan supports up to 32 goals.
- **Revision** filters pending reviews by date range and name. **Progress** charts logged minutes on scheduled tasks over 7, 14 or 30 days.

![Lesson workspace](docs/learn.png)

![Goal selection](docs/goals.png)

![Practice workspace](docs/practice.png)

<img src="docs/today.png" width="320" alt="Today in dark mode">

## What stays local

The server only listens on 127.0.0.1. The database, response cache, and optional plaintext OpenAI key are under `.local/`. Protect access to this folder. A backup contains personal study data and chat history. Keep it private. It excludes the provider key and cache. Reset clears both. Do not expose the server through a proxy or port forward.

The client uses the system theme by default. Cycle the monitor, moon and sun control to override it. Study dates start in Asia/Kolkata. Settings changes the time zone. Moving into a previous calendar date is blocked to protect the day lock.

## Sources and limitations

- [Codeforces API](https://codeforces.com/apiHelp) requests are serialized at least 2.2 seconds apart. [LeetCode](https://leetcode.com/) uses unofficial GraphQL. Automatic matching there covers up to 20 recent acceptances. Manual totals can be replaced at the next successful sync.
- The checked-in snapshot contains 1,331 unique problem records. Run `node collect.mjs` with internet access to extend it, then rebuild the app. Do this before starting a plan or retain your original snapshot. Tags are grouped into broad patterns. Codeforces has no dedicated stack tag in this snapshot.
- Problem URLs derive from platform IDs. Both sites may show browser verification. YouTube metadata was checked with oEmbed. Video playback may depend on network or region. Lesson times are study blocks, not full video lengths. Some topics share overview lectures.
- [GPT-5.4 mini](https://developers.openai.com/api/docs/models/gpt-5.4-mini) via OpenAI Responses is optional. Enter your own key in Settings. Chat, hints and resource discovery can incur [charges](https://developers.openai.com/api/docs/pricing). Coaching sends plan context, history and your request. Planning also sends catalog metadata. A run uses up to three search calls across two attempts. The estimate assumes typical token counts and is not a spending cap. Review AI advice for accuracy.
- Consistency uses planned minutes completed, capped at five stars per finished day. Planned rest is excluded. Revisions use intervals of 1, 3, 7, 14 and 30 days. Forecasts are heuristics. Ratings cannot be guaranteed.

## Verification

Python 3 is needed for the example tests. The Playwright server uses a separate test database on port 4321. Build first.

```sh
npm run check
npm test
npx playwright install chromium
npm run e2e
```

See [product notes](PRODUCT.md), [decisions](DECISIONS.md), [verification log](PROGRESS.md) and [roadmap](ROADMAP.md). MIT license for the app code. External resources remain with their owners.

