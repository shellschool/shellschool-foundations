# Read one
## issuer > What is inside
A **certificate** says: this public key belongs to this name. An authority signs that sentence. So the first question is always: who says so?
? Open the **Certificate Viewer** with the yellow icon. Choose `certs/site/harbourline.crt`.
? Look at the part "Issued by".
? The common name of the issuer is **Meridian TLS CA 3**.
! openssl x509 -in site/harbourline.crt -noout -issuer
~ ans harbourline logistics: That is the owner. Who signed it?
~ ans meridian trust ltd: That is the organisation. Take the common name, CN.
~ ans www.harbourline.lab: That is the name it was issued **to**.
## names > What is inside
One certificate can be valid for several names. They stand in the field **Subject Alternative Name**. Browsers look only there. If your name is missing, visitors get a big red warning.
? In the viewer, look at "Names". Or open the tab Details and find the extension subjectAltName.
? In the terminal: `openssl x509 -in site/harbourline.crt -noout -ext subjectAltName`
? The third name is **booking.harbourline.lab**.
! openssl x509 -in site/harbourline.crt -noout -ext subjectAltName
~ ans www.harbourline.lab: That is one of the two that you know. There is a third one.
~ ans meridian tls ca 3: That is the authority. Look at the names that the certificate is valid for.
## root > The chain
Who vouches for the one who vouches? The chain goes upwards until it reaches a **root**, which is on the list of your computer. This file contains the server and the intermediate certificate, so the viewer can draw the whole tree.
? Open `certs/site/fullchain.crt`. The tree has three levels.
? The root is at the top, with a lock.
? It is **Meridian Global Root G2**.
~ ans meridian tls ca 3: That is the one in the middle. Look one level higher.
## end > What is inside
Every certificate ends some day. When nobody notices, the website is suddenly "not safe" for all visitors. It has happened to very large companies. The terminal can tell you the date, and a script can ask every night.
? `openssl x509` reads certificates. `-noout` leaves the PEM text away.
? The option is `-dates`, or only `-enddate`.
? `openssl x509 -in site/harbourline.crt -noout -enddate` says **7 Jan** 2027.
! openssl x509 -in site/harbourline.crt -noout -dates
~ ans 9 oct: That is the first day. Look at notAfter.
~ prog openssl
# Check the chain
## gap > The chain
Now let openssl check it. It knows the roots of this computer, but this certificate was not signed by a root. Something in between is missing. Remember the message. You will see it again.
? The command is `openssl verify`, with the file.
? `openssl verify site/harbourline.crt`
? "unable to get local issuer certificate" means: I do not find the certificate of the one who signed.
! openssl verify site/harbourline.crt
~ cmd /verify .*fullchain/: openssl reads only the first certificate of the file here. Try it with `harbourline.crt`.
## chain > The chain
Close the gap. A server must send the intermediate certificate along with its own. Here, you hand it to openssl yourself. `-untrusted` means only: check this one too, do not believe it blindly.
? The option comes before the file that you check.
? `-untrusted site/chain.crt`
? `openssl verify -untrusted site/chain.crt site/harbourline.crt` answers OK.
! openssl verify -untrusted site/chain.crt site/harbourline.crt
~ cmd /verify -CAfile \S*chain\.crt/: With `-CAfile`, you tell openssl to trust it as a root, which it is not. Use `-untrusted`.
~ cmd /verify site\/harbourline\.crt site\/chain\.crt/: Now openssl checks two separate files. Put `-untrusted` before `site/chain.crt`.
## expired > Messages
A folder full of old certificates, as every company has one. Let openssl check all of them at once. Each one gives another message, and each message means other work.
? Use the last command, with `old/*.crt` at the end.
? `openssl verify -untrusted site/chain.crt old/*.crt`. Read the line with "lookup".
? "certificate has expired" belongs to **wiki.crt**.
! openssl verify -untrusted site/chain.crt old/mail.crt old/nas.crt old/wiki.crt
~ ans nas.crt: That one has another problem. Which one is too old?
~ ans mail.crt: That one is OK.
## self > Self-signed
"I am me, and I can prove it, because I say so." That is a **self-signed** certificate. It encrypts well, but proves nothing. For a storage box in the cellar, it is a start. Better would be a certificate from your own authority.
? You have already seen the message in the output of the last task.
? Subject and issuer are the same in such a certificate: `openssl x509 -in old/nas.crt -noout -subject -issuer`.
? It is **nas.crt**.
! openssl x509 -in old/nas.crt -noout -subject -issuer
~ ans wiki.crt: That one was signed by Meridian, but it is too old.
## match > Which key belongs to it?
A server does not start when key and certificate do not fit. The error message is confusing, so check it before. Both files contain the public key. If it is the same one, they belong together.
? Take the public key out of the certificate with `-pubkey`, and out of the private key with `-pubout`.
? `openssl x509 -in site/harbourline.crt -noout -pubkey`, and `openssl pkey -in keys/key-a.pem -pubout`. Compare, by eye or with `sha256sum`.
? It fits **key-b.pem**.
! openssl x509 -in site/harbourline.crt -noout -pubkey; openssl pkey -in keys/key-a.pem -pubout; openssl pkey -in keys/key-b.pem -pubout
~ ans key-a.pem: Compare the lines again. This one has another public key.
# Be the authority
## csr > Ask for a certificate
Now the time server. The key is made where it will be used, and it stays there. To the authority you send only a **request**, the CSR: the public key, the name, and a signature that shows that you have the private key.
? The command is `openssl req -new`. The lesson has the whole line, under "Ask for a certificate".
? You need `-keyout time.key`, `-out time.csr`, `-subj` with the CN, and `-addext` with the subjectAltName.
? `openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout time.key -out time.csr -subj "/O=Harbourline Logistics/CN=time.harbourline.lab" -addext "subjectAltName=DNS:time.harbourline.lab"`
! openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout time.key -out time.csr -subj "/O=Harbourline Logistics/CN=time.harbourline.lab" -addext "subjectAltName=DNS:time.harbourline.lab"
~ if exists(/home/learner/certs/time.csr) && !csrLike(/home/learner/certs/time.csr, /DNS:/): The request has no subjectAltName. Browsers would refuse the certificate. Add `-addext "subjectAltName=DNS:time.harbourline.lab"`.
~ if key(/home/learner/certs/time.key, locked): The key has a password now, so the server could not start alone. Add `-nodes`.
## issue > An authority of your own
Change your chair. You are the authority now. You have checked that the time server belongs to Harbourline. You sign with the key of the CA. Look after this key better than after anything else in the house.
? `openssl x509 -req` turns a request into a certificate. It needs the certificate and the key of the CA.
? `-CA ca/ca.crt -CAkey ca/ca.key -CAcreateserial -days 90`, and `-copy_extensions copy` for the names.
? `openssl x509 -req -in time.csr -CA ca/ca.crt -CAkey ca/ca.key -CAcreateserial -days 90 -copy_extensions copy -out time.crt`
! openssl x509 -req -in time.csr -CA ca/ca.crt -CAkey ca/ca.key -CAcreateserial -days 90 -copy_extensions copy -out time.crt
~ if cert(/home/learner/certs/time.crt) && !certLike(/home/learner/certs/time.crt, /DNS:time/): The names from the request got lost. Add `-copy_extensions copy`.
~ if cert(/home/learner/certs/time.crt) && !keycert(/home/learner/certs/time.key, /home/learner/certs/time.crt): This certificate belongs to another key. Did you make the key again after the request?
## trust > An authority of your own
The certificate is right, but no computer knows your CA. `openssl verify time.crt` fails. Put the CA on the list of this computer. In a company, the administration does this for all machines.
? Ubuntu wants the file in `/usr/local/share/ca-certificates`, with the ending `.crt`. Then the list is built again.
? `sudo cp ca/ca.crt /usr/local/share/ca-certificates/harbourline.crt`
? Then `sudo update-ca-certificates`. After that, `openssl verify time.crt` says OK.
! sudo cp ca/ca.crt /usr/local/share/ca-certificates/harbourline.crt
! sudo update-ca-certificates
! openssl verify time.crt
~ if exists(/usr/local/share/ca-certificates/harbourline.crt) && !trusts(Harbourline Internal CA): The file is in place. Now build the list again: `sudo update-ca-certificates`.
~ cmd /cp \S*ca\.key/: Never the key! Only the certificate, `ca/ca.crt`.
~ cmd /ca-certificates\/\S+\.pem/: The name must end in `.crt`, or the tool ignores it.
## crl > Called back
Somebody stole the private key of a crane. The certificate has not expired, so it still looks good. The CA has put it on a **revocation list**. The list has no names, only serial numbers.
? Read the list: `openssl crl -in ca/revoked.crl -noout -text`.
? Then the serial numbers of both certificates: `openssl x509 -in ca/crane-1.crt -noout -serial`, and the same for crane-2.crt.
? The number on the list belongs to **crane-2.crt**. The reason: key compromise.
! openssl crl -in ca/revoked.crl -noout -text; for n in 1 2; do openssl x509 -in ca/crane-$n.crt -noout -serial; done
~ ans crane-1.crt: Compare the serial numbers again.
