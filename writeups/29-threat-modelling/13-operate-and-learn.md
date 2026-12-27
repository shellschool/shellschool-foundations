# After the release: answer, repair, learn

A stranger writes that she can see the orders of others. Repair the hole, look for its brothers, teach the pipeline to find it, and let the numbers of a year tell you what to change next.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/29-threat-modelling/13-operate-and-learn) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A mail from a customer

### 1. Read `~/reports/report-31.txt`. Then try it on our test data: as `lily`, open the order `04711` with `ask.py`

She has described it well: what she did, what she saw, and where she stopped. Repeat it exactly, on the test data and not on the real shop. If you cannot repeat it, you have not understood it yet, and then you would repair something else.

```
python3 ask.py lily 4711
python3 ask.py lily 04711
```

### 2. Look at `may_open()` in `shop/orders.py`. What does it answer for a number that it does not know: True or False?

Read the line aloud, word for word. It has two parts with an `or` between them. As soon as the first part is true, nobody asks for the second one. `"04711"` is another text than `"4711"`, so the program has never heard of it.

- `cat shop/orders.py`, and look at the `return` in `may_open()`.
- "The number is not in the list, **or** it belongs to the customer."

**Answer:** `true`

### 3. Since which version is this hole in the shop? Find the commit that brought the line, and the first tag that contains it

"Since when?" is the first question of your customers, and later of the authority. Do not guess. Git remembers which commit brought the line, and which versions were made after that. The message of the commit tells you the reason, too.

- `git log -S 'not in OWNERS' --oneline -- shop/orders.py` shows the commit.
- `git tag --contains` with the number of this commit lists all versions that have it.

**Answer:** `v1.3.0`

## Repair

### 4. First the alarm. On a branch `hotfix`, add a test to `tests/test_orders.py`: Lily must not open `04711`. Run `./test.sh`, and see it fail

As in the last lab: first the alarm, then the repair. The old tests knew a stranger and an unknown number. Nobody has thought of an unknown number that belongs to somebody. That is no shame. From now on, the test thinks of it.

```
git switch -c hotfix
printf '%s\n' '' '    def test_zero_in_front(self):' '        self.assertFalse(may_open("04711", "lily"))' >> tests/test_orders.py
./test.sh
```

### 5. Repair `may_open()`: only the owner may open an order, and an unknown number belongs to nobody. The tests must be green

You could remove the zero from the number, and Dana would be happy. The next person would try a space or a plus. Do not repair the example, repair the rule: whoever is not known as the owner gets nothing.

```
sed -i 's/return number not in OWNERS or OWNERS\[number\] == customer/return OWNERS.get(number) == customer/' shop/orders.py
./test.sh
```

### 6. A mistake is seldom alone. In which other file does the same line stand?

Whoever writes a line like this once has perhaps written it twice. And whoever builds something new likes to copy what works. So search the whole shop for it, before Dana does it.

- `git grep` searches in all files of the repository.
- `git grep 'not in OWNERS or'`

**Answer:** `shop/invoices.py`

### 7. Repair it there, too

The same mistake, two weeks old. An invoice even contains the full address. Nobody has reported this one, and with a little luck, nobody has found it. For the customers, it is one repair and not two.

```
sed -i 's/return number not in OWNERS or OWNERS\[number\] == customer/return OWNERS.get(number) == customer/' shop/invoices.py
```

### 8. Teach the pipeline: write a rule for `reefscan` into `rules/closed-by-default.yml` that finds lines of this kind, with other names as well

Next year, somebody new will have the same idea, in another file and with other names. A review can miss it. A rule never sleeps. It must find the pattern and not the name: `OWNERS` today, `RIGHTS` tomorrow.

```
mkdir -p rules
printf '%s\n' 'rules:' '  - id: closed-by-default' "    pattern-regex: 'return .* not in \\w+ or '" '    message: An unknown key gives yes here. Unknown must mean no.' '    severity: ERROR' '    languages: [python]' > rules/closed-by-default.yml
reefscan scan -c rules/closed-by-default.yml shop/
```

### 9. Make it version 1.4.1: change `VERSION`, tell in `CHANGELOG.md` that it repairs a security hole, commit everything, and set the tag `v1.4.1`

A small version with only this in it can go out today. Somebody who has to decide whether to update looks at the change list. If it says "small improvements", he waits until spring. Say that it is about security.

```
echo 1.4.1 > VERSION
sed -i 's/^## 1.4.0/## 1.4.1, 2026-11-18\n- Security: orders and invoices of others could be opened. Please update.\n\n&/' CHANGELOG.md
git add -A
git commit -m "Version 1.4.1: unknown orders belong to nobody"
git tag -a v1.4.1 -m "Version 1.4.1"
```

## Learn

### 10. Her mail lay unread for five days, because nobody had said where to write. Write `SECURITY.md`: the address `security@harbourline.example`, how fast we answer, which versions we repair, and that nobody should open a public issue

She has looked for an address and found none. Other people would have given up, or told the world. One small file in the right place changes that. Promise only what you can keep: two days are fine, if somebody really reads the mails.

```
printf '%s\n' '# Security' '' '## Report a hole' 'Please write to security@harbourline.example, and do not open a public issue.' 'We answer within 2 working days.' '' '## Versions that we repair' '| Version | Repairs |' '|---|---|' '| 1.4 | yes |' '| 1.3 and older | no, please update |' > SECURITY.md
```

### 11. Now the whole year: `~/metrics/flaws-2026.csv`. How many per cent of all flaws were found only in operation?

One hole is a story. Sixteen holes are a pattern. The column `found` says where each of them was noticed. What is found only in operation has gone past everything that you have built. This share should become smaller from quarter to quarter.

- How many lines have `operate` in the column `found`? That is the fourth column.
- `awk -F, '$4=="operate"' ~/metrics/flaws-2026.csv`. And how many flaws are there altogether?

**Answer:** `25`

### 12. Which kind of flaw came most often?

The second question: what should we change first? Count the kinds. If one of them is far ahead of all others, then it is no accident. Then a little help in the right place is worth more than ten warnings.

- The kind is the second column. Count how often each one appears.
- `cut -d, -f2 ~/metrics/flaws-2026.csv | sort | uniq -c | sort -rn`

**Answer:** `access`
