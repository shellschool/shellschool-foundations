# Elliptic curves: small keys, same strength

Add points on a curve with your finger, hide a number in a cloud of points, and choose the right curve for a real key.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/20-cryptography/11-curves) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## With your finger

### 1. Curve Bench: drag the points P and Q along the curve, and watch where P+Q goes

On an **elliptic curve**, two points can be added. It is done with a line and a mirror. Move the points and see how the result jumps to places that you would not expect. That is the beginning of a good hiding place.

- Move P, and then Q.

### 2. Now add P to itself

What if P and Q are the same point? Then there is no line through two points. You take the line that only touches the curve. Doubling is the trick that makes huge multiplications fast.

- The line touches the curve at P, and the green point is now 2P.

## In a cloud of points

### 3. Tab **A small curve**: which point is 2 × G? Write it like (5, 1)

Computers count in whole numbers, and start again after a prime, here 17. The curve becomes a cloud of points. The rule for adding stays the same, only your eye cannot follow it any more.

- Tab **A small curve**. The start point G is (5, 1).
- Press **+ G** once, so that k = 2.

**Answer:** `(6, 3)`

### 4. Go on adding G. At which k do you arrive at O, the point at infinity?

Go on. The orange point jumps through the cloud. At some step you come to O, the zero of this world. After that, the same points come again. This number is the **order** of G.

- Press **+ G** again and again, and watch the line "k × G".
- At k = 18 you see (5, 16), which is G mirrored. One more step.

**Answer:** `19`

### 5. Press **Give me a riddle**, and find the k that belongs to the point

Now you are the attacker. You see a public key, a point. You want the private key, the number k. There is nothing to calculate. You can only try, one after the other.

- It takes up to 19 tries here.
- On a real curve, it would be about 2^256 points.

## Real curves

### 6. openssl calls the curve P-256 by another name. Which one, in `openssl ecparam -list_curves`?

The same curve has three names, because three organisations wrote standards about it. You will meet all of them in settings and error messages, so it is good to know that they mean the same thing.

- The list is long. Search in it with `grep`.
- `openssl ecparam -list_curves | grep 256`

**Answer:** `prime256v1`

### 7. Make a private key on the curve P-256, in `door.pem`

Martin gets his small key. For curves, you choose the curve and not the number of bits. The private key is a random number between 1 and the order of the curve.

```
openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out door.pem
```

### 8. Show your key as text. The public key is a point, written after the byte 04. How many bytes has it, with the 04?

You know what is inside now: priv is the number k, and pub is the point. The byte 04 at the start says that x and y follow, both complete.

- `openssl pkey -in door.pem -noout -text` shows it.
- x and y have 32 bytes each, because the prime has 256 bits.

**Answer:** `65`

### 9. Compare the public keys `old-rsa.pub` and `reader.pub`. How many bytes does the file of the RSA key have?

Put the old and the new side by side. The RSA key here has 2048 bits, which is the minimum today, and it is still weaker than the curve with 256 bits. For a chip with little memory, this decides.

- Count the bytes of both files.
- `wc -c old-rsa.pub reader.pub`

**Answer:** `451`

### 10. Four public keys in `box`. One is on the curve that Bitcoin uses. Which file?

Public keys all look the same from outside. Inside, each one says which kind it is. When you check the keys of a company, this is the first thing that you want to know.

- Look at each one: `openssl pkey -pubin -in box/a.pub -noout -text`. The last lines name the curve.
- Bitcoin uses secp256k1. See the table in the lesson.

**Answer:** `c.pub`

## Use them

### 11. Do a key exchange between your door and the reader: `door.pem` with `reader.pub`. Save the secret in `door.bin`

The door and the reader need a common secret. It is the exchange from the last lab, but on P-256. Your number times their point gives the same as their number times your point.

```
openssl pkeyutl -derive -inkey door.pem -peerkey reader.pub -out door.bin
```

### 12. Now try it with `box/d.pub`, which is on another curve. Read the error

Two points on different curves cannot be added, just as you cannot add metres and minutes. Good software checks this. Software that forgot it has lost its private keys.

```
openssl pkeyutl -derive -inkey door.pem -peerkey box/d.pub
```

### 13. Make a key for signatures: Ed25519, in `sign.pem`, with its public half in `sign.pub`

**Ed25519** is made for signatures, the subject of the next lab. It is fast, its keys are tiny, and it is hard to use it wrongly. This is what `ssh-keygen` makes today when you ask for nothing special.

```
openssl genpkey -algorithm ED25519 -out sign.pem
openssl pkey -in sign.pem -pubout -out sign.pub
```
