# Read and draw
## data > Data that nobody needs
Before you look at one line of code, read what it is for. For each piece of data, ask what somebody does with it. In this document, the authors have answered the question themselves, in brackets.
? `cat docs/design.md`, and read point 1.
? Three things are asked. For one of them, a reason is given that is none.
? The **date of birth**.
~ ans mail address: The ticket is sent there. This one is needed.
~ ans name: The guide compares it at the pier.
~ prog cat
## draw > The way through
The studio has drawn what it has built on the server. The page on the telephone of the guide is missing, although it decides who gets on board. Parts that work outside, on foreign devices and in bad weather, are forgotten easily.
? Point 4 of the design tells who sends what to whom.
? A process `Scanner`, and an external entity `Guide`.
? `Scanner` to `Ticket shop` (number of the ticket), `Ticket shop` to `Scanner` (valid or not), `Scanner` to `Guide` (green or red).
~ if el(process, Scanner) && el(actor, Guide): Both are there. Now three arrows: the question, the answer, and what the guide sees.
~ if el(actor, Scanner): The scanner is a page of our own shop. So it is a process.
# Decide
## file > The way through
Four sentences from the talk with the studio. Nobody has judged them yet. For each one, ask where it happens and what is lost. Two of them are about the same part of the drawing.
? The list is read by strangers. The painted code pretends to be a real one.
? 3,000 people at once: which property is lost? Five people with one account: what can nobody prove?
? List: `Ticket shop`, Information disclosure. Code: `Scanner`, Spoofing. Rush: `Ticket shop`, Denial of service. Studio: `Studio`, Repudiation.
~ if card(list) && card(rush): The two of the ticket shop are done. Now the painted code and the shared account.
## rate > Today, in three months, never
The date on the posters does not make a threat smaller. Take the numbers from the facts, as always. After that you know which of the four decides about Saturday.
? One will be found every week. One happens once, and is over after an hour.
? The list: 5 and 3. The painted code: 3 and 2.
? The rush: 2 and 1. The shared account: 3 and 2.
~ if card(list, rated): The largest one is rated. It has 15 points. Look at the others.
## answer > Today, in three months, never
Three of them get something that works, and one is left as it is, on purpose. You do not have to build all of this by Saturday. But you say now what the right way is, so that the owner knows what he owns.
? Which one costs less than any protection against it?
? The list: ask for each request. The code: a signature. The studio: accounts of their own.
? The rush: `Accept`. The others: `Mitigate`, with the measure that the attacker cannot get around.
~ if card(rush, resp): The rush is decided. For the other three you need a response and a measure.
# Repair and prove
## key > Proof for each repair
The rules of the house say: no key in the code. The studio has had it in there since the first day. You take it out, and in the report you say that it must be replaced, because you cannot take it out of the past.
? `cat docs/release-rules.md`. Then `gullwatch dir -v .`
? The file is `shop/pay.py`. `os` is already imported.
? `TIDEPAY_KEY = os.environ["TIDEPAY_KEY"]`
! gullwatch dir -v .
! sed -i 's/^TIDEPAY_KEY = .*/TIDEPAY_KEY = os.environ["TIDEPAY_KEY"]/' shop/pay.py
~ if has(/home/learner/tickets/shop/pay.py, /gullwatch:allow/): You have silenced the alarm, and the key is still there. Read it from the environment.
~ prog gullwatch
## code > Proof for each repair
The office types a name into a field, and this name becomes a part of a command. A visitor with an apostrophe in his name would be enough to break it, and somebody with bad intentions can do more. You know the repair.
? `reefscan scan shop/`
? The command gets `name = ?`, without quotes and without the `f` in front. The value comes behind it.
? `return db.execute("SELECT number, day FROM tickets WHERE name = ?", (name,)).fetchall()`
! reefscan scan shop/
! printf '%s\n' 'def find(db, name):' '    """The office looks for a ticket by name"""' '    return db.execute("SELECT number, day FROM tickets WHERE name = ?", (name,)).fetchall()' > shop/search.py
~ if has(/home/learner/tickets/shop/search.py, /name = \?/) && !has(/home/learner/tickets/shop/search.py, /name\s*,\s*\)/): The question mark is there. The value comes as a list with one entry, and that needs a comma: `(name,)`.
~ prog reefscan
## part > Proof for each repair
Three parts, and one of them has a critical hole with a repair. That is the quickest work of the day. The rules leave no choice here, and nobody has to discuss it.
? `cargocheck fs .`
? The column `Fixed Version` names the version.
? `sed -i 's/htmlwash==3.2.1/htmlwash==3.2.4/' requirements.txt`
! cargocheck fs .
! sed -i 's/htmlwash==3.2.1/htmlwash==3.2.4/' requirements.txt
~ prog cargocheck
## list > Proof for each repair
All three scans are quiet now, and the front door is still open. Nora has written a test from the design, and nobody has ever run it. It asks for three people: the office, a visitor, and somebody who is not signed in.
? `./test.sh` shows two failures. Then look at `shop/office.py`: who uses `user`?
? Before the last line: if there is no user, or his role is not `office`, raise a `PermissionError`.
? `if not user or user.get("role") != "office":` and below it `raise PermissionError("only for the office")`. Then `./test.sh` again.
! ./test.sh
! printf '%s\n' 'def passengers(db, user, day):' '    """The list of all passengers of a day, for the office"""' '    if not user or user.get("role") != "office":' '        raise PermissionError("only for the office")' '    return db.execute("SELECT name, mail FROM tickets WHERE day = ?", (day,)).fetchall()' > shop/office.py
! ./test.sh
~ if has(/home/learner/tickets/shop/office.py, /PermissionError/): The check is in the code. Run `./test.sh`. If it reports an error with `NoneType`, then nobody at all is signed in: ask for `not user` first.
~ prog python3
## stage > The way through
The code is ready. Now you look at it from outside, as a visitor would. The settings of the studio were made for its own desk. Change them, build again, deploy again, and scan again, until it is quiet.
? `git add -A`, `git commit -m "Repairs before the opening"`, `shopctl build`, `shopctl deploy staging dist/tickets-1.0.0.bundle`.
? `tidewalk baseline -t https://staging.tickets.example` names three things: one in `config/shop.toml`, two in `config/headers.conf`.
? `debug = false`, `X-Frame-Options: DENY`, and `Content-Security-Policy: default-src 'self'; frame-ancestors 'none'`.
! sed -i 's/^debug = true/debug = false/' config/shop.toml
! printf '%s\n' 'X-Frame-Options: DENY' "Content-Security-Policy: default-src 'self'; frame-ancestors 'none'" >> config/headers.conf
! git add -A
! git commit -m "Repairs before the opening"
! shopctl build
! shopctl deploy staging dist/tickets-1.0.0.bundle
! tidewalk baseline -t https://staging.tickets.example
~ if siteclean(staging): Staging is clean. Scan it once more, so that you have seen it. Is the check of the list in this bundle, too?
~ if site(staging): Something is on staging. The scan names what is missing. After each change: build, deploy, scan.
~ prog tidewalk
# The decision
## status > Today, in three months, never
The list must say the truth, or nobody will read it again. One threat is closed, and you have a test that proves it. One is left as it is, and somebody must have decided that. Two wait, and each of them has a name.
? Which measure have you really built and tested today?
? The rules say who may accept. That is an owner and a status.
? List: `Mitigated`. Rush: `Accepted`, owner `Paige Riley`. The painted code and the account of the studio: `Open`, each with an owner.
~ if card(forge, status, mitigated) || card(studio, status, mitigated): Has somebody built this already? A good plan is no proof. Set it back to `Open`, and give it an owner.
~ if card(rush, status, accepted) && !card(rush, owner, Paige Riley): Who may accept a threat? Read the last lines of `docs/release-rules.md`.
## sign > The way through
What was tested is what will be delivered, exactly this file. The parts list stays beside it for the day on which a new hole becomes known. The release key belongs to Harbourline and not to the studio.
? `partslist . -o cyclonedx-json=sbom.cdx.json`
? The key is `~/keys/release.key`. Its password stands in the rules.
? `seal sign-blob --key ~/keys/release.key --bundle dist/tickets-1.0.0.bundle.sig dist/tickets-1.0.0.bundle`
! partslist . -o cyclonedx-json=sbom.cdx.json
! seal sign-blob --key ~/keys/release.key --bundle dist/tickets-1.0.0.bundle.sig dist/tickets-1.0.0.bundle
~ if exists(/home/learner/tickets/dist/tickets-1.0.0.bundle.sig) && !exists(/home/learner/tickets/sbom.cdx.json): The bundle is signed. The parts list is still missing.
~ if exists(/home/learner/tickets/dist/tickets-1.0.0.bundle.sig): Does the signature still fit? Whoever builds again must sign again.
~ prog seal
## live > The way through
Production checks the signature and nothing else. Everything that you have seen today is in this one file. If it is refused, do not look for a way around the check. Look for the reason.
? The same command as for staging, with another goal.
? The signature must lie beside the bundle, with `.sig` at the end.
? `shopctl deploy production dist/tickets-1.0.0.bundle`
! shopctl deploy production dist/tickets-1.0.0.bundle
~ if refused == nosig: There is no file with the signature beside the bundle. Sign it first.
~ if refused == badsig: The signature does not fit to this file. Has it been built again since? Sign it once more, with the release key.
~ prog shopctl
## rep > The answer
Mary has no time for technical words, and she will not open the shop without your answer. Everything that the form asks you have seen today. The last question is the most important one, because it saves the next project.
? Open `Incident Report`. Two answers stand in the threat list, one in the design.
? No scan has found the open list. What did the scans not know?
? Worst threat: the open list. Reason: a missing check has no pattern. To replace: the live key. To remove: date of birth. Accepted by: Paige Riley.
? The answer: open with the repaired and signed version. Next time: threat model and rules at the start.
