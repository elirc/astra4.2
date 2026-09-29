# Interview prep built on Interlude

This folder turns the Interlude codebase (`src/app.js`, `extension/model.js`, `extension/background.js` and the `service/` HTTP port) into material for CRUD web-developer interviews. Every claim points at a real symbol or line here. The sibling `astraupskill/` folder teaches how the app works; this folder rehearses talking about it.

## The pitch, in one paragraph

Interlude is a local-first Chrome extension and browser preview for a focus timer that opens an art break. The write path is one pure function: `applyMessage` in `extension/model.js:48` validates every proposal, compares an `expectedRevision` against the stored `revision`, and returns a candidate snapshot without touching storage. Two transports adopt that candidate. The preview does read/check/write inside a Web Lock (`src/app.js:26`); the extension worker serializes messages on a promise chain (`extension/background.js:4`), persists once (`extension/background.js:33`), then reconciles external effects (alarms and the break popup) and reports partial success with a `warning` instead of hiding it (`extension/background.js:35`). Chapter 08 ports the same rule to HTTP and SQLite: per-row `version`, `If-Match`, 409 on a stale write (`service/server.js:34`). Evidence: 39 Node tests and 10 Chromium scenarios, including two concurrent PUTs that must resolve to exactly one 200 and one 409.

## The files

- [01-INTERVIEW-QUESTIONS.md](01-INTERVIEW-QUESTIONS.md): 27 questions and model answers, marked junior or mid.
- [02-STORIES-AND-RESUME.md](02-STORIES-AND-RESUME.md): three STAR stories, five resume bullets, a spoken summary, the next change.
- [03-CODE-READING-DRILL.md](03-CODE-READING-DRILL.md): six screen-share drills, including mutated code and a diff review.
- [04-TAKE-HOME.md](04-TAKE-HOME.md): a 3 to 4 hour assignment with acceptance criteria and a grading rubric.
- [05-SYSTEM-DESIGN-FOLLOWUPS.md](05-SYSTEM-DESIGN-FOLLOWUPS.md): eight "now scale it" questions.
- [06-FLASHCARDS.md](06-FLASHCARDS.md): 36 Q/A pairs for spaced repetition.

## How to use it in two weeks

Days 1 to 3: read `astraupskill/01-CODEBASE-MAP.md` and `02-CONCEPTS.md`, then answer the screening questions aloud with the files closed. Days 4 to 7: deep-dive questions plus all six drills in `03`, timed. Days 8 to 10: do the take-home in `04` against `tests/model.test.js` and the browser suite, then grade yourself with the rubric. Days 11 to 13: `05` on a whiteboard, one question per sitting. Day 14 and every commute: `06`.

## Target stacks

Node and browser JavaScript is the native framing (ES modules, `node:test`, Playwright, `node:http` and `node:sqlite`). Answers translate to a Node or .NET CRUD service: `expectedRevision` becomes a row `version` or `rowversion`, the Web Lock becomes a database transaction, and `reconcile` becomes the outbox worker this project deliberately does not claim to have.
