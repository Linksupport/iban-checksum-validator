import { execFileSync } from "node:child_process";

function ref(line) {
  const s = line.split(" ").join("").toUpperCase();
  if (s.length < 2 || !/[A-Z]/.test(s[0]) || !/[A-Z]/.test(s[1])) return "XX INVALID";
  const cc = s.slice(0, 2);
  if (s.length < 15 || s.length > 34) return cc + " INVALID";
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(s)) return cc + " INVALID";
  const t = s.slice(4) + s.slice(0, 4);
  let m = 0n;
  for (const ch of t) {
    const v = /[0-9]/.test(ch) ? Number(ch) : ch.charCodeAt(0) - 55;
    m = (m * (v >= 10 ? 100n : 10n) + BigInt(v)) % 97n;
  }
  return m === 1n ? cc + " VALID" : cc + " INVALID";
}

function genValid() {
  const L = 15 + Math.floor(Math.random() * 20);
  const cc = String.fromCharCode(65 + Math.floor(Math.random() * 26)) +
             String.fromCharCode(65 + Math.floor(Math.random() * 26));
  const base = cc + "00" + Array.from({ length: L - 4 }, () =>
    Math.random() < 0.5
      ? String.fromCharCode(48 + Math.floor(Math.random() * 10))
      : String.fromCharCode(65 + Math.floor(Math.random() * 26))).join("");
  let m = 0n;
  const tail = base.slice(4) + base.slice(0, 2) + "00";
  for (const ch of tail) {
    const v = /[0-9]/.test(ch) ? Number(ch) : ch.charCodeAt(0) - 55;
    m = (m * (v >= 10 ? 100n : 10n) + BigInt(v)) % 97n;
  }
  const cd = (98n - m) % 97n;
  return cc + String(cd).padStart(2, "0") + base.slice(4);
}

const cases = [
  "GB82 WEST 1234 5698 7654 32",
  "DE89 3704 0044 0532 0130 01",
  "12345",
  "gb82 west 1234 5698 7654 32",
  " GB82WEST12345698765432 ",
  "",
  "   ",
  "1A00123456789012345",
  "A100123456789012345",
  "GB1234567890123456",
  "GB12!345678901234567",
  "GB1A345678901234567",
  "GB001234567890123",
  "GB8212345678901234567890123",
  "GB82123456789012345678901234",
  "GB821234567890123456789012345",
  "GB8212345678901234567890",
  "GB0012345678901234567890123",
  "GB0112345678901234567890123",
  "GB9912345678901234567890123",
  "XX0012345678901234567890123",
  "XX1012345678901234567890123",
  "GB8212345678901234567890123",
];

const N = 110000;
const lines = cases.slice();
for (let k = 0; k < 5000; k++) lines.push(genValid());
const mut = (s) => {
  const i = Math.floor(Math.random() * s.length);
  const chars = "AB CD";
  return s.slice(0, i) + chars[Math.floor(Math.random() * chars.length)] + s.slice(i + 1);
};
for (let k = 0; k < 5000; k++) lines.push(mut(genValid()));
const junk = ["éGB821234567890123", "Gé821234567890123", "GBé21234567890123",
  "ÖB8212345678901234", "GÜ821234567890123"];
for (const j of junk) lines.push(j);
while (lines.length < N) lines.push(lines[Math.floor(Math.random() * lines.length)]);

const input = lines.join("\n") + "\n";
const expect = lines.map(ref).join("\n") + "\n";

let t = Date.now();
const got = execFileSync("node", ["main.ts"], { input, maxBuffer: 1 << 28 });
t = Date.now() - t;

let pass = got.toString() === expect;
if (!pass) {
  const g = got.toString().split("\n");
  const e = expect.split("\n");
  for (let k = 0; k < g.length; k++) {
    if (g[k] !== e[k]) {
      console.log("MISMATCH line", k, "input=", JSON.stringify(lines[k]), "got=", g[k], "exp=", e[k]);
      if (k > 100) break;
    }
  }
}

const tb = Date.now();
const big = Buffer.alloc(0);
for (let k = 0; k < 4; k++) {
  const batch = lines.slice(k * 27500, (k + 1) * 27500);
  const inp = batch.join("\n") + "\n";
  const exp = batch.map(ref).join("\n") + "\n";
  const got2 = execFileSync("node", ["main.ts"], { input: inp, maxBuffer: 1 << 28 });
  if (got2.toString() !== exp) { pass = false; console.log("batch mismatch", k); }
}
console.log("pass =", pass);
console.log("cases count =", lines.length);
console.log("stdin run time =", t, "ms");
