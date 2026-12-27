# Secrets in plain sight
## conf > Not encrypted at all
The first claim of the review: "encrypted, so it is safe in here". You know this look since lab 1. If you can open it without a key, everybody else can too.
? `cat app.conf`. The value ends in `==`. What was that again?
? Decode it: `echo S2VscC1BbmNob3ItMjAyNA== | base64 -d`.
? The password is **Kelp-Anchor-2024**.
! awk '/^db_password/{print $3}' app.conf | base64 -d
~ ans S2VscC1BbmNob3ItMjAyNA==: That is what stands in the file. Decode it.
## hard > Secrets in the code
Scripts are copied, mailed and put into version control. A key inside goes with them. Searching for typical words is the first step of each review, and also the first step of each attacker.
? `grep -r` searches a whole folder. Look for words such as key, secret or token.
? `grep -rnEi "key|secret|token" scripts`
? The line with `API_KEY=` is in **deploy.sh**.
! grep -rnEi "key|secret|token" scripts
~ ans clean.sh: That one only says that it has no secrets. Read the other hits.
~ ans encrypt.sh: That one reads its password from a file outside. That is the right way.
## move > Secrets in the code
The script needs the key, but it does not have to contain it. Put it into its own file that only you can read. The script picks it up when it runs. In real life, you would also ask for a new key, because the old one has been seen.
? Write the key into the file: `echo tbx_live_9f2c71e04ab85d63 > ~/.tidebox.key`, then `chmod 600 ~/.tidebox.key`.
? In `scripts/deploy.sh`, the line becomes `API_KEY="$(cat ~/.tidebox.key)"`.
? Edit it with `nano scripts/deploy.sh`. The key itself must not stand there any more, not even in a comment.
! echo tbx_live_9f2c71e04ab85d63 > ~/.tidebox.key
! chmod 600 ~/.tidebox.key
! sed -i 's|^API_KEY=.*|API_KEY="$(cat ~/.tidebox.key)"|' scripts/deploy.sh
~ if exists(/home/learner/.tidebox.key) && !mode(/home/learner/.tidebox.key, 600): Others can still read the new file. `chmod 600 ~/.tidebox.key`.
~ if mode(/home/learner/.tidebox.key, 600) && has(/home/learner/review/scripts/deploy.sh, /tbx_live_/): The file is ready. Now the key must leave the script.
# Broken by habit
## stream > Used twice
Real AES in CTR mode, with a real key. But the programmer used the same nonce for each message, so both were combined with the **same stream**. Combine the two, and the stream cancels itself out. You need no key at all.
? Read `messages/README.txt`. In the Galley, open `review/messages/b.hex` and start with **From Hex**.
? Add **XOR** with the content of `a.hex` as the key, and leave it on Hex. Now you have A xor B. Then add a second XOR, with the known text.
? In the second XOR, choose "Key is: Text", and paste the sentence from `messages/a.txt`. You read: Vault code changed to **7719-KELP**.
~ if galley.n == 2: Two steps are done. What you see is both texts combined. Take the known one out, with one more XOR, key as Text.
~ ans good morning: That is the first message, which you know already. Decrypt the second one.
## own > Our own cipher
"The method is secret, so nobody can break it." Then they tell us how each message begins. With XOR, if you know two of the three, you have the third: message xor text = key. The first byte is 0a, and T is 54.
? Look at the first bytes in `own/message.hex`: 0a 17 1a 1b. If the text is T I D E, what is the key for each letter?
? 0a xor 54 = 5e. `printf '%x\n' $((0x0a ^ 0x54))` calculates it. For the other letters it is also 5e. So one single byte is the whole key.
? Galley: open `review/own/message.hex`, From Hex, XOR with the key `5e` as Hex. The auditors come on **Thursday**.
! printf '%x\n' $((0x0a ^ 0x54)) $((0x17 ^ 0x49)) $((0x1a ^ 0x44)) $((0x1b ^ 0x45))
~ if galley.ops == From Hex: Good. Now XOR, with one byte as the key. The hints show how to find it.
~ ans tide: That is the known word at the start. What comes after it?
## salt > Used twice
This script locks files for the archive. The method and the key are fine. But one option was added so that "the result is always the same, and easier to compare". Now everybody can see when two files are equal.
? `cat scripts/encrypt.sh`. Which option does not belong there?
? `-nosalt` switches off the random start. openssl uses a salt by itself if you say nothing.
? Remove `-nosalt` with `nano scripts/encrypt.sh`. Leave the rest as it is.
! sed -i 's/ -nosalt//' scripts/encrypt.sh
~ if !has(/home/learner/review/scripts/encrypt.sh, /-pbkdf2/): You removed too much. `-pbkdf2` must stay.
# Bad keys
## small > Bad keys
A key can be real, secret and still worthless, because it is too small. Old devices are full of such keys. Go through the folder and ask each one for its size.
? `openssl pkey -pubin -in keys/backup.pub -noout -text | head -1` shows the size.
? Put it into a loop: `for f in keys/*.pub; do echo $f; openssl pkey -pubin -in $f -noout -text | head -1; done`
? **printer.pub** has 512 bits. Such a key was broken in public in 1999.
! for f in keys/*.pub; do echo $f; openssl pkey -pubin -in $f -noout -text | head -1; done
~ ans gate.pub: 256 bits are few for RSA, but this one is on a curve. There, 256 bits are strong.
## shared > Bad keys
Each key alone looks good. Together, they are lost. If two devices have picked the same prime, the greatest common divisor of their two numbers **is** this prime. That calculation is easy, even for numbers with thousands of bits.
? `cat devices.txt`. Copy both n into the RSA Bench, tab **Shared prime**.
? The method is more than 2000 years old and comes from Euclid. It needs only a few lines.
? They share **1000003**. Both keys must be replaced, and the maker must be told.
~ if rsa.gcd == 1: These two do not share anything. Did you copy both numbers completely?
# Repair the rest
## insecure > Nobody checks the other side
"Will fix later (2021)". With `-k`, curl accepts every certificate, also the one of an attacker. This script fetches the list of users, so a false answer creates false users. The certificate error had a simple reason: the authority is our own.
? Look at `scripts/sync.sh`. `-k` must go. But without it, curl does not know the Harbourline authority.
? Tell curl which authority it may trust, with `--cacert ca.crt`.
? The line becomes `curl --cacert ca.crt -s -o users.json https://ldap.harbourline.lab/users.json`. Then run it: `bash scripts/sync.sh`.
! sed -i 's/curl -k /curl --cacert ca.crt /' scripts/sync.sh
! bash scripts/sync.sh
~ if has(/home/learner/review/scripts/sync.sh, /--cacert/) && !has(/home/learner/review/scripts/sync.sh, /^[^#\n]*curl -k/m): Good. Now run the script, to prove that it works: `bash scripts/sync.sh`.
~ if !has(/home/learner/review/scripts/sync.sh, /^[^#\n]*curl [^\n]*-k/m) && !has(/home/learner/review/scripts/sync.sh, /--cacert/): Without `-k`, curl refuses, because it does not know our authority. Add `--cacert ca.crt`.
## leak > A private key in the wrong place
Everything under `www` is delivered to anybody who asks. Backups that somebody "quickly" put there are a classic. Every private key has the same first line, so you can search for it.
? Search for the words that stand at the start of each private key.
? `grep -rl "PRIVATE KEY" www`. The option `-l` prints only the names of the files.
? It is **www/backup/site.key**.
! grep -rl "PRIVATE KEY" www
~ ans ca.crt: That is a certificate, which is public. You look for a private key.
## rotate > A private key in the wrong place
It lay there for more than a year. Nobody knows who has a copy. Moving it to a better place would not help: this key is burnt. Make a new one, outside of `www`.
? First `rm www/backup/site.key`, and `mkdir private`.
? Then a new key on P-256, as in lab 11, with `-out private/site.key`.
? `openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out private/site.key`. openssl makes the file readable only for you.
! rm www/backup/site.key
! mkdir -p private
! openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out private/site.key
~ if leakedkey(/home/learner/review/private/site.key): That is the old key in a new place. Whoever copied it still has it. Make a new one.
~ if key(/home/learner/review/private/site.key, ec, P-256) && exists(/home/learner/review/www/backup/site.key): The new key is there. The old one is still online. Delete it.
## hash > Passwords of users
You saw in lab 5 how fast bare MD5 falls. It is one word in the settings. After the change, TideBox makes a new hash for each user at the next login. The old ones should be thrown away after some weeks.
? Open `app.conf` with `nano`. The line is `password_hash`.
? Choose a method that is slow on purpose and needs memory.
? `password_hash = argon2id`
! sed -i 's/^password_hash = md5/password_hash = argon2id/' app.conf
~ if has(/home/learner/review/app.conf, /^password_hash *= *sha/m): SHA is not broken, but it is much too fast for passwords. Take argon2id or bcrypt.
