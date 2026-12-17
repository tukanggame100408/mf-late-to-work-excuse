// make.fun — One Line: The Funniest Excuse for Being Late to Work
// Writes the single-sentence excuse to /output/entry.txt for the scorer.

// Ambient declarations so the editor/LSP is clean without @types/node or a
// tsconfig. These are erased by Node's native type stripping at runtime.
declare const require: (id: string) => any;
declare const Buffer: { byteLength(input: string, encoding?: string): number };

const fs = require("node:fs") as typeof import("node:fs");
const path = require("node:path") as typeof import("node:path");

const OUTPUT_DIR: string = "/output";
const OUTPUT_PATH: string = path.join(OUTPUT_DIR, "entry.txt");

// Fixed entry text. Do not reword.
const EXCUSE: string =
  "I was on time, but my socks staged a work stoppage and by the time we settled the contract it was 10:15.";

const MIN_LEN: number = 1;
const MAX_LEN: number = 140;

function charLength(text: string): number {
  return Array.from(text).length;
}

function validate(text: string): number {
  const len = charLength(text);
  if (len < MIN_LEN) {
    throw new Error(`entry too short: ${len} chars (min ${MIN_LEN})`);
  }
  if (len > MAX_LEN) {
    throw new Error(`entry too long: ${len} chars (max ${MAX_LEN})`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry is whitespace only");
  }
  return len;
}

function main(): void {
  const len = validate(EXCUSE);

  fs.mkdirSync(OUTPUT_DIR, { recursive: true, mode: 0o755 });
  if (!fs.statSync(OUTPUT_DIR).isDirectory()) {
    throw new Error(`${OUTPUT_DIR} exists but is not a directory`);
  }

  fs.writeFileSync(OUTPUT_PATH, EXCUSE, { encoding: "utf8", mode: 0o644 });
  fs.chmodSync(OUTPUT_PATH, 0o644);

  const readBack: string = fs.readFileSync(OUTPUT_PATH, "utf8");
  if (readBack !== EXCUSE) {
    throw new Error("read-back mismatch: file does not match entry text");
  }

  const expectedBytes = Buffer.byteLength(EXCUSE, "utf8");
  const stat = fs.statSync(OUTPUT_PATH);
  if (stat.size !== expectedBytes) {
    throw new Error(
      `size mismatch: on-disk ${stat.size} bytes, expected ${expectedBytes}`
    );
  }
  if (!stat.isFile()) {
    throw new Error(`${OUTPUT_PATH} is not a regular file`);
  }

  console.log(
    `entry written: ${OUTPUT_PATH} | ${len} chars | ${stat.size} bytes | ` +
      `mode ${(stat.mode & 0o777).toString(8)} | ok`
  );
}

main();
