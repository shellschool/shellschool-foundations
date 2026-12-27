# Look at other servers
## sclient > Test a server
`openssl s_client` talks TLS and tells you everything about it. It is the first tool that you take when a secure connection makes trouble. The output is long. You need only a few lines of it.
? It needs the name and the port: `-connect name:443`.
? `openssl s_client -connect portal.tidewater.example:443 </dev/null`. Look for the line that begins with "New".
? The cipher is **TLS_AES_256_GCM_SHA384**.
! openssl s_client -connect portal.tidewater.example:443 </dev/null
~ ans tlsv1.3: That is the version. The cipher stands behind it.
~ cmd /s_client -connect \S+example(?!:)/: Add the port: `:443`.
~ prog openssl
## old > Versions
A partner of Harbourline has an older server. The two sides always choose the newest version that both know. If the server is old, it cannot be 1.3.
? The same command with the other name.
? `openssl s_client -connect old.northgate.example:443 </dev/null 2>/dev/null | grep New`
? It is **TLSv1.2**. That is still fine, if the cipher is a good one.
! openssl s_client -connect old.northgate.example:443 </dev/null 2>/dev/null | grep New
~ ans tlsv1.3: That was the server of Tidewater. Ask `old.northgate.example`.
~ ans ecdhe-rsa-aes256-gcm-sha384: That is the cipher. The version stands before it.
# Inside the handshake
## first > The handshake
Now slowly, message by message. The **Handshake Viewer** makes a real connection and stops the film. A small lock marks the messages that are encrypted.
? Open the Handshake Viewer, write `portal.tidewater.example`, and press Connect.
? ClientHello and ServerHello are readable. Which one comes next?
? **EncryptedExtensions**, sent by the server. Both sides have a key as soon as the two hello messages have been exchanged.
~ ans certificate: That is encrypted too, but it is not the first one.
~ ans serverhello: This one is still readable. It brings the last thing that is missing for the key.
## proof > The handshake
Certificates are public. Anybody could copy the one of Tidewater and show it to you. So the server must sign this very conversation with its private key. Whoever has only the copy fails here.
? Look at the messages from the server, after its certificate.
? The name says what it does: it verifies the certificate.
? Click **CertificateVerify**, and read "Signature over".
~ if tls.msg == Certificate: That is the certificate itself, which anybody can copy. The proof is one message later.
## sni > What a listener still sees
Change sides. You sit in a café and record the traffic of the Wi-Fi. The first message must be readable, because there is no key yet. It says more than most people think.
? Press **A listener** at the top, and click ClientHello.
? Go through the fields. One of them contains the address of the website.
? It is the **server name**, also called SNI.
~ ans random: That is only a random number. Which field names the website?
## hidden > What a listener still sees
What about the interesting part? The request of the client has a cookie in it. With this cookie, somebody could take over the session. See what the listener gets.
? Stay with "A listener", and click one of the last records.
? They are called "Application data", like all encrypted ones. Look at the bytes.
? The very last two are the request and the page. The listener sees their length, and noise.
~ if tls.msg:Application data && !tls.evemsg:Application data: That was your own view. Switch to **A listener** first, and click it again.
# Three broken ones
## errors > Errors
Three customers of Harbourline have problems with their servers. `curl` checks the certificate, and refuses to go on when something is wrong. Its message says exactly what it is. Do not reach for `-k`. Read.
? `curl https://shop.greyheron.example`, and then the other two.
? Look for "certificate has expired".
? It is **shop.greyheron.example**. Nobody renewed it in time.
! for h in shop.greyheron.example mail.pilots.example tide-info.example; do echo "== $h"; curl -sS https://$h; done
~ ans mail.pilots.example: Read its message again. This one has another problem.
~ ans tide-info.example: This one signed itself. Which one is too old?
~ cmd /curl .*-k /: With `-k`, curl does not check anything, so you do not see the problem.
## name > Errors
Another certificate is in date and signed by a real authority. But it was issued for a different address. This happens after a move to a new server. It could also be an attacker who has only a certificate for a name of his own.
? The message talks about an "alternative certificate subject name".
? Look at the certificate in the Certificate Viewer, to see which name it is for.
? It is **mail.pilots.example**. The certificate is for www.pilots.example.
! curl https://mail.pilots.example
~ ans www.pilots.example: That is the name in the certificate. Which server shows it?
# Repair our own
## chain > A good web server
Now you know why it works for some customers only. The server sends its own certificate, but not the intermediate one. Some browsers fill the gap by themselves, others fail. Put both into one file and tell nginx.
? `cat` can join the two: first `/etc/ssl/certs/booking.crt`, then `~/tls/chain.crt`. Write the result with `| sudo tee /etc/ssl/certs/booking-fullchain.crt`.
? Then `sudo nano /etc/nginx/sites-available/booking`, and set `ssl_certificate` to the new file. The key stays as it is.
? Test and load: `sudo nginx -t`, `sudo systemctl reload nginx`. After that, `curl https://booking.harbourline.lab` shows the page.
! cat /etc/ssl/certs/booking.crt ~/tls/chain.crt | sudo tee /etc/ssl/certs/booking-fullchain.crt
! sudo sed -i 's|certs/booking.crt|certs/booking-fullchain.crt|' /etc/nginx/sites-available/booking
! sudo nginx -t
! sudo systemctl reload nginx
! curl https://booking.harbourline.lab
~ if chainlen(/etc/ssl/certs/booking-fullchain.crt, 2) && !has(/etc/nginx/sites-available/booking, /fullchain/): The file with both is ready. Now write its name behind `ssl_certificate`.
~ if has(/etc/nginx/sites-available/booking, /fullchain/) && chainlen(/etc/ssl/certs/booking-fullchain.crt, 2): Good. nginx reads the new settings only after `sudo systemctl reload nginx`.
~ cmd /^cat .*> *\/etc\/ssl/: The arrow is done by your own shell, without root rights. Use `| sudo tee` and the file name.
~ cmd /^cat \S*chain\.crt \S*booking\.crt/: The order matters. The server's own certificate comes first.
## proto > Versions
The auditor is right. TLS 1.0 is from 1999, and it was retired in 2021. As long as the server offers it, an attacker can try to talk both sides down to it. Hardly any customer needs it today.
? The line `ssl_protocols` in the same file lists the versions.
? Only TLSv1.2 and TLSv1.3 should stay. End the line with a semicolon.
? `ssl_protocols TLSv1.2 TLSv1.3;`, then `sudo nginx -t` and `sudo systemctl reload nginx`.
! sudo sed -i 's/TLSv1 TLSv1.1 TLSv1.2/TLSv1.2/' /etc/nginx/sites-available/booking
! sudo nginx -t
! sudo systemctl reload nginx
~ if has(/etc/nginx/sites-available/booking, /ssl_protocols +TLSv1\.2 TLSv1\.3;/) && tlsweak(booking.harbourline.lab): The file is right. Now load it: `sudo systemctl reload nginx`.
~ if has(/etc/nginx/sites-available/booking, /ssl_protocols +TLSv1\.3;/): Version 1.3 alone would lock out older devices. Keep TLSv1.2 too.
## redir > A good web server
Old links and lazy typing still lead to http. There, everything is readable. A **301** says: moved for good, come over to https. The browser follows by itself.
? The first `server` block, with `listen 80`, needs only one more line. The line with `root` is not needed there.
? `return 301 https://$host$request_uri;` keeps the rest of the address.
? Write it into the first block, test, reload. Then `curl -I http://booking.harbourline.lab` shows the line Location.
! sudo sed -i '4s|.*|    return 301 https://$host$request_uri;|' /etc/nginx/sites-available/booking
! sudo nginx -t
! sudo systemctl reload nginx
! curl -I http://booking.harbourline.lab
~ if has(/etc/nginx/sites-available/booking, /listen 80;[^}]*return 301 https/) && !redirects(booking.harbourline.lab): Good. Load it: `sudo systemctl reload nginx`.
~ if has(/etc/nginx/sites-available/booking, /return 30[27]/): That is a temporary move. For good, it is 301.
## hsts > A good web server
One gap is left: the very first request with http. An attacker in the Wi-Fi can answer it, and the visitor never comes to https. With **HSTS**, the browser remembers for a year that this site speaks only https.
? It is a header of the answer. nginx adds it with `add_header`, in the block with `listen 443`.
? `add_header Strict-Transport-Security "max-age=31536000";`
? Test, reload, and look: `curl -I https://booking.harbourline.lab`.
! sudo sed -i 's|^    ssl_protocols.*|&\n    add_header Strict-Transport-Security "max-age=31536000";|' /etc/nginx/sites-available/booking
! sudo nginx -t
! sudo systemctl reload nginx
! curl -I https://booking.harbourline.lab
~ if hsts(booking.harbourline.lab): The server sends it. Now look at the header yourself: `curl -I https://booking.harbourline.lab`.
~ if has(/etc/nginx/sites-available/booking, /max-age=\d{1,7}\b/): That is less than a year. A year has 31536000 seconds.
~ if has(/etc/nginx/sites-available/booking, /Strict-Transport-Security/): It is in the file. Test it and load it: `sudo nginx -t`, `sudo systemctl reload nginx`.
## watch > Test a server
Finally, make sure that this never surprises anybody again. The file on the disk is not enough: ask the running server, because that is what the customers get. Two commands that you know, with a pipe between them.
? `openssl s_client` fetches the certificate, `openssl x509 -noout -enddate` reads the date.
? `openssl s_client -connect booking.harbourline.lab:443 </dev/null 2>/dev/null | openssl x509 -noout -enddate`
? It ends on **17 Jan** 2027. Put a reminder two weeks earlier, or better, let it renew itself.
! openssl s_client -connect booking.harbourline.lab:443 </dev/null 2>/dev/null | openssl x509 -noout -enddate
~ ans 19 oct: That is the first day. Look at notAfter.
~ cmd /^openssl x509 -in \/etc/: That is the file on the disk. Ask the running server, with `openssl s_client`.
