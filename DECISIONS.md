# Decisions
- Use a Vite React TypeScript client and Node 24 HTTP server with SQLite because one loopback process can serve a static build and keep secrets off the client.
- Use plain scoped styles and Motion because a small token set serves both themes without a utility compiler.
- Use locally installed open Source Serif 4 for offline legibility and the requested book feel.
- Use platform identifiers as canonical keys because automated HTML requests sometimes encounter browser checks.
- Offer Python and JavaScript initially because both interpreters are available to execute every example.
