# Nobody gets in
## closed > The way of the messages
Watch the address bar while you do it. You begin at Cargo Desk, you type your password at Harbour ID, and you end at Cargo Desk again. The password was right. It fails only in the last step.
? Type `https://cargo.harbourline.lab/` into Tidebrowser. The sign-in page belongs to Harbour ID.
? Sign in as `mary` with `Lantern-Quay-7`.
? The browser goes back to Cargo Desk, and there stands: the signature was not made with the key of our certificate.
~ if tide.url ~ /id\.harbourline\.lab/: You are at Harbour ID. Sign in as mary, and the browser goes on by itself.
## request > The way of the messages
Cargo Desk does not send a password question. It only says: this is me, please tell me who sits there, and send the answer to this address. The tracer shows it readable, although it was packed in the address.
? In the upper list of **SAML Tracer**, choose the row with `/saml/sso?SAMLRequest=`. It has the mark SAML.
? The tab `SAML` shows the XML. Look for `saml:Issuer`.
? The issuer is **https://cargo.harbourline.lab/saml**.
~ ans https://id.harbourline.lab/saml: That is the issuer of the answer. Look at the first message, the question.
~ ans https://cargo.harbourline.lab/saml/acs: This is the address for the answer. The issuer is a little shorter.
## person > Inside the assertion
Now the answer. It is long, because half of it is the signature. For Cargo Desk, only a few lines count: who says it, about whom, for whom, and until when.
? Choose the row with `POST` and `/saml/acs`.
? Look for `saml:NameID`. In the terminal: `./get-answer.sh`, then `xmllint --format answer.xml`.
? The NameID is **mary@harbourline.lab**.
~ ans mary: In SAML the name is written in full here. Look at the text between the two tags.
~ ans mary oakley: This is an attribute, further down. The task asks for the NameID.
# A new key
## old > A new key
The signature is fine. It was made with a new key, and Cargo Desk still compares it with the old certificate. The file tells you when this was going to happen. Nobody had written the date into the calendar.
? `openssl x509` reads a certificate. `-enddate` prints the end.
? `openssl x509 -in /srv/cargo/idp.pem -noout -enddate`
? It ended on **Nov 17 16:30:00 2026 GMT**, yesterday afternoon.
~ ans nov 17 16:30:00 2023 gmt: This is the beginning. You need `-enddate`.
~ cmd /openssl x509(?!.*-noout)/: With `-noout`, the certificate itself is not printed.
## repair > A new key
The metadata of Harbour ID is public, so everybody can fetch the new certificate. In it, the certificate is one long line without BEGIN and END. Bring it into the form that Cargo Desk can read.
? The lesson has the commands. They write `new.pem`. Look at it with `openssl x509 -in new.pem -noout -subject -dates`.
? `sudo cp new.pem /srv/cargo/idp.pem`, `sudo systemctl restart cargo`. Then open Cargo Desk in the browser once more.
? In one line: `(echo '-----BEGIN CERTIFICATE-----'; curl -s https://id.harbourline.lab/saml/metadata | xmllint --xpath 'string(//*[local-name()="X509Certificate"])' - | fold -w 64; echo '-----END CERTIFICATE-----') > new.pem`
! (echo '-----BEGIN CERTIFICATE-----'; curl -s https://id.harbourline.lab/saml/metadata | xmllint --xpath 'string(//*[local-name()="X509Certificate"])' - | fold -w 64; echo '-----END CERTIFICATE-----') > new.pem
! openssl x509 -in new.pem -noout -subject -dates
! sudo cp new.pem /srv/cargo/idp.pem
! sudo systemctl restart cargo
! ./get-answer.sh; ./send.sh answer.xml
~ if setting(cargo, SAML_CHECK_SIGNATURE == False): This is the idea of Martin. It opens the door for everybody. Set it back to `True`, and bring the new certificate over.
~ if has(/home/learner/new.pem, /BEGIN CERTIFICATE/): You have made `new.pem`. Copy it over `/srv/cargo/idp.pem` with `sudo cp`, and restart `cargo`.
~ if rawLike(/saml\/acs[\s\S]*certificate file cannot be read/): Cargo Desk cannot read the file. It needs the line with BEGIN, the text in lines of 64 signs, and the line with END.
# Test the lock
## forge > Five checks
You are a user with ambition now. The answer lies on your own disk, and it is only text. You write a better role into it. But the signature was made for the old text.
? `./get-answer.sh`, then change the file. `sed -i 's/>staff</>admin</' answer.xml` does it.
? Then `./send.sh answer.xml`.
? The error: the assertion was changed after the signature.
! ./get-answer.sh
! sed -i 's/>staff</>admin</' answer.xml
! ./send.sh answer.xml
~ if store(cargo, in >= 2): The unchanged answer was accepted. Change `staff` into `admin` in the file before you send it.
~ cmd /xmllint --format answer.xml >/: The formatter adds spaces, and that breaks the signature, too. Change only the one word.
## trust > Five checks
"Only for a moment, until the certificate is there." Look at what this moment means. Any user, a text editor, one word. You did not steal a password, and the log says that Mary is an admin.
? `SAML_CHECK_SIGNATURE = False` in `/srv/cargo/settings.py`, then `sudo systemctl restart cargo`.
? Then send the same changed file again: `./send.sh answer.xml`.
? The last lines say `"role": "admin"`. If the answer is too old, fetch a new one and change it again.
! sudo sed -i 's/^SAML_CHECK_SIGNATURE.*/SAML_CHECK_SIGNATURE = False/' /srv/cargo/settings.py
! sudo systemctl restart cargo
! ./send.sh answer.xml
~ if setting(cargo, SAML_CHECK_SIGNATURE == False) && rawLike(/"role": "staff"/): This was an unchanged answer. Change `staff` into `admin` before you send it.
~ if has(/srv/cargo/settings.py, /^SAML_CHECK_SIGNATURE\s*=\s*False/m): The file has changed. Restart `cargo`, and send the changed answer.
## back > Five checks
Now you can explain to Martin why not. Close the door again, and prove that it is closed.
? `SAML_CHECK_SIGNATURE = True`, then the restart.
? `./send.sh answer.xml` with the changed file must fail.
? `sudo sed -i 's/^SAML_CHECK_SIGNATURE.*/SAML_CHECK_SIGNATURE = True/' /srv/cargo/settings.py`
! sudo sed -i 's/^SAML_CHECK_SIGNATURE.*/SAML_CHECK_SIGNATURE = True/' /srv/cargo/settings.py
! sudo systemctl restart cargo
! ./send.sh answer.xml
~ if setting(cargo, SAML_CHECK_SIGNATURE == True): The check is on. Send the changed file once more, and see that it is refused.
## other > Five checks
This time you change nothing. The signature is real, the key is right, the person is right. Only one thing is wrong: the answer was written for somebody else. Imagine that the canteen belongs to a small company with a curious owner.
? `./get-answer.sh canteen`, then `./send.sh answer.xml`.
? Look into the file: `xmllint --format answer.xml | grep Audience`
? Cargo Desk says: good morning, Mary. It should not.
! ./get-answer.sh canteen
! xmllint --format answer.xml | grep '<saml:Audience>'
! ./send.sh answer.xml
~ if setting(cargo, SAML_CHECK_AUDIENCE == True): The check is on already. To see why it is needed, switch it off for this task.
## strict > Five checks
Three more questions, and each of them stops something that a perfect signature cannot stop. Good libraries ask them by themselves, if nobody switches them off.
? Three lines: `SAML_CHECK_AUDIENCE`, `SAML_ONLY_ASKED`, `SAML_ONLY_ONCE`.
? All three `True`, then `sudo systemctl restart cargo`.
? `sudo sed -i 's/^\(SAML_CHECK_AUDIENCE\|SAML_ONLY_ASKED\|SAML_ONLY_ONCE\) = False/\1 = True/' /srv/cargo/settings.py`
! sudo sed -i 's/^SAML_CHECK_AUDIENCE.*/SAML_CHECK_AUDIENCE = True/; s/^SAML_ONLY_ASKED.*/SAML_ONLY_ASKED = True/; s/^SAML_ONLY_ONCE.*/SAML_ONLY_ONCE = True/' /srv/cargo/settings.py
! sudo systemctl restart cargo
~ if setting(cargo, SAML_CHECK_AUDIENCE == True): The first one is on. Look at the other two.
~ if has(/srv/cargo/settings.py, /^SAML_ONLY_ONCE\s*=\s*True/m): The file has changed. Restart `cargo`.
## twice > Five checks
Somebody has recorded an answer, perhaps in a log or in a file for the support. It is signed, it is for us, it is fresh. But it was here before. The first use counts, and after that it is only paper.
? `./get-answer.sh`, then `./send.sh answer.xml` two times.
? The first time you see Mary, the second time an error.
? The error: this assertion was used already.
! ./get-answer.sh
! ./send.sh answer.xml
! ./send.sh answer.xml
~ if sinceRawLike(strict, /^POST \/saml\/acs [\s\S]*=>\nHTTP\/\S+ 303/): It worked once. Now send exactly the same file again.
~ if sinceRawLike(strict, /wrong audience/): This is still the answer for the canteen. Fetch one without `canteen`.
## late > Five checks
The answer is good for five minutes. That is enough for a browser, and too short for somebody who finds it in a file tomorrow. If the clocks of the two servers are far apart, this check fails for honest people as well.
? `./get-answer.sh`, then `labclock +10m`, then `./send.sh answer.xml`.
? Do not send it before you move the clock.
? The error: the assertion is too old.
! ./get-answer.sh
! labclock +10m
! ./send.sh answer.xml
~ if sinceRawLike(strict, /used already/): If you have sent it before, you see the other error. Fetch a new one, and wait before you send it.
