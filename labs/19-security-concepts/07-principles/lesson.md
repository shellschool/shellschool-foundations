# Trust nobody, politely

## What you'll learn
- Least privilege, need to know, and how rights grow in secret
- Separation of duties: what must not be in one hand
- Zero trust: why the office network proves nothing
- Defence in depth and secure defaults

These principles are older than computers. Some of them are from castles and banks. Products change every year, and these ideas stay.

## Least privilege
**Every person and every program gets only the rights that the work needs, and only as long as it needs them.**

Why? Not because people are bad, but because accounts are stolen and people make mistakes. The damage can never be larger than the rights. What a thief reaches with one stolen account is called the **blast radius**.

Close to it is **need to know**: even somebody with a high position reads only what his work requires.

**Rights grow in secret.** A new job brings new rights, and nobody takes the old ones away. After ten years, the oldest colleague can open everything. This is called **privilege creep**. Against it helps an **access review**: once or twice a year, somebody who knows the work goes through the list and asks for each right: is it used? What for?

A good review has two halves:

1. Take away what nobody used.
2. Check that everybody can still work. Otherwise people help themselves, share accounts, and it is worse than before.

The same on Linux. This rule gives a person everything:

```
owen ALL=(ALL) NOPASSWD: ALL
```

And this one gives him exactly one command:

```
owen ALL=(root) NOPASSWD: /usr/bin/systemctl restart label-printer
```

Edit such files with `visudo`, because a mistake can lock out everybody: `sudo visudo -f /etc/sudoers.d/yard`.

For people who need full rights now and then, there is a good way in between: a normal account for the day, and full rights for one hour, on request, with a note in the log. This is called **just in time** access.

## Separation of duties
**A dangerous action needs two people.** Nobody should be able to do harm alone and hide it alone.

| Must not be in one hand | Because |
|---|---|
| Enter a supplier, and pay him | He could invent a supplier |
| Look after a server, and change its log | He could hide a mistake, or a thief could hide himself in his account |
| Write a program, and bring it to the customers without a second look | Nobody would notice a mistake or a back door |

It also protects honest people. If money is missing, nobody can suspect Grace alone, because she could not have done it alone.

In a small company this is difficult, because there are not enough people. Then use the second best way: somebody else looks at the list of payments every week.

## Zero trust
The old picture was a castle: outside is evil, inside is good. Whoever was in the office network could reach everything. But today people work on the train, data is in the cloud, and attackers come in with a stolen password or an infected laptop. Then they are **inside**.

**Zero trust** means: the place is no proof. Every request is checked, wherever it comes from. The American standard NIST SP 800-207 describes it. The questions at every door:

- **Who** is it, and how sure are we? A password alone is weak, a second proof makes it strong.
- **Which device** is it? Does it belong to us, and does it have its updates?
- **What** does it want, and does the job need this?
- Is something **strange** about it, such as the time or the place?

It is not a product that you can buy, and it does not mean that colleagues do not trust each other. It means that a computer does not believe a claim without looking.

## Secure defaults
**If nobody decides anything, the safe thing happens.** For a policy this means **default deny**: what no rule allows is refused.

The new camera system in this lab shows why. Nobody had thought about rights for it. With "let it in" as the standard, it was open for everybody on its first day. With "refuse it", somebody would have called, and in five minutes there would have been a rule.

The same idea in case of a failure is called **fail safe** (or fail closed): if the check breaks down, the door stays closed. Be careful where people are concerned: a fire door must open.

## Defence in depth
**Several different layers, one behind the other.** Every layer fails one day: somebody forgets an update, a password is stolen, a rule has a mistake. Then the next one has to hold.

Good layers are **different**. Three firewalls from the same maker have the same hole. A second proof at the sign-in, small rights, a network in parts, a log that somebody reads, and a backup: they fail for different reasons.

You can test it: switch off one layer in your head, and ask what still stands. In this lab you do it on the Policy Desk.

## How they work together
A thief has the password of Tyler.

| Without | With |
|---|---|
| The password is enough | He also needs the second proof and a device of the company (defence in depth, zero trust) |
| He reaches 7 of 8 systems | He reaches 2 (least privilege) |
| He writes his bank account into the supplier list and pays | He cannot do either, and nobody can do both (separation of duties) |
| He finds the new camera archive | Refused, because no rule allows it (secure defaults) |

## Walkthrough
1. Access Review, Tyler, `What if the password of Tyler is stolen?`: 7 of 8.
2. Tyler needs: Bookings `Read`, Crane control `Change`. Everything else: `No access`.
3. Grace: Supplier list `Read`. Martin: Log archive `Read`.
4. Grace: Customer database `No access`. Lily: Payments `No access`. Owen: Crane control `No access`. Then `Try a normal working day`.
5. Tyler again: 2 systems.
6. `sudo visudo -f /etc/sudoers.d/yard`, and replace the last `ALL` with `/usr/bin/systemctl restart label-printer`.
7. Policy Desk, `Try it with the requests of yesterday`: 6 were let in by mistake.
8. Office network: `are checked like all others`. Try it again: the unknown laptop is refused.
9. Only healthy devices of the company, second proof always, only for people whose job needs it, refuse everything else.
10. Second proof `Never`: only the thief with the stolen laptop gets in. The other layers hold.
11. Set it back to `Always`, and try it again.
12. Castle: defence in depth. Hotel card: least privilege. Signatures: separation of duties. Airport: zero trust. Saw: secure defaults.

## Further reading
- [NIST SP 800-207: Zero Trust Architecture](https://csrc.nist.gov/pubs/sp/800/207/final)
- [NCSC: Zero trust architecture design principles](https://www.ncsc.gov.uk/collection/zero-trust-architecture)
- [Saltzer and Schroeder, 1975: The Protection of Information in Computer Systems](https://www.cs.virginia.edu/~evans/cs551/saltzer/)
