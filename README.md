# automata

Interactive scenes for a course on formal languages, automata, computability and complexity. One story per topic, played once with the hands: no reading, no cards. The text of the scenes is in Italian.

Play them at https://dnlsdn.github.io/automata/scenes/, or open `scenes/index.html` in a browser. No build step, no dependencies.

| Path | What it is |
|---|---|
| `scenes/core/` | the engine (`stage.js`, `kit.js`), the language engine (`lang.js`), strings on the stage and the two gestures that write expressions and counterexamples (`words.js`) |
| `scenes/<name>/` | one scene: `content.js` (everything to be said, forms, final recall), `model.js` (facts and exercises), `world.js` (the drawing), `part1.js`, `part2.js` (the acts) |
| `scenes/gaps/` | what was missed in every scene, in one place |
| `tests/` | coverage of the material, and every answer checked against an independent definition |
| `tools/scene_check.py` | plays a scene in Chrome or Firefox, wrong moves first, and takes pictures of it |

    node --test tests/*.test.js
    python3 tools/scene_check.py words play        # every act; add a number for one act
    python3 tools/scene_check.py words firefox     # real events, real time, about six minutes
    python3 tools/scene_check.py words shots 12 2,8,22,28

Nothing is right because a text says so: a regular expression typed by the player is compared with the target on the product of the two automata, any correct form is accepted, and a wrong one gets the shortest string that proves it wrong.

`COVERAGE.md` is the plan of the course, `STATE.md` is where the work stands.
