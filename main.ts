import fs from "node:fs";

const VAL = Buffer.from(" VALID\n");
const INV = Buffer.from(" INVALID\n");
const XX = Buffer.from("XX INVALID\n");

const tab = new Uint8Array(256).fill(255);
for (let i = 0; i < 10; i++) tab[48 + i] = i;
for (let i = 0; i < 26; i++) {
  const v = 10 + i;
  tab[65 + i] = v;
  tab[97 + i] = v;
}

let inp, outName = null;
try {
  const files = fs.readdirSync("/input");
  if (files.length) {
    const name = files[0];
    inp = fs.readFileSync("/input/" + name);
    outName = "/output/" + name.replace(/\.in$/, "") + ".out";
  } else {
    inp = fs.readFileSync(0);
  }
} catch {
  inp = fs.readFileSync(0);
}

const n = inp.length;
let out = Buffer.alloc(n + 1024);
let op = 0;

let i = 0;
while (i < n) {
  let cnt = 0, cc0 = -1, cc1 = -1, d0 = -1, d1 = -1, mod = 0, bad = 0, xx = 0;
  while (i < n && inp[i] !== 10) {
    const b = inp[i++];
    if (b === 32) continue;
    const v = tab[b];
    if (cnt === 0) {
      if (v < 10 || v === 255) xx = 1; else cc0 = v;
    } else if (cnt === 1) {
      if (v < 10 || v === 255) xx = 1; else cc1 = v;
    } else if (cnt === 2) {
      if (v > 9) bad = 1; else d0 = v;
    } else if (cnt === 3) {
      if (v > 9) bad = 1; else d1 = v;
    } else if (v === 255) bad = 1;
    else if (v >= 10) mod = (mod * 100 + v) % 97;
    else mod = (mod * 10 + v) % 97;
    cnt++;
  }
  if (i < n) i++;

  if (op + 12 > out.length) {
    const g = Buffer.alloc(out.length * 2);
    out.copy(g, 0, 0, op);
    out = g;
  }

  if (cc1 < 0) xx = 1;
  if (xx) {
    XX.copy(out, op);
    op += 11;
  } else {
    out[op++] = cc0 + 55;
    out[op++] = cc1 + 55;
    let ok = !bad && cnt >= 15 && cnt <= 34;
    if (ok) {
      let m = (mod * 100 + cc0) % 97;
      m = (m * 100 + cc1) % 97;
      m = (m * 10 + d0) % 97;
      m = (m * 10 + d1) % 97;
      ok = m === 1;
    }
    (ok ? VAL : INV).copy(out, op);
    op += ok ? 7 : 9;
  }
}

const result = out.subarray(0, op);
if (outName) {
  fs.mkdirSync("/output", { recursive: true });
  fs.writeFileSync(outName, result);
} else {
  process.stdout.write(result);
}
