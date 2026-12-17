# iban-checksum-validator

[![make.fun u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/eightman999/iban-checksum-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/eightman999/iban-checksum-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

An entry for [make.fun's u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9).

`main.ts` validates every line of each `/input/<id>.in` file as an IBAN and writes '<CC> VALID' or '<CC> INVALID' (or 'XX INVALID' when the line has fewer than 2 leading ASCII letters) to `/output/<id>.out`. Spaces are stripped and letters upper-cased in one pass into a code buffer; a candidate must be 15-34 characters, start with two letters and two digits, and pass the ISO 13616 mod-97 check computed digit by digit over the rearranged string.
