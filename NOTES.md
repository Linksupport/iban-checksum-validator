# IBAN Checksum Validator — Design & Timing

## Round 1 — Design

Goal: fastest bulk IBAN validator, Node stdlib only, one pass over a Buffer.

Approach:
- Read whole input as a Buffer (no UTF-8 decode). Scan raw bytes.
- Per line (delimited by 0x0A): skip 0x20 spaces; classify each remaining byte:
  - 0x41-0x5A -> letter, value b-55 (10..35)
  - 0x61-0x7A -> letter, value b-87 (10..35)  (upper-cased equivalent)
  - 0x30-0x39 -> digit, value b-48 (0..9)
  - anything else (>=0x80 or punctuation) -> invalid char
- Track cleaned index `cnt` (byte count after space removal == char count for ASCII).
  Any non-ASCII/punctuation byte sets structBad/ccBad, so a multibyte char can
  never inflate length into validity.
- Positions 0..1 must be letters, else "XX INVALID". Positions 2..3 must be
  digits. Positions 4+ must be alnum; accumulate mod-97 incrementally there.
- mod-97 over rearranged sequence (chars 4..end then 0..3): letter -> (mod*100+v)%97,
  digit -> (mod*10+v)%97. At end append cc0,cc1 (*100) then d0,d1 (*10); VALID iff ==1.
- Output bytes written directly into a preallocated Buffer; single write at end.

## Round 2 — Fixes & Results

Bug found by verify: a non-ASCII lead byte (tab value 255) at cleaned
position 0/1 fell through the `v < 10` test and was treated as a letter,
emitting a garbage country code. Fixed by also testing `v === 255` -> XX.

Result: pass = true over 110,000 generated lines (valid IBANs built via
mod-97, random mutations, non-ASCII first/second/inside, punctuation, all
edge lengths 14/15/34/35, check digits 00/01/99, XX valid). Reference
implementation cross-checked. No mismatches.

Timing (stdin/stdout mode, 110k lines, Node 24): ~307 ms including startup
(cap is 1.9 s). Need a few runs for a stable number in Round 3.
