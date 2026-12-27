# Messages that nobody can change

See why a hash is not enough against an attacker, and protect orders, webhooks and login tokens with HMAC.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/20-cryptography/06-mac) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Why a hash is not enough

### 1. Check the orders with the checksums in `orders/SHA256SUMS`. Do they fit?

Martin trusts the checksums. Look at them yourself. Everything fits. That proves only one thing: the list belongs to these files. It does not prove that nobody touched **both**.

```
cd orders
sha256sum -c SHA256SUMS
cd ..
```

### 2. Hash Viewer, tab **With a key**: play the attacker, and change the message on the way

Now sit in the attacker's chair. You can read the message, change it, and calculate every hash in the world. The one thing that you do not have is the key.

- As soon as the text is different, the green box shows why the HMAC protects and the plain hash does not.

## Tags for the orders

### 3. Calculate the HMAC-SHA256 of `orders/order-1.txt`. The key is in `orders/key.txt`. First 8 characters?

**HMAC** mixes the key into the hash. The result is called a tag. Only somebody with the key can calculate it, and only somebody with the key can check it.

- The command is `openssl dgst -sha256`, with an option for the key.
- The option is `-hmac`. `"$(cat orders/key.txt)"` puts the content of the key file there.

**Answer:** `f392ee88`

### 4. `orders/tags.txt` has the right tags. Which of the three orders was changed?

Lily kept the tags from the day when the orders were written. The attacker could not make new ones. So now you see what the checksums did not tell you.

- Calculate the tag for each order, and look for it in `orders/tags.txt`.
- You can give several files at once: `openssl dgst -sha256 -hmac "$(cat orders/key.txt)" orders/order-?.txt`.

**Answer:** `order-3.txt`

### 5. Protect the new order. Write the HMAC of `orders/order-4.txt` into `orders/order-4.tag`, with the same key

Order 4 is waiting. Give it a tag, so that nobody can change it on the way to the crane. In real life, the program does this for every message.

```
openssl dgst -sha256 -hmac "$(cat orders/key.txt)" orders/order-4.txt > orders/order-4.tag
```

## Messages from the internet

### 6. The payment service sent three messages to `hook`. Which one is genuine?

The address of a **webhook** is public. Anybody can send "invoice paid" to it. The payment service and Harbourline share a secret, and each real message has a tag. Without this check, everybody could pay with a lie.

- The headers are in `hook/headers.txt`, the secret is in `hook/secret.txt`.
- Calculate the HMAC of all three bodies: `openssl dgst -sha256 -hmac "$(cat hook/secret.txt)" hook/*.json`.

**Answer:** `b.json`

### 7. In `hook/requests.log`, every tag is right. Still, one event was sent a second time by somebody else. Which event?

The tag check says OK in each line, and it is right. Every message was really written by the payment service. But one of them was recorded and sent again. That is a **replay attack**, and no tag can see it.

- Every event has its own number, and should come only once.
- Take the second column, sort it, and show what comes twice.

**Answer:** `evt_7703`

### 8. Two login tokens in `tokens`. For one of them, the signature does not fit. Which file is forged?

In lab 1, you read such a token. Now you check it, as the server has to do. The third part must be the HMAC of the first two parts. If somebody changed the content, it does not fit.

- The long command is in the lesson, under "Login tokens". Use it for both files.
- Read the third part with `cut -d. -f3 tokens/token-a.txt`, and compare it with your result.

**Answer:** `token-b.txt`

### 9. Which role did the forger want?

Reading works without a key, as you know. So you can see what the forger had in mind. A server that only reads the token and forgets to check the signature would believe it.

- The content is the second part.
- `cut -d. -f2 tokens/token-b.txt | base64 -d`

**Answer:** `admin`

## A good key

### 10. The gate uses HMAC too, but its key is a word from `gate/words.txt`. Find the key

HMAC is only as strong as its key. Whoever sees one message with its tag can try keys at home, and nobody notices. A word is found as fast as a password. Do it with the ten words that the last admin liked.

- A loop takes one word after the other: `for k in $(cat gate/words.txt); do ...; done`.
- In the loop, calculate the HMAC with `$k`, and let `grep -q $(cat gate/tag.txt)` compare. If it fits, print `$k`.

**Answer:** `compass`

### 11. Make a proper key for the gate: 32 random bytes in hex, in `gate/new.key`. Only you may read the file

A key does not have to be remembered, so it does not have to be a word. Take 32 random bytes. And keep other users out of the file. You know both steps from earlier labs.

```
openssl rand -hex 32 > gate/new.key
chmod 600 gate/new.key
```

### 12. Write the tag of `gate/message.txt` with the new key into `gate/new.tag`

Change the lock. With the new key, all old tags are worthless, and the word from the list opens nothing any more. This is called **key rotation**. In real systems it is planned, so that it does not hurt when it is urgent.

```
openssl dgst -sha256 -hmac "$(cat gate/new.key)" gate/message.txt > gate/new.tag
```
