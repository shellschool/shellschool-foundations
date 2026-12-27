# Design review: eight old principles

## What you'll learn
- Eight principles for building things that are hard to break
- How to read a design document
- How to write a comment that helps
- What a decision record is

## Before the first line of code
A **design document** tells how something will be built, before it is built. Two to five pages are enough. In a **design review**, other people read it and ask questions. It is the cheapest moment of the whole project: only paper has to be changed.

Threat modelling asks: *what can somebody do to us?* A design review asks: *is this built in a good way?* You need both. The first one finds attacks, the second one finds habits.

## Eight principles
In 1975, Jerome Saltzer and Michael Schroeder wrote an article about the protection of information in computers. Their list has survived fifty years, and three generations of computers. Here it is in plain words, with the original names:

| In plain words | Original name | It means |
|---|---|---|
| **Keep it simple** | Economy of mechanism | The less there is, the less can break, and the easier it can be checked |
| **Closed by default** | Fail-safe defaults | Nobody may do anything, unless it is allowed. When something breaks, the door falls shut |
| **Check every time** | Complete mediation | Every single access is checked, not only the first one |
| **No secret design** | Open design | It is still safe when everybody knows how it works. Only the keys are secret |
| **Two keys** | Separation of privilege | Dangerous things need two conditions, best two people |
| **Least privilege** | Least privilege | Everybody and every program gets only the rights that the task needs |
| **Share little** | Least common mechanism | What does not belong together does not use the same place, account or memory |
| **Easy to do right** | Psychological acceptability | The safe way is the comfortable way. Otherwise people find another one |

Module 19 has introduced some of them for a whole company. Here you look for them in a document.

## How they look when they are broken
Broken principles have a typical sound. Listen for these sentences:

| You read | Think of |
|---|---|
| "... so that the customers do not have to wait" (when a check fails) | Closed by default |
| "We check this at the beginning" | Check every time |
| "Nobody knows this address" | No secret design |
| "This account can do everything, so it always works" | Least privilege |
| "To save a server, both use the same ..." | Share little |
| "I write my own ..." | Keep it simple |
| "The same person confirms it" | Two keys |
| "Every time, the user must ..." | Easy to do right |

### Closed by default
A program has more than two states: allowed, forbidden, and **"I do not know"**. The third one comes when a service does not answer, a file is missing, or an error happens. What does the code do then? If it lets people through, an attacker does not have to break your check. He only has to disturb it.

### Least privilege, in a database
A database can give rights for each table. The program for the photos needs to read and add photos, and to read orders:

```
GRANT SELECT, INSERT ON photos TO photo_app;
GRANT SELECT ON orders TO photo_app;
```

`SELECT` is reading, `INSERT` is adding, `UPDATE` is changing and `DELETE` is deleting. What is not granted is forbidden: PostgreSQL is closed by default. If somebody finds a hole in this program, he sees photos and orders, and no payments and no password hashes.

### Easy to do right
Security that annoys people loses, always. They do not do it to harm you. They want to finish their work. If the safe way takes ten seconds longer, forty times a day, then a paper with codes will hang on the screen. So ask: what does a tired person do with this on a Friday afternoon?

## How to write a comment
A good comment has three parts:

1. **Where:** the paragraph, the sentence.
2. **What can happen:** a small story. "Whoever types 1235 instead of 1234 sees the photo of somebody else."
3. **What you suggest:** something that can be built.

"This is insecure" helps nobody. Write about the paper, not about the person. Say also what is good, because the author must know what he should keep. And do not comment on everything: whoever sees danger in each line will soon be ignored.

At the end stands a decision. **Approve**: build it. **Request changes**: first change these points, then show it again.

## Decision records
Some questions come up again every year. "Why do the photos lie on a server of their own? This is so complicated!" If nobody remembers the reason, somebody will "simplify" it.

An **architecture decision record**, short **ADR**, keeps the answer: one small file for each decision, numbered, in the same place as the code.

```
# 7. Where the photos of customers are stored
Status: accepted
## Question
Strangers send us files. Where do we put them?
## Decision
In a place of their own, from which nothing is ever started.
## Reason
A file that slips through our check must not become a program.
```

Usual words for the status are `proposed`, `accepted` and `superseded` when a newer one replaces it. You never change an old decision. You write a new one.

## Walkthrough
1. New from strangers: **photos**.
2. Paragraph 2: Check every time. A check for each photo.
3. Paragraph 3: Closed by default. Refuse, with a friendly message.
4. Paragraph 4: Least privilege. An account of its own.
5. In `grants.sql`: `SELECT, INSERT` on photos and `SELECT` on orders, instead of `ALL`.
6. Paragraph 6: No secret design. Paragraph 7: Two keys.
7. Paragraph 8: Share little. A place of their own.
8. Paragraph 9: Keep it simple. A library that many people maintain.
9. Paragraph 11: Easy to do right. Sign in once with a security key.
10. Paragraphs 1, 5, 10 and 12 are fine. No comment there.
11. `Request changes`.
12. Status `accepted`, and one sentence each below `Decision` and `Reason`.

## Further reading
- [Saltzer and Schroeder: The Protection of Information in Computer Systems, 1975](https://web.mit.edu/Saltzer/www/publications/protection/)
- [OWASP Cheat Sheet: Secure Product Design](https://cheatsheetseries.owasp.org/cheatsheets/Secure_Product_Design_Cheat_Sheet.html)
- [Michael Nygard: Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions)
