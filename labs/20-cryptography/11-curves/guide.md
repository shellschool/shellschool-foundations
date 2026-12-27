# With your finger
## add > Adding points
On an **elliptic curve**, two points can be added. It is done with a line and a mirror. Move the points and see how the result jumps to places that you would not expect. That is the beginning of a good hiding place.
? Open the **Curve Bench**. P is orange, Q is blue, and the result is green.
? Drag P with the mouse or with your finger. The green point follows its own rules.
? Move P, and then Q.
~ if curve.moves == 1: Good. Move one of the points once more, and watch the green one.
~ if curve.tab == small: That is the next part. Go back to the tab **Adding points**.
## double > Adding points
What if P and Q are the same point? Then there is no line through two points. You take the line that only touches the curve. Doubling is the trick that makes huge multiplications fast.
? Above the curve is a button.
? Press **Double P instead**.
? The line touches the curve at P, and the green point is now 2P.
~ if curve.tab == small: The button is in the tab **Adding points**.
# In a cloud of points
## two > In whole numbers
Computers count in whole numbers, and start again after a prime, here 17. The curve becomes a cloud of points. The rule for adding stays the same, only your eye cannot follow it any more.
? Tab **A small curve**. The start point G is (5, 1).
? Press **+ G** once, so that k = 2.
? 2 × G = **(6, 3)**.
~ ans (5, 1): That is G itself, with k = 1. Add G once.
## order > Many times the same point
Go on. The orange point jumps through the cloud. At some step you come to O, the zero of this world. After that, the same points come again. This number is the **order** of G.
? Press **+ G** again and again, and watch the line "k × G".
? At k = 18 you see (5, 16), which is G mirrored. One more step.
? At k = **19**, you reach O.
~ ans 18: That is still a point: (5, 16). One more step.
~ ans 17: That is the prime. The number of steps is another one. Go on until you see O.
## riddle > Many times the same point
Now you are the attacker. You see a public key, a point. You want the private key, the number k. There is nothing to calculate. You can only try, one after the other.
? Press **Give me a riddle**. Below, it asks for a point.
? Use **+ G** and **- G** until the line "k × G" shows this point. The list of all points helps.
? It takes up to 19 tries here. On a real curve, it would be about 2^256 points.
~ if curve.riddle: The point is given at the bottom. Which k leads to it? Try from 1 on.
# Real curves
## name > Which curve is which?
The same curve has three names, because three organisations wrote standards about it. You will meet all of them in settings and error messages, so it is good to know that they mean the same thing.
? The list is long. Search in it with `grep`.
? `openssl ecparam -list_curves | grep 256`
? P-256 is **prime256v1**. In TLS, you also see secp256r1.
! openssl ecparam -list_curves | grep 256v1
~ ans secp256k1: That is the curve of Bitcoin. Look for 256v1.
~ ans secp256r1: Right, that is its third name. But which name does openssl use in its list?
## gen > The commands
Marcus gets his small key. For curves, you choose the curve and not the number of bits. The private key is a random number between 1 and the order of the curve.
? `openssl genpkey` again, this time with `-algorithm EC`.
? The curve is an option: `-pkeyopt ec_paramgen_curve:P-256`
? `openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out door.pem`
! openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out door.pem
~ if key(/home/learner/curves/door.pem, ec) && !key(/home/learner/curves/door.pem, ec, P-256): This key is on another curve. Choose P-256.
~ cmd /-algorithm EC(?!.*curve)/: openssl needs to know the curve: `-pkeyopt ec_paramgen_curve:P-256`.
~ prog openssl
## point > The commands
You know what is inside now: priv is the number k, and pub is the point. The byte 04 at the start says that x and y follow, both complete.
? `openssl pkey -in door.pem -noout -text` shows it.
? x and y have 32 bytes each, because the prime has 256 bits.
? 1 + 32 + 32 = **65**.
! openssl pkey -in door.pem -noout -text
~ ans 64: That is x and y. Count the 04 as well.
~ ans 32: That is only one half. The point has x and y.
## compare > Why something new?
Put the old and the new side by side. The RSA key here has 2048 bits, which is the minimum today, and it is still weaker than the curve with 256 bits. For a chip with little memory, this decides.
? Count the bytes of both files.
? `wc -c old-rsa.pub reader.pub`
? The RSA file has **451** bytes, the other one 178. Both hold a public key.
! wc -c old-rsa.pub reader.pub
~ ans 178: That is the key on the curve. How large is the one of RSA?
## which > Which curve is which?
Public keys all look the same from outside. Inside, each one says which kind it is. When you check the keys of a company, this is the first thing that you want to know.
? Look at each one: `openssl pkey -pubin -in box/a.pub -noout -text`. The last lines name the curve.
? Bitcoin uses secp256k1. See the table in the lesson.
? It is **c.pub**.
! for f in a b c d; do echo $f; openssl pkey -pubin -in box/$f.pub -noout -text | grep -E 'OID|CURVE|ED25519'; done
~ ans a.pub: That one is P-256, the curve of certificates and passkeys.
~ ans b.pub: That one is Ed25519, for signatures.
~ ans d.pub: That one is P-384.
~ cmd /openssl pkey -in box/: These are public keys, so add `-pubin`.
# Use them
## ecdh > The key exchange again
The door and the reader need a common secret. It is the exchange from the last lab, but on P-256. Your number times their point gives the same as their number times your point.
? `openssl pkeyutl -derive`, with your private key and the public key of the reader.
? `-inkey door.pem -peerkey reader.pub`
? `openssl pkeyutl -derive -inkey door.pem -peerkey reader.pub -out door.bin`
! openssl pkeyutl -derive -inkey door.pem -peerkey reader.pub -out door.bin
~ if exists(/home/learner/curves/door.bin): The secret does not fit. Is the peer `reader.pub`, and is `door.pem` the key that you have now?
## mix > The key exchange again
Two points on different curves cannot be added, just as you cannot add metres and minutes. Good software checks this. Software that forgot it has lost its private keys.
? Take the public key `box/d.pub` as the peer. It is on P-384.
? `openssl pkeyutl -derive -inkey door.pem -peerkey box/d.pub`
? The error says: mismatching domain parameters. The domain parameters are the curve and G.
! openssl pkeyutl -derive -inkey door.pem -peerkey box/d.pub
~ cmd /-peerkey box\/b\.pub/: That is an Ed25519 key, which cannot do a key exchange at all. Take `box/d.pub`.
## ed > Which curve is which?
**Ed25519** is made for signatures, the subject of the next lab. It is fast, its keys are tiny, and it is hard to use it wrongly. This is what `ssh-keygen` makes today when you ask for nothing special.
? The algorithm is called ED25519. No curve to choose, no size.
? `openssl genpkey -algorithm ED25519 -out sign.pem`
? Then the public half: `openssl pkey -in sign.pem -pubout -out sign.pub`.
! openssl genpkey -algorithm ED25519 -out sign.pem
! openssl pkey -in sign.pem -pubout -out sign.pub
~ if key(/home/learner/curves/sign.pem, x25519): That is X25519, for key exchange. You need ED25519.
~ if key(/home/learner/curves/sign.pem, ed25519) && !exists(/home/learner/curves/sign.pub): The private key is ready. Now take out the public half with `-pubout`.
