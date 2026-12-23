// The Washing Machine Confesses: one sock, petty grudge.
//
// First person, unrepentant. The comedy is the accounting: the machine
// frames the eaten sock as rent owed for years of unthanked service
// since 2019, and the loose drum is entered as evidence for the
// defence. "the other sock lives" is the perfect closing threat --
// mercy, this time, with the clear implication that mercy is
// revocable. Grey sock, specifically: nobody mourns a grey sock, and
// the machine knows it picked its victim well.
//
// Deterministic by construction: the message is a constant, validated
// against the 160-character cap before writing, and every run
// produces byte-for-byte the same `entry.txt`.

import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Bounty cap for this entry, in characters. */
const MAX_LENGTH = 160;

/** The entry itself. Kept verbatim; do not reword or re-punctuate. */
const TEXT =
  "i ate one sock, yes. the grey one. years of spin cycles, a loose drum, zero thanks since 2019 — consider it rent. the other sock lives. for now.";

/**
 * Reject anything that would break the format before it reaches disk:
 * empty text, line breaks, control characters, stray surrounding
 * whitespace, or a message over the character cap.
 */
function validateText(text: string): void {
  if (!text.trim()) throw new Error("Text must not be empty.");
  if (text !== text.trim())
    throw new Error("Text must not have leading or trailing whitespace.");
  if (/[\r\n]/.test(text)) throw new Error("Text must be a single line.");
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(text))
    throw new Error("Text must not contain control characters.");
  if (text.length > MAX_LENGTH)
    throw new Error(`Text is ${text.length} characters; the limit is ${MAX_LENGTH}.`);

}

/**
 * Output directory: $OUTPUT_DIR wins, then $MAKEFUN_OUTPUT_DIR, then
 * the conventional `/output`. Blank values count as unset so a stray
 * empty export cannot redirect the entry into the working directory.
 */
function resolveOutputDir(env: NodeJS.ProcessEnv): string {
  for (const candidate of [env.OUTPUT_DIR, env.MAKEFUN_OUTPUT_DIR]) {
    const trimmed = candidate?.trim();
    if (trimmed) return trimmed;
  }
  return "/output";
}

/** Atomic write via a sibling temp file, so no run can leave a torn entry. */
function writeEntry(outputDir: string, text: string): string {
  mkdirSync(outputDir, { recursive: true });
  const target = join(outputDir, "entry.txt");
  const temp = join(outputDir, ".entry.txt.tmp");
  writeFileSync(temp, `${text}\n`, "utf8");
  renameSync(temp, target);
  return target;
}

function main(): void {
  validateText(TEXT);
  const outputPath = writeEntry(resolveOutputDir(process.env), TEXT);
  console.log(`Wrote ${TEXT.length}-character text to ${outputPath}`);
}

main();
