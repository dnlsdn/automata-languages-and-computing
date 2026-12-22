# State

Updated 2026-12-22.

**Done.** Scene 1, `words`: 20 acts (9 + 11), 45 notes, 48 expressions to write or build. It covers slides 2-43 of PDF 020, all of PDF 022, and the regular-expression questions of the past papers. Tests pass; Chrome plays every act; Firefox plays the whole scene.

**Left out on purpose.** The third complement of the 30/10/13 paper: the scan cannot be read. The in-class proposal of three branches for "even number of 0" (correct but redundant) is not played.

**Done.** Scene 2, `grammars`: 26 acts (10 + 16), 57 notes, 43 grammars to write, 33 derivations to build. It covers slides 44-67 of PDF 020, exercises 1-13 of the grammar PDF, the in-class questions and the grammar questions of the past papers. Tests pass; Chrome and Firefox play every act.

**Left to later scenes on purpose.** Ambiguity, normal forms, decision algorithms for context-free languages and the two past questions that need them (scene 6); automata for exercises 1, 2 and 5 and the closure properties seen in the same lesson (scenes 3 and 4). "a^n b^n is not regular" and "a^n b^n c^n is not context free" are stated, not proved: the pumping lemmas come in scenes 4 and 6.

**Next.** Scene 3, finite automata. One chat per scene.

**Limits to declare.** Regular grammars are compared exactly; the others only up to the length `k` of each exercise, and the scene says it.

**Rules learnt here.**
- In `officina` the key `e` writes ε, unless `e` is a letter of the alphabet (the maps).
- `via(/./)` wipes the stage; inside a recall keep `cop`, the dark background.
- Long formulas in notes do not wrap: split them into several `$...$`.
- `core/house.js` holds the helpers shared by the scenes, `core/rules.js` the gestures on grammars. After touching `core/`, replay every scene.
- In `grammatica` the keys are `>` for the arrow, `|`, `e` for ε; Enter on an empty row checks. `cx` and `ai` are the two boxes after a mistake: they must not cover the editor.
- A grammar added to `model.js` must be played: a test fails otherwise.
- This repository is public: before every push look for names, email addresses, local paths and text copied from the course material.
