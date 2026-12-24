# Decisions
- Use a Vite React TypeScript client and Node 24 HTTP server with SQLite because one loopback process can serve a static build and keep secrets off the client.
- Use plain scoped styles and Motion because a small token set serves both themes without a utility compiler.
- Use locally installed open Source Serif 4 for offline legibility and the requested book feel.
- Use platform identifiers as canonical keys because automated HTML requests sometimes encounter browser checks.
- Offer Python and JavaScript initially because both interpreters are available to execute every example.
- Keep one versioned SQLite state document behind db.ts so a local update is atomic and portable.
- Use a rate-limited public profile adapter because Codeforces limits the API to one request every two seconds.
- Use the OpenAI Responses interface with GPT-5.4 mini for optional web discovery and a stricter three-call total search budget to bound charges.
- Retain built-in initial planning and request personalization from Coach explicitly so onboarding never spends credits automatically.
- Keep rating forecasts separate from consistency to avoid confusing activity with competition results.
- Regenerate the final catalog with Graph Theory normalized and broad data-structure tags excluded from stacks to avoid misleading matches.
## Calendar redesign
- Use DM Sans and Manrope to improve readability on dense calendar screens.
- Offer C++17, Java, Python and JavaScript code separately from spoken language to suit bilingual instruction.
- Default to four weeks so a late-month start still shows upcoming topics.
- Make onboarding repeatable so changing direction preserves history.

## Version 3

A rating target helps select timed practice. Available minutes, rest days, completed work and prerequisites set the projected workload. Practice outside the schedule enters spaced recall without changing the daily score. See [curriculum references](PRODUCT-V3.md).
