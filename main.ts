/**
 * Last Words at 1 Percent — make.fun bounty entry.
 *
 * Writes exactly one line (max 200 characters): the funniest last words
 * a phone could say as its battery hits 1% — to
 * $MAKEFUN_OUTPUT_DIR/entry.txt ("/output/entry.txt" in the grader's
 * container).
 *
 * Node 22, standard library only. Deterministic, no network, no input:
 * the entry text is a constant below, guarded by a 1–200 character
 * length gate and verified by reading the file back after writing.
 */
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "I held on through three hours of 'just one more video.' You watched me die in real time.";

// Length gate: the bounty allows exactly one line of 1–200 characters.
const MIN_LENGTH = 1;
const MAX_LENGTH = 200;
if (ENTRY.length < MIN_LENGTH || ENTRY.length > MAX_LENGTH) {
  throw new Error(
    `Entry must be ${MIN_LENGTH}-${MAX_LENGTH} characters, got ${ENTRY.length}: ${JSON.stringify(ENTRY)}`,
  );
}

// One line only: no newline characters inside the entry.
if (/[\r\n]/.test(ENTRY)) {
  throw new Error("Entry must be exactly one line");
}

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(OUTPUT_FILE, ENTRY, { encoding: "utf8", mode: 0o644 });
// Pin the file mode explicitly: writeFileSync's mode is masked by the
// process umask, so set 0644 directly (the file itself, never the
// output directory — the grader owns that directory, not us).
chmodSync(OUTPUT_FILE, 0o644);

const readBack = readFileSync(OUTPUT_FILE, "utf8");
if (readBack !== ENTRY) {
  throw new Error(
    `Read-back mismatch: expected ${JSON.stringify(ENTRY)}, got ${JSON.stringify(readBack)}`,
  );
}

console.log(`Wrote ${ENTRY.length} characters to ${OUTPUT_FILE}`);
