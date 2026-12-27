# How passwords are stored

## What you'll learn
- How to recognise password hashes
- Why the same leak is a disaster for one company and a nuisance for another
- What salt, cost and memory do
- How to test the passwords of your own system, and how to store them well

## First, the rules
Testing passwords is normal work for a security team. It is also a crime, if the passwords are not yours to test. You need **written permission** that says what you may test. The found passwords are secrets: only the client gets them, and you delete them when you are done.

The `john` in this lab is a training copy. It opens only hashes that were made on this lab computer.

## Never the password itself
A website must check your password, but it does not have to know it. It stores a hash. When you log in, it hashes what you typed, and compares.

So when somebody steals the database, they get hashes. Hashes are one-way. But you have seen in the last lab that a small secret can be guessed. Passwords are small secrets, because people choose the same ones.

## The attack: guess, hash, compare
An attacker with a stolen list works on their own computers. No login page slows them down.

1. **Dictionary**: take a list of leaked passwords, hash each one, compare.
2. **Rules**: change each word the way people do: a capital first, a digit or `!` at the end, 0 for o.
3. **Brute force**: try every combination. This works only for short ones.

So the whole defence is about two questions: how many guesses can they make in a second, and is the password in their list?

## Recognise the hash
| Starts with | Method | One strong graphics card, guesses a second |
|---|---|---|
| 32 hex digits | MD5 | 160 billion |
| 64 hex digits | SHA-256 | 22 billion |
| `$1$`, `$apr1$` | md5crypt | 60 million |
| `$6$` | sha512crypt | 1.2 million |
| `$2b$`, `$2y$` | bcrypt, cost 12 | 1400 |
| `$argon2id$` | Argon2id, 64 MB | about 1000 |
| `$y$` | yescrypt | few. The standard of new Linux systems |

The numbers are rounded, and they grow every year. Look at the difference, not at the exact value.

A line of `sha512crypt` has parts, with `$` between them:

```
$6$z8DLUch4mPMmYXcu$7dD...
 |  |                |
 |  salt             hash
 method
```

## Salt
If two people have the same password, their plain hashes are the same too. An attacker sees that at once. And with a list that was calculated in advance, all accounts fall together.

A **salt** is a random value, a new one for each password. It is hashed together with the password, and stored beside it. It is not secret. It has two effects:

- Equal passwords have different hashes.
- Every guess must be calculated again for each single user.

You do not have to think about salts yourself. `mkpasswd`, `htpasswd`, `argon2` and every good library handle them for you, or ask for one.

## Slow on purpose
MD5 and SHA-256 were made to be fast. For passwords, fast is wrong. A **password hash** repeats its work thousands of times. You do not notice a quarter of a second when you log in. An attacker with a billion guesses does.

The number of repeats is called rounds or **cost**. For bcrypt, the cost is an exponent: cost 12 means 2^12 = 4096 rounds, and cost 13 twice as many. It is stored in the hash, so you can raise it later for new passwords.

**Argon2** won a public competition in 2015. It also needs a lot of memory for each guess. A graphics card has thousands of small calculators, but not thousands of times 64 MB.

| Choose | Setting |
|---|---|
| Argon2id | at least 19 MB and 2 rounds. Better 64 MB and 3 rounds |
| bcrypt | cost 10 or more. It ignores everything after 72 bytes |
| PBKDF2 | only if a rule demands it, with 600,000 rounds of SHA-256 |

## The commands
| Command | Does |
|---|---|
| `john --format=raw-md5 file` | Tries easy guesses and its own word list with rules. The real program then goes on with every combination, until you stop it with `q` |
| `john --wordlist=words.txt file` | Only the words of this list |
| `john --wordlist=words.txt --rules file` | Changes each word as well. `--rules` works only together with `--wordlist` |
| `john --show file` | Shows what was found before |
| `john --test` | Measures the speed |
| `mkpasswd -m sha512crypt` | Makes a hash and asks for the password |
| `htpasswd -B -C 12 file user` | Password file of a web server, with bcrypt and cost 12. Without `-C`, the cost is only 5 |
| `echo -n PASSWORD \| argon2 SALT -id -t 3 -m 16 -e` | Argon2id. `-m 16` means 2^16 KB, which is 64 MB |

Give `john` the format whenever you know it. Many hashes look alike: 32 hex digits could be MD5 or something else. Found passwords go into `~/.john/john.pot`. That file is as secret as the passwords.

This `john` shows the time that the real program would need, but it does not make you wait for it. It stops after the word list.

Do not type a real password into a command line. It stays in the history, and others can see it in the list of processes. Let the program ask you.

## Good rules for people
The standard NIST SP 800-63B says:

- Length matters most. Allow at least 64 characters, and spaces.
- Compare new passwords with lists of leaked ones, and refuse those.
- No forced change without a reason, and no rule such as "one capital, one digit". Everybody follows it in the same way.
- Offer a second factor, and help people to use a password manager.

## Walkthrough
1. `cat old/users.txt`: 32 hex digits, MD5
2. The hashes of lena and zoe are equal
3. `john --format=raw-md5 old/users.txt`: marcus has dragon
4. `john --show --format=raw-md5 old/users.txt`: 5 of 6
5. `grep priya new/users.txt`: the part between the second and the third `$`
6. `mkpasswd -m sha512crypt ship`, twice, into twice.txt
7. `john --wordlist=/usr/share/john/password.lst --rules new/users.txt`: Anchor7
8. `john strong/users.txt`: 4096 rounds
9. Guess Calculator: 8 characters a-z, bcrypt cost 12: 2.3 years
10. `echo -n "my long password" | argon2 "$(openssl rand -hex 8)" -id -t 3 -m 16 -e > argon.txt`
11. `htpasswd -B -C 12 web/.htpasswd ops`
12. `grep -xf proposals.txt /usr/share/john/password.lst`: lighthouse
13. `rm ~/.john/john.pot`

## Further reading
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [NIST SP 800-63B, passwords and authentication](https://pages.nist.gov/800-63-4/sp800-63b.html)
- [RFC 9106, Argon2](https://www.rfc-editor.org/rfc/rfc9106)
