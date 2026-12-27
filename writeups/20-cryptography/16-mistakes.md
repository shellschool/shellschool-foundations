# The mistakes that everybody makes

Review a program that uses strong cryptography and is wide open anyway. Break it in eight ways, and repair it.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/20-cryptography/16-mistakes) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Secrets in plain sight

### 1. `app.conf` says that the password of the database is encrypted. Is it? What is the password?

The first claim of the review: "encrypted, so it is safe in here". You know this look since lab 1. If you can open it without a key, everybody else can too.

- `cat app.conf`. The value ends in `==`. What was that again?
- Decode it: `echo S2VscC1BbmNob3ItMjAyNA== | base64 -d`.

**Answer:** `Kelp-Anchor-2024`

### 2. Search the folder `scripts` for secrets. Which script has a key written into it?

Scripts are copied, mailed and put into version control. A key inside goes with them. Searching for typical words is the first step of each review, and also the first step of each attacker.

- `grep -r` searches a whole folder. Look for words such as key, secret or token.
- `grep -rnEi "key|secret|token" scripts`

**Answer:** `deploy.sh`

### 3. Take that key out of the script. Put it into `~/.tidebox.key`, readable only for you, and let the script read it from there

The script needs the key, but it does not have to contain it. Put it into its own file that only you can read. The script picks it up when it runs. In real life, you would also ask for a new key, because the old one has been seen.

```
echo tbx_live_9f2c71e04ab85d63 > ~/.tidebox.key
chmod 600 ~/.tidebox.key
sed -i 's|^API_KEY=.*|API_KEY="$(cat ~/.tidebox.key)"|' scripts/deploy.sh
```

## Broken by habit

### 4. Two chat messages in `messages` were encrypted with the same stream, and you know the first text. What is the new vault code in the second one?

Real AES in CTR mode, with a real key. But the programmer used the same nonce for each message, so both were combined with the **same stream**. Combine the two, and the stream cancels itself out. You need no key at all.

- Read `messages/README.txt`. In the Galley, open `review/messages/b.hex` and start with **From Hex**.
- Add **XOR** with the content of `a.hex` as the key, and leave it on Hex. Now you have A xor B. Then add a second XOR, with the known text.

**Answer:** `7719-kelp`

### 5. The team invented its own cipher, TideCrypt. `own` has a message and one careless sentence. On which day do the auditors come?

"The method is secret, so nobody can break it." Then they tell us how each message begins. With XOR, if you know two of the three, you have the third: message xor text = key. The first byte is 0a, and T is 54.

- Look at the first bytes in `own/message.hex`: 0a 17 1a 1b. If the text is T I D E, what is the key for each letter?
- 0a xor 54 = 5e. `printf '%x\n' $((0x0a ^ 0x54))` calculates it. For the other letters it is also 5e. So one single byte is the whole key.

**Answer:** `thursday`

### 6. `scripts/encrypt.sh` gives the same result for the same file every time. Repair it

This script locks files for the archive. The method and the key are fine. But one option was added so that "the result is always the same, and easier to compare". Now everybody can see when two files are equal.

```
sed -i 's/ -nosalt//' scripts/encrypt.sh
```

## Bad keys

### 7. Check the public keys in `keys`. Which one is far too small?

A key can be real, secret and still worthless, because it is too small. Old devices are full of such keys. Go through the folder and ask each one for its size.

- `openssl pkey -pubin -in keys/backup.pub -noout -text | head -1` shows the size.
- Put it into a loop: `for f in keys/*.pub; do echo $f; openssl pkey -pubin -in $f -noout -text | head -1; done`

**Answer:** `printer.pub`

### 8. The two door readers in `devices.txt` had bad random numbers. Which prime do both keys share?

Each key alone looks good. Together, they are lost. If two devices have picked the same prime, the greatest common divisor of their two numbers **is** this prime. That calculation is easy, even for numbers with thousands of bits.

- `cat devices.txt`. Copy both n into the RSA Bench, tab **Shared prime**.
- The method is more than 2000 years old and comes from Euclid. It needs only a few lines.

**Answer:** `1000003`

## Repair the rest

### 9. `scripts/sync.sh` fetches the users without checking the server. Repair it. Our own authority is `ca.crt`

"Will fix later (2021)". With `-k`, curl accepts every certificate, also the one of an attacker. This script fetches the list of users, so a false answer creates false users. The certificate error had a simple reason: the authority is our own.

```
sed -i 's/curl -k /curl --cacert ca.crt /' scripts/sync.sh
bash scripts/sync.sh
```

### 10. Somewhere under `www`, visible for the whole internet, lies a private key. Where?

Everything under `www` is delivered to anybody who asks. Backups that somebody "quickly" put there are a classic. Every private key has the same first line, so you can search for it.

- Search for the words that stand at the start of each private key.
- `grep -rl "PRIVATE KEY" www`. The option `-l` prints only the names of the files.

**Answer:** `www/backup/site.key`

### 11. Delete that key and make a new one, `private/site.key`, on P-256. Only you may read it

It lay there for more than a year. Nobody knows who has a copy. Moving it to a better place would not help: this key is burnt. Make a new one, outside of `www`.

```
rm www/backup/site.key
mkdir -p private
openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out private/site.key
```

### 12. The last one is in `app.conf`: how are the passwords of the users stored? Choose a proper method

You saw in lab 5 how fast bare MD5 falls. It is one word in the settings. After the change, TideBox makes a new hash for each user at the next login. The old ones should be thrown away after some weeks.

```
sed -i 's/^password_hash = md5/password_hash = argon2id/' app.conf
```
