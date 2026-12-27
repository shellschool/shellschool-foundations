# The old system
## kind > Recognise the hash
Before you test anything, find out what you have. The old booking system stored no salt and no method, only the bare hash. Its length gives it away. You saw this length in the last lab.
? `cat old/users.txt` shows a name, a colon and hex digits. Count the digits.
? 32 hex digits are 128 bits. Which well-known hash has this length?
? It is **MD5**.
! cat old/users.txt
~ ans sha256: SHA-256 has 64 digits. Here are only 32.
~ ans sha1: SHA-1 has 40 digits. Here are only 32.
## same > Salt
You have not broken anything yet, and still you learn something about two people. Without a salt, the same password always gives the same hash. If one of them falls, so does the other.
? Look at the hashes, not at the names. Two lines are equal after the colon.
? `cut -d: -f2 old/users.txt | sort | uniq -d` prints the hash that comes twice.
? 08609bcf... belongs to **lily and zoe**.
! cat old/users.txt
~ ans lily: And who has the same one?
~ ans zoe: And who has the same one?
## crack > The attack: guess, hash, compare
You have written permission for this folder, so test it. `john` hashes every word of a list of common passwords and compares. For MD5, that takes no time at all.
? The command needs the format and the file.
? `john --format=raw-md5 old/users.txt`
? The password stands on the left, the name in brackets. martin has **dragon**.
! john --format=raw-md5 old/users.txt
~ ans sunshine: That one belongs to paige.
~ ans harbour: That one belongs to lily and zoe.
~ cmd /^john --format=(md5|MD5) /: The format for a bare MD5 hash is called `raw-md5`.
~ prog john
## count > The commands
john remembers what it found and does not do the work twice. With `--show`, you get the list for your report. For Mary, the number is enough.
? Run it once more, with one more option.
? `john --show --format=raw-md5 old/users.txt`
? The last line says **5** cracked, 1 left. The password of mary was not in the list.
! john --show --format=raw-md5 old/users.txt
~ ans 6: Read the last line. One is left.
~ ans 1: That is the number that is left.
# Salt and rules
## salt > Salt
The new system does better. Each line says which method was used, and with which **salt**. The salt is not secret. It only has to be different for each user.
? Show the line of paige: `grep paige new/users.txt`.
? The parts are separated by `$`. First the 6 for the method, then the salt, then the hash.
? The salt is **z8DLUch4mPMmYXcu**.
! grep paige new/users.txt | cut -d'$' -f3
~ ans 6: That is the method, sha512crypt. The salt comes after it.
## twice > Salt
See it for yourself. Same word, same method, two completely different results. An attacker cannot see that two users share a password any more. A list calculated in advance is useless too.
? `mkpasswd` makes one. Run it twice, and collect the results in one file with `>>`.
? `mkpasswd -m sha512crypt ship >> twice.txt`, and then the same line again.
? Press the arrow up to repeat the line. `cat twice.txt` must show two lines.
! mkpasswd -m sha512crypt ship >> twice.txt
! mkpasswd -m sha512crypt ship >> twice.txt
~ if has(/home/learner/passwords/twice.txt, /^\$6\$\S+\n$/): One is there. Run the same command once more, with `>>`, so that the first line stays.
~ cmd /mkpasswd -m sha512crypt ship > /: A single `>` replaces the file. Use `>>` to add a line.
## rules > The attack: guess, hash, compare
"One capital and one digit" sounds strict. But nearly everybody puts the capital at the start and the digit at the end. Attackers know that. The option `--rules` makes such changes to every word.
? First without rules: `john --wordlist=/usr/share/john/password.lst new/users.txt` finds one of them.
? Add the option: `john --wordlist=/usr/share/john/password.lst --rules new/users.txt`
? lily has **Anchor7**.
! john --wordlist=/usr/share/john/password.lst --rules new/users.txt
~ ans starwars: That one belongs to martin. Try again with `--rules`.
~ cmd /^john --wordlist\S* new\/users/: The plain word list is not enough. Add `--rules`.
~ cmd /^john --rules (?!.*--wordlist)/: `--rules` changes the words of a list, so it needs one: `--wordlist=/usr/share/john/password.lst`.
# Make it slow
## cost > Slow on purpose
martin has the same weak password here. It still falls, because it is in every list. But look at the time that john needed. **bcrypt** repeats its work for each guess, and the **cost** says how often.
? Run `john strong/users.txt`, and read the lines before the result.
? One line begins with "Cost 1 (iteration count)".
? Cost 12 means 2^12, so **4096**.
! john strong/users.txt
~ ans 12: That is the exponent. How much is 2 to the power of 12?
~ ans 24: Not 2 times 12. Multiply 2 by itself, 12 times.
## years > Slow on purpose
Same password, same attacker, other storage. The user did nothing better. The developer did. That is why this choice is so important.
? Open the Guess Calculator. Random characters, length 8, only a-z.
? "The attacker has": choose **bcrypt, cost 12**. Or read the list at the bottom.
? It says **2.3** years, on average.
~ ans 210: That is cost 10, in days. Look at cost 12.
~ if guess.how == bcrypt12 && guess.len != 8: Set the length to 8, with only a-z.
## argon > Slow on purpose
**Argon2id** is the first choice for new systems. It is slow, and it needs a lot of memory for every guess. Graphics cards are bad at that. The options say how much: `-t` for the rounds, `-m` for the memory as a power of 2.
? argon2 reads the password from a pipe and wants a salt as its first word. 64 MB are 2^16 KB.
? The options are `-id -t 3 -m 16 -e`. `-e` prints only the line that you store.
? `echo -n "my long password" | argon2 "$(openssl rand -hex 8)" -id -t 3 -m 16 -e > argon.txt`
! echo -n "my long password" | argon2 "$(openssl rand -hex 8)" -id -t 3 -m 16 -e > argon.txt
~ if has(/home/learner/passwords/argon.txt, /argon2i\$/): That is Argon2i. Add `-id`.
~ if has(/home/learner/passwords/argon.txt, /Encoded:/): This is the long output. With `-e`, you get only the line that you store.
~ if has(/home/learner/passwords/argon.txt, /m=4096/): That is only 4 MB. Add `-m 16` for 64 MB.
~ cmd /argon2 \S+ .*-m 65536/: `-m` is an exponent. 2^16 KB are 64 MB, so write `-m 16`.
~ prog argon2
## web > The commands
Web servers such as nginx and Apache keep names and hashes in a file called `.htpasswd`. The one here begins with `$apr1$`, a variant of MD5. The tool has an option for bcrypt.
? The command is `htpasswd`, with the option `-B`, the file and the user.
? `htpasswd -B -C 12 web/.htpasswd ops`. It asks for the new password twice.
? Choose any new password. After that, `cat web/.htpasswd` begins with `ops:$2y$`.
! htpasswd -B -C 12 web/.htpasswd ops
~ cmd /^htpasswd web/: That uses the old MD5 method again. Add `-B`.
~ cmd /^htpasswd -\w*c/: `-c` creates the file again and throws all other users away. Leave it out.
# Good habits
## leaked > Good rules for people
Mary asks which of three proposals she should take. One of them is already lost. It does not matter how good it looks. A password that is in the attackers' list is tried in the first second.
? The list is `/usr/share/john/password.lst`. Look for each proposal in it.
? `grep -xf proposals.txt /usr/share/john/password.lst` checks all three. `-x` wants whole lines, `-f` reads the words from a file.
? The bad one is **lighthouse**.
! grep -xf proposals.txt /usr/share/john/password.lst
~ ans vR7#kd02!mQp: Short, but random, and in no list.
~ ans pier-moss-violin-tuesday-9: This one is long and in no list. It is the best of the three.
## clean > The commands
Somewhere on this computer there is now a file with real passwords in plain text. Testers who forget it leave a present for the next attacker. The permission says it too: delete the results afterwards.
? john keeps its results in a hidden folder in your home.
? `ls -la ~/.john` shows the file `john.pot`.
? `rm ~/.john/john.pot`
! rm -f ~/.john/john.pot
~ cmd /^rm john\.pot/: It is not in this folder. The path is `~/.john/john.pot`.
