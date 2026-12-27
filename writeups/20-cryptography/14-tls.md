# TLS: what the padlock means

Watch a secure connection being made message by message, find out what a listener still sees, and repair a web server that makes three mistakes.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/20-cryptography/14-tls) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Look at other servers

### 1. Connect to `portal.tidewater.example` on port 443 with `openssl s_client`. Which cipher do both sides use?

`openssl s_client` talks TLS and tells you everything about it. It is the first tool that you take when a secure connection makes trouble. The output is long. You need only a few lines of it.

- It needs the name and the port: `-connect name:443`.
- `openssl s_client -connect portal.tidewater.example:443 </dev/null`. Look for the line that begins with "New".

**Answer:** `tls_aes_256_gcm_sha384`

### 2. Which version of TLS does `old.northgate.example` use?

A partner of Harbourline has an older server. The two sides always choose the newest version that both know. If the server is old, it cannot be 1.3.

- The same command with the other name.
- `openssl s_client -connect old.northgate.example:443 </dev/null 2>/dev/null | grep New`

**Answer:** `tlsv1.2`

## Inside the handshake

### 3. Handshake Viewer: connect to `portal.tidewater.example`. Which message is the first one that is encrypted?

Now slowly, message by message. The **Handshake Viewer** makes a real connection and stops the film. A small lock marks the messages that are encrypted.

- Open the Handshake Viewer, write `portal.tidewater.example`, and press Connect.
- ClientHello and ServerHello are readable. Which one comes next?

**Answer:** `encryptedextensions`

### 4. Find the message with which the server proves that it has the private key, and open it

Certificates are public. Anybody could copy the one of Tidewater and show it to you. So the server must sign this very conversation with its private key. Whoever has only the copy fails here.

- Click **CertificateVerify**, and read "Signature over".

### 5. Switch to **A listener** and open the ClientHello. Which field still tells the listener where you are going?

Change sides. You sit in a café and record the traffic of the Wi-Fi. The first message must be readable, because there is no key yet. It says more than most people think.

- Press **A listener** at the top, and click ClientHello.
- Go through the fields. One of them contains the address of the website.

**Answer:** `server name`

### 6. Still as the listener, open the record with the request, the cookie and the page. Can you read it?

What about the interesting part? The request of the client has a cookie in it. With this cookie, somebody could take over the session. See what the listener gets.

- The very last two are the request and the page.
- The listener sees their length, and noise.

## Three broken ones

### 7. Try `shop.greyheron.example`, `mail.pilots.example` and `tide-info.example` with `curl`. Which one has an expired certificate?

Three customers of Harbourline have problems with their servers. `curl` checks the certificate, and refuses to go on when something is wrong. Its message says exactly what it is. Do not reach for `-k`. Read.

- `curl https://shop.greyheron.example`, and then the other two.
- Look for "certificate has expired".

**Answer:** `shop.greyheron.example`

### 8. And at which one does the certificate belong to another name?

Another certificate is in date and signed by a real authority. But it was issued for a different address. This happens after a move to a new server. It could also be an attacker who has only a certificate for a name of his own.

- The message talks about an "alternative certificate subject name".
- Look at the certificate in the Certificate Viewer, to see which name it is for.

**Answer:** `mail.pilots.example`

## Repair our own

### 9. Now our own page, `booking.harbourline.lab`. Repair the chain, so that `curl` accepts it

Now you know why it works for some customers only. The server sends its own certificate, but not the intermediate one. Some browsers fill the gap by themselves, others fail. Put both into one file and tell nginx.

```
cat /etc/ssl/certs/booking.crt ~/tls/chain.crt | sudo tee /etc/ssl/certs/booking-fullchain.crt
sudo sed -i 's|certs/booking.crt|certs/booking-fullchain.crt|' /etc/nginx/sites-available/booking
sudo nginx -t
sudo systemctl reload nginx
curl https://booking.harbourline.lab
```

### 10. Switch TLS 1.0 and 1.1 off. Versions 1.2 and 1.3 must go on working

The auditor is right. TLS 1.0 is from 1999, and it was retired in 2021. As long as the server offers it, an attacker can try to talk both sides down to it. Hardly any customer needs it today.

```
sudo sed -i 's/TLSv1 TLSv1.1 TLSv1.2/TLSv1.2/' /etc/nginx/sites-available/booking
sudo nginx -t
sudo systemctl reload nginx
```

### 11. Whoever comes to `http://booking.harbourline.lab` must be sent to https, with a 301

Old links and lazy typing still lead to http. There, everything is readable. A **301** says: moved for good, come over to https. The browser follows by itself.

```
sudo sed -i '4s|.*|    return 301 https://$host$request_uri;|' /etc/nginx/sites-available/booking
sudo nginx -t
sudo systemctl reload nginx
curl -I http://booking.harbourline.lab
```

### 12. Tell browsers to use only https for the next year (HSTS), and show the header with `curl`

One gap is left: the very first request with http. An attacker in the Wi-Fi can answer it, and the visitor never comes to https. With **HSTS**, the browser remembers for a year that this site speaks only https.

```
sudo sed -i 's|^    ssl_protocols.*|&\n    add_header Strict-Transport-Security "max-age=31536000";|' /etc/nginx/sites-available/booking
sudo nginx -t
sudo systemctl reload nginx
curl -I https://booking.harbourline.lab
```

### 13. Ask the running server: when does its certificate end? This line belongs in every monitoring

Finally, make sure that this never surprises anybody again. The file on the disk is not enough: ask the running server, because that is what the customers get. Two commands that you know, with a pipe between them.

- `openssl s_client` fetches the certificate, `openssl x509 -noout -enddate` reads the date.
- `openssl s_client -connect booking.harbourline.lab:443 </dev/null 2>/dev/null | openssl x509 -noout -enddate`

**Answer:** `17 jan`
