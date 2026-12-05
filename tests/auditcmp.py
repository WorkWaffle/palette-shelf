"""Usage: python3 tests/auditcmp.py old-audit.json new-audit.json
Compares two audit.js results by issue kind (the text before the first number), per step and width.
Hidden stepper labels (CLIPPED <span> N>1) vary with the random seed, so their count is not compared.
Prints issues in the new run that the old run does not have. A step only the new run has is checked
against every issue kind the old run had at the same width."""
import json, re, sys
a, b = (json.load(open(f)) for f in sys.argv[1:3])
kind = lambda s: re.split(r'\s\d', s, maxsplit=1)[0] + (' ' + re.search(r'"[^"]*"', s).group(0) if 'SKINNY' in s and '"' in s else '')
new = 0
for k, v in b.items():
    # a step only the new run has is compared with every issue kind the old run had at that width
    old = {kind(x) for x in a[k]} if k in a else {kind(x) for kk, vv in a.items() if kk.split()[0] == k.split()[0] for x in vv}
    if k not in a:
        print('new step', k, '(%d entries)' % len(v))
    for x in v:
        if kind(x) not in old:
            print('NEW', k, x); new += 1
print('old %d entries, new %d entries, %d new issue(s)' % (len(a), len(b), new))
