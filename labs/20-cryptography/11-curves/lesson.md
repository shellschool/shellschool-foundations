# Elliptic curves: small keys, same strength

## What you'll learn
- How points on a curve can be added
- Why that hides a number so well
- What the names P-256, X25519, Ed25519 and secp256k1 mean
- How to make keys on these curves

## Why something new?
RSA works, but its keys grow fast. There are clever methods to find primes, so the keys must be much longer than you would expect. For curves, no such shortcut is known.

| Strength in bits | AES | RSA | Curve |
|---|---|---|---|
| 112 | | 2048 | 224 |
| 128 | 128 | 3072 | 256 |
| 192 | 192 | 7680 | 384 |
| 256 | 256 | 15360 | 521 |

Small keys mean faster connections, less memory and less battery. That is why phones, bank cards and most web servers use curves today.

## Adding points
An **elliptic curve** is the set of all points with an equation such as y² = x³ - 3x + 4. It is not an ellipse. The name comes from an old problem about the length of an ellipse.

There is a rule for "adding" two points P and Q:

1. Draw a straight line through P and Q.
2. It meets the curve at exactly one more point.
3. Mirror that point at the horizontal axis. This is P + Q.

To double a point, use the line that touches the curve at P. If the line is vertical and meets no third point, the result is the **point at infinity**, written O. It plays the role of zero.

It looks like a game. But this strange addition follows the same rules as the normal one: (P + Q) + R is the same as P + (Q + R). So you can calculate with it.

## Many times the same point
Now take one fixed point **G** and add it to itself again and again: G, 2G, 3G, 4G and so on.

- Forwards is easy. To get 1000 × G, you do not need 1000 steps. Double, and double again: 2G, 4G, 8G, 16G. About 10 doublings and a few additions are enough. For a number with 256 bits, about 400 steps.
- Backwards is hard. If you see a point Q and know that it is k × G, nobody knows a fast way to find k.

So that is a key pair:

| | |
|---|---|
| Private key | the number k, chosen at random |
| Public key | the point Q = k × G |

## In whole numbers
Computers do not like fractions. So they use whole numbers and take the remainder after dividing by a prime p. The smooth line becomes a cloud of points, but the rules for adding are the same formulas.

The tab **A small curve** shows y² = x³ + 2x + 2 with p = 17. It has 19 points, with O. The points jump around without any visible order. That is what hides k. With 19 points you try them all. The curve P-256 has about 2^256 points.

After 19 steps you are back at O, and it starts again. This number is the **order** of G.

## The key exchange again
Diffie-Hellman works here as well. Mira has a, Priya has b. They send the points a × G and b × G. Both calculate a × b × G. This is called **ECDH**.

Both must use the same curve and the same G. A point of another curve makes no sense, and openssl refuses it: `mismatching domain parameters`.

## Which curve is which?
| Name | Also called | Used for |
|---|---|---|
| **P-256** | prime256v1, secp256r1 | TLS certificates, bank cards, passkeys. A NIST standard |
| **P-384** | secp384r1 | The same, for higher demands |
| **X25519** | Curve25519 | Key exchange, in nearly every web connection |
| **Ed25519** | | Signatures: SSH keys, software updates |
| **secp256k1** | | Bitcoin and other coins |

X25519 and Ed25519 use the same curve in two forms. They are not interchangeable: one exchanges keys, the other one signs.

Do not choose exotic curves, and never invent one. A curve can have a weakness that you do not see.

## The commands
```
openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out door.pem
openssl genpkey -algorithm ED25519 -out sign.pem
openssl pkey -in door.pem -pubout -out door.pub
openssl pkey -in door.pem -noout -text
openssl pkey -pubin -in other.pub -noout -text
openssl ecparam -list_curves
```

In the text of a P-256 key, the public part begins with `04`. This byte means: now come x and y, both complete, with 32 bytes each. The last lines show the name of the curve.

## And later?
A large quantum computer would break curves and RSA alike. It does not exist today. But somebody can record traffic now, and open it in twenty years. So since 2024, browsers and servers combine X25519 with a new method, ML-KEM. An attacker would have to break both.

## Walkthrough
1. Drag P and Q
2. Press "Double P instead"
3. A small curve, + G: 2G = (6, 3)
4. k = 19 gives O
5. Give me a riddle, then press + G and - G until it fits
6. `openssl ecparam -list_curves | grep 256v1`: prime256v1
7. `openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out door.pem`
8. `openssl pkey -in door.pem -noout -text`: 65 bytes
9. `wc -c old-rsa.pub reader.pub`: 451 against 178
10. `openssl pkey -pubin -in box/c.pub -noout -text`: secp256k1
11. `openssl pkeyutl -derive -inkey door.pem -peerkey reader.pub -out door.bin`
12. The same with `box/d.pub`: mismatching domain parameters
13. `openssl genpkey -algorithm ED25519 -out sign.pem`, then the public half

## Further reading
- [NIST SP 800-186, recommended curves](https://csrc.nist.gov/pubs/sp/800/186/final)
- [RFC 8032, Ed25519](https://www.rfc-editor.org/rfc/rfc8032)
- [SEC 2, the curves P-256 and secp256k1](https://www.secg.org/sec2-v2.pdf)
