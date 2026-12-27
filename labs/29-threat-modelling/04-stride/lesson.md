# STRIDE: what can go wrong?

## What you'll learn
- The six letters, and which property each one attacks
- Which letters fit which kind of element
- How to run the hour in which a team looks for threats
- How to write a threat down

## Six kinds of bad things
"What can go wrong?" is a hard question for an empty head. In 1999, Loren Kohnfelder and Praerit Garg at Microsoft made a list that helps. The first letters of the six kinds form the word **STRIDE**:

| | Threat | What happens | It attacks | Example in the shop |
|---|---|---|---|---|
| S | **Spoofing** | Somebody pretends to be somebody or something else | Authentication | A stranger signs in as Tyler |
| T | **Tampering** | Data or code is changed | Integrity | The price in an order is changed |
| R | **Repudiation** | Somebody can deny what he did | Proof (non-repudiation) | "I never ordered this" |
| I | **Information disclosure** | Somebody reads what is not for him | Confidentiality | A customer sees the orders of others |
| D | **Denial of service** | It is not there for those who need it | Availability | Nobody can order any more |
| E | **Elevation of privilege** | Somebody can do more than he may | Authorisation | A customer opens the page of the office |

You know three of these properties from module 19: confidentiality, integrity and availability. STRIDE adds three questions: *who is it? may he do this? can we prove it?*

## Letters that are easy to mix up
**S or E?** With spoofing, somebody uses another identity. With elevation, he keeps his own, and gets more rights than belong to it.

**I or T?** Reading or changing. It can be both. Then write two threats, because the protection is different: encryption against reading, signatures and checks against changing.

**S or R?** If a stranger orders in the name of Tyler, this is S. If you cannot find out whether it was Tyler or a stranger, this is R. The first one needs a better sign-in, the second one a better log.

**T or D?** Changed data is T. Data or a service that cannot be reached is D.

If your team argues for more than a minute, take one of them and go on. The letters are there to find threats, not to sort them for a museum.

## Element by element
You take your data flow diagram and go from shape to shape. Not every letter fits every shape. This is called **STRIDE per element**:

| Element | S | T | R | I | D | E |
|---|---|---|---|---|---|---|
| External entity | yes | | yes | | | |
| Process | yes | yes | yes | yes | yes | yes |
| Data store | | yes | logs | yes | yes | |
| Data flow | | yes | | yes | yes | |

Why? A store does nothing by itself, so nobody can give it more rights. A customer is not ours, so we do not protect him against changes. But somebody can pretend to be him, and he can deny something. A store gets the letter R if it is a **log**: whoever can write there can remove his traces.

The tab `STRIDE` in Soundings shows this table for your drawing. A circle means: nobody has thought about it yet. It does not mean that each circle needs a threat. It means that somebody has looked.

There is a second way, **STRIDE per interaction**: you go from arrow to arrow, and look at both ends. It finds about the same. Begin with the arrows that cross a trust boundary, if you have only half an hour.

## An hour with the team
1. Invite the people who build it and the people who run it, three to seven of them. One leads, one writes.
2. Show the diagram. Ask: "Is it still like this?" Usually it is not.
3. Go to the arrows that cross a boundary first, then to the processes behind them, then to the stores.
4. For each letter: "How could this happen here?" Write everything down. Nobody says "that will never happen". That comes later.
5. After an hour, stop. Sort the notes, throw away doubles, plan the next step.

Take a real person as the attacker, not "a hacker": the curious customer, the cleaner, the angry colleague, the program that tries every shop of the world.

## Write a threat down
A good threat is one sentence that says **who** does **what**, and **what happens then**:

- weak: *Injection*
- weak: *The database could be attacked*
- good: *A visitor writes a command into the search field, and gets the addresses of all customers*

If you cannot write the last part, then you do not know yet whether it matters.

A threat also has a **status**. It begins as `Open`. It becomes `Mitigated` when something was built against it, `Accepted` when somebody decided to live with it, and `Not applicable` when it cannot happen here. Keep the last kind in the list, with the reason. Otherwise the next team discusses it again.

## Other letters
STRIDE is not the only help. **LINDDUN** asks the same kind of questions about privacy. **OWASP Top 10** and **CAPEC** are lists of known attacks. **MITRE ATT&CK** describes what attackers do inside a company. For a first look at a drawing, six letters are easier to remember than six hundred lines.

## Walkthrough
1. In the line `Customer`, two fields are open: S and R. So **2**.
2. The stranger with Tyler's password: element `Customer`, type Spoofing.
3. The changed address: `Customer > Web shop`, Tampering.
4. "I never ordered this": `Customer`, Repudiation.
5. `grep x40 ~/logs/orders.log`: **198.51.100.23**.
6. Store `Log`, arrow from `Web shop`, tick `This is a log`. Threat of type Repudiation: "Somebody deletes the lines about his order, and nobody can prove it."
7. The confirmation: `Mail sender > Customer`, Information disclosure.
8. 10,000 orders: `Web shop`, Denial of service.
9. The customer with the refund: `Web shop`, Elevation of privilege.
10. The cleaner: `Order copies`, Information disclosure. The changed copies: Tampering.
11. Threat 1 becomes Spoofing.
12. Threat 2 gets the status `Not applicable`.
13. Look at the line `Web shop` in the tab `STRIDE`, and press each circle.

## Further reading
- [Microsoft: Uncover security design flaws using the STRIDE approach](https://learn.microsoft.com/en-us/archive/msdn-magazine/2006/november/uncover-security-design-flaws-using-the-stride-approach)
- [OWASP Cheat Sheet: Threat Modeling](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html)
- [Elevation of Privilege, a card game for this hour](https://shostack.org/games/elevation-of-privilege)
