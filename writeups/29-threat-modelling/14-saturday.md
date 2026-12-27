# Case file: open on Saturday?

A studio has built the ticket shop for the harbour tours, and the posters are already hanging. It is Wednesday. You have the design, the code and the rules of the house. May it go to the customers?

[Open the lab](https://shellschool.net/tracks/foundations/#/m/29-threat-modelling/14-saturday) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Read and draw

### 1. Begin with the design: `docs/design.md`. Which field does the form ask for, although nobody uses it?

Before you look at one line of code, read what it is for. For each piece of data, ask what somebody does with it. In this document, the authors have answered the question themselves, in brackets.

- `cat docs/design.md`, and read point 1.
- Three things are asked. For one of them, a reason is given that is none.

**Answer:** `date of birth`

### 2. The drawing of the studio lacks point 4 of the design. Add the `Scanner` and the `Guide`, with three flows

The studio has drawn what it has built on the server. The page on the telephone of the guide is missing, although it decides who gets on board. Parts that work outside, on foreign devices and in bad weather, are forgotten easily.

- `Scanner` to `Ticket shop` (number of the ticket), `Ticket shop` to `Scanner` (valid or not), `Scanner` to `Guide` (green or red).

## Decide

### 3. Four notes from the talk with the studio wait under `New threat`. File them

Four sentences from the talk with the studio. Nobody has judged them yet. For each one, ask where it happens and what is lost. Two of them are about the same part of the drawing.

- List: `Ticket shop`, Information disclosure.
- Code: `Scanner`, Spoofing.
- Rush: `Ticket shop`, Denial of service.
- Studio: `Studio`, Repudiation.

### 4. Rate all four, with the facts

The date on the posters does not make a threat smaller. Take the numbers from the facts, as always. After that you know which of the four decides about Saturday.

- The rush: 2 and 1.
- The shared account: 3 and 2.

### 5. Choose the response for each of them, and a measure for the three that you do not accept

Three of them get something that works, and one is left as it is, on purpose. You do not have to build all of this by Saturday. But you say now what the right way is, so that the owner knows what he owns.

- The rush: `Accept`.
- The others: `Mitigate`, with the measure that the attacker cannot get around.

## Repair and prove

### 6. Now the code, and the rules in `docs/release-rules.md`. Find the key in the code, and let the program read it from the environment

The rules of the house say: no key in the code. The studio has had it in there since the first day. You take it out, and in the report you say that it must be replaced, because you cannot take it out of the past.

```
gullwatch dir -v .
sed -i 's/^TIDEPAY_KEY = .*/TIDEPAY_KEY = os.environ["TIDEPAY_KEY"]/' shop/pay.py
```

### 7. Repair what the static scan reports as `ERROR`

The office types a name into a field, and this name becomes a part of a command. A visitor with an apostrophe in his name would be enough to break it, and somebody with bad intentions can do more. You know the repair.

```
reefscan scan shop/
printf '%s\n' 'def find(db, name):' '    """The office looks for a ticket by name"""' '    return db.execute("SELECT number, day FROM tickets WHERE name = ?", (name,)).fetchall()' > shop/search.py
```

### 8. Repair the part with the known hole

Three parts, and one of them has a critical hole with a repair. That is the quickest work of the day. The rules leave no choice here, and nobody has to discuss it.

```
cargocheck fs .
sed -i 's/htmlwash==3.2.1/htmlwash==3.2.4/' requirements.txt
```

### 9. And what no scan reports: run `./test.sh`, then repair the list of passengers, until all tests are green

All three scans are quiet now, and the front door is still open. Nora has written a test from the design, and nobody has ever run it. It asks for three people: the office, a visitor, and somebody who is not signed in.

```
./test.sh
printf '%s\n' 'def passengers(db, user, day):' '    """The list of all passengers of a day, for the office"""' '    if not user or user.get("role") != "office":' '        raise PermissionError("only for the office")' '    return db.execute("SELECT name, mail FROM tickets WHERE day = ?", (day,)).fetchall()' > shop/office.py
./test.sh
```

### 10. Commit the repairs. Build, put it on staging, and scan `https://staging.tickets.example`. Repair the settings until no warning is left

The code is ready. Now you look at it from outside, as a visitor would. The settings of the studio were made for its own desk. Change them, build again, deploy again, and scan again, until it is quiet.

```
sed -i 's/^debug = true/debug = false/' config/shop.toml
printf '%s\n' 'X-Frame-Options: DENY' "Content-Security-Policy: default-src 'self'; frame-ancestors 'none'" >> config/headers.conf
git add -A
git commit -m "Repairs before the opening"
shopctl build
shopctl deploy staging dist/tickets-1.0.0.bundle
tidewalk baseline -t https://staging.tickets.example
```

## The decision

### 11. Bring the list of threats up to date: what is proved is `Mitigated`, what is left as it is gets `Accepted` by the right person, and the two open ones get an owner

The list must say the truth, or nobody will read it again. One threat is closed, and you have a test that proves it. One is left as it is, and somebody must have decided that. Two wait, and each of them has a name.

- List: `Mitigated`.
- Rush: `Accepted`, owner `Paige Riley`.
- The painted code and the account of the studio: `Open`, each with an owner.

### 12. Write the parts list `sbom.cdx.json`, and sign the bundle with the release key

What was tested is what will be delivered, exactly this file. The parts list stays beside it for the day on which a new hole becomes known. The release key belongs to Harbourline and not to the studio.

```
partslist . -o cyclonedx-json=sbom.cdx.json
seal sign-blob --key ~/keys/release.key --bundle dist/tickets-1.0.0.bundle.sig dist/tickets-1.0.0.bundle
```

### 13. Bring it to production

Production checks the signature and nothing else. Everything that you have seen today is in this one file. If it is refused, do not look for a way around the check. Look for the reason.

```
shopctl deploy production dist/tickets-1.0.0.bundle
```

### 14. Write the report for Mary

Mary has no time for technical words, and she will not open the shop without your answer. Everything that the form asks you have seen today. The last question is the most important one, because it saves the next project.

- The answer: open with the repaired and signed version.
- Next time: threat model and rules at the start.
