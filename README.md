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

All implementation is original, derived from cube geometry and permutation
coordinates. Kit input specifications and the official checker are used for
external validation. MIT licensed.
