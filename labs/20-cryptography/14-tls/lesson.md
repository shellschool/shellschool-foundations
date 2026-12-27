# TLS: what the padlock means

## What you'll learn
- How everything from the last labs works together in one connection
- What a listener can still see
- How to test a server, and what the usual errors mean
- How to set up a web server that gets good marks

## All the pieces together
**TLS**, Transport Layer Security, protects a connection between two programs. HTTPS is HTTP inside TLS. Email, databases and many other services use it too. Its older name is SSL, and some tools still say so.

You already know all the parts:

| Part | Job | Lab |
|---|---|---|
| Key exchange (X25519) | A new shared secret for each connection | 10 |
| Certificate | Who is the server? | 13 |
| Signature | Does it really have the private key? | 12 |
| HKDF | Makes keys from the secret | 10 |
| AES-GCM or ChaCha20-Poly1305 | Encrypts the data and notices changes | 8 |

## The handshake
Before the first data is sent, both sides agree on everything. In TLS 1.3, this takes only one round trip.

| | Message | From | Contains |
|---|---|---|---|
| 1 | ClientHello | Client | Versions, ciphers, the name of the server, its half of the key exchange |
| 2 | ServerHello | Server | The chosen version and cipher, its half of the key exchange |
| 3 | EncryptedExtensions | Server | Small details. **From here on, everything is encrypted** |
| 4 | Certificate | Server | Its certificate and the intermediate one |
| 5 | CertificateVerify | Server | A signature over the conversation, made with the private key |
| 6 | Finished | both | A check value over all messages |
| 7 | Application data | both | Your request and the page |

A copied certificate is worthless without step 5: only the owner of the private key can sign this conversation.

A name such as `TLS_AES_256_GCM_SHA384` is a **cipher suite**: AES with 256 bits, in GCM, and SHA-384 for the keys.

The **Handshake Viewer** shows these messages, with the bytes on the line. After the button "A listener", you see only what somebody on the way sees.

## What a listener still sees
- the address of the server and the time
- the **server name** in the ClientHello (SNI, server name indication). The server needs it to choose the right certificate, and at this moment there is no key yet
- how many bytes go back and forth

Not visible: the page, the address after the name, the cookies, the password, and in TLS 1.3 also the certificate.

And a padlock does not mean that a website is honest. It means: this connection is private, and it goes to the name in the address bar.

## Versions
| Version | Year | Today |
|---|---|---|
| SSL 2.0, 3.0 | 1995, 1996 | Broken. Off |
| TLS 1.0, 1.1 | 1999, 2006 | Officially retired in 2021. Off |
| TLS 1.2 | 2008 | Fine with good ciphers |
| TLS 1.3 | 2018 | The best choice: faster, and all weak options removed |

## Test a server
```
openssl s_client -connect shop.example:443 </dev/null
```

`</dev/null` ends the connection at once. Otherwise openssl waits for your input, and you leave it with Ctrl+C. The important lines:

```
New, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384
Verify return code: 0 (ok)
```

| More | Does |
|---|---|
| `-tls1_2`, `-tls1_3` | Try only this version |
| `-servername NAME` | Ask for another name |
| `-showcerts` | Show the whole chain |

To read the certificate of a running server:

```
openssl s_client -connect shop.example:443 </dev/null 2>/dev/null | openssl x509 -noout -enddate
```

`curl` is quicker for a first look. `curl -v` shows the handshake, `curl -I` only the headers of the answer.

## Errors
| curl says | Means | Who must act |
|---|---|---|
| `certificate has expired` | Nobody renewed it | The owner of the server |
| `no alternative certificate subject name matches` | It is for another name | The owner, or you typed a wrong name |
| `self-signed certificate` | No authority vouches for it | The owner |
| `unable to get local issuer certificate` | The server does not send the intermediate certificate | The owner |

`curl -k` ignores all of this. Then you have encryption, but perhaps with an attacker. Use it for a test, and never in a script. For an authority inside a company, use `--cacert ca.crt`.

Why do some browsers open a page whose chain is incomplete? They remember intermediate certificates from other websites, or fetch them. Other browsers, apps and scripts fail. That is why such a mistake is so confusing.

## A good web server
In nginx, the settings of a site look like this:

```
server {
    listen 80;
    server_name shop.example;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name shop.example;
    root /srv/www/shop;

    ssl_certificate     /etc/ssl/certs/shop-fullchain.crt;
    ssl_certificate_key /etc/ssl/private/shop.key;
    ssl_protocols       TLSv1.2 TLSv1.3;

    add_header Strict-Transport-Security "max-age=31536000";
}
```

- `ssl_certificate` needs the **full chain**: first the server, then the intermediate one. You make this file with `cat server.crt chain.crt`.
- The first block sends every visitor from http to https.
- **HSTS**, HTTP Strict Transport Security, tells the browser: for the next 31,536,000 seconds, a year, use only https here. This closes a gap: without it, an attacker could catch the very first http request, and keep the visitor on http. Switch HSTS on only when https works well, because browsers do not forget it.

After each change: `sudo nginx -t` checks the file, and `sudo systemctl reload nginx` loads it.

## Walkthrough
1. `openssl s_client -connect portal.tidewater.example:443 </dev/null`: TLS_AES_256_GCM_SHA384
2. The same with old.northgate.example: TLSv1.2
3. Handshake Viewer: EncryptedExtensions
4. Click CertificateVerify
5. A listener, ClientHello: Server name (SNI)
6. The last records: unreadable
7. `curl https://shop.greyheron.example`: expired
8. `curl https://mail.pilots.example`: another name
9. `cat /etc/ssl/certs/booking.crt ~/tls/chain.crt | sudo tee /etc/ssl/certs/booking-fullchain.crt`, change `ssl_certificate`, test and reload
10. `ssl_protocols TLSv1.2 TLSv1.3;`
11. In the first block: `return 301 https://$host$request_uri;`
12. `add_header Strict-Transport-Security "max-age=31536000";`, reload, `curl -I https://booking.harbourline.lab`
13. s_client and x509 together: 17 January

## Further reading
- [RFC 8446, TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446)
- [Mozilla's recommendations for servers](https://wiki.mozilla.org/Security/Server_Side_TLS)
- [RFC 6797, HSTS](https://www.rfc-editor.org/rfc/rfc6797)
