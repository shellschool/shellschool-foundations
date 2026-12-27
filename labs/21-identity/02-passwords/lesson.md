# Passwords nobody has to remember

## What you'll learn
- What makes a password strong, and why it is not the exclamation mark
- How a password manager works, and what to do with the one password that is left
- Which rules a company should have today, and which ones do harm
- How to ask whether a password has leaked, without telling it to anybody

## Strength is the number of guesses
In the module Cryptography you saw how passwords are stored, and how attackers guess them with a stolen list. The only question that counts: **how many guesses until they reach yours?**

This number is counted in **bits**. One bit more means twice as many guesses. But bits count only what was chosen **by chance**.

| Password | Looks like | What an attacker needs |
|---|---|---|
| `football` | 8 letters | One guess. It is in every list |
| `Summer2026!` | Capital, digits, sign, 11 characters | A season, a year, a sign at the end: some thousand guesses |
| `tR8%kVwq-3Zp_hN7` | 16 random characters | About 97 bits. Nobody will ever try them all |
| `quarter-camel-actress-kitten-canvas` | 5 words, chosen by chance | 50 bits, and you can remember it |

A **passphrase** is a password made of several words. Take words by chance, with dice or a generator, not a line of a song. In this lab the list has 1024 words, so each word is worth 10 bits. The well-known lists for dice have 7776 words, almost 13 bits for each.

How long do 50 bits last against a stolen list? It depends on how the website has stored them. With a fast hash such as MD5, one graphics card needs about two hours. With bcrypt it needs 25,000 years. You cannot see how a website stores your password. So take more bits than you think you need.

## One password for each door
The second rule is even more important than the first one: **never use a password twice.** Small websites are robbed every week. The thieves then try each pair of name and password at mail providers, shops and companies. A brilliant password does not help, if you gave it to a badly protected shop as well.

Nobody can remember a hundred good passwords. So nobody should try.

## The password manager
A **password manager** is a program that keeps all passwords in one encrypted file, the vault. It makes new ones, remembers them and types them for you.

| Part | What it does |
|---|---|
| **Master password** | Opens the vault. The only one that you must remember. Long, new, used nowhere else |
| **Generator** | Makes passwords by chance |
| **Autofill** | Types the password, but only on the page that it belongs to |
| **Check** | Finds entries that are weak, used twice, or in a known leak |

Isn't it dangerous to put everything into one box? It is a fair question. The box is encrypted with a key that is made from your master password, slowly and with a salt. If somebody steals the file, only a weak master password helps him. So:

- Five words or more, chosen by chance, 15 characters or more.
- A second proof for the manager itself, if it offers one. You will meet it in lab 4.
- Write the master password on paper and keep it like a passport. If you lose it, nobody can help you.

**Autofill protects you from false pages.** The page `id-harbourline.example` looks exactly like `id.harbourline.lab`. You may not see the difference at eight in the morning. The manager compares the address, letter by letter, and offers nothing. If a manager stays silent, look at the address before you do anything else.

## Rules that help, rules that harm
For many years, companies had rules like this: eight characters, a capital, a digit, a sign, new every 90 days. The result was `Summer2026!`, and three months later `Autumn2026!`. The rules made it hard for people and easy for attackers.

The American standard **NIST SP 800-63B-4** of 2025 says:

| Old rule | Today | Why |
|---|---|---|
| 8 characters | **15 or more**, if the password is the only proof. 8, if there is always a second one | Length brings more than signs |
| Must have a capital, a digit, a sign | **No such rule** | Everybody puts them in the same places |
| New every 90 days | **Only after a sign that somebody knows it** | People count up |
| No spaces, 16 at most | **64 or more must be possible** | Passphrases need room |
| No pasting | **Managers must work** | Otherwise people type short ones |
| Nothing | **Compare with a list of leaked ones** | Attackers begin with this list |

The British NCSC gives the same advice, and recommends three random words to people who have no manager.

In Harbour ID, the rules stand in `/srv/harbour-id/settings.py`:

| Setting | Meaning |
|---|---|
| `PASSWORD_MIN_LENGTH` | Shortest length |
| `PASSWORD_MUST_MIX` | `True`: capital, digit and sign are needed |
| `PASSWORD_MAX_AGE_DAYS` | Days until a new one is needed. `None`: never |
| `PASSWORD_BLOCKLIST` | `True`: refuse passwords from known leaks |

The service reads the file when it starts: `sudo systemctl restart harbour-id`.

## Has it leaked?
There are services that collect the passwords of known leaks. The best known is Have I Been Pwned, with more than a billion entries. But how do you ask, without telling the service your password?

1. Calculate the SHA-1 of the password on your own computer: 40 hex digits.
2. Send only the **first five**.
3. The service answers with the ends of all hashes that begin so, and a number for each: how often it was seen.
4. Look for your own end in the answer, at home.

```
$ printf 'football' | sha1sum
2d27b62c597ec858f6e7b54e7e58525e6a95e6d8  -
$ curl -s https://leaks.example/range/2D27B
```

Hundreds of passwords share the same five digits, so the service never learns which one was yours. This is called **k-anonymity**. Use `printf`, not `echo`, because `echo` adds the end of the line, and that changes the hash. The service writes the hex digits as capitals, so search with `grep -i`.

SHA-1 is broken for signatures, as you know. Here it does not matter. It is only used to sort the list.

## Walkthrough
1. Strongroom: type five words into the field, for example `quarter camel actress kitten canvas`, then `Make the vault`.
2. Tab `Check`: the group `Used more than once`.
3. Tab `Generator`, 20 characters.
4. `Words`, and move the slider until the strength is 60 bits.
5. `Passwords`, `Canteen`, `Change`, `Generate`, `Save`.
6. Tidebrowser: sign in, `Security`, old password and the new one.
7. `sudo nano /srv/harbour-id/settings.py`: 15, `False`, `None`, `True`. Then the restart.
8. `Security` again, with `passwordpassword`.
9. The same with a good one.
10. Strongroom: `Harbour ID`, `Change`, the new password, `Save`.
11. Open the false page, then `Fill in Tidebrowser`.
12. The same on the real page, then `Sign in`.
13. `printf lighthouse | sha1sum`, then the range with the first five digits, and `grep -i` with the other 35.
14. New passwords for `Rope shop` and `Football club`.

## Further reading
- [NIST SP 800-63B-4, section Passwords](https://pages.nist.gov/800-63-4/sp800-63b.html#passwordver)
- [Three random words, NCSC](https://www.ncsc.gov.uk/collection/top-tips-for-staying-secure-online/three-random-words)
- [Password lists for dice, EFF](https://www.eff.org/dice)
- [How the range question works, Troy Hunt](https://www.troyhunt.com/ive-just-launched-pwned-passwords-version-2/)
