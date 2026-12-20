# Fastest Bulk IBAN Checksum Validator in Node

[![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/denbisa/iban-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/denbisa/iban-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Entry for the [make.fun](https://make.fun) contest
[Fastest Bulk IBAN Checksum Validator in Node](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9):
pure Node, standard library only, zero dependencies.

## Approach

`main.mjs` (with an identical `main.ts` copy for harnesses that invoke
that name) reads the whole input file once as a `Buffer` and scans it
byte by byte in a single pass: spaces are stripped, letters uppercased,
and each candidate's format (`^[A-Z]{2}\d{2}[A-Z0-9]+$`, length 15..34)
is checked positionally while its first 36 stripped bytes are kept in a
reused scratch array. The ISO 13616 mod-97 checksum then runs over the
rearranged candidate (first four characters moved to the end, letters
worth 10..35) with one small-integer modulo per character. Output lines
(`<CC> VALID` / `<CC> INVALID`, `XX` when fewer than two leading ASCII
letters) are written byte by byte into a preallocated, growable buffer
and flushed in a single write. No strings, regexes, or per-line
allocations on the hot path.

Input is `$MAKEFUN_INPUT_DIR/<id>.in` (default `/input`), output is
`$MAKEFUN_OUTPUT_DIR/<id>.out` (default `/output`). With no input file
present it falls back to stdin/stdout, so the public sample works as
`node main.mjs < sample.txt`.
