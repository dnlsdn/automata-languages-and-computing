# State

Updated 2026-12-23.

**Done.** Scene 1, `words`: 20 acts (9 + 11), 45 notes, 48 expressions to write or build. It covers slides 2-43 of PDF 020, all of PDF 022, and the regular-expression questions of the past papers. Tests pass; Chrome plays every act; Firefox plays the whole scene.

**Left out on purpose.** The third complement of the 30/10/13 paper: the scan cannot be read. The in-class proposal of three branches for "even number of 0" (correct but redundant) is not played.

**Done.** Scene 2, `grammars`: 26 acts (10 + 16), 57 notes, 43 grammars to write, 33 derivations to build. It covers slides 44-67 of PDF 020, exercises 1-13 of the grammar PDF, the in-class questions and the grammar questions of the past papers. Tests pass; Chrome and Firefox play every act.

**Left to later scenes on purpose.** Ambiguity, normal forms, decision algorithms for context-free languages and the two past questions that need them (scene 6); automata for exercises 1, 2 and 5 and the closure properties seen in the same lesson (scenes 3 and 4). "a^n b^n is not regular" and "a^n b^n c^n is not context free" are stated, not proved: the pumping lemmas come in scenes 4 and 6.

**Done.** Scene 3, `automata`: 27 acts (15 + 12), 51 notes, 79 drawings and 7 grammars to write. It covers slides 1-34 of PDF 030, exercises 1-19 of PDF 035, the automata for exercises 1, 2 and 5 of the grammar PDF, the in-class questions, the recorded mistakes and the automata questions of the past papers. Tests pass; Chrome and Firefox play every act.

**Left to later scenes on purpose.** The proofs of the closure properties, reversal, from a grammar to an expression, decision algorithms and the pumping lemma (scene 4); the classes of R_L and R_M and the minimal automaton, 11/11/22 exercise 3 included (scene 5). Swapping final and non-final states is used here, on a deterministic automaton, but proved in scene 4. Moves on ε appear only in one past question.

**Done on 2026-12-23, asked by the player.** In every scene: a button to reread the pages already seen, and a link from each note to the page where it was born; the flash recall no longer starts on its own; larger hints and notes; a link back to the list of scenes. Tests pass; Chrome and Firefox play every act, walking back through the pages.

**Next.** Scene 4, properties of regular languages. One chat per scene.

**Limits to declare.** Automata and regular grammars are compared exactly; the others only up to the length `k` of each exercise, and the scene says it.

**Rules learnt here.**
- Nothing may interrupt the player's reasoning with another topic. The flash recall waits behind a button under the notes, and gives back the scene exactly where it was. This replaces the automatic one described in the recipe.
- Rereading needs nothing from a scene: `snap()` keeps a picture of the stage at every gesture and at every "Avanti", one page per sentence of `say`. So two different steps need two different sentences, or only the last one can be reread. There are no pages in the final recall.
- While the player rereads, the clock of the scene stops: animations use `clock()`, `tick()` and `wait()`, never `performance.now()`.
- Play a scene in pieces, two or three at the same time: `scene_check.py automata play 8-15`. The driver also walks back through the pages and opens the flash recall.
- In `officina` the key `e` writes ε, unless `e` is a letter of the alphabet (the maps).
- `via(/./)` wipes the stage; inside a recall keep `cop`, the dark background.
- Long formulas in notes do not wrap: split them into several `$...$`.
- `core/house.js` holds the helpers shared by the scenes, `core/rules.js` the gestures on grammars. After touching `core/`, replay every scene.
- In `grammatica` the keys are `>` for the arrow, `|`, `e` for ε; Enter on an empty row checks. `cx` and `ai` are the two boxes after a mistake: they must not cover the editor.
- A grammar or an automaton added to `model.js` must be played: a test fails otherwise.
- `core/fsa.js` is the engine of automata (`Fsa.diff` gives the shortest string that tells two machines apart), `core/machine.js` the gestures (`disegna`, `guida`, `rami`, `sottoinsiemi`, `tavola`). In `disegna`, arrows are routed to avoid states and labels: check a new drawing in the pictures, crossings included.
- The driver of `tools/scene_check.py` tries one wrong move per gesture. The helps after repeated mistakes need a run that errs on purpose.
- Play one act in Firefox alone before starting several: if an update is pending, the first launch installs it, and the copies already running open processes without end until the Mac has none left.
- This repository is public: before every push look for names, email addresses, local paths and text copied from the course material.
