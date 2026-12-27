# A key that knows its door

## What you'll learn
- What a passkey is, and what happens when you make one and use one
- How to read the messages of WebAuthn in the browser
- Why a false page, an old answer and a stolen database are worth nothing
- What to do about lost devices

## No shared secret any more
A password and the key of a code app have the same weakness: **both sides know the secret**. So it can be stolen on both sides, and it can be typed into the wrong page.

A **passkey** works with a pair of keys, as you know them from the module Cryptography. The **private key** stays on your device, in a protected part of it. The **public key** goes to the website. To sign in, the website asks for a signature, and the device makes one. Your fingerprint, your face or a PIN opens the private key on the device. It is not sent anywhere.

The standard for the browser is called **WebAuthn**, the family around it **FIDO2**. A small USB stick that does the same is a **security key**.

## Making one
| Step | Who | What |
|---|---|---|
| 1 | Server | Sends a random **challenge**, its name (the **RP ID**, here `id.harbourline.lab`) and your account |
| 2 | Browser | Compares the RP ID with the address of the page. If they do not fit, it stops |
| 3 | Device | Asks for your finger or PIN, makes a new pair of keys for this one site |
| 4 | Server | Stores the public key and the number of the passkey |

RP means *relying party*: the website that relies on the proof.

## Using it
| Step | Who | What |
|---|---|---|
| 1 | Server | Sends a **new** challenge |
| 2 | Browser | Writes a small text, `clientDataJSON`: the kind of request, the challenge, and the **origin** of the page |
| 3 | Device | Signs this text and some data of its own, after your touch |
| 4 | Server | Checks: is the challenge mine, and still unused? Is the origin mine? Does the signature fit the public key? |

In `DevTools`, `Network`, tick `Keep log` first, because the list is cleared with every new page. Then you see two requests: `/passkey/options` brings the challenge, `/passkey/login` takes the answer. The parts of the answer are written in base64url. `clientDataJSON` is only text. Copy its value and decode it in the terminal:

```
echo 'eyJ0eXBlIjoid2ViYXV0aG4uZ2V0Iiwi...' | base64 -d
```

If `base64` complains at the end about an invalid input, a `=` is missing. The text before it is still right. You get something like this:

```
{"type":"webauthn.get","challenge":"k3Jx...","origin":"https://id.harbourline.lab","crossOrigin":false}
```

A page cannot lie about the origin, because the page does not write this text. The browser does.

## Why attacks fail
**The page in the middle.** The false page has the address `id-harbourline.example`. It asks for a passkey of `id.harbourline.lab`, and the browser refuses: `SecurityError`. It asks for one of its own address, and there is none: `NotAllowedError`. There is nothing that Mary could type or tap by mistake. This is what **phishing-resistant** means.

In the summer of 2022, attackers sent text messages with a false sign-in page to the staff of many companies. At Cloudflare, three people typed in their passwords. Nothing happened, because every sign-in there needs a security key, and the false page could not get an answer from it. The company did not blame the three.

**The recorded answer.** Somebody records a complete answer and sends it again. This is a **replay**. The challenge in it was used already, so the server refuses.

**The stolen database.** It holds public keys. With them you can check signatures, but not make any.

```
sudo hidctl keys mary
sudo hidctl keys mary | openssl pkey -pubin -noout -text
```

What is left? A passkey protects the sign-in, not the session after it. Malware on the computer can still copy the cookie (module Cookies, sessions and tokens). And if the website offers a weaker way beside it, attackers take the weaker way. A door of steel does not help beside an open window. That is why the last step in this lab is to switch the other methods off.

## Two kinds, and a lost device
| | Synced passkey | Passkey on one device |
|---|---|---|
| Lives | In the account of the phone maker or of a password manager, on all your devices | On one security key or one computer |
| Phone lost | Comes back on the new phone | Gone. You need a second one |
| Weak point | The account that syncs it | Your key ring |

So: **always two**. A second passkey on another device, or recovery codes in a safe place. When a device is stolen, sign in with the other one and remove the passkey of the stolen one. The public key is then deleted, and signatures of the lost device are worth nothing.

**User verification** means that the device checks *who* touches it, with a finger, a face or a PIN. Then a passkey is two proofs in one step: you have the device, and you are the right person. Without it, a found security key is enough. In Harbour ID:

| Setting | Values |
|---|---|
| `PASSKEY_RP_ID` | The name that the passkeys are made for. If you change it later, all of them stop working |
| `PASSKEY_USER_VERIFICATION` | `"required"`, `"preferred"` or `"discouraged"` |
| `MFA_METHODS` | Which methods are offered at all |

## What is simulated here
Tidebrowser asks where the passkey shall live, and shows a small window. Real browsers use the window of Windows, macOS or of your phone. The keys, the signatures and the checks in this lab are real, in the format of the standard.

## Walkthrough
1. Sign in with password and phone, `Security`, `Create a passkey`, `On this computer`.
2. `Account`, `Sign out`, then `Sign in with a passkey`.
3. `DevTools`, `Network`, tick `Keep log`. Sign out and in twice. Compare the rows `/passkey/options`, tab `Response`.
4. The row `/passkey/login`, tab `Payload`. Copy the long text of `clientDataJSON`, and decode it.
5. The two commands with `hidctl keys`.
6. The false page, `Sign in with a passkey`.
7. `Console` on the false page, the line of the task. Then `Close` in the window.
8. On the real page: right-click the row `/passkey/login`, `Type as curl`, then Enter in the terminal.
9. `Security`, `Create a passkey`, `On a security key`.
10. `Remove This computer`. Sign out, `Sign in with a passkey`, choose the one on this computer.
11. `PASSKEY_USER_VERIFICATION = "required"`, restart.
12. `MFA_METHODS = ["passkey"]`, restart.
13. The false page, name and password of Mary. Then look at `/panel`.

## Further reading
- [What are passkeys? passkeys.dev](https://passkeys.dev/docs/intro/what-are-passkeys/)
- [Web Authentication Level 3, W3C](https://www.w3.org/TR/webauthn-3/)
- [The attack that security keys stopped, Cloudflare, 2022](https://blog.cloudflare.com/2022-07-sms-phishing-attacks/)
- [Web Authentication API, MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Authentication_API)
