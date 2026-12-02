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
import { chmodSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "I held on through three hours of 'just one more video.' You watched me die in real time.";

// Length gate: the bounty allows exactly one line of 1–200 characters.
const MIN_LENGTH = 1;
const MAX_LENGTH = 200;

/** Length gate: entry must be 1–200 characters. */
function validateLength(entry: string): void {
  if (entry.length < MIN_LENGTH) {
    throw new Error(
      `Entry too short: must be at least ${MIN_LENGTH} character, got ${entry.length}: ${JSON.stringify(entry)}`,
    );
  }
  if (entry.length > MAX_LENGTH) {
    throw new Error(
      `Entry too long: must be at most ${MAX_LENGTH} characters, got ${entry.length}: ${JSON.stringify(entry)}`,
    );
  }
}

/** Single-line check: no newline characters inside the entry. */
function validateSingleLine(entry: string): void {
  if (/[\r\n]/.test(entry)) {
    throw new Error(
      `Entry must be exactly one line (no CR/LF allowed): ${JSON.stringify(entry)}`,
    );
  }
}

/** No leading/trailing whitespace: the line must start and end on content. */
function validateNoEdgeWhitespace(entry: string): void {
  if (entry !== entry.trim()) {
    throw new Error(
      `Entry must not start or end with whitespace: ${JSON.stringify(entry)}`,
    );
  }
}

/**
 * Validate the entry before writing: length gate (1–200 characters),
 * single-line check, and no-leading/trailing-whitespace check.
 * Each rule reports its own specific error so a violation is unambiguous.
 */
function validateEntry(entry: string): void {
  validateLength(entry);
  validateSingleLine(entry);
  validateNoEdgeWhitespace(entry);
}

validateEntry(ENTRY);

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(OUTPUT_FILE, ENTRY, { encoding: "utf8", mode: 0o644 });
// Pin the file mode explicitly: writeFileSync's mode is masked by the
// process umask, so set 0644 directly (the file itself, never the
// output directory — the grader owns that directory, not us).
chmodSync(OUTPUT_FILE, 0o644);

/**
 * Read-back verification: the written file must match the entry exactly —
 * same text, same byte count (no trailing newline smuggled in), and the
 * pinned 0644 file mode.
 */
function verifyEntry(filePath: string, entry: string): void {
  const readBack = readFileSync(filePath, "utf8");
  if (readBack !== entry) {
    throw new Error(
      `Read-back mismatch: expected ${JSON.stringify(entry)}, got ${JSON.stringify(readBack)}`,
    );
  }
  const bytes = readFileSync(filePath);
  if (bytes.length !== Buffer.byteLength(entry, "utf8")) {
    throw new Error(
      `Read-back byte mismatch: expected ${Buffer.byteLength(entry, "utf8")} bytes, got ${bytes.length}`,
    );
  }
  const mode = statSync(filePath).mode & 0o777;
  if (mode !== 0o644) {
    throw new Error(
      `File mode mismatch: expected 0644, got 0${mode.toString(8)}`,
    );
  }
}

verifyEntry(OUTPUT_FILE, ENTRY);

console.log(`Wrote ${ENTRY.length} characters to ${OUTPUT_FILE}`);
