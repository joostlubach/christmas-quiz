# Scoring

Each question has an assigned number of maximum points to be awarded. However, time ticks: the longer a player takes to answer, the fewer points they get.

## The time factor

The clock starts when the host moves a question from its intro to the question itself. A player's time is measured on the server, from that moment until their answer arrives.

Points then shrink linearly with time:

```
points = round(base × (1 − 0.25 × elapsed / timeLimit))
```

1. An instant answer earns the full base points.
2. An answer right at the time limit earns three quarters.
3. Anything in between falls on a straight line. A 20 s question worth 1000 points pays 875 for an answer at 10 s.
4. Elapsed time is capped at the time limit, so a late answer still earns three quarters, never less.

So a fast answer can earn at most a third more than a last-second answer. Being right matters more than being fast.

## Partial credit comes first

For questions with partial credit (ordering, estimates, map pins, drawings, etc.), the base is first reduced to the share the answer earned. Only then does the time factor apply:

```
base = round(maxPoints × share)
points = timeFactor(base)
```

A wrong answer (share 0) scores 0 however fast it was.

## Exceptions

1. **Photo floors**: no time factor. The photos are shown one by one and set the pace, so players get the plain partial-credit points.
2. **Open answers**: scored only at the reveal, once the correct answer is known. The time factor still applies, based on when the player submitted.
3. **The player who supplies the answer** to an open question never gets points for it. If they didn't answer, they lose the question's `noAnswerPenalty`, with no time factor.
4. **Stop the clock** (the bike parking): no time factor. Only how close to 24 seconds counts.
5. **Taboo**: scored at the reveal, once it's known how many said yes. The time factor still applies.

## When time runs out

1. Answers are accepted until 1.5 s after the time limit, to cover network lag. These late answers get three quarters of the points, like one at the wire.
2. The question also closes 2 s after everyone has answered.
3. Only the first answer counts. A player can't resubmit to change it.

## After the time factor

Per-player point factors (`POINT_FACTORS`, e.g. 0.9 for someone who helped make the quiz) are applied last, on top of the time-adjusted points.

## NPCs

NPC players get a random answer time at least 0.5 s after the start and at least 0.5 s before the limit. Their points use the same time factor.
