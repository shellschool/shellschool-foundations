# Take from the right source
## key > Random numbers in the terminal
A key is nothing but random bytes. 16 bytes are 128 bits, enough that nobody will ever guess it. `openssl rand` asks the safe generator of the system.
? The tool is `openssl`, with the command `rand`. It needs a format and a number of bytes.
? For hex, the option is `-hex`. 16 bytes give 32 digits.
? `openssl rand -hex 16 > key.hex`
! openssl rand -hex 16 > key.hex
~ cmd /^openssl rand -hex 32/: That is 32 bytes. You need 16 bytes, which are 32 digits.
~ cmd /^openssl rand (-hex )?16 *$/: Good, now save it with `> key.hex`.
~ prog openssl
## raw > Random numbers in the terminal
The kernel collects noise from the hardware and offers it as `/dev/urandom`. It looks like a file, but it has no end. So always say how much you want.
? `head` can cut off a number of bytes, not only lines.
? The option is `-c 1000`.
? `head -c 1000 /dev/urandom > noise.bin`
! head -c 1000 /dev/urandom > noise.bin
~ cmd /^cat \/dev\/u?random/: That never ends. Take a piece of it: `head -c 1000 /dev/urandom`.
~ cmd /^head -n/: `-n` counts lines. For bytes, use `-c`.
# Measure it
## text > Entropy
**Entropy** says how much surprise is in a byte: 0 is none, 8 is the most. Text has little, because some letters are common and most byte values never appear. That is also why text can be compressed so well.
? The program is called `ent`. It takes the name of a file.
? Read the first line of `ent report.txt`.
? It says 4.252246, so **4.3** bits per byte.
! ent report.txt
~ ans 8: That is the highest possible value. What does the first line say?
~ ans 4.2: Nearly. The next digit is a 5, so round up.
## perfect > Entropy
Now three files that claim to be random. Encrypted data reaches nearly 8. A perfect 8.000000 sounds even better, but should make you suspicious: real chance is never that tidy.
? Measure each one: `ent samples/a.bin`, and then b and c.
? Compare the first lines. Two are a little below 8.
? It is **b.bin**.
! for f in a b c; do echo $f; ent samples/$f.bin | head -1; done
~ ans a.bin: Very high, but not exactly 8.000000.
~ ans c.bin: Very high, but not exactly 8.000000.
## pic > Entropy
Numbers can lie, and a picture helps. In the **Noise Viewer** every byte is a dot between black and white. Real random data looks like snow on an old television.
? Open the Noise Viewer. The first list chooses the file.
? Choose `random/samples/b.bin` and stay in the view **Picture**.
? You see stripes from black to white. The file only counts 0, 1, 2, 3... up to 255, again and again.
~ if noise.file == /home/learner/random/samples/b.bin && noise.view != pic: The right file. Now switch to the view **Picture**.
## pairs > Entropy
Two files are left. In the view **Pairs**, each byte and its neighbour make one dot. If the next byte depends on the one before, the dots lie on lines. That is the mark of a simple generator, good for games and bad for keys.
? Choose a.bin on the left and c.bin on the right. Then press **Pairs**.
? In one of the squares the dots form lines. That one can be predicted.
? c.bin has lines. **a.bin** fills the square evenly, so it is the random one.
~ ans c.bin: Look at the view Pairs. The dots of c.bin lie on a few lines.
~ ans b.bin: That one only counts upwards.
# The reset link
## pred > A secret from the clock
The answer to Mary's question. The script takes the time, makes a hash, and cuts it. The log says when. So an attacker can do the same at home. In real life the exact second is often unknown, but trying 3600 of them takes no time.
? Read both files with `cat`. The script takes `date +%s`, the seconds since 1970. You need the seconds for 08:12:30.
? `date -d "2026-11-18 08:12:30" +%s` gives the number. Send it through the same steps as the script: `sha256sum`, then `cut -c1-12`. No new line after the number, so use `printf %s`.
? `printf %s $(date -d "2026-11-18 08:12:30" +%s) | sha256sum | cut -c1-12` gives **f1e673813366**.
! printf %s $(date -d "2026-11-18 08:12:30" +%s) | sha256sum | cut -c1-12
~ ans 62fb1816e837: That is the token of Mary. Lily asked at 08:12:30.
~ ans fb9dbcabfff8: That is the token of Martin. Lily asked at 08:12:30.
~ cmd /^\.\/token\.sh|^bash token\.sh/: This makes a token for now. You need the one for 08:12:30. Read the script and do its steps by hand.
~ cmd /echo \$?\(?date.*sha256sum/: `echo` adds a new line, and the hash becomes another one. The script uses `printf %s`.
## fix > A secret from the clock
Do not try to improve it with more hashing or milliseconds. Throw the clock out. One command gives a token with 128 random bits.
? Open the script with `nano token.sh`. Only the last line has to change.
? You used the right command in the first task of this lab.
? The last line becomes `openssl rand -hex 16`. Save, and run `./token.sh` twice to see two different tokens.
! printf '#!/bin/bash\n# Makes the secret part of a reset link\nopenssl rand -hex 16\n' > token.sh
! ./token.sh
~ if has(/home/learner/random/token.sh, /RANDOM/): `$RANDOM` has only 32768 values. Use `openssl rand -hex 16`.
~ if has(/home/learner/random/token.sh, /openssl rand/) && has(/home/learner/random/token.sh, /date/): The random number is there, but the clock is still used too. Remove that line.
~ if has(/home/learner/random/token.sh, /openssl rand -hex [1-9]\b/): That is too short. Take 16 bytes.
## dup > Used only once
A **nonce** is a number that may be used only once. It does not have to be secret. But if it comes twice with the same key, some ciphers break completely. So one double line in this log is an incident.
? You know this from Linux 101: sort first, then ask `uniq`.
? `uniq` has an option that shows only the lines that come more than once.
? `sort nonces.log | uniq -d` shows the number that starts with **e88e94**.
! sort nonces.log | uniq -d
~ cmd /^uniq -d nonces/: `uniq` compares only neighbours. Sort the file first.
# How strong is it?
## words > How many bits?
A person cannot invent something random. Our heads repeat themselves. So let chance choose, from a long list of words. The result is strong, and you can still remember it.
? `shuf` puts lines in a random order. An option takes only the first ones.
? `shuf -n 6 /usr/share/dict/dice.txt`
? `shuf -n 6 /usr/share/dict/dice.txt > phrase.txt`
! shuf -n 6 /usr/share/dict/dice.txt > phrase.txt
~ cmd /^shuf -n 6 \S+ *$/: Now save it with `> phrase.txt`.
~ prog shuf
## bits > How many bits?
Each word is one of 7776. That is 12.9 bits for each of them. The attacker may know your list and the number of words. It does not help them, because the strength is in the dice.
? Open the Guess Calculator. "The secret is": **Random words**.
? Move the slider to 6 and read the box Entropy.
? It shows **77.5** bits.
~ ans 12.9: That is one word. You have six of them.
~ if guess.kind == words && guess.words != 6: Move the slider to 6 words.
## pin > How many bits?
And now the other end. A PIN is only safe because the card is locked after three wrong tries. Without that limit, a computer goes through all of them before you can blink.
? Choose **Random characters**, length 4. Which boxes have to be on?
? Only `0-9`. Switch `a-z` off.
? 10,000 possibilities are **13.3** bits.
~ ans 18.8: That is for small letters. A PIN has only digits, so switch a-z off and 0-9 on.
~ ans 10000: That is the number of possibilities. How many bits is that?
## prime > Random numbers in the terminal
For RSA, in lab 9, random is not enough. The numbers must also be prime, and nobody else may ever choose the same ones. The computer takes a random number and tests it, until it finds a prime.
? `openssl` has a command with a simple name for this.
? `openssl prime -generate` needs the size in bits.
? `openssl prime -generate -bits 256 > prime.txt`
! openssl prime -generate -bits 256 > prime.txt
~ cmd /^openssl prime -generate -bits 256 *$/: That is a fine one. Save one with `> prime.txt`.
