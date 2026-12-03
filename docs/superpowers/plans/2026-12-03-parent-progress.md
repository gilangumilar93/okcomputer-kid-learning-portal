# Parent-only progress

- Add an additive parent attempt table. Use the signed-in account as the owner. Score completed answers on the server and deduplicate retried submissions.
- Test the signed-in API with two independent parent sessions, unauthenticated access, invalid lesson answers, and a repeated save.
- Save the attempt from the lesson screen, with an explicit failure/retry state. Replace child-profile prompts with one parent history and a clear demo label.
- Run typecheck, lint, tests and build. Keep the draft branch and staging separate from production. Verify Firebase sign-in, real MySQL persistence and two-parent isolation in staging before launch.
