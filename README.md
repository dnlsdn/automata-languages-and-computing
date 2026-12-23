<p align="center">
  <a href="https://dnlsdn.github.io/automata-languages-and-computing/scenes/"><img src="docs/banner.png" alt="Automata, Languages and Computing. One story per topic, played with the hands."></a>
</p>

<p align="center">
  Interactive scenes on formal languages, automata, computability and complexity.<br>
  <a href="https://dnlsdn.github.io/automata-languages-and-computing/scenes/"><b>Play the scenes</b></a> &nbsp;·&nbsp; <a href="#the-course">The course</a> &nbsp;·&nbsp; <a href="#how-an-answer-is-judged">How an answer is judged</a>
</p>

Each topic is a place and a story. You drag, cut, connect and write; the theory comes out of what you do, and the last act asks for all of it from memory. The scenes speak Italian.

Every page can be read again without losing the place: "Indietro" turns the pages back while the scene waits, and each note leads to the page where it was born.

<p align="center">
  <img src="docs/cut-a-string.png" width="100%" alt="Scissors between the letters of abb: a is in the first language, bb is in the second">
  <br><sub>Is <code>abb</code> in the concatenation of the two languages? Find a cut that works.</sub>
</p>

## How an answer is judged

There is no list of accepted answers. An expression typed by the player becomes an automaton and is compared with the target on the product of the two:

- if the languages are the same, the answer is right, whatever its form;
- if they differ, the scene shows the shortest string that one accepts and the other does not.

<p align="center">
  <img src="docs/missed-path.png" width="100%" alt="A map of streets from A to B, a wrong expression and the path that it misses">
  <br><sub><code>a(ebd)*dec</code> looks plausible, but <code>adebdec</code> is a path on the map and the expression cannot generate it.</sub>
</p>

### Grammars

In the second scene the player builds derivations, one production at a time, dead ends included, and writes whole grammars.

<p align="center">
  <img src="docs/derivation.png" width="100%" alt="The sentential form aaSbb, its derivation and its tree, with two productions to choose from">
  <br><sub>Terminals are bricks, non-terminals are scaffolding: at the end none may be left.</sub>
</p>

A grammar typed by the player is compared with the target, and the scene says how far the comparison went:

- regular grammars become automata, and the answer is exact;
- all the others are compared on every string up to a stated length. Equivalence of context-free grammars is undecidable, so beyond that length nothing is claimed.

A wrong grammar is answered with the shortest string that is missing, or with one that should not be there and its derivation in that very grammar.

### Finite automata

In the third scene the player drives a train along the states, then draws whole automata by hand: tap for a state, drag from one state to another for an arrow. Nondeterminism is played with every train at once, and the subset construction one box at a time.

<p align="center">
  <img src="docs/drawing.png" width="100%" alt="An automaton drawn by the player and the string that it wrongly rejects">
  <br><sub>The target is "at least three b". This automaton resets the count on every a, and rejects <code>babb</code>.</sub>
</p>

Every drawing is compared exactly, on the product of the two machines: any correct automaton is accepted, whatever its shape or the names of its states. A wrong one is answered with the shortest string that tells it apart.

### The pumping lemma

In the fourth scene the player sews automata together, solves systems of equations whose unknowns are expressions, and plays the pumping lemma as a game: the adversary picks n and the cut, the player picks the string and the number of copies.

<p align="center">
  <img src="docs/pumping.png" width="100%" alt="A string of the language cut in three pieces, and the copies of the middle piece">
  <br><sub>The string is written with <code>n</code> in it. The scene tries it for several values of n, against every cut the adversary is allowed.</sub>
</p>

A string that does not win is answered with the cut that saves the adversary. A system of equations is solved one move at a time, substitution or elimination, and the final expression is compared exactly like the others.

## The course

| | Topic | Scene |
|---|---|---|
| 1 | Sets, languages, regular expressions | [La tipografia](https://dnlsdn.github.io/automata-languages-and-computing/scenes/words/), 20 acts |
| 2 | Grammars and the Chomsky hierarchy | [Il cantiere](https://dnlsdn.github.io/automata-languages-and-computing/scenes/grammars/), 26 acts |
| 3 | Finite automata | [La ferrovia](https://dnlsdn.github.io/automata-languages-and-computing/scenes/automata/), 27 acts |
| 4 | Properties of regular languages, pumping lemma | [La sartoria](https://dnlsdn.github.io/automata-languages-and-computing/scenes/properties/), 33 acts |
| 5 | Myhill-Nerode, minimal automaton | next |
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
python3 tools/scene_check.py grammars play 3   # one act only
python3 tools/scene_check.py automata play 8-15   # a few acts, so that a scene can be checked in pieces
```

<details>
<summary>What is where</summary>

| Path | What it is |
|---|---|
| `scenes/core/` | the engine, the language engine (`lang.js`), the grammar engine (`grammar.js`), the automata engine (`fsa.js`), the gestures on strings (`words.js`), on productions (`rules.js`) and on automata (`machine.js`), the constructions on regular languages (`regular.js`), the pumping lemma (`pumping.js`) and their gestures (`forge.js`), the helpers shared by the scenes (`house.js`) |
| `scenes/<name>/` | one scene: what has to be said, facts and exercises, the drawing, the acts |
| `scenes/gaps/` | the points missed in every scene, in one place |
| `tests/` | the coverage and correctness tests |
| `tools/scene_check.py` | plays a scene and takes pictures of it |
| `docs/` | the pictures on this page |

</details>
