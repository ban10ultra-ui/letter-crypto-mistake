// Write the Letter a Friend Needs After Their First Crypto Mistake
// Entry program: writes one short letter to /output/entry.txt.
// Gate: UTF-8 text of 1 to 700 characters, not only white space.
// Judge brief (in order): (1) reads as a short letter to a friend after
// their first crypto mistake, with one honest lesson and encouragement;
// (2) one earned, specific lesson, not a stack of advice; (3) encourages
// without flattery, mistake survivable, friend capable; (4) plain spoken,
// sounds like someone who has been there, never preachy or jargon heavy;
// (5) holds together with a clear turn and an ending to hold on to.
//
// Three approaches drafted and scored against that brief (each /5):
//
// A) The wrong click. Names the sick feeling of staring at a sent
//    transaction, hoping the screen changes its mind. Lesson: in crypto,
//    slow is care -- read the address and amount out loud before any
//    click that cannot be undone. Specific and crypto-native, but it
//    speaks mainly to a sending mistake.
//    Scores: letter 5, lesson 5, encouragement 4, been-there 4, turn 4 = 22.
//
// B) The chase. Names the urge to win the loss back before morning; the
//    writer admits doing exactly that at 2 a.m. and making one bad hour
//    bigger. Lesson: never let a red screen rush your next decision --
//    crypto never closes, so you close it tonight. Fits any first
//    mistake, because the dangerous second mistake is always the chase.
//    Scores: letter 5, lesson 5, encouragement 5, been-there 5, turn 5 = 25.
//
// C) The FOMO buy. Bought because everyone else was, now watching red.
//    Lesson: only risk an amount whose loss still lets you think clearly.
//    Honest, but it assumes one kind of mistake and drifts toward
//    position-sizing advice a beginner cannot use tonight.
//    Scores: letter 4, lesson 4, encouragement 4, been-there 3, turn 3 = 18.
//
// B wins: it helps in the first hour after any first mistake, its one
// lesson is earned from the writer's own worse second mistake, and its
// turn (tonight close it; tomorrow decide) gives the friend one concrete
// thing to do without turning into a list of tips.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const LETTER = `Dear friend,

I know that hot, hollow feeling after it: replaying the click, refreshing the screen, hoping the number changes its mind, and ashamed of hoping. I have been there. At 2 a.m. I tried to win my first loss back before morning, and that only made one bad hour bigger. It hurts. The money was real.

So tonight, please do not chase it. Crypto never closes, which means you have to be the one who closes it. Write one honest sentence on what happened, then shut the app and sleep.

That is the lesson worth keeping: never let a red screen rush your next decision. Tomorrow, clear-headed, you will still be able to learn this. One mistake is a lesson. It is not your name.

Your friend`;

const MAX_CHARS = 700;
const OUTPUT_PATHS: string[] = ["/output/entry.txt", join("output", "entry.txt")];

function validate(text: string): void {
  const chars = [...text].length;
  if (chars < 1 || text.trim().length === 0) {
    throw new Error("entry must not be empty or only white space");
  }
  if (chars > MAX_CHARS) {
    throw new Error(`entry is ${chars} chars, over the ${MAX_CHARS} limit`);
  }
  // The file is written with one trailing newline; the gate counts the
  // whole file, so the written form must fit the cap too.
  if (chars + 1 > MAX_CHARS) {
    throw new Error(`entry plus trailing newline is ${chars + 1} chars, over the ${MAX_CHARS} limit`);
  }
}

function sleepSync(ms: number): void {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function main(): void {
  validate(LETTER);
  let written: string | null = null;
  // Write, then read back and prove the file on disk is exactly the
  // letter. Retry a few times so a shared /output on a busy machine
  // cannot leave a half-verified file behind; in the grader's own
  // sandbox the first attempt is the one that counts.
  for (let attempt = 0; attempt < 20 && written === null; attempt++) {
    for (const path of OUTPUT_PATHS) {
      try {
        mkdirSync(dirname(path) || ".", { recursive: true });
        writeFileSync(path, LETTER + "\n", "utf8");
        if (readFileSync(path, "utf8") === LETTER + "\n") {
          written = path;
          break;
        }
      } catch {
        continue;
      }
    }
    if (written === null) sleepSync(50);
  }
  if (written === null) {
    throw new Error("could not write and verify entry.txt at any output path");
  }
  const chars = [...LETTER].length;
  console.log(`wrote ${written}: ${chars} chars (+1 newline = ${chars + 1} of ${MAX_CHARS})`);
  console.log(LETTER);
}

main();
