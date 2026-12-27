# In small
## paint > With colours
Two people make a common secret, and everybody may watch. With paint you can see why it works: mixing is easy, and taking apart is impossible. Remember who sees which colour.
? Open the **Key Exchange**. Move both sliders to the colours that you like.
? Press **Send the mixed colours**. Compare the last circle of Mary with the last circle of Paige.
? Both have the same colour. The listener, in the middle, mixes what he has and gets another one.
~ if app(dhbench) && !dh.paint: Choose the colours, then press **Send the mixed colours**.
## a > With numbers
Now the same with numbers, so that a computer can do it. The common colour becomes p and g. "Mixing" becomes a power and a remainder. The secret stays at home, only the result is sent.
? Tab **Numbers**. Write p = 23, g = 5, a = 6 and b = 15.
? The box of Mary says what she sends. Or calculate it: `echo $((5**6 % 23))`.
? 5^6 = 15625, and the remainder after dividing by 23 is **8**.
~ ans 19: That is what Paige sends.
~ ans 6: That is her secret, which she never sends.
## s > With numbers
Each one takes the number that arrived, and uses the own secret on it. Mary calculates 19^6, Paige 8^15. Two different ways, one result.
? Look at the line "secret" in both boxes. They must be equal.
? 19^6 mod 23
? Both have the secret **2**.
~ ans 8: That is what Mary sends. Which number do both have at the end?
## eve > With numbers
Now change sides. You know p, g and both numbers that were sent. You try 1, 2, 3 and so on as the secret of Mary. With such small numbers, it takes six tries.
? The red button does it for you.
? Keep p = 23, and press **Be the listener: try every a**.
? It finds the 6, and with it the shared secret.
~ if dh.eve != 23 && dh.eve > 1: Broken, but with another prime. Set p to 23.
## long > With numbers
Same method, longer numbers. The sender's work hardly grows. The attacker's work explodes. A real p has more than 600 digits, and this one has only 13.
? Press **Use a longer prime**. Then write 876543210987 as the secret of Mary.
? Press the red button again, and wait. It gives up after 10 seconds.
? After 10 seconds you read how far it came. Compare the number of tries with the secret.
~ if dh.eve == 1000000000039: The secret was too small and was found quickly. Take 876543210987.
## mitm > Somebody in the middle
The listener lost. But what if somebody can swap the numbers? **Mallory** talks to both sides and pretends to be the other one. The mathematics works perfectly, only with the wrong person.
? Tab **In the middle**, button **Put Mallory in the middle**. Look at the three secrets.
? Then press **Compare the fingerprints**.
? The fingerprints are different, so the two notice it. Without this check, nobody would.
~ if dh.mitm: Mallory is there. How can the two find out? Use the other button.
# With real keys
## key > Real keys with X25519
**X25519** is what your browser and your phone use. The private key is 32 random bytes, and it must never leave this computer.
? You know `openssl genpkey` from the last lab. Only the algorithm changes.
? `-algorithm X25519`. It needs no size, because there is only one.
? `openssl genpkey -algorithm X25519 -out my.pem`
! openssl genpkey -algorithm X25519 -out my.pem
~ if key(/home/learner/exchange/my.pem, ed25519): That is Ed25519, the sister for signatures. For a key exchange, you need X25519.
~ if key(/home/learner/exchange/my.pem, rsa): That is an RSA key. Use `-algorithm X25519`.
~ prog openssl
## pub > Real keys with X25519
The public half is the "mixed colour". You can send it over any line. Everybody may see it.
? The same command as for RSA.
? `openssl pkey`, with `-in`, `-pubout` and `-out`
? `openssl pkey -in my.pem -pubout -out my.pub`
! openssl pkey -in my.pem -pubout -out my.pub
~ if has(/home/learner/exchange/my.pub, /PRIVATE/): This is the private key again. Add `-pubout`.
## derive > Real keys with X25519
Now the last step. Your private key and her public key together give the secret. At the same time, Paige does it with her private key and your public one.
? The command is `openssl pkeyutl -derive`. It needs your key and the key of the peer, which means the other side.
? `-inkey my.pem -peerkey paige.pub`
? `openssl pkeyutl -derive -inkey my.pem -peerkey paige.pub -out shared.bin`
! openssl pkeyutl -derive -inkey my.pem -peerkey paige.pub -out shared.bin
~ cmd /-derive .*-peerkey my\.pub/: The peer is the other side. Take `-peerkey paige.pub`.
~ if exists(/home/learner/exchange/shared.bin): The file is there, but it does not fit your key and Paige's. If you made a new key, derive again.
## size > Real keys with X25519
Compare it with RSA, where a key has 384 bytes and one step can carry less than that. Here, everything has the same small size: private key, public key and secret.
? Look at the size of the file.
? `ls -l shared.bin`, or `wc -c shared.bin`
? **32** bytes, which are 256 bits.
! wc -c shared.bin
~ ans 256: These are the bits. How many bytes?
## both > Real keys with X25519
Do not believe it, test it. In `depot` you have the keys of both ends, which would never happen in real life. Calculate the secret once from each side.
? Go to `depot`. The north takes its own `north.pem` and the `south.pub` of the other side.
? `openssl pkeyutl -derive -inkey north.pem -peerkey south.pub -out north.bin`, and then the same with north and south swapped.
? Then `cmp north.bin south.bin`. No output means that they are equal.
! cd depot
! openssl pkeyutl -derive -inkey north.pem -peerkey south.pub -out north.bin
! openssl pkeyutl -derive -inkey south.pem -peerkey north.pub -out south.bin
! cmp north.bin south.bin
! cd ..
~ if samefile(/home/learner/exchange/depot/north.bin, /home/learner/exchange/depot/south.bin): They are equal. Is each one made from the own private key and the public key of the other side?
~ cmd /-inkey north\.pem -peerkey north\.pub/: That is one side talking to itself. The peer is the other one.
## kdf > From a secret to a key
The secret is a point on a curve, not an evenly random number. **HKDF** makes a clean key of it. The info text is mixed in, so that the same secret gives another key for another purpose.
? The whole command is in the lesson. It reads your `shared.bin` as hex.
? Take the info text `depot-line`, and put `> session.key` at the end.
? `openssl kdf -keylen 32 -kdfopt digest:SHA256 -kdfopt hexkey:$(xxd -p -c64 shared.bin) -kdfopt info:depot-line HKDF > session.key`
! openssl kdf -keylen 32 -kdfopt digest:SHA256 -kdfopt hexkey:$(xxd -p -c64 shared.bin) -kdfopt info:depot-line HKDF > session.key
~ cmd /openssl kdf (?!.*HKDF)/: The name of the function comes at the very end: `HKDF`.
~ if exists(/home/learner/exchange/session.key): The key does not fit. Check the length 32, the digest SHA256, and the info text `depot-line`.
# Who is it?
## real > Somebody in the middle
Two public keys came by email, and both say "Mary". One of them could be from Mallory. The card is different: Mary gave it to you by hand. A **fingerprint** is short enough for paper, and still it belongs to only one key.
? Calculate the fingerprint of each key. The command is in the lesson, under "Somebody in the middle".
? `openssl pkey -pubin -in mary/mary-1.pub -outform DER | sha256sum`, and the same for mary-2.pub. Compare with `cat mary/card.txt`.
? The card fits **mary-2.pub**. Throw the other one away, and tell Mary about it.
! cat mary/card.txt; for n in 1 2; do openssl pkey -pubin -in mary/mary-$n.pub -outform DER | sha256sum; done
~ ans mary-1.pub: Compare every character with the card. This one is different.
~ cmd /^sha256sum mary\/mary/: That is the hash of the text file with its first and last line. The card has the hash of the key itself, so use `-outform DER`.
