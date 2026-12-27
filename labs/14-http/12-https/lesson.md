# HTTPS, and who you are talking to

## What you'll learn
- What https protects, and what it does not
- How a certificate proves a name
- What the five usual warnings mean, and who has to repair them
- How a browser remembers that a site wants https: HSTS

## Three promises
**HTTPS** is HTTP inside **TLS** (Transport Layer Security). The messages are the same as in all labs before. TLS adds three promises:

| Promise | Means |
|---|---|
| **Secret** | Nobody on the way can read it |
| **Unchanged** | Nobody on the way can change it without being noticed |
| **The right one** | You really talk to the owner of this name |

What it does **not** promise: that the owner is honest, or that the site has no holes. A criminal can have a perfect lock for his own name.

What others can still see: the IP address, usually the name of the site (it is sent at the start, in a field called **SNI**), and how much you load. They cannot see the path, the headers, the cookies or the body.

TLS 1.2 and 1.3 are good. The versions 1.0 and 1.1 were retired in 2021 (RFC 8996), and browsers refuse them. SSL is the old name from before 1999. All its versions are broken. How the encryption works is the subject of the module about cryptography.

## What a certificate says
A certificate is like an identity card for a server:

| Field | Example |
|---|---|
| Names (Subject Alternative Name) | `shop.harbourline.lab`, `www.harbourline.lab` |
| Issued by | Lighthouse R7 |
| Valid from, until | Often 90 days. Since March 2026, public ones may last 200 days at most |
| Public key | Fits to a secret key that only the server has |
| Signature | Of the issuer, over all of this |

A **certificate authority** (CA) signs it. Before that, the authority tests if you control the name. Your computer has a list of about 150 authorities that it trusts. Between them and the certificate there is mostly one more, the **intermediate**:

```
shop.harbourline.lab  <-  Lighthouse R7  <-  Lighthouse Root CA X1
the server                intermediate       in the list of your computer
```

This is the **chain**. If one link is missing, or unknown, or too old, there is a warning.

## Looking with openssl
```
openssl s_client -connect shop.harbourline.lab:443 </dev/null
openssl s_client -connect shop.harbourline.lab:443 </dev/null 2>/dev/null | openssl x509 -noout -dates
openssl x509 -in file.crt -noout -subject -issuer -ext subjectAltName
```

`s_client` opens a connection and shows the certificate. `</dev/null` closes it again at once. `x509` reads a certificate. After `-noout` you say what you want to know.

`curl -v` shows the most important lines, too. If a certificate is bad, curl stops with the exit code **60**.

## The five warnings

| Warning | Means | Who repairs it? |
|---|---|---|
| **Expired** | The date is over. Or your own clock is wrong | The server: renew it, best automatically |
| **Self-signed** | The server signed its own card | The server: get a real one |
| **Wrong name** | It is a card, but of somebody else | The server: a certificate with the right name. Or you are on the wrong server |
| **Unknown authority** | Somebody signed it whom you do not know | Often a company with an authority of its own. Your computer needs its certificate |
| **Old version** | The server speaks only TLS 1.0 or 1.1 | The server: update it |

**May I click "go on"?** The warning says: I cannot prove who this is. Perhaps the owner forgot something. Perhaps somebody sits in between, and his fake certificate looks exactly like this. You cannot tell the two apart by looking at the page. So the answer is no, and above all not where you type a password.

And there is a second damage: people who click ten warnings away every day will also click the eleventh.

**In scripts:** `curl -k` switches off the check. It is the same as clicking "go on" every time, and nobody sees it.

## An authority of your own
Many companies sign the certificates of their internal servers themselves. That is a good solution, if every computer knows the company's authority. On Ubuntu and Debian:

```
sudo cp harbourline-ca.crt /usr/local/share/ca-certificates/
sudo update-ca-certificates
```

The name must end with `.crt`. The second command reads the folder and adds the certificate to the list. For one single command there is `curl --cacert harbourline-ca.crt https://...`. Some browsers keep their own list, so there you have to import the file, too. Tidebrowser uses the list of the system.

Think before you do this. Whoever owns the secret key of this authority can now make a certificate for **every** name, also for your bank, and your computer will believe it. So take such a file only from a source that you can check, and never because a website asks you to. In the lab about the proxy you will see this from the other side.

## HSTS: a good memory
You type `shop.harbourline.lab`. Many browsers try http first, and the server sends them to https. This first step is not protected. Somebody in the same Wi-Fi can catch it, and keep you on http for the whole visit.

So the server can say:

```
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

This means: for the next 31536000 seconds, a year, use only https with me. From now on:

- The browser changes `http://` to `https://` by itself, before anything leaves the computer. The DevTools show it as **307 Internal Redirect**.
- If the certificate is bad, there is no button to go on.

| Part | Means |
|---|---|
| `max-age` | How long, in seconds. `0` deletes the rule |
| `includeSubDomains` | Also for all names below |
| `preload` | The owner asks to be put into the list that is built into browsers |

The header counts only if it arrives over https. Over http, browsers ignore it, because anybody could have written it.

One hole is left: the very first visit. For that there is the **preload list**. Be careful with it. Getting off the list takes months. Begin with a small `max-age`, and make it larger when everything works.

HSTS does not replace the redirect from http to https. You need both.

## Walkthrough
1. Open the shop, and click the lock.
2. Read `Issued by`.
3. Read `Names`.
4. Read `Protocol`.
5. Open the archive, press `Details`.
6. `curl https://scales.harbourline.lab/; echo $?`
7. Open the museum, or use `openssl`.
8. Open the vault.
9. Open the timesheets, press `Details`.
10. `sudo cp ~/Downloads/harbourline-ca.crt /usr/local/share/ca-certificates/`, `sudo update-ca-certificates`, then open the page. The sudo password is `shellschool`.
11. `curl -I https://shop.harbourline.lab/`
12. F12, then type the address with `http://`, and look at the first line.

## Further reading
- [Transport Layer Security, MDN](https://developer.mozilla.org/en-US/docs/Web/Security/Transport_Layer_Security)
- [RFC 6797, HTTP Strict Transport Security](https://www.rfc-editor.org/rfc/rfc6797)
- [TLS Cheat Sheet, OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html)
