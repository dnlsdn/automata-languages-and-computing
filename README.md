<p align="center">
  <a href="https://dnlsdn.github.io/automata-languages-and-computing/scenes/"><img src="docs/banner.png" alt="Automata, Languages and Computing. One story per topic, played with the hands."></a>
</p>

<p align="center">
  Interactive scenes on formal languages, automata, computability and complexity.<br>
  <a href="https://dnlsdn.github.io/automata-languages-and-computing/scenes/"><b>Play the scenes</b></a> &nbsp;·&nbsp; <a href="#the-course">The course</a> &nbsp;·&nbsp; <a href="#how-an-answer-is-judged">How an answer is judged</a>
</p>

Each topic is a place and a story. You drag, cut, connect and write; the theory comes out of what you do, and the last act asks for all of it from memory. The scenes speak Italian.

<table>
  <tr>
    <td width="50%"><img src="docs/cut.png" alt="Scissors between the letters of abb: a is in the first language, bb in the second"></td>
    <td width="50%"><img src="docs/write.png" alt="An expression typed by the player, with the shortest strings it generates below"></td>
  </tr>
  <tr>
    <td><b>Cut a string</b> to find out whether it belongs to a concatenation.</td>
    <td><b>Write an expression</b> and see the shortest strings it generates.</td>
  </tr>
  <tr>
    <td><img src="docs/counterexample.png" alt="A map of streets, a wrong expression and the path that it misses"></td>
    <td><img src="docs/recall.png" alt="A table with empty cells to fill from memory"></td>
  </tr>
  <tr>
    <td><b>Get it wrong</b> and the scene answers with the path you missed.</td>
    <td><b>Rebuild it from memory</b> when the story is over.</td>
  </tr>
</table>

## How an answer is judged

There is no list of accepted answers. An expression typed by the player becomes an automaton and is compared with the target on the product of the two:

- if the languages are the same, the answer is right, whatever its form;
- if they differ, the scene shows the shortest string that one accepts and the other does not.

Above, `a(ebd)*dec` looks plausible, but the path `adebdec` is on the map and the expression cannot generate it.

## The course

| | Topic | Scene |
|---|---|---|
| 1 | Sets, languages, regular expressions | [La tipografia](https://dnlsdn.github.io/automata-languages-and-computing/scenes/words/), 20 acts |
| 2 | Grammars and the Chomsky hierarchy | next |
| 3 | Finite automata | |
| 4 | Properties of regular languages, pumping lemma | |
| 5 | Myhill-Nerode, minimal automaton | |
| 6 | Context-free languages, pushdown automata | |
| 7 | Transfinite cardinality | |
| 8 | Turing machines | |
| 9 | Decidability, reductions, Rice's theorem | |
| 10 | Register machines | |
| 11 | Time complexity, NP | |

What each scene has to contain is in [COVERAGE.md](COVERAGE.md); where the work stands is in [STATE.md](STATE.md).

## Run it

Plain JavaScript and SVG: no build step, no dependencies. Clone the repository and open `scenes/index.html`.

```bash
node --test tests/*.test.js                    # coverage of the topic, and every answer against an independent definition
python3 tools/scene_check.py words play        # plays the whole scene in Chrome, wrong moves first
python3 tools/scene_check.py words firefox     # the same in Firefox, with real events in real time
```

<details>
<summary>What is where</summary>

| Path | What it is |
|---|---|
| `scenes/core/` | the engine, the language engine (`lang.js`) and the gestures on strings (`words.js`) |
| `scenes/<name>/` | one scene: what has to be said, facts and exercises, the drawing, the acts |
| `scenes/gaps/` | the points missed in every scene, in one place |
| `tests/` | the coverage and correctness tests |
| `tools/scene_check.py` | plays a scene and takes pictures of it |
| `docs/` | the pictures on this page |

</details>
