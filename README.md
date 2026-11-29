# Original two-phase Rubik's Cube solver

A dependency-free, deterministic solver for the make.fun 29 November 2026 bounty.
Sticker geometry defines the cubies and face turns. Coordinate move tables and
five breadth-first distance tables are generated at runtime; no tables ship.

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
inverses. A first improvement pass allows 500,000 counted nodes per probe and
stops at 17 turns. A second pass concentrates on the third axis (normal and
inverse, 4,000,000 nodes each), then the first axis (normal, 3,000,000 nodes).
That pass excludes endpoints ending in a G1 move: the trailing move can instead
belong to phase two. It stops at 17 turns, or at 18 after the third-axis pair.
Improvement phase one reaches depth 16 and phase two is capped at depth 12.
Twist/flip paired distances strengthen phase-one pruning. All budgets and probe
orders are fixed; they do not depend on environment variables or elapsed time.
The fallback first-solution search is exhaustive over phase-one depths through
12 and phase-two depths through 18. Fixed face ordering removes same-face
successors and reverse-ordered opposite faces.
Boundary moves are handled with this same canonical ordering; output normalization
also commutes opposite faces and merges powers modulo four in the HTM metric.

Session 2 practice: all ten solved, official score 786,044, mean 17.3 turns
(session 1: 745,064 and 18.0). The frozen first-solution proxy scores 513,024
with mean 23.7 turns. The required mean-length gate of 17.2 turns **fails by
0.1 turn**. Do not submit this entry as gate-passing. The kit, test harnesses,
timing evidence and detailed session reports are outside this repo.

Decision log: total-length tightening, per-endpoint limits, additional
permutation distance tables, shifted first solutions, reversed search order,
and local window replacement were measured. They did not improve the final
length/time tradeoff. The retained changes strengthen orientation pruning,
remove redundant phase boundaries, and rebalance fixed probe budgets.

All implementation is original, derived from cube geometry and permutation
coordinates. Kit input specifications and the official checker are used for
external validation. MIT licensed.
