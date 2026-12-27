# Certificates: who vouches for whom

Read a certificate like a passport, follow the chain up to the authority, and run a small certificate authority of your own.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/20-cryptography/13-certificates) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Read one

### 1. Open `site/harbourline.crt` in the Certificate Viewer. Which authority issued it? Give the common name

A **certificate** says: this public key belongs to this name. An authority signs that sentence. So the first question is always: who says so?

- Open the **Certificate Viewer** with the yellow icon. Choose `certs/site/harbourline.crt`.
- Look at the part "Issued by".

**Answer:** `meridian tls ca 3`

### 2. For which name besides `www.harbourline.lab` and `harbourline.lab` is it valid?

One certificate can be valid for several names. They stand in the field **Subject Alternative Name**. Browsers look only there. If your name is missing, visitors get a big red warning.

- In the viewer, look at "Names". Or open the tab Details and find the extension subjectAltName.
- In the terminal: `openssl x509 -in site/harbourline.crt -noout -ext subjectAltName`

**Answer:** `booking.harbourline.lab`

### 3. Open `site/fullchain.crt` and look at the hierarchy. What is the name of the root at the top?

Who vouches for the one who vouches? The chain goes upwards until it reaches a **root**, which is on the list of your computer. This file contains the server and the intermediate certificate, so the viewer can draw the whole tree.

- Open `certs/site/fullchain.crt`. The tree has three levels.
- The root is at the top, with a lock.

**Answer:** `meridian global root g2`

### 4. In the terminal: on which day does `harbourline.crt` expire?

Every certificate ends some day. When nobody notices, the website is suddenly "not safe" for all visitors. It has happened to very large companies. The terminal can tell you the date, and a script can ask every night.

- `openssl x509` reads certificates. `-noout` leaves the PEM text away.
- The option is `-dates`, or only `-enddate`.

**Answer:** `7 jan`

## Check the chain

### 5. Check it with `openssl verify`, only this one file. It fails. Read why

Now let openssl check it. It knows the roots of this computer, but this certificate was not signed by a root. Something in between is missing. Remember the message. You will see it again.

```
openssl verify site/harbourline.crt
```

### 6. Give openssl the missing certificate from `site/chain.crt`, so that the check succeeds

Close the gap. A server must send the intermediate certificate along with its own. Here, you hand it to openssl yourself. `-untrusted` means only: check this one too, do not believe it blindly.

```
openssl verify -untrusted site/chain.crt site/harbourline.crt
```

### 7. Three certificates in `old`. Which one is out of date?

A folder full of old certificates, as every company has one. Let openssl check all of them at once. Each one gives another message, and each message means other work.

- Use the last command, with `old/*.crt` at the end.
- `openssl verify -untrusted site/chain.crt old/*.crt`. Read the line with "lookup".

**Answer:** `wiki.crt`

### 8. And which one did its owner sign himself?

"I am me, and I can prove it, because I say so." That is a **self-signed** certificate. It encrypts well, but proves nothing. For a storage box in the cellar, it is a start. Better would be a certificate from your own authority.

- You have already seen the message in the output of the last task.
- Subject and issuer are the same in such a certificate: `openssl x509 -in old/nas.crt -noout -subject -issuer`.

**Answer:** `nas.crt`

### 9. Two private keys in `keys`, and nobody knows which one belongs to `harbourline.crt`. Find out

A server does not start when key and certificate do not fit. The error message is confusing, so check it before. Both files contain the public key. If it is the same one, they belong together.

- Take the public key out of the certificate with `-pubkey`, and out of the private key with `-pubout`.
- `openssl x509 -in site/harbourline.crt -noout -pubkey`, and `openssl pkey -in keys/key-a.pem -pubout`. Compare, by eye or with `sha256sum`.

**Answer:** `key-b.pem`

## Be the authority

### 10. Make a new key `time.key`, and a request `time.csr` for the name `time.harbourline.lab`

Now the time server. The key is made where it will be used, and it stays there. To the authority you send only a **request**, the CSR: the public key, the name, and a signature that shows that you have the private key.

```
openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout time.key -out time.csr -subj "/O=Harbourline Logistics/CN=time.harbourline.lab" -addext "subjectAltName=DNS:time.harbourline.lab"
```

### 11. Be the authority: sign the request with `ca/ca.crt` and `ca/ca.key`, for 90 days. Save it as `time.crt`

Change your chair. You are the authority now. You have checked that the time server belongs to Harbourline. You sign with the key of the CA. Look after this key better than after anything else in the house.

```
openssl x509 -req -in time.csr -CA ca/ca.crt -CAkey ca/ca.key -CAcreateserial -days 90 -copy_extensions copy -out time.crt
```

### 12. Let this computer trust the Harbourline authority, so that `openssl verify time.crt` works without any option

The certificate is right, but no computer knows your CA. `openssl verify time.crt` fails. Put the CA on the list of this computer. In a company, the administration does this for all machines.

```
sudo cp ca/ca.crt /usr/local/share/ca-certificates/harbourline.crt
sudo update-ca-certificates
openssl verify time.crt
```

### 13. The key of one crane was stolen, and its certificate was called back. Read `ca/revoked.crl`. Which certificate is it?

Somebody stole the private key of a crane. The certificate has not expired, so it still looks good. The CA has put it on a **revocation list**. The list has no names, only serial numbers.

- Read the list: `openssl crl -in ca/revoked.crl -noout -text`.
- Then the serial numbers of both certificates: `openssl x509 -in ca/crane-1.crt -noout -serial`, and the same for crane-2.crt.

**Answer:** `crane-2.crt`
