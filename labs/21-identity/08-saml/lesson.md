# One sign-in for everything

## What you'll learn
- What single sign-on is, and who plays which part
- How to read the two messages of SAML
- Why a new signing key can close a whole company
- Which checks an application must make, and what happens without them

## Why single sign-on?
A company has fifty applications. Fifty passwords for each person would be a disaster: weak ones, reused ones, and accounts that nobody deletes when somebody leaves.

With **single sign-on (SSO)**, one service does the sign-in for all of them. You sign in once in the morning. The other applications ask this service who you are.

| Name | Short | Here | Does |
|---|---|---|---|
| **Identity provider** | IdP | Harbour ID | Checks passwords, passkeys, limits. Makes signed statements |
| **Service provider** | SP | Cargo Desk | Believes the statements, if they are right |
| **Assertion** | | | The signed statement: this is Mary, she signed in at 09:14, for you |

The good side: one strong door, one log, one place where you switch an account off. The dark side: whoever steals this one sign-in, or the signing key, gets everything.

**SAML 2.0** is a standard from 2005 for this. It is old and written in XML, and you find it in almost every large company. The newer way, OpenID Connect, comes in lab 10.

## The way of the messages
Harbour ID and Cargo Desk never talk to each other directly. The browser carries everything.

1. Mary opens Cargo Desk. It does not know her.
2. Cargo Desk sends the browser to Harbour ID, with a question in the address: `SAMLRequest`. Inside is an **AuthnRequest**.
3. Mary signs in at Harbour ID, if she has not done it yet.
4. Harbour ID gives the browser a page with an invisible form. In it is the **Response**, in the field `SAMLResponse`. A small script sends the form to Cargo Desk at once.
5. Cargo Desk checks everything, and opens its own session with its own cookie.

The messages are packed. The answer is written in Base64. The question is first made smaller (deflate) and then written in Base64. **This is packing, not encryption.** The window **SAML Tracer** unpacks them, like the browser extensions with this purpose. In the terminal:

```
./get-answer.sh
xmllint --format answer.xml
xmllint --xpath 'string(//*[local-name()="NameID"])' answer.xml
```

`xmllint` reads XML. With `--xpath` it prints only one part. `local-name()` means the name without the letters before the colon.

## Inside the assertion

| Element | Question |
|---|---|
| `Issuer` | Who says this? |
| `Signature` | Is it really from him, and unchanged? |
| `NameID` | About whom? |
| `Audience` | For which application? |
| `NotBefore`, `NotOnOrAfter` | From when until when? |
| `InResponseTo` | To which question is this the answer? |
| `AuthnContextClassRef` | How did the person sign in? |
| `AttributeStatement` | What else? Name, role, groups |

The signature is made with the private key of Harbour ID. Cargo Desk has the certificate with the public key, in a file. The signature covers the whole assertion. One other letter, and it does not fit any more.

## A new key
Certificates end, and keys are replaced. If the IdP signs with a new key and an application still has the old certificate, every sign-in fails, for everybody, in the same minute. This is one of the most common breakdowns with SAML.

Harbour ID shows its current certificate in its **metadata**, a public XML file. From there you build a PEM file. You know this format: a line with BEGIN, Base64 in lines of 64 signs, a line with END.

```
openssl x509 -in /srv/cargo/idp.pem -noout -enddate
(echo '-----BEGIN CERTIFICATE-----'
 curl -s https://id.harbourline.lab/saml/metadata | xmllint --xpath 'string(//*[local-name()="X509Certificate"])' - | fold -w 64
 echo '-----END CERTIFICATE-----') > new.pem
openssl x509 -in new.pem -noout -subject -dates
sudo cp new.pem /srv/cargo/idp.pem
sudo systemctl restart cargo
```

Look at the new certificate before you copy it, and ask a colleague of the IdP for the fingerprint. Whoever can give you a false certificate can sign in as everybody.

**Never switch the check off "for a moment".** The answer travels through the browser of the user. Without the check, every user can write into it whatever he wants.

## Five checks
| Setting of Cargo Desk | Question | Without it |
|---|---|---|
| `SAML_CHECK_SIGNATURE` | Is it real? | Everybody is an admin, if he wants to be |
| `SAML_CHECK_AUDIENCE` | Is it for us? | The canteen can sign in here with the answers that it gets |
| `SAML_CHECK_TIME` | Is it fresh? | An answer from last year works |
| `SAML_ONLY_ASKED` | Did we ask for it? | A stranger can slip a foreign answer under your browser |
| `SAML_ONLY_ONCE` | Was it used already? | A recorded answer works a second time |

Clocks differ a little, so there is `SAML_CLOCK_SKEW` with 60 seconds.

There is one more famous mistake, **signature wrapping**: the program checks the signature of one assertion and then reads the name from another one that somebody has put beside it. That is why nobody should write the check himself. Use a good library, and keep it up to date.

And if the signing key itself is stolen? Then a thief makes perfect assertions for everybody. This is called **Golden SAML**. In 2020, attackers used it in the case of SolarWinds. The signing key belongs into special hardware.

## The settings
They stand in `/srv/cargo/settings.py`. The service reads them when it starts: `sudo systemctl restart cargo`.

## Walkthrough
1. Open `https://cargo.harbourline.lab/`, sign in as mary.
2. SAML Tracer, the row with `/saml/sso?SAMLRequest=`.
3. The row with `POST` and `/saml/acs`.
4. `openssl x509 -in /srv/cargo/idp.pem -noout -enddate`
5. The commands from "A new key", then open Cargo Desk again.
6. `./get-answer.sh`, `sed -i 's/>staff</>admin</' answer.xml`, `./send.sh answer.xml`
7. `SAML_CHECK_SIGNATURE = False`, restart, `./send.sh answer.xml`
8. `SAML_CHECK_SIGNATURE = True`, restart, `./send.sh answer.xml`
9. `./get-answer.sh canteen`, `./send.sh answer.xml`
10. The three settings to `True`, restart.
11. `./get-answer.sh`, and `./send.sh answer.xml` twice.
12. `./get-answer.sh`, `labclock +10m`, `./send.sh answer.xml`

## Further reading
- [SAML 2.0, technical overview, OASIS](https://docs.oasis-open.org/security/saml/Post2.0/sstc-saml-tech-overview-2.0.html)
- [SAML Security Cheat Sheet, OWASP](https://cheatsheetseries.owasp.org/cheatsheets/SAML_Security_Cheat_Sheet.html)
- [NIST SP 800-63C-4, federation](https://pages.nist.gov/800-63-4/sp800-63c.html)
- [MITRE ATT&CK T1606.002, forged SAML tokens](https://attack.mitre.org/techniques/T1606/002/)
