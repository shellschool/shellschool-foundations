# Lock and unlock a file
## enc > Encrypt a file
**Symmetric** means one key for both directions. openssl makes the key from a password. Choose any password you like, but remember it for the next tasks. It asks twice, and shows nothing while you type.
? The command is `openssl enc`. Then comes the method, `-aes-256-cbc`.
? Add `-pbkdf2`, and the two files: `-in offer.txt -out offer.enc`.
? `openssl enc -aes-256-cbc -pbkdf2 -in offer.txt -out offer.enc`
! openssl enc -aes-256-cbc -pbkdf2 -in offer.txt -out offer.enc
~ if made(/home/learner/aes/offer.enc, cipher, aes-256-cbc) && !made(/home/learner/aes/offer.enc, iter, 10000): It is encrypted, but with the old way to make a key. openssl warned you. Add `-pbkdf2`.
~ if made(/home/learner/aes/offer.enc) && !made(/home/learner/aes/offer.enc, cipher, aes-256-cbc): That was another method. Take `-aes-256-cbc`.
~ cmd /-aes-256-gcm/: `openssl enc` does not support GCM. Take `-aes-256-cbc`. The next lab shows the difference.
~ prog openssl
## salted > The start of the file
Encrypted data looks like noise, but the first bytes of this file do not. openssl leaves a note for itself there. It is not secret, and it tells every investigator which program made the file.
? Look at the beginning with `xxd`.
? `xxd offer.enc | head -1`, or `head -c 8 offer.enc`.
? It is **Salted__**. The next 8 bytes are the salt.
! xxd offer.enc | head -1
~ ans offer.enc: That is the name of the file. Which word stands at the start of its content?
~ cmd /^cat offer\.enc/: This is binary data and looks ugly in the terminal. `xxd offer.enc | head -1` shows it cleanly.
## dec > Encrypt a file
Now the other direction, with a file from last year. You need the same method, the same options and the right password. The file does not remember any of them.
? The option `-d` stands for decrypt.
? `openssl enc -d -aes-256-cbc -pbkdf2 -in old-offer.enc`. Without `-out`, you read it on the screen.
? The password is `Lantern-Pier-9`. The price was **412,000**.
! openssl enc -d -aes-256-cbc -pbkdf2 -in old-offer.enc -pass pass:Lantern-Pier-9
~ ans 538,000: That is the new offer. Open the old one.
~ cmd /^openssl enc -d (?!.*-pbkdf2).*old-offer/: The file was made with `-pbkdf2`. Without it, you get another key, and `bad decrypt`.
~ cmd /^openssl enc (?!.*-d ).*old-offer/: This encrypts it once more. Add `-d`.
## wrong > Filling up the last block
What does it look like when it goes wrong? You will see this message often in your life, so meet it now, when nothing is at stake. openssl does not know which mistake it was.
? The same command once more, but type another password.
? `openssl enc -d -aes-256-cbc -pbkdf2 -in old-offer.enc -pass pass:wrong`
? The first word of the error is `bad decrypt`. In rare cases you see only rubbish. Then try another wrong password.
! openssl enc -d -aes-256-cbc -pbkdf2 -in old-offer.enc -pass pass:wrong
! openssl enc -d -aes-256-cbc -pbkdf2 -in old-offer.enc -pass pass:wrong2
~ cmd /-pass pass:Lantern-Pier-9/: That is the right password. Try a wrong one this time.
# What the outside shows
## twice > The start of the file
Same file, same password. If the result were the same as well, an observer would know that you sent the same document again. The random **salt** prevents that.
? Encrypt it again, with another name for the output.
? `openssl enc -aes-256-cbc -pbkdf2 -in offer.txt -out offer2.enc`, with the same password.
? Then compare: `cmp offer.enc offer2.enc`. They differ from byte 9 on, where the salt begins.
! openssl enc -aes-256-cbc -pbkdf2 -in offer.txt -out offer2.enc
! cmp offer.enc offer2.enc
~ if made(/home/learner/aes/offer2.enc, plain, /home/learner/aes/offer.txt): Now compare the two files, with `cmp offer.enc offer2.enc`.
## size > Filling up the last block
AES works in blocks of 16 bytes. The last one is filled up, which is called **padding**. So the size of an encrypted file tells you nearly exactly how large the original was. Encryption hides the content, not the length.
? Encrypt `cargo.bin` as `cargo.enc`, and look at the size with `ls -l`.
? `openssl enc -aes-256-cbc -pbkdf2 -in cargo.bin -out cargo.enc`, then `ls -l cargo.enc`
? 100 is filled up to 112. With 16 bytes for the start of the file, that is **128**.
! openssl enc -aes-256-cbc -pbkdf2 -in cargo.bin -out cargo.enc
! ls -l cargo.enc
~ ans 112: That is the encrypted data alone. openssl also writes 16 bytes at the start.
~ ans 100: That is the original. Look at the size of the encrypted file.
# Inside the block
## sbox > Inside a block
Open the engine. The first of the four steps replaces each byte with the help of a table, the **S-box**. It is printed in the standard, for everybody to read. The secret is only in the key.
? Open the **AES Viewer** with the violet icon, tab S-box.
? Row 5, column 3. Or type 53 into the box.
? `53` becomes **ed**.
~ ans ca: That is `10`. You need row 5 and column 3.
## spread > Inside a block
Turn on the second block, where one single bit is different at the start. Go forwards step by step. The orange fields are the bytes that are not the same any more. Good ciphers spread every change over the whole block.
? Tab **Rounds**. Switch on "Compare with one changed bit", then press "Next step" again and again.
? After round 1, four bytes differ. Go on until it says 16 of 16.
? It happens in round **2**, at MixColumns.
~ ans 1: After round 1, only 4 bytes differ. Go on.
~ ans 10: By then, certainly. But when did it happen first?
## rounds > The idea
A longer key gives more possible keys. It also gives more rounds, so that all of the key is mixed in. The size of the block stays the same: 16 bytes.
? There is a button for a random key with 256 bits.
? The title shows "Round 1 of ..." when you go one step forwards.
? AES-256 has **14** rounds.
~ ans 10: That is AES-128. Press the button "256 bits".
## raw > From a password to a key
The viewer and openssl must agree, or one of them is wrong. Give openssl the same block and the same key. This time there is no password: `-K` takes the key itself, in hex. The block is full, so it needs no padding.
? Method `-aes-128-ecb`, key `-K 2b7e151628aed2a6abf7158809cf4f3c`, then `-nopad -in block.bin`.
? The result is raw bytes. Send it to `xxd -p`.
? `openssl enc -aes-128-ecb -K 2b7e151628aed2a6abf7158809cf4f3c -nopad -in block.bin | xxd -p` starts with **3925841d**. The last step in the viewer shows the same bytes.
! openssl enc -aes-128-ecb -K 2b7e151628aed2a6abf7158809cf4f3c -nopad -in block.bin | xxd -p
~ cmd /-aes-128-ecb (?!.*-nopad)/: Without `-nopad`, openssl adds a second block. The first one is still right.
~ cmd /-aes-128-ecb .*-k /: Small `-k` is a password. Capital `-K` is a key in hex.
# Passwords and scripts
## iter > From a password to a key
Whoever steals the file can try passwords at home. Each try must first turn the password into a key. The more work that is, the slower the attack. 10,000 repeats were a good number many years ago.
? There is an option for the number of repeats, short for iterations.
? Add `-iter 600000`, and write to `strong.enc`.
? `openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -in offer.txt -out strong.enc`
! openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -in offer.txt -out strong.enc
~ if made(/home/learner/aes/strong.enc) && !made(/home/learner/aes/strong.enc, iter, 600000): It is encrypted, but with fewer repeats. Count the zeros: `-iter 600000`.
## pass > Keep the password out of sight
A backup at night cannot ask you for a password. Many scripts then have it in plain sight. Put it into its own file, make it random, and let nobody else read it.
? Three steps: make the password file, protect it, use it.
? `openssl rand -base64 24 > secret.pass`, then `chmod 600 secret.pass`.
? `openssl enc -aes-256-cbc -pbkdf2 -in offer.txt -out auto.enc -pass file:secret.pass`
! openssl rand -base64 24 > secret.pass
! chmod 600 secret.pass
! openssl enc -aes-256-cbc -pbkdf2 -in offer.txt -out auto.enc -pass file:secret.pass
~ if exists(/home/learner/aes/secret.pass) && !mode(/home/learner/aes/secret.pass, 600): Others can still read the password file. `chmod 600 secret.pass`.
~ cmd /-pass secret\.pass/: openssl wants to know what kind of source it is: `-pass file:secret.pass`.
## gone > Keep the password out of sight
Encryption helps little when the readable file still lies beside it. But first test the way back. People have lost years of photos because they skipped this step.
? Decrypt `auto.enc` with the password file. The text must appear on the screen.
? `openssl enc -d -aes-256-cbc -pbkdf2 -in auto.enc -pass file:secret.pass`
? If you can read it, `rm offer.txt`.
! openssl enc -d -aes-256-cbc -pbkdf2 -in auto.enc -pass file:secret.pass
! rm offer.txt
~ if gone(/home/learner/aes/offer.txt): The original is gone. Now show that you can still open `auto.enc`.
