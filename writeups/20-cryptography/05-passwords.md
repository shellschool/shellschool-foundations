# How passwords are stored

Open a leaked password list from the old system in seconds, then store passwords so that the same attack takes years.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/20-cryptography/05-passwords) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The old system

### 1. Look at `old/users.txt`. Which hash is this, without a salt?

Before you test anything, find out what you have. The old booking system stored no salt and no method, only the bare hash. Its length gives it away. You saw this length in the last lab.

- `cat old/users.txt` shows a name, a colon and hex digits. Count the digits.
- 32 hex digits are 128 bits. Which well-known hash has this length?

**Answer:** `md5`

### 2. Without breaking anything: which two people have the same password?

You have not broken anything yet, and still you learn something about two people. Without a salt, the same password always gives the same hash. If one of them falls, so does the other.

- Look at the hashes, not at the names. Two lines are equal after the colon.
- `cut -d: -f2 old/users.txt | sort | uniq -d` prints the hash that comes twice.

**Answer:** `lily and zoe`

### 3. Test the old list with `john` and its word list. What is the password of martin?

You have written permission for this folder, so test it. `john` hashes every word of a list of common passwords and compares. For MD5, that takes no time at all.

- The command needs the format and the file.
- `john --format=raw-md5 old/users.txt`

**Answer:** `dragon`

### 4. Show the result again with `--show`. How many of the six passwords fell?

john remembers what it found and does not do the work twice. With `--show`, you get the list for your report. For Mary, the number is enough.

- Run it once more, with one more option.
- `john --show --format=raw-md5 old/users.txt`

**Answer:** `5`

## Salt and rules

### 5. The new list looks different. What is the salt of paige in `new/users.txt`?

The new system does better. Each line says which method was used, and with which **salt**. The salt is not secret. It only has to be different for each user.

- Show the line of paige: `grep paige new/users.txt`.
- The parts are separated by `$`. First the 6 for the method, then the salt, then the hash.

**Answer:** `z8DLUch4mPMmYXcu`

### 6. Hash the word `ship` twice with `mkpasswd -m sha512crypt`. Save both results in `twice.txt`

See it for yourself. Same word, same method, two completely different results. An attacker cannot see that two users share a password any more. A list calculated in advance is useless too.

```
mkpasswd -m sha512crypt ship >> twice.txt
mkpasswd -m sha512crypt ship >> twice.txt
```

### 7. Lily follows the rule `one capital, one digit`. Try the word list on `new/users.txt`, with `--rules`. What is her password?

"One capital and one digit" sounds strict. But nearly everybody puts the capital at the start and the digit at the end. Attackers know that. The option `--rules` makes such changes to every word.

- First without rules: `john --wordlist=/usr/share/john/password.lst new/users.txt` finds one of them.
- Add the option: `john --wordlist=/usr/share/john/password.lst --rules new/users.txt`

**Answer:** `Anchor7`

## Make it slow

### 8. Now `strong/users.txt`, made with bcrypt and cost 12. How many rounds are done for one single guess?

martin has the same weak password here. It still falls, because it is in every list. But look at the time that john needed. **bcrypt** repeats its work for each guess, and the **cost** says how often.

- Run `john strong/users.txt`, and read the lines before the result.
- One line begins with "Cost 1 (iteration count)".

**Answer:** `4096`

### 9. Guess Calculator: 8 random small letters fall in a second with MD5. How many years with bcrypt, cost 12?

Same password, same attacker, other storage. The user did nothing better. The developer did. That is why this choice is so important.

- Open the Guess Calculator. Random characters, length 8, only a-z.
- "The attacker has": choose **bcrypt, cost 12**. Or read the list at the bottom.

**Answer:** `2.3`

### 10. Store a password with today's best method, Argon2id: 3 rounds, 64 MB. Save the line in `argon.txt`

**Argon2id** is the first choice for new systems. It is slow, and it needs a lot of memory for every guess. Graphics cards are bad at that. The options say how much: `-t` for the rounds, `-m` for the memory as a power of 2.

```
echo -n "my long password" | argon2 "$(openssl rand -hex 8)" -id -t 3 -m 16 -e > argon.txt
```

### 11. The web server still uses an old hash for `ops`. Set a new password with bcrypt, in `web/.htpasswd`

Web servers such as nginx and Apache keep names and hashes in a file called `.htpasswd`. The one here begins with `$apr1$`, a variant of MD5. The tool has an option for bcrypt.

```
htpasswd -B -C 12 web/.htpasswd ops
```

## Good habits

### 12. Three proposals for a new password. Which one is already in the word list of the attackers?

Mary asks which of three proposals she should take. One of them is already lost. It does not matter how good it looks. A password that is in the attackers' list is tried in the first second.

- The list is `/usr/share/john/password.lst`. Look for each proposal in it.
- `grep -xf proposals.txt /usr/share/john/password.lst` checks all three. `-x` wants whole lines, `-f` reads the words from a file.

**Answer:** `lighthouse`

### 13. The test is over. Delete the file in which john keeps the passwords that it found

Somewhere on this computer there is now a file with real passwords in plain text. Testers who forget it leave a present for the next attacker. The permission says it too: delete the results afterwards.

```
rm -f ~/.john/john.pot
```
