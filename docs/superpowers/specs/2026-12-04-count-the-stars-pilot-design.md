# Arshila: Count the Stars pilot

Let a five-year-old count objects by touching each once, then recognize that the last count is the total. This is one protected Preview lesson, not a redesign, release, or the full Math path.

**Approaches:** A standalone demo could test the taps but couldn't show real Parent Progress. The chosen pilot adds one interactive lesson to the current app and reuses the parent-owned completion API. A full levels system waits until this first lesson has been tried.

**Play:** Three short rounds use 2, 3 and 5 stars, with large labeled tap targets. Each star counts once. Choices open after all stars have been tapped; an incorrect choice offers unlimited retries. Finishing earns one celebration star, with no timer or penalty. The parent history records one completion per play-through and scores the first choice in each round so retries don't hide what needs practice. A failed save can be retried without duplicating history.

**Boundaries:** Use a separate lesson key and a one-lesson staging seed. Preserve the original lessons and history. No new child accounts, schema changes, dependencies, analytics, Production changes, or unlocking additional lessons in this pilot.
