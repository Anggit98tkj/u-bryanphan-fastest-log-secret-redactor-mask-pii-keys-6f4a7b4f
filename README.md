[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/Anggit98tkj/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/Anggit98tkj/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

# Fastest Log Secret Redactor: Mask PII & Keys

Entry for the make.fun bounty at https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f

`main.ts` (Node.js 22, standard library only) reads the one log in the
input directory and writes the sanitized log to the output directory,
replacing API keys with `[KEY]`, then email addresses with `[EMAIL]`,
then card numbers with `[CARD]`, in that order, leaving every other
byte unchanged.

Approach: the patterns only mention ASCII characters, so the log is
decoded as latin1 (one char per byte). Matches are identical to a UTF-8
reading, every other byte round-trips exactly, and the string stays
one-byte even in logs full of multi-byte text. Keys and cards use the
brief's regular expressions, which V8 scans for quickly. The email
pattern is slow as a regex because it backtracks at every word looking
for `@`, so the email pass jumps from `@` to `@` with `indexOf` and
checks each candidate by hand, producing the same leftmost,
non-overlapping, greedy match.
