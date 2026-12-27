# A shared secret, made in public

Agree on a secret while everybody listens, first with colours, then with numbers, then with real keys, and catch the one in the middle.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/20-cryptography/10-key-exchange) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## In small

### 1. Key Exchange, tab **Colours**: choose two secret colours and send the mixed ones. Look at what the listener gets

Two people make a common secret, and everybody may watch. With paint you can see why it works: mixing is easy, and taking apart is impossible. Remember who sees which colour.

- Both have the same colour.
- The listener, in the middle, mixes what he has and gets another one.

### 2. Tab **Numbers**: p = 23, g = 5. The secret of Mary is 6, the secret of Paige is 15. Which number does Mary send?

Now the same with numbers, so that a computer can do it. The common colour becomes p and g. "Mixing" becomes a power and a remainder. The secret stays at home, only the result is sent.

- Tab **Numbers**. Write p = 23, g = 5, a = 6 and b = 15.
- The box of Mary says what she sends. Or calculate it: `echo $((5**6 % 23))`.

**Answer:** `8`

### 3. Which secret do both of them have in the end?

Each one takes the number that arrived, and uses the own secret on it. Mary calculates 19^6, Paige 8^15. Two different ways, one result.

- Look at the line "secret" in both boxes. They must be equal.
- 19^6 mod 23

**Answer:** `2`

### 4. Be the listener. Break this small exchange by trying every number

Now change sides. You know p, g and both numbers that were sent. You try 1, 2, 3 and so on as the secret of Mary. With such small numbers, it takes six tries.

- It finds the 6, and with it the shared secret.

### 5. Now use the longer prime, and give Mary the secret 876543210987. Attack again, until the computer gives up

Same method, longer numbers. The sender's work hardly grows. The attacker's work explodes. A real p has more than 600 digits, and this one has only 13.

- After 10 seconds you read how far it came.
- Compare the number of tries with the secret.

### 6. Tab **In the middle**: put Mallory between the two. Then let them compare fingerprints

The listener lost. But what if somebody can swap the numbers? **Mallory** talks to both sides and pretends to be the other one. The mathematics works perfectly, only with the wrong person.

- The fingerprints are different, so the two notice it.
- Without this check, nobody would.

## With real keys

### 7. Now a real one. Make a private key for X25519 in `my.pem`

**X25519** is what your browser and your phone use. The private key is 32 random bytes, and it must never leave this computer.

```
openssl genpkey -algorithm X25519 -out my.pem
```

### 8. Take out the public half as `my.pub`. This is what you send to Paige

The public half is the "mixed colour". You can send it over any line. Everybody may see it.

```
openssl pkey -in my.pem -pubout -out my.pub
```

### 9. Paige's public half has arrived: `paige.pub`. Calculate the shared secret, and save it in `shared.bin`

Now the last step. Your private key and her public key together give the secret. At the same time, Paige does it with her private key and your public one.

```
openssl pkeyutl -derive -inkey my.pem -peerkey paige.pub -out shared.bin
```

### 10. How many bytes does this secret have?

Compare it with RSA, where a key has 384 bytes and one step can carry less than that. Here, everything has the same small size: private key, public key and secret.

- Look at the size of the file.
- `ls -l shared.bin`, or `wc -c shared.bin`

**Answer:** `32`

### 11. Prove that both sides get the same. In `depot`, calculate `north.bin` for the north and `south.bin` for the south, and compare them

Do not believe it, test it. In `depot` you have the keys of both ends, which would never happen in real life. Calculate the secret once from each side.

```
cd depot
openssl pkeyutl -derive -inkey north.pem -peerkey south.pub -out north.bin
openssl pkeyutl -derive -inkey south.pem -peerkey north.pub -out south.bin
cmp north.bin south.bin
cd ..
```

### 12. Turn `shared.bin` into a clean key of 32 bytes with HKDF. Use the info text `depot-line`, and save the output in `session.key`

The secret is a point on a curve, not an evenly random number. **HKDF** makes a clean key of it. The info text is mixed in, so that the same secret gives another key for another purpose.

```
openssl kdf -keylen 32 -kdfopt digest:SHA256 -kdfopt hexkey:$(xxd -p -c64 shared.bin) -kdfopt info:depot-line HKDF > session.key
```

## Who is it?

### 13. In `mary` are two keys that both claim to be Mary's. Which one fits the fingerprint on her card?

Two public keys came by email, and both say "Mary". One of them could be from Mallory. The card is different: Mary gave it to you by hand. A **fingerprint** is short enough for paper, and still it belongs to only one key.

- Calculate the fingerprint of each key. The command is in the lesson, under "Somebody in the middle".
- `openssl pkey -pubin -in mary/mary-1.pub -outform DER | sha256sum`, and the same for mary-2.pub. Compare with `cat mary/card.txt`.

**Answer:** `mary-2.pub`
