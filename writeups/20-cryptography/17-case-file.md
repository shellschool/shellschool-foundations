# Case file: the false invoice

A customer paid 18,400 to the wrong account, although the invoice was signed. Use everything from this module to find out how, and to stop the next one.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/20-cryptography/17-case-file) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Look, do not touch

### 1. Before you touch the stick: write the SHA-256 hashes of its four files into `stick.sha256`, in the folder `case`

You will open, decode and decrypt things today. Afterwards, somebody may ask whether you changed the evidence. So make its fingerprint before you do anything else. It takes ten seconds and has saved many cases.

```
sha256sum stick/* > stick.sha256
```

### 2. Decode the email in `mail`. Besides the bank account, what else is new, as the writer says?

The email that started it all. The text is in Base64, as the header says. That is normal for emails and no trick. Read it as Anna did. What would you have noticed?

- `cat mail/message.eml`. The text begins after the empty line, in line 10.
- `tail -n +10 mail/message.eml | base64 -d`

**Answer:** `signing key`

## The signature

### 3. Harbourline has used `keys/finance.pub` since 2024. Which invoice was signed with it?

Two invoices with the same number, and only the account is different. Each one has a signature. Take the key that Harbourline has used for two years, and check both.

- `openssl dgst -sha256 -verify` needs the public key, the signature and the file, as in lab 12.
- `openssl dgst -sha256 -verify keys/finance.pub -signature invoices/invoice-a.sig invoices/invoice-a.txt`, and the same with b.

**Answer:** `invoice-a.txt`

### 4. The other invoice fits `keys/finance-new.pub`. Prove that this key is false: compare the fingerprints of both keys with `keys/handbook.txt`

Now do what Tidewater did, and check invoice b with the new key. "Verified OK". So their check was not wrong. Their key was. The printed handbook shows the only fingerprint that counts.

```
cat keys/handbook.txt
openssl pkey -pubin -in keys/finance.pub -outform DER | sha256sum
openssl pkey -pubin -in keys/finance-new.pub -outform DER | sha256sum
```

## The night of 16 November

### 5. The log server made an HMAC of each log. Which of the three logs in `logs` was changed afterwards?

How did the attacker know the details of invoice 2291? Somebody must have read it. The logs should say who. But first find out whether you can believe the logs.

- The tags are in `logs/tags.txt`, the key is in `logs/hmac.key`.
- `openssl dgst -sha256 -hmac "$(cat logs/hmac.key)" logs/*.log` calculates all three. Compare.

**Answer:** `login.log`

### 6. Compare that log with the copy in `logs/log-server`. Which account appears only in the copy?

The log server has its own copy, and nobody could delete anything there. What was so important that it had to disappear?

- The tool for differences between two files is `diff`.
- `diff logs/login.log logs/log-server/login.log`

**Answer:** `zoe`

### 7. How did they get in? Test the passwords in `accounts/users.txt`, with rules. What is the password of that account?

The log shows one wrong try, and then the right password. So the attacker did not guess for hours. The password must have been very easy to guess, or known from somewhere else. The ticket allows you to test it.

- `john` with a word list and the rules, as in lab 5. The list is `/usr/share/john/password.lst`.
- `john --wordlist=/usr/share/john/password.lst --rules accounts/users.txt`

**Answer:** `Lighthouse7`

## The stick

### 8. One file on the stick is not what its name says. It was made by `openssl enc`. Which one?

Four files: a list, a picture, a font and a song. Names prove nothing. One of them begins with the eight letters that you saw in lab 7. Files made by `openssl enc` always do.

- Let `file stick/*` look at them, or read the first bytes yourself.
- `head -c 8 stick/song.mp3`

**Answer:** `song.mp3`

### 9. Open it. `todo.txt` tells you which password was used. Who is the next victim?

Now read `todo.txt`. The owner of the stick was lazy, and used a password that you have already found. Attackers make the same mistakes as everybody else.

- "Same password as the zoe account".
- `openssl enc -d -aes-256-cbc -pbkdf2 -in stick/song.mp3`, and then the password Lighthouse7.

**Answer:** `northgate`

### 10. Look at the certificate of the false server, `billing-harbourline.example`. On which day was it issued?

The plan names a server. It has a certificate from a real authority, and browsers show a padlock. The certificate also tells you when the attacker prepared this. Every public certificate leaves such a trace.

- Fetch it with `openssl s_client -connect billing-harbourline.example:443`, and read the dates with `openssl x509`.
- `openssl s_client -connect billing-harbourline.example:443 </dev/null 2>/dev/null | openssl x509 -noout -dates`. Or use the Certificate Viewer.

**Answer:** `15 nov`

## Close the doors

### 11. Warn the customers. Sign `warning.txt` with `keys/security.pem`, as `warning.sig`

Harbourline must warn its customers. But why should they believe this message more than the last one? Because it is signed with the key of the security team, whose fingerprint is in the handbook as well.

```
openssl dgst -sha256 -sign keys/security.pem -out warning.sig warning.txt
openssl dgst -sha256 -verify keys/security.pub -signature warning.sig warning.txt
```

### 12. Zoe needs a new password. Make a random one with at least 16 characters, and store only its Argon2id hash in `accounts/zoe.new`

Zoe did nothing evil, she only had a bad password. Give her a random one, from the generator of the system. Tell it to her on the phone. The server gets only the hash, and a slow one.

```
p=$(openssl rand -base64 18); echo "For Zoe, on the phone: $p"; echo -n "$p" | argon2 "$(openssl rand -hex 8)" -id -t 3 -m 16 -e > accounts/zoe.new
```

### 13. Submit the incident report

Now write it down. Mary needs facts that she can read out. Every answer is somewhere in your terminal. If you are not sure, go back and look. A guess in a report is worse than a gap.

- invoice-a.txt, the key came in the same email, zoe, 198.51.100.77, a word list with a small change, login.log, Northgate, only control of the name, check the key on another way and use a second factor.
