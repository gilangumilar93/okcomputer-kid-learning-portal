# Arsyila Preview rollout

Approved: use Arsyila (with y), retain existing curriculum/history, add Coding for Kids through one three-puzzle Robot Path lesson, one completion star per lesson, guided subject-by-subject unlocks, and parent-owned Guided / Free Practice preference and subject totals. Protected Preview only; no new accounts, timers or punitive scores. Original sample lessons remain available as practice outside the guided paths.

1. Test shared prerequisite and robot simulation rules. Guided progression uses stable keys and existing completion IDs; Free Practice never erases history. Replays do not inflate star totals. Robot paths are simulated both on screen and when submitted; all three must reach the star.
2. Add a staging-only subject enum extension and parent learning preferences table. Insert Robot Path with a unique curriculum key. Check old row count, new row count and schema without reading user records.
3. Wire authenticated plan reads, parent mode writes and completion enforcement. Keep the same lesson-attempt table. Invalidate the parent-scoped cache after saved attempts or mode changes.
4. Show Coding and status in Learning Map, Robot Path with large arrow controls, and subject completion totals/settings in Parent Progress. Rename visible branding only; preserve URLs and auth.
5. Run unit tests, type checks, lint and build. Push only the existing Preview branch and verify Vercel and the Production alias. A private sign-in play-through is the final user check if no test session is available.
