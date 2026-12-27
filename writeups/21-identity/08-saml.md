# One sign-in for everything

Nobody can sign in to Cargo Desk since yesterday afternoon, because Harbour ID has a new signing key. Follow a sign-in with SAML message by message, bring the new certificate over, and find out what each of the checks is good for by switching it off.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/21-identity/08-saml) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Nobody gets in

### 1. Open Cargo Desk, `https://cargo.harbourline.lab/`. It sends you to Harbour ID. Sign in there as mary, and read the error at the end

Watch the address bar while you do it. You begin at Cargo Desk, you type your password at Harbour ID, and you end at Cargo Desk again. The password was right. It fails only in the last step.

- The browser goes back to Cargo Desk, and there stands: the signature was not made with the key of our certificate.

### 2. Open **SAML Tracer**. The first message is the `AuthnRequest`, the question of Cargo Desk. Which name stands in `Issuer`?

Cargo Desk does not send a password question. It only says: this is me, please tell me who sits there, and send the answer to this address. The tracer shows it readable, although it was packed in the address.

- In the upper list of **SAML Tracer**, choose the row with `/saml/sso?SAMLRequest=`. It has the mark SAML.
- The tab `SAML` shows the XML. Look for `saml:Issuer`.

**Answer:** `https://cargo.harbourline.lab/saml`

### 3. The second message is the `Response`, the answer. With which `NameID` does Harbour ID name the person?

Now the answer. It is long, because half of it is the signature. For Cargo Desk, only a few lines count: who says it, about whom, for whom, and until when.

- Choose the row with `POST` and `/saml/acs`.
- Look for `saml:NameID`. In the terminal: `./get-answer.sh`, then `xmllint --format answer.xml`.

**Answer:** `mary@harbourline.lab`

## A new key

### 4. The answer is signed. Cargo Desk checks the signature with the certificate in `/srv/cargo/idp.pem`. At what time did this certificate end?

The signature is fine. It was made with a new key, and Cargo Desk still compares it with the old certificate. The file tells you when this was going to happen. Nobody had written the date into the calendar.

- `openssl x509` reads a certificate. `-enddate` prints the end.
- `openssl x509 -in /srv/cargo/idp.pem -noout -enddate`

**Answer:** `16:30`

### 5. The new certificate stands in the metadata: `https://id.harbourline.lab/saml/metadata`. Put it into `/srv/cargo/idp.pem`, restart `cargo`, and sign in

The metadata of Harbour ID is public, so everybody can fetch the new certificate. In it, the certificate is one long line without BEGIN and END. Bring it into the form that Cargo Desk can read.

```
(echo '-----BEGIN CERTIFICATE-----'; curl -s https://id.harbourline.lab/saml/metadata | xmllint --xpath 'string(//*[local-name()="X509Certificate"])' - | fold -w 64; echo '-----END CERTIFICATE-----') > new.pem
openssl x509 -in new.pem -noout -subject -dates
sudo cp new.pem /srv/cargo/idp.pem
sudo systemctl restart cargo
./get-answer.sh; ./send.sh answer.xml
```

## Test the lock

### 6. Now test the lock. `./get-answer.sh` fetches a fresh answer. Change the role `staff` into `admin` in `answer.xml`, and send it with `./send.sh answer.xml`

You are a user with ambition now. The answer lies on your own disk, and it is only text. You write a better role into it. But the signature was made for the old text.

```
./get-answer.sh
sed -i 's/>staff</>admin</' answer.xml
./send.sh answer.xml
```

### 7. What would the idea of Martin have done? Set `SAML_CHECK_SIGNATURE = False`, restart, and send the changed answer again

"Only for a moment, until the certificate is there." Look at what this moment means. Any user, a text editor, one word. You did not steal a password, and the log says that Mary is an admin.

```
sudo sed -i 's/^SAML_CHECK_SIGNATURE.*/SAML_CHECK_SIGNATURE = False/' /srv/cargo/settings.py
sudo systemctl restart cargo
./send.sh answer.xml
```

### 8. Switch the check on again. The changed answer must be refused

Now you can explain to Martin why not. Close the door again, and prove that it is closed.

```
sudo sed -i 's/^SAML_CHECK_SIGNATURE.*/SAML_CHECK_SIGNATURE = True/' /srv/cargo/settings.py
sudo systemctl restart cargo
./send.sh answer.xml
```

### 9. A real signature is not enough. `./get-answer.sh canteen` fetches an answer that Harbour ID made for the canteen. Send it to Cargo Desk, and see what happens

This time you change nothing. The signature is real, the key is right, the person is right. Only one thing is wrong: the answer was written for somebody else. Imagine that the canteen belongs to a small company with a curious owner.

```
./get-answer.sh canteen
xmllint --format answer.xml | grep '<saml:Audience>'
./send.sh answer.xml
```

### 10. Switch on the three missing checks: is it for us, did we ask for it, was it used before?

Three more questions, and each of them stops something that a perfect signature cannot stop. Good libraries ask them by themselves, if nobody switches them off.

```
sudo sed -i 's/^SAML_CHECK_AUDIENCE.*/SAML_CHECK_AUDIENCE = True/; s/^SAML_ONLY_ASKED.*/SAML_ONLY_ASKED = True/; s/^SAML_ONLY_ONCE.*/SAML_ONLY_ONCE = True/' /srv/cargo/settings.py
sudo systemctl restart cargo
```

### 11. Fetch a fresh answer for Cargo Desk and send it twice. The second time it must fail

Somebody has recorded an answer, perhaps in a log or in a file for the support. It is signed, it is for us, it is fresh. But it was here before. The first use counts, and after that it is only paper.

```
./get-answer.sh
./send.sh answer.xml
./send.sh answer.xml
```

### 12. Fetch one more, but wait before you send it: `labclock +10m`

The answer is good for five minutes. That is enough for a browser, and too short for somebody who finds it in a file tomorrow. If the clocks of the two servers are far apart, this check fails for honest people as well.

```
./get-answer.sh
labclock +10m
./send.sh answer.xml
```
