# RSA: a public key and a private one

Build a key pair with small primes, break one, and then use real RSA keys to send a file to somebody you never met.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/20-cryptography/09-rsa) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A key pair by hand

### 1. RSA Bench: make a key from the primes 61 and 53, with e = 17. What is n?

Every RSA key begins with two **prime numbers**, numbers that only 1 and they themselves divide. Multiply them, and you have n, the first half of the public key. Everybody may know n. Nobody may know the two primes.

- Open the **RSA Bench** and write the numbers into the first three boxes.
- p = 61, q = 53, e = 17. The box on the left shows the public key.

**Answer:** `3233`

### 2. And what is the private exponent d?

d is the private key. It is chosen so that it takes back what e did. To calculate it, you need the two primes. That is the whole trick: the owner knows them, and nobody else does.

- It stands in the box on the right, "only you".
- The line below shows why it fits: 17 × d leaves the remainder 1 when you divide by 3120.

**Answer:** `2753`

### 3. Encrypt the number 65 with the public key. What comes out?

Now lock a message. In RSA, a message is a number smaller than n. The sender needs only n and e, both public. So a complete stranger can do it.

- Look at the box "Encrypt with the public key".
- Write 65 as the message.

**Answer:** `2790`

### 4. Decrypt 2183 with the same key. Which number was sent?

And the other direction, with d. The sender who locked the message cannot open it again, because the sender does not know d. Only the owner can.

- Use the box "Decrypt with the private key".
- Write 2183 as the secret number c. The key must still be 61, 53 and 17.

**Answer:** `1234`

## Break a small one

### 5. `tiny.txt` holds the public key of somebody else. Find the two primes in his n. What is the smaller one?

Somebody was proud of his small key. His n is public, as it has to be. If you find the two primes in it, you know everything that he knows. Try to divide by 2, 3, 5, 7 and so on. That is what the tool does.

- `cat tiny.txt` in the terminal shows his n. Then go to the tab **Find the primes**.
- Write 2021027 into the box, and press the button.

**Answer:** `1009`

### 6. Rebuild his whole key, and read his message. Which number is it?

Now you can do the same steps as the owner did when he made the key. You get the same d. For RSA, there is no difference between you and him any more. That is why 2048 bits are the minimum.

- Go back to the tab **Make a key**, and use the two primes and his e.
- p = 1009, q = 2003, e = 17. Then decrypt his c.

**Answer:** `1984`

## Real keys

### 7. Now a real key. Make an RSA key with 3072 bits, and save it in `mine.pem`

A real key uses primes with hundreds of digits. The dots on the screen are the search: the computer tries random numbers until it has found two primes. Nobody in the world will ever find the same ones.

```
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out mine.pem
```

### 8. Take the public key out of it, and save it in `mine.pub`

The private key file contains both halves. To give the public half to others, take it out into its own file. Look at the first line of both files. It tells you which one you may send.

```
openssl pkey -in mine.pem -pubout -out mine.pub
```

### 9. Show your key as text. Which public exponent does it have?

The same parts as in your small key are in here: n is called modulus, then come both exponents and the primes. Only the numbers are longer. Nearly all keys in the world have the same public exponent.

- `openssl pkey` can print a key as text. `-noout` leaves the PEM part away.
- `openssl pkey -in mine.pem -noout -text | grep -i exponent`

**Answer:** `65537`

### 10. `for-me.enc` was encrypted with your older key, `me.pem`. Open it. What is the new code?

Somebody has used your public key. You are the only person who can read this. You need the private key and the same padding as the sender. **OAEP** is the modern one.

- The command is `openssl pkeyutl -decrypt`. It needs `-inkey me.pem` and `-in for-me.enc`.
- The padding needs two more options: `-pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256`.

**Answer:** `4471`

## Send something to Mary

### 11. Encrypt `reply.txt` for Mary with her public key and OAEP. Save it as `reply.enc`

Now you are the sender. You have never talked about a password with Mary, and you do not have to. Her public key is enough. After this command, not even you can open the result.

```
openssl pkeyutl -encrypt -pubin -inkey mary.pub -in reply.txt -out reply.enc -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256
```

### 12. Try the same with the whole `manifest.csv`, and read why it fails

The manifest has about 400 bytes. That is nothing for AES, but too much for RSA. Try it, and read the error. You will meet this message again when you help somebody.

```
openssl pkeyutl -encrypt -pubin -inkey mary.pub -in manifest.csv -out manifest.enc -pkeyopt rsa_padding_mode:oaep
```

### 13. Send the manifest the right way: a random password in `session.key`, the file locked with it as `manifest.enc`, and the password locked with Mary's key as `session.enc`

So let each one do what it is good at. AES locks the big file with a random password. RSA locks the small password for Mary. You send both files. This is how nearly all encryption in the world works.

```
openssl rand -hex 32 > session.key
openssl enc -aes-256-cbc -pbkdf2 -in manifest.csv -out manifest.enc -pass file:session.key
openssl pkeyutl -encrypt -pubin -inkey mary.pub -in session.key -out session.enc -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256
```

### 14. Mary sent you a parcel of the same kind. Open `parcel/key.enc` first, then `parcel/letter.enc`. Where is the party?

The same from the other side. You get two files and one private key. First the small one gives you the password, then the password opens the letter.

- Decrypt `parcel/key.enc` with `me.pem`, as you did with `for-me.enc`, and save the result with `-out parcel.key`.
- Then `openssl enc -d -aes-256-cbc -pbkdf2 -in parcel/letter.enc -pass file:parcel.key`.

**Answer:** `lighthouse`
