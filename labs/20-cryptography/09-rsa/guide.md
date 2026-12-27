# A key pair by hand
## n > The mathematics, in small
Every RSA key begins with two **prime numbers**, numbers that only 1 and they themselves divide. Multiply them, and you have n, the first half of the public key. Everybody may know n. Nobody may know the two primes.
? Open the **RSA Bench** and write the numbers into the first three boxes.
? p = 61, q = 53, e = 17. The box on the left shows the public key.
? 61 × 53 = **3233**.
~ ans 3120: That is (p-1) × (q-1). n is p × q.
## d > The mathematics, in small
d is the private key. It is chosen so that it takes back what e did. To calculate it, you need the two primes. That is the whole trick: the owner knows them, and nobody else does.
? It stands in the box on the right, "only you".
? The line below shows why it fits: 17 × d leaves the remainder 1 when you divide by 3120.
? d = **2753**.
~ ans 3120: That is (p-1) × (q-1). d stands below it.
## c > The mathematics, in small
Now lock a message. In RSA, a message is a number smaller than n. The sender needs only n and e, both public. So a complete stranger can do it.
? Look at the box "Encrypt with the public key".
? Write 65 as the message.
? 65^17 mod 3233 = **2790**.
~ ans 65: That is the message. Look at the result c below it.
~ ans 2753: That is the private key d. Look at the box "Encrypt with the public key".
## back > The mathematics, in small
And the other direction, with d. The sender who locked the message cannot open it again, because the sender does not know d. Only the owner can.
? Use the box "Decrypt with the private key".
? Write 2183 as the secret number c. The key must still be 61, 53 and 17.
? It was **1234**.
~ ans 2183: That is the secret number. What comes out after the decryption?
# Break a small one
## factor > How to break it
Somebody was proud of his small key. His n is public, as it has to be. If you find the two primes in it, you know everything that he knows. Try to divide by 2, 3, 5, 7 and so on. That is what the tool does.
? `cat tiny.txt` in the terminal shows his n. Then go to the tab **Find the primes**.
? Write 2021027 into the box, and press the button.
? 2021027 = 1009 × 2003, so the smaller one is **1009**.
! cat tiny.txt
~ ans 2003: That is the larger one.
## read > How to break it
Now you can do the same steps as the owner did when he made the key. You get the same d. For RSA, there is no difference between you and him any more. That is why 2048 bits are the minimum.
? Go back to the tab **Make a key**, and use the two primes and his e.
? p = 1009, q = 2003, e = 17. Then decrypt his c.
? 1402548 becomes **1984**.
~ if rsa.n == 2021027 && rsa.e != 17: His e is 17.
~ if rsa.n == 2021027: The key is right. Now write c = 1402548 into the box for decryption.
# Real keys
## gen > Real keys with openssl
A real key uses primes with hundreds of digits. The dots on the screen are the search: the computer tries random numbers until it has found two primes. Nobody in the world will ever find the same ones.
? The command is `openssl genpkey`. It needs the kind of key, the size and a file.
? `-algorithm RSA`, `-pkeyopt rsa_keygen_bits:3072`, `-out mine.pem`
? `openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out mine.pem`
! openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out mine.pem
~ if key(/home/learner/rsa/mine.pem, rsa) && !key(/home/learner/rsa/mine.pem, rsa, 3072): The key has fewer than 3072 bits. Set the size with `-pkeyopt rsa_keygen_bits:3072`.
~ prog openssl
## pub > Real keys with openssl
The private key file contains both halves. To give the public half to others, take it out into its own file. Look at the first line of both files. It tells you which one you may send.
? `openssl pkey` reads a key. One option makes it write the public part.
? The option is `-pubout`.
? `openssl pkey -in mine.pem -pubout -out mine.pub`
! openssl pkey -in mine.pem -pubout -out mine.pub
~ if has(/home/learner/rsa/mine.pub, /PRIVATE KEY/): Careful! This file holds the private key, only under a harmless name. Add `-pubout`.
## exp > Real keys with openssl
The same parts as in your small key are in here: n is called modulus, then come both exponents and the primes. Only the numbers are longer. Nearly all keys in the world have the same public exponent.
? `openssl pkey` can print a key as text. `-noout` leaves the PEM part away.
? `openssl pkey -in mine.pem -noout -text | grep -i exponent`
? publicExponent: **65537**.
! openssl pkey -in mine.pem -noout -text | grep publicExponent
~ ans 17: That was the small key. Look at the text of `mine.pem`.
## open > Encrypt with a public key
Somebody has used your public key. You are the only person who can read this. You need the private key and the same padding as the sender. **OAEP** is the modern one.
? The command is `openssl pkeyutl -decrypt`. It needs `-inkey me.pem` and `-in for-me.enc`.
? The padding needs two more options: `-pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256`.
? With all of them in one line, you read that the code is **4471**.
! openssl pkeyutl -decrypt -inkey me.pem -in for-me.enc -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256
~ cmd /-inkey mine\.pem.*for-me/: That is your new key. The message was locked with the old one, `me.pem`.
~ cmd /-decrypt (?!.*oaep)/: Without the right padding, you get an error or rubbish. Add both `-pkeyopt` options.
~ cmd /-decrypt .*oaep(?!.*sha256)/: Nearly. The hash must fit too: `-pkeyopt rsa_oaep_md:sha256`.
# Send something to Miso
## enc > Encrypt with a public key
Now you are the sender. You have never talked about a password with Miso, and you do not have to. Her public key is enough. After this command, not even you can open the result.
? The option is `-encrypt`. The key is `miso.pub`, and openssl must know that it is a public one.
? `-pubin -inkey miso.pub`, and the same padding options as before.
? `openssl pkeyutl -encrypt -pubin -inkey miso.pub -in reply.txt -out reply.enc -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256`
! openssl pkeyutl -encrypt -pubin -inkey miso.pub -in reply.txt -out reply.enc -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256
~ if made(/home/learner/rsa/reply.enc, kind, rsa) && !made(/home/learner/rsa/reply.enc, pad, oaep): It is encrypted, but with the old padding. Add `-pkeyopt rsa_padding_mode:oaep`.
~ if made(/home/learner/rsa/reply.enc, kind, rsa) && !made(/home/learner/rsa/reply.enc, for, /home/learner/rsa/miso.pub): You used another key. Then Miso cannot open it. Take `miso.pub`.
~ cmd /-encrypt (?!.*-pubin).*miso\.pub/: openssl looks for a private key in this file. Tell it with `-pubin` that it is a public one.
## big > Too small for a file
The manifest has about 400 bytes. That is nothing for AES, but too much for RSA. Try it, and read the error. You will meet this message again when you help somebody.
? The same command, with `manifest.csv`.
? `openssl pkeyutl -encrypt -pubin -inkey miso.pub -in manifest.csv -out manifest.enc -pkeyopt rsa_padding_mode:oaep`
? The important words are "data too large for key size".
! openssl pkeyutl -encrypt -pubin -inkey miso.pub -in manifest.csv -out manifest.enc -pkeyopt rsa_padding_mode:oaep
~ cmd /-encrypt (?!.*-pubin).*manifest/: First tell openssl that this is a public key, with `-pubin`.
~ if made(/home/learner/rsa/manifest.enc, kind, enc): That was AES, which has no such limit. Try it with `openssl pkeyutl -encrypt`.
## hybrid > Hybrid: the best of both
So let each one do what it is good at. AES locks the big file with a random password. RSA locks the small password for Miso. You send both files. This is how nearly all encryption in the world works.
? Three commands: make `session.key`, lock the manifest with it, lock `session.key` with RSA.
? The first two: `openssl rand -hex 32 > session.key`, then `openssl enc -aes-256-cbc -pbkdf2 -in manifest.csv -out manifest.enc -pass file:session.key`.
? The third: `openssl pkeyutl -encrypt -pubin -inkey miso.pub -in session.key -out session.enc -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256`
! openssl rand -hex 32 > session.key
! openssl enc -aes-256-cbc -pbkdf2 -in manifest.csv -out manifest.enc -pass file:session.key
! openssl pkeyutl -encrypt -pubin -inkey miso.pub -in session.key -out session.enc -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256
~ if made(/home/learner/rsa/session.enc, kind, rsa) && !made(/home/learner/rsa/session.enc, plain, /home/learner/rsa/session.key): `session.key` has changed since you locked it. Do the steps again, in the right order.
~ if made(/home/learner/rsa/manifest.enc, kind, enc) && !exists(/home/learner/rsa/session.enc): The file is locked. Now lock `session.key` with Miso's public key.
~ if exists(/home/learner/rsa/session.key) && !made(/home/learner/rsa/manifest.enc, kind, enc): The password is there. Now lock the manifest, with `-pass file:session.key`.
## parcel > Hybrid: the best of both
The same from the other side. You get two files and one private key. First the small one gives you the password, then the password opens the letter.
? Decrypt `parcel/key.enc` with `me.pem`, as you did with `for-me.enc`, and save the result with `-out parcel.key`.
? Then `openssl enc -d -aes-256-cbc -pbkdf2 -in parcel/letter.enc -pass file:parcel.key`.
? The party is in the old **lighthouse**.
! openssl pkeyutl -decrypt -inkey me.pem -in parcel/key.enc -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 -out parcel.key
! openssl enc -d -aes-256-cbc -pbkdf2 -in parcel/letter.enc -pass file:parcel.key
~ ans 5 december: That is the day. Where is it?
