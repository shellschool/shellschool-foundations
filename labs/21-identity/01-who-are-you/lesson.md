# Who are you, and may you do that?

## What you'll learn
- The four steps of every sign-in, and their names
- Why there are two different refusals, 401 and 403
- The three kinds of proof, and what makes a second one worth having
- Why shared accounts are a problem, and what service accounts are

## Four questions at every door

| Step | Question | Example |
|---|---|---|
| **Identification** | Who do you say you are? | You type `mary` |
| **Authentication** | Can you prove it? | You type the password, you touch a security key |
| **Authorisation** | May you do this? | Mary may see the shifts, but not the list of people |
| **Accounting** | What happened? | One line in the log for every step |

People often mix up the second and the third word, because both are shortened to "auth". In texts for experts you find **authn** for authentication and **authz** for authorisation. The whole subject is called **identity and access management**, or IAM.

A name proves nothing. It is on your business card, in your email address and in the telephone book. A system that accepts a name, a birthday or a staff number as a proof has no lock on the door.

An **account** is what the system stores about you: a name, a way to prove it, and rights. Good systems also give every account a fixed number that never changes and is never used again. Names change when people marry. And when somebody leaves, a new colleague may get the same email address. If rights hang on the address, the new colleague inherits them.

```
$ id paige
uid=1002(paige) gid=1002(paige) groups=1002(paige),1500(analysts)
```

Linux does the same. The kernel only knows the number 1002. The name is looked up for people. Windows has the SID for this, and in this module you will meet the claim `sub`.

## Two refusals
On the web, the two questions have two answers:

| Code | Name in the standard | Meaning | What helps |
|---|---|---|---|
| **401** | Unauthorized | I do not know who you are | Sign in |
| **403** | Forbidden | I know you, and the answer is no | Ask for the right. Signing in again changes nothing |

The name of 401 is unlucky. It says "unauthorized", but it means "not authenticated".

You see both with curl. `-o /dev/null` throws the page away, `-w` prints only the code. `-c` writes the cookies into a file, and `-b` sends them back. You know this from the module Cookies, sessions and tokens.

```
curl -s -o /dev/null -w '%{http_code}\n' https://id.harbourline.lab/me
curl -s -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://id.harbourline.lab/api/login
curl -s -b jar.txt https://id.harbourline.lab/me
```

## Three kinds of proof
A proof is called a **factor**. There are three kinds:

| Kind | Examples | How it is lost |
|---|---|---|
| **Something you know** | Password, PIN | Told, guessed, tricked out of you, found in a leak |
| **Something you have** | Phone with an app, security key, smart card | Stolen, broken, left at home |
| **Something you are** | Fingerprint, face | Not lost, but you cannot change it after a leak |

**Two-factor** or **multi-factor authentication (MFA)** means proofs of *different* kinds. A password and a PIN are two secrets, but one kind. A single trick gets both. A password and a security key need two different thefts.

Be careful with the code of an app on your phone. You type digits, so it looks like something you know. But you do not know the next code. The phone does. So it proves that you have the phone.

Place, time and device are useful hints, too: a sign-in from another continent at three in the morning is strange. They are not proofs. They are reasons to ask for another one.

## Accounting: the log
The log of Harbour ID has one line for each event:

```
2026-11-17 10:05:02 WARN event=forbidden user=jason role=staff path=/admin ip=10.20.4.71
```

Read it from left to right: when, how important, what, who, from where. `grep` finds the lines, `sort -u` removes doubles, and `wc -l` counts:

```
grep 'event=login user=office' /var/log/harbour-id/auth.log
grep 'event=login user=office' /var/log/harbour-id/auth.log | grep -o 'ip=.*' | sort -u | wc -l
```

`grep -o` prints only the part of the line that fits.

## Shared accounts and service accounts
A **shared account** is one account for several people. It looks practical. The price:

- The log knows only `office`. Nobody can say who it was.
- Somebody leaves, and the password must be changed for all. So it is never changed.
- Everybody has the same rights, and that means the largest ones.
- An honest person cannot prove that it was somebody else.

The word for what is lost is **accountability**: every action belongs to one person. The cure is boring and works: one account for each person, with the same rights through a *group* or a *role*.

A **service account** belongs to a program: a web server, a backup, a report in the night. It needs rights, too. But it cannot touch a security key, and nobody should sit at a keyboard with it. So:

- It gets its own name, for example `svc-backup`, and only the rights for its one task.
- People cannot sign in with it. On Linux, the place of the shell holds `/usr/sbin/nologin`.
- Somebody is responsible for it. Its name stands in a list.

```
$ getent passwd www-data
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
```

`getent passwd NAME` shows the entry of one account. The parts are divided by colons, and the last one is the shell.

## Walkthrough
1. In Tidebrowser: name `mary`, password `I-am-Mary`.
2. The same with `Lantern-Quay-7`.
3. The page `Account` shows the fixed number.
4. Open `https://id.harbourline.lab/admin`.
5. `curl -s -o /dev/null -w '%{http_code}\n' https://id.harbourline.lab/me`
6. The second and third command from "Two refusals".
7. `grep forbidden /var/log/harbour-id/auth.log`, and look at the date.
8. `grep price-list /var/log/harbour-id/auth.log`
9. The long command from "Accounting: the log".
10. Look at the end of the names, or for an `agent` that is no browser.
11. `id paige`
12. `getent passwd www-data`
13. Password and PIN: know. Key and app: have. Finger: are. Staff number: no proof.

## Further reading
- [NIST SP 800-63-4, Digital Identity Guidelines, 2025](https://pages.nist.gov/800-63-4/)
- [RFC 9110, the codes 401 and 403](https://www.rfc-editor.org/rfc/rfc9110.html#name-401-unauthorized)
- [Authentication Cheat Sheet, OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
