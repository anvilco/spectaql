---
"spectaql": patch
---

pr: #1074
author: @SergioChan

Fix for [Issue 1065](https://github.com/anvilco/spectaql/issues/1065): `${VAR:-default}` environment substitution now supports defaults containing URL characters (for example `http://...`) without leaking a trailing `}` into the value.
