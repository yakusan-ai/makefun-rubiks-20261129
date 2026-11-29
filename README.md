# Original two-phase Rubik's Cube solver

A dependency-free, deterministic solver for the make.fun 29 November 2026 bounty.
Sticker geometry defines the cubies and face turns. Coordinate move tables and
four breadth-first distance tables are generated at runtime; no tables ship.

Run with Node 22.23.5:

```sh
MAKEFUN_INPUT_DIR=/path/to/input MAKEFUN_OUTPUT_DIR=/path/to/output node main.ts
```

Defaults are `/input` and `/output`. Each input directory contains `cube.txt`;
each corresponding output directory receives `solution.txt`.

The module's `solve(cube, {firstOnly: true})` is the fixed-order, first-valid
two-phase proxy, callable from an external test harness. The entry driver uses
the improved search. The solver never uses a clock or randomness.

Design: corner orientation modulo 3, edge orientation modulo 2, a four-of-twelve
slice combination, then corner/eight-edge/four-slice permutations in G1.
Paired coordinate distances bound iterative deepening searches.

The shipped search first obtains safe solutions for three G1 axes and their
inverses, then enumerates phase-one endpoints with up to 2,400,000 counted search
nodes per probe. Improvement phase two is capped at depth 12. A solution of at
most 17 turns stops improvement. The fallback first-solution search is exhaustive
over phase-one depths through 12 and phase-two depths through 18. Fixed face
ordering removes same-face successors and reverse-ordered opposite faces.
Boundary moves are handled with this same canonical ordering; output normalization
also commutes opposite faces and merges powers modulo four in the HTM metric.

Session 1 practice: all ten solved, official score 745,064, mean 18.0 turns;
the frozen first-solution proxy scored 513,024 with mean 23.7 turns.
The stated mean-length gate of 17.4 turns **fails**. The manifest actually has
mean par 14.7, making par + 2.5 equal to 17.2; that stricter interpretation also
fails. Do not treat this as a submission-ready quality result. The kit and test
harnesses are outside this repo.

All implementation is original, derived from cube geometry and permutation
coordinates. Kit input specifications and the official checker are used for
external validation. MIT licensed.
