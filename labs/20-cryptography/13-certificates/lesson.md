# Certificates: who vouches for whom

## What you'll learn
- What a certificate contains, and what it proves
- How a chain of signatures leads to an authority that your computer trusts
- How to request, issue and check certificates
- How to recognise expired, revoked and self-signed ones

## The missing piece
In the last labs, one question always stayed open: is this public key really the key of Mira, of Gantry, of my bank? You compared fingerprints by hand. Nobody can do that for each website.

A **certificate** solves it. An authority that you already trust writes: "This public key belongs to this name", and signs it. It works like a passport. You do not know the person, but you trust the office that issued the passport.

| Word | Means |
|---|---|
| **Certificate** | Public key + name + dates, signed by an authority |
| **CA** | Certificate authority, the one who signs |
| **X.509** | The standard for the format |
| **PKI** | Public key infrastructure, all of this together |

A certificate is public. Every server shows it to everybody. The matching private key stays secret on the server.

## What is inside
| Field | Look at it, because |
|---|---|
| Subject | For whom it is. CN is the common name |
| **Subject Alternative Name** (SAN) | **This list decides** for which names the certificate is valid. Browsers ignore the CN |
| Issuer | Who signed it |
| Validity | From when, until when |
| Public key | The key that is being vouched for |
| Basic Constraints | `CA:TRUE` means that it may sign other certificates |
| Key Usage | What the key may do |
| Serial number | Its number at the CA, used to call it back |

```
openssl x509 -in site.crt -noout -text
openssl x509 -in site.crt -noout -subject -issuer -dates
openssl x509 -in site.crt -noout -ext subjectAltName
openssl x509 -in site.crt -noout -checkend 604800
```

The last line asks whether it still runs in 7 days (604,800 seconds). Many websites go down because nobody asked in time.

The certificate says nothing about honesty. A fraud can get a perfectly valid certificate for `harbour1ine.example`.

## The chain
The most important keys of a CA lie in a safe and are hardly ever used. They sign only a few **intermediate** certificates, and those sign the certificates of servers.

```
Meridian Global Root G2          root, in the list of your computer
 └─ Meridian TLS CA 3            intermediate, signed by the root
     └─ www.harbourline.lab      server, signed by the intermediate
```

Your computer has a list of roots. A real one has about 150, this lab computer has three invented ones. On Ubuntu, it is the file `/etc/ssl/certs/ca-certificates.crt`. A certificate is trusted if every signature on the way up is right, and the last one is on this list.

The server must send its own certificate **and** the intermediate one. If the second one is missing, the chain has a gap: `unable to get local issuer certificate`. This is one of the most common mistakes. The file with both is often called `fullchain`.

```
openssl verify site.crt                          # only with the roots
openssl verify -untrusted chain.crt site.crt     # with the intermediate one
openssl verify -CAfile ca.crt site.crt           # with an own authority
```

`-untrusted` sounds bad, but it only means: use this one on the way up, but do not believe it blindly.

The **Certificate Viewer** shows the chain as a tree, as browsers do. The root is at the top.

## Messages
| openssl says | Means |
|---|---|
| `OK` | The chain is complete, the dates are right |
| `unable to get local issuer certificate` | A certificate on the way up is missing |
| `self-signed certificate` | It signed itself, and it is not on your list |
| `certificate has expired` | Too old. Also check the clock of your computer |

`openssl verify` does not check the name of the server. Browsers do. With `-verify_hostname`, openssl does it too.

## Self-signed
A **self-signed** certificate is signed with its own key. Every root is self-signed. For a server, it means: "I am the server, says the server." The encryption works, but you do not know who is on the other side. Do not teach people to click such warnings away.

## Ask for a certificate
1. Make a key pair on the server.
2. Make a **CSR**, a certificate signing request. It contains the public key and the names, and is signed with your private key.
3. The CA checks that the name is yours, for example by asking for a certain file on your website.
4. The CA sends the certificate.

```
openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes \
  -keyout time.key -out time.csr \
  -subj "/O=Harbourline Logistics/CN=time.harbourline.lab" \
  -addext "subjectAltName=DNS:time.harbourline.lab"
```

`-nodes` means "no DES": the key file gets no password, because a server has to start alone. Protect it with file permissions. The private key never leaves your server.

For websites on the internet, all of this runs by itself today. The protocol is called **ACME**. And it has to: since March 2026, a public certificate may live for 200 days at most. In 2029, it will be 47 days.

## An authority of your own
For machines inside a company, you can be your own CA. It is only a key and a certificate with `CA:TRUE`.

```
openssl x509 -req -in time.csr -CA ca/ca.crt -CAkey ca/ca.key -CAcreateserial \
  -days 90 -copy_extensions copy -out time.crt
```

`-copy_extensions copy` takes the names from the request. Without it, the SAN is lost, and browsers refuse the certificate.

Then every computer must learn to trust your CA:

```
sudo cp ca/ca.crt /usr/local/share/ca-certificates/harbourline.crt
sudo update-ca-certificates
```

Think twice before you do that. Whoever has the key of this CA can make a valid certificate for **every** website in the world, as far as this computer is concerned.

## Called back
What if a private key is stolen? The certificate is still valid for months. The CA can **revoke** it, and publishes its serial number in a **CRL**, a certificate revocation list.

```
openssl crl -in revoked.crl -noout -text
openssl x509 -in crane.crt -noout -serial
```

Many programs do not look at these lists. That is the main reason for certificates with a short life.

## Which key belongs to it?
A certificate and a private key belong together if they contain the same public key. Compare it:

```
openssl x509 -in site.crt -noout -pubkey | sha256sum
openssl pkey -in key.pem -pubout | sha256sum
```

## Walkthrough
1. Certificate Viewer, site/harbourline.crt: Meridian TLS CA 3
2. Names: booking.harbourline.lab
3. site/fullchain.crt: Meridian Global Root G2
4. `openssl x509 -in site/harbourline.crt -noout -dates`: 7 January
5. `openssl verify site/harbourline.crt`
6. `openssl verify -untrusted site/chain.crt site/harbourline.crt`
7. `openssl verify -untrusted site/chain.crt old/*.crt`: wiki.crt has expired
8. nas.crt is self-signed
9. Compare the public keys: key-b.pem
10. The `openssl req` command from this lesson
11. The `openssl x509 -req` command from this lesson
12. Copy ca/ca.crt, then `sudo update-ca-certificates`
13. Compare the serial numbers: crane-2.crt

## Further reading
- [RFC 5280, X.509 certificates and CRLs](https://www.rfc-editor.org/rfc/rfc5280)
- [The baseline requirements for public authorities](https://cabforum.org/working-groups/server/baseline-requirements/)
- [Let's Encrypt: chains of trust](https://letsencrypt.org/certificates/)
