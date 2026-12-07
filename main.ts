// Fastest CSV Column Summer - Akun 3
// Reads /input/<id>.in, writes /output/<id>.out
// One line per column: "<name> <sum>\n", in header order.
import * as fs from "node:fs";
import * as path from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const files = fs.readdirSync(inputDir).filter((f) => {
  const st = fs.statSync(path.join(inputDir, f));
  return st.isFile();
});
if (files.length === 0) throw new Error("no input file");
const inName = files[0];
const id = inName.endsWith(".in") ? inName.slice(0, -3) : inName;
const data = fs.readFileSync(path.join(inputDir, inName));

// Header: up to first LF
let i = 0;
while (i < data.length && data[i] !== 10) i++;
let headerEnd = i;
if (headerEnd > 0 && data[headerEnd - 1] === 13) headerEnd--;
const header = data.toString("utf8", 0, headerEnd);
const names = header.split(",");
const n = names.length;
const sums = new Float64Array(n);

let col = 0;
let val = 0;
let sign = 1;
let inNum = false;

function commit(): void {
  sums[col] += sign * val;
  val = 0;
  sign = 1;
  inNum = false;
}

i++; // skip LF after header
for (; i < data.length; i++) {
  const c = data[i];
  if (c === 44) {
    // ','
    commit();
    col++;
  } else if (c === 10) {
    // '\n'
    commit();
    col = 0;
  } else if (c === 13) {
    // '\r' : ignore if followed by '\n', else line end
    if (i + 1 < data.length && data[i + 1] === 10) {
      // skip CR, LF will commit
    } else {
      commit();
      col = 0;
    }
  } else if (c === 45) {
    // '-'
    sign = -1;
    inNum = true;
  } else {
    // digit
    val = val * 10 + (c - 48);
    inNum = true;
  }
}
if (inNum) commit();

let out = "";
for (let k = 0; k < n; k++) {
  const s = sums[k];
  out += names[k] + " " + (s === 0 ? "0" : String(s)) + "\n";
}

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, id + ".out"), out);
