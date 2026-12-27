# Case file: open on Saturday?

## What you'll learn
- How all parts of this module fit together
- How to decide under pressure, with rules that were made before
- How to prove that something is repaired
- How to give a clear answer

## The case
Harbourline shows visitors the harbour from the water. From Saturday on, there are tickets on the internet. A studio has built the shop. Today is Wednesday, and nobody from the security team has seen it before. You will meet this situation often: the date is fixed, everybody is nervous, and you come last.

You have three things: the **design** (`docs/design.md`), the **code**, and the **rules of the house** (`docs/release-rules.md`). The rules were written long before. That is their value: nobody can say that they were made against this project.

## The way through
Go from the large to the small, as you have learned it. If you begin with the scans, you repair little things while the front door is open.

| Step | Question | From lab |
|---|---|---|
| 1. Read the design | What data, who, what for? What is not needed? | 2, 9 |
| 2. Complete the drawing | What is missing? | 3 |
| 3. Threats, letters, numbers | What can go wrong, how bad is it? | 4, 5 |
| 4. Four responses | Eliminate, mitigate, transfer, accept | 5 |
| 5. Code | Keys, patterns, parts, and what no scan sees | 10, 12 |
| 6. Staging | How does it look from outside? | 11 |
| 7. Up to date | What is proved, what is accepted, who owns the rest? | 5 |
| 8. Release | Parts list, signature, production | 11 |
| 9. Answer | Yes or no, and under which conditions | |

## Data that nobody needs
The first question to every form: **what do we do with this answer?** If nobody knows, the field goes. Data that you do not have cannot be stolen, need not be protected, and nobody has to be told when it is lost. Data protection laws ask for this as well: they call it *data minimisation*.

## Today, in three months, never
A list of threats is not a list of excuses, and not a list of reasons to stop everything. The rules divide it in three:

- **Ten points or more: today.** No release before this is closed, with proof.
- **Five to nine: an owner and a date.** It may wait, but it may not be forgotten.
- **Four or less: may be accepted**, by the person who is allowed to.

"May we open?" then has an answer that does not depend on who speaks loudest.

## Proof for each repair
| Repair | Proof |
|---|---|
| The key is out of the code | `gullwatch dir -v .` finds nothing |
| The command is built with a parameter | `reefscan scan --error shop/` ends with 0 |
| The part is new | `cargocheck fs --severity HIGH,CRITICAL --exit-code 1 .` ends with 0 |
| Only the office sees the list | `./test.sh`: a visitor is refused, and nobody is refused, too |
| The settings are right | `tidewalk baseline -t https://staging.tickets.example` ends with 0 |
| This version, and no other one | The signature, checked by production |

A check of the rights has this shape. Think of three people: the right one, the wrong one, and **nobody**, somebody who is not signed in at all:

```python
def passengers(db, user, day):
    """The list of all passengers of a day, for the office"""
    if not user or user.get("role") != "office":
        raise PermissionError("only for the office")
    return db.execute("SELECT name, mail FROM tickets WHERE day = ?", (day,)).fetchall()
```

## The key and the history
You remove the key from the code. It is still in the first commit, and on the computers of the studio. So it must be **replaced** at the payment service. You cannot do that from here. That is why it stands in your report, and somebody must confirm it.

## The answer
Mary does not want to hear about headers and hashes. She wants to know: may we open? A good answer has four parts, in this order:

1. **Yes or no**, in the first sentence.
2. **What had to be done**, in one or two sentences.
3. **What is left**, who has accepted it, and who owns the rest.
4. **What should be different next time.**

And stay friendly with the studio. They have delivered what was ordered. In the order, there was not one word about security.

## Commands of the last labs
```
gullwatch dir -v .
reefscan scan shop/
cargocheck fs .
./test.sh
shopctl build
shopctl deploy staging dist/tickets-1.0.0.bundle
tidewalk baseline -t https://staging.tickets.example
partslist . -o cyclonedx-json=sbom.cdx.json
seal sign-blob --key ~/keys/release.key --bundle FILE.sig FILE
shopctl deploy production FILE
```

The table with all headers and settings is in the lesson of lab 11. For `config/headers.conf` you need, among others:

```
X-Frame-Options: DENY
Content-Security-Policy: default-src 'self'; frame-ancestors 'none'
```

## Walkthrough
1. The **date of birth**.
2. Process `Scanner`, external entity `Guide`, three arrows.
3. List: Ticket shop, Information disclosure. Forged code: Scanner, Spoofing. Rush: Ticket shop, Denial of service. Studio: Repudiation.
4. 5 and 3, 3 and 2, 2 and 1, 3 and 2.
5. The rush is accepted, the others are mitigated.
6. `os.environ["TIDEPAY_KEY"]` in `shop/pay.py`.
7. A question mark and `(name,)` in `shop/search.py`.
8. `htmlwash==3.2.4`.
9. The check in `shop/office.py`, see above.
10. `debug = false`, two more headers, build, deploy, scan.
11. List: `Mitigated`. Rush: `Accepted`, Paige Riley. The other two: an owner each.
12. `partslist`, then `seal sign-blob` with `~/keys/release.key`.
13. `shopctl deploy production`.
14. The report: open, with the repaired and signed version.

## Further reading
- [NIST SP 800-218, the Secure Software Development Framework](https://csrc.nist.gov/projects/ssdf)
- [CISA: Secure by Design](https://www.cisa.gov/securebydesign)
- [Threat Modeling Manifesto](https://threatmodelingmanifesto.org/)
