# A mail from a customer
## repro > The way of a repair
She has described it well: what she did, what she saw, and where she stopped. Repeat it exactly, on the test data and not on the real shop. If you cannot repeat it, you have not understood it yet, and then you would repair something else.
? `cat ~/reports/report-31.txt`. The important number begins with a zero.
? `python3 ask.py lily 4711` is refused. And with a zero in front?
? `python3 ask.py lily 04711`
! python3 ask.py lily 4711
! python3 ask.py lily 04711
~ cmd /ask\.py\s+lily\s+4711/: This one is refused, as it should be. Now type the number as Dana has typed it.
~ cmd /ask\.py\s+0?4711/: First the name of the customer, then the number: `python3 ask.py lily 04711`.
~ prog python3
## why > The way of a repair
Read the line aloud, word for word. It has two parts with an `or` between them. As soon as the first part is true, nobody asks for the second one. `"04711"` is another text than `"4711"`, so the program has never heard of it.
? `cat shop/orders.py`, and look at the `return` in `may_open()`.
? "The number is not in the list, **or** it belongs to the customer."
? For an unknown number, the first part is already **True**.
~ ans false: That is what it should answer. Read the part before the `or` once more.
~ prog cat
## since > The way of a repair
"Since when?" is the first question of your customers, and later of the authority. Do not guess. Git remembers which commit brought the line, and which versions were made after that. The message of the commit tells you the reason, too.
? `git log -S 'not in OWNERS' --oneline -- shop/orders.py` shows the commit.
? `git tag --contains` with the number of this commit lists all versions that have it.
? The first one is **v1.3.0**. The commit has repaired a crash.
~ ans v1.4.0: This version has it too. But is it the first one in the list?
~ ans v1.2.0: In this version, the line was still another one. Such a request crashed, and showed nothing.
~ prog git
# Repair
## test > The way of a repair
As in the last lab: first the alarm, then the repair. The old tests knew a stranger and an unknown number. Nobody has thought of an unknown number that belongs to somebody. That is no shame. From now on, the test thinks of it.
? `git switch -c hotfix`. Then open `tests/test_orders.py` in the editor.
? At the end, a new function, with the same distance from the left as the others: `def test_zero_in_front(self):`
? In it: `self.assertFalse(may_open("04711", "lily"))`. Then `./test.sh`.
! git switch -c hotfix
! printf '%s\n' '' '    def test_zero_in_front(self):' '        self.assertFalse(may_open("04711", "lily"))' >> tests/test_orders.py
! ./test.sh
~ if has(/home/learner/chandlery/tests/test_orders.py, /["']0+4711["']/): The test is written. Run `./test.sh`. Today it must fail.
~ if onbranch(/home/learner/chandlery, main) && has(/home/learner/chandlery/tests/test_orders.py, /04711/): You are still on `main`. `git switch -c hotfix` takes your change along.
~ prog git
## fix > The way of a repair
You could remove the zero from the number, and Dana would be happy. The next person would try a space or a plus. Do not repair the example, repair the rule: whoever is not known as the owner gets nothing.
? What should the function say when it finds no owner?
? `OWNERS.get(number)` gives the owner, or `None` when there is none.
? `return OWNERS.get(number) == customer`, and then `./test.sh`.
! sed -i 's/return number not in OWNERS or OWNERS\[number\] == customer/return OWNERS.get(number) == customer/' shop/orders.py
! ./test.sh
~ if has(/home/learner/chandlery/shop/orders.py, /lstrip|int\(number\)\s*(not )?in/): This helps against the zero. What about the next odd way to write a number? Unknown must mean no.
~ if !has(/home/learner/chandlery/shop/orders.py, /not in OWNERS or/): The line is changed. Run `./test.sh`, and see it green.
~ prog sed
## twin > The way of a repair
Whoever writes a line like this once has perhaps written it twice. And whoever builds something new likes to copy what works. So search the whole shop for it, before Dana does it.
? `git grep` searches in all files of the repository.
? `git grep 'not in OWNERS or'`
? It also stands in **shop/invoices.py**.
~ ans shop/orders.py: You have repaired this one. Where else?
~ prog git
~ prog grep
## both > The way of a repair
The same mistake, two weeks old. An invoice even contains the full address. Nobody has reported this one, and with a little luck, nobody has found it. For the customers, it is one repair and not two.
? Open `shop/invoices.py`. The function is called `may_print()`.
? The same line as in `may_open()`.
? `return OWNERS.get(number) == customer`
! sed -i 's/return number not in OWNERS or OWNERS\[number\] == customer/return OWNERS.get(number) == customer/' shop/invoices.py
~ prog sed
## rule > Learn something from it
Next year, somebody new will have the same idea, in another file and with other names. A review can miss it. A rule never sleeps. It must find the pattern and not the name: `OWNERS` today, `RIGHTS` tomorrow.
? `mkdir rules`, and then write the file in the editor. The lesson has a complete example.
? The expression looks for `not in`, any name, and then `or`.
? Try it: `reefscan scan -c rules/closed-by-default.yml shop/` is quiet now. On the old version of the file it must find something.
! mkdir -p rules
! printf '%s\n' 'rules:' '  - id: closed-by-default' "    pattern-regex: 'return .* not in \\w+ or '" '    message: An unknown key gives yes here. Unknown must mean no.' '    severity: ERROR' '    languages: [python]' > rules/closed-by-default.yml
! reefscan scan -c rules/closed-by-default.yml shop/
~ if has(/home/learner/chandlery/rules/closed-by-default.yml, /not in OWNERS or/): This finds only the name `OWNERS`. Write `\w+` in its place, which stands for any name.
~ if exists(/home/learner/chandlery/rules/closed-by-default.yml): The file is there. Does `reefscan scan -c rules/closed-by-default.yml shop/` read it without an error? And does it find `return key not in RIGHTS or RIGHTS[key] == person`?
~ prog reefscan
## release > The way of a repair
A small version with only this in it can go out today. Somebody who has to decide whether to update looks at the change list. If it says "small improvements", he waits until spring. Say that it is about security.
? `VERSION` becomes `1.4.1`. In `CHANGELOG.md`, the new part stands at the top, above 1.4.0.
? For example: `## 1.4.1, 2026-11-18`, and below: `- Security: orders and invoices of others could be opened. Please update.`
? `git add -A`, `git commit -m "Version 1.4.1"`, `git tag -a v1.4.1 -m "Version 1.4.1"`
! echo 1.4.1 > VERSION
! sed -i 's/^## 1.4.0/## 1.4.1, 2026-11-18\n- Security: orders and invoices of others could be opened. Please update.\n\n&/' CHANGELOG.md
! git add -A
! git commit -m "Version 1.4.1: unknown orders belong to nobody"
! git tag -a v1.4.1 -m "Version 1.4.1"
~ if ref(/home/learner/chandlery, refs/tags/v1.4.1) && !has(/home/learner/chandlery/CHANGELOG.md, /1\.4\.1/): The tag is set, but the change list does not know this version. Add the entry, commit, and set the tag again with `git tag -f -a v1.4.1 -m "Version 1.4.1"`.
~ if has(/home/learner/chandlery/CHANGELOG.md, /1\.4\.1/) && !ref(/home/learner/chandlery, refs/tags/v1.4.1): The text is ready. Commit it, and then set the tag.
~ prog git
# Learn
## policy > The door for bad news
She has looked for an address and found none. Other people would have given up, or told the world. One small file in the right place changes that. Promise only what you can keep: two days are fine, if somebody really reads the mails.
? The lesson has an example that you can use.
? Four things: the address, a time for the answer, the versions that you repair, and no public issue.
? Write the file `SECURITY.md` in the main folder, for example with the editor.
! printf '%s\n' '# Security' '' '## Report a hole' 'Please write to security@harbourline.example, and do not open a public issue.' 'We answer within 2 working days.' '' '## Versions that we repair' '| Version | Repairs |' '|---|---|' '| 1.4 | yes |' '| 1.3 and older | no, please update |' > SECURITY.md
~ if has(/home/learner/chandlery/SECURITY.md, /security@harbourline\.example/) && !has(/home/learner/chandlery/SECURITY.md, /(hour|day|week)/i): The address is there. How long must somebody wait for an answer?
~ if has(/home/learner/chandlery/SECURITY.md, /security@harbourline\.example/) && !has(/home/learner/chandlery/SECURITY.md, /1\.4/): Which versions do you repair? The newest one is 1.4.
~ if has(/home/learner/chandlery/SECURITY.md, /security@harbourline\.example/): Say also that nobody should open a public issue for a hole.
## escape > Numbers that change something
One hole is a story. Sixteen holes are a pattern. The column `found` says where each of them was noticed. What is found only in operation has gone past everything that you have built. This share should become smaller from quarter to quarter.
? How many lines have `operate` in the column `found`? That is the fourth column.
? `awk -F, '$4=="operate"' ~/metrics/flaws-2026.csv`. And how many flaws are there altogether?
? 4 of 16: **25** per cent.
~ ans 4: That is the number of flaws. How many per cent of all 16 are that?
~ ans 5: Did you count one that was born in operation? Look at the column `found`.
~ ans 31.25: Did you count one that was born in operation? Look only at the column `found`.
~ prog awk
## cause > Numbers that change something
The second question: what should we change first? Count the kinds. If one of them is far ahead of all others, then it is no accident. Then a little help in the right place is worth more than ten warnings.
? The kind is the second column. Count how often each one appears.
? `cut -d, -f2 ~/metrics/flaws-2026.csv | sort | uniq -c | sort -rn`
? **access**, with 7 of 16. Your new rule and one function for all pages would help here.
~ prog cut
~ prog sort
