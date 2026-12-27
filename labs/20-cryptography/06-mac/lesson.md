# Messages that nobody can change

## What you'll learn
- Why a hash does not protect a message against people
- How a MAC solves this with a shared key
- How to check webhooks and signed tokens by hand
- What a MAC does not protect against

## A hash is not enough
In lab 4, you found a changed file with a list of checksums. That worked, because the attacker forgot the list. A clever attacker does not.

1. They change the order.
2. They calculate the new hash. It needs no secret.
3. They put the new hash into the list.

Now everything fits, and nobody notices. A hash finds **accidents**. Against **people**, you need something that they cannot calculate.

## With a key
A **MAC**, a message authentication code, is like a hash with a secret key in it. Sender and receiver know the key. The result is called **tag**.

1. The sender calculates the tag from key and message, and sends both message and tag.
2. The receiver calculates the tag again, with the same key.
3. If both are equal, nobody changed the message, and it comes from somebody who has the key.

The usual MAC is **HMAC**, built from a hash function: HMAC-SHA256. It is used in TLS, in SSH, in cloud APIs and in login tokens.

| | Hash | MAC | Signature (lab 12) |
|---|---|---|---|
| Key | none | one, shared by both sides | a pair, private and public |
| Finds accidents | yes | yes | yes |
| Stops attackers | no | yes | yes |
| Proves to others who wrote it | no | no, both could have | yes |

A MAC hides nothing. The message stays readable.

## HMAC in the terminal
```
openssl dgst -sha256 -hmac "the-key" message.txt
openssl dgst -sha256 -hmac "$(cat key.txt)" message.txt
```
The second line reads the key from a file. The shell removes the new line at the end, which is what you want here.

| Option | Does |
|---|---|
| `-r` | Prints the tag first, like sha256sum |
| `-binary` | Prints raw bytes, to send them on to `base64` |
| `-out file` | Writes the result into a file |

A key on the command line can be seen by other users in the list of processes, and it stays in the history. That is fine for a test like this. Programs give the key directly to a library.

Why not `sha256(key + message)`? With SHA-256, somebody who knows the tag of a message can calculate the tag of a longer one, without the key. This is called a **length extension attack**. HMAC hashes twice, in a way that prevents it. So use HMAC, and do not invent your own.

## Webhooks
A **webhook** is a message that one server sends to another one when something happens: "invoice 2291 was paid". The address of the receiver is on the open internet, so everybody can send something to it. How does the receiver know that a message is real?

The sender adds a header with the HMAC of the body:

```
X-Signature-256: sha256=5f1c...
```

The receiver calculates the HMAC over the exact bytes of the body, and compares. One space more, and the tag is another one.

## Login tokens
You know the JWT from lab 1. Its third part is a tag over the first two parts, with the dot between them. With the method `HS256`, it is an HMAC-SHA256 in base64url.

```
printf %s "$(cut -d. -f1,2 token.txt)" | openssl dgst -sha256 -hmac "$(cat jwt.key)" -binary | base64 | tr '+/' '-_' | tr -d '='
```

Read it from left to right: take the first two parts, calculate the HMAC as raw bytes, write them in Base64, and turn that into the alphabet for the web. The result must be equal to the third part.

A user can change "guest" to "admin" in the token. But then the signature does not fit, and the server must refuse it. Servers that forget to check are a well-known kind of hole.

## The same message again
A right tag says: this message is real. It does not say: this message is **new**. An attacker can record a real message, "pay 100 to Zoe", and send it again ten times. That is a **replay attack**.

The cure is in the message itself. Add a time and a unique number. The receiver refuses messages that are older than a few minutes, and numbers that it has seen before. Both must be covered by the tag.

## The key
An attacker who has one message and its tag can guess keys at home: calculate, compare, next. If the key is a word, it falls like a password. So:

- 32 random bytes: `openssl rand -hex 32`
- readable only for the service: `chmod 600`
- not in the source code, and a different key for each partner
- replace it at once if it leaks

## Compare without a hint
Programs do not compare two tags with `==`. A normal comparison stops at the first wrong byte, so the time that it takes tells an attacker how many bytes were right. This is a **timing attack**. Libraries have a comparison that always takes the same time, for example `hmac.compare_digest` in Python.

## Walkthrough
1. `cd orders`, `sha256sum -c SHA256SUMS`: all OK, and that is the problem
2. Hash Viewer, With a key: change the text in the lower box
3. `openssl dgst -sha256 -hmac "$(cat orders/key.txt)" orders/order-1.txt`
4. The same for order-2 and order-3, compare with tags.txt: order-3 does not fit
5. The same for order-4, with `> orders/order-4.tag`
6. HMAC of the three bodies with `hook/secret.txt`: only b.json fits
7. `cut -d' ' -f2 hook/requests.log | sort | uniq -d`: evt_7703
8. Calculate the third part of both tokens: token-b.txt is forged
9. `cut -d. -f2 tokens/token-b.txt | base64 -d`: admin
10. Try every word as a key: compass
11. `openssl rand -hex 32 > gate/new.key`, `chmod 600 gate/new.key`
12. `openssl dgst -sha256 -hmac "$(cat gate/new.key)" gate/message.txt > gate/new.tag`

## Further reading
- [RFC 2104, HMAC](https://www.rfc-editor.org/rfc/rfc2104)
- [FIPS 198-1, The Keyed-Hash Message Authentication Code](https://csrc.nist.gov/pubs/fips/198-1/final)
- [RFC 8725, best practices for JWT](https://www.rfc-editor.org/rfc/rfc8725)
