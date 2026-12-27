# Six digits from nowhere

## What you'll learn
- How an app and a server find the same code without talking to each other
- How to calculate a code with a key, a clock and HMAC
- Why clocks matter, and which settings make codes safe or useless
- What recovery codes are for

## The idea
A code from an app is called a **TOTP**, a time-based one-time password. The standard is RFC 6238. Most apps and websites understand it, so you can use one app for all of them.

1. When you set it up, the server invents a random **key** and shows it to you, as a square picture (a **QR code**) or as letters.
2. The app stores the key. From now on, both sides have the same secret.
3. Every 30 seconds, both calculate a code from the key and the time.
4. You type the code of the app. The server compares it with its own.

Nothing is sent to the phone. The app also works in a cellar or in an aeroplane.

The key is written in **Base32**: the letters A to Z and the digits 2 to 7. People confuse 0 with O and 1 with I, so these digits are left out. The QR code holds one line of text:

```
otpauth://totp/Harbour%20ID:lily?secret=OJQW...&issuer=Harbour%20ID&algorithm=SHA1&digits=6&period=30
```

Everything stands there in clear text. **Whoever has a picture of the QR code has your second proof**, now and next year. Never send it, and do not keep a photo of it.

## Calculate it yourself
Three steps. You need the hex form of the key. For the practice key it is `48656c6c6f21deadbeef`.

**1. The counter.** Computers count the seconds since 1 January 1970, UTC. Divided by 30, without the rest, this gives the number of the step. It is the same everywhere in the world, so time zones do not matter.

```
echo $(( $(date -d '2026-11-18 09:15:00 UTC' +%s) / 30 ))
printf '%x\n' 59833110
```

`$(( ))` calculates with whole numbers. The second line writes the number in hex: 390fb16.

**2. The HMAC.** You know it from the module Cryptography: a tag that only somebody with the key can make. The counter goes in as 8 bytes, filled with zeros from the left. The hash is SHA-1. For signatures it is broken, but inside an HMAC it still holds.

```
printf '\x00\x00\x00\x00\x03\x90\xfb\x16' | openssl dgst -sha1 -mac HMAC -macopt hexkey:48656c6c6f21deadbeef
```

The result has 40 hex digits, that is 20 bytes: `2c061aa96d 5b46083d 8668c39e7c16dacf3fad65`.

**3. Cut out six digits.** The last hex digit says how many bytes to skip. Here it is 5. Take the next four bytes, `5b46083d`. Set the very first bit to 0 (here it is 0 already, because the first digit is smaller than 8). Read it as a number, and keep the last six decimal digits. That is the remainder of a division by a million:

```
echo $(( 0x5b46083d % 1000000 ))
```

If the remainder has fewer than six digits, zeros are put in front.

The program `oathtool` does all three steps:

```
oathtool --totp -b JBSWY3DPEHPK3PXP
oathtool --totp -b -v -N '2026-11-18 09:15:00 UTC' JBSWY3DPEHPK3PXP
```

`-b` says that the key is in Base32, `-v` shows the steps, and `-N` takes another time than now. On your own computer, remember that other users can see a key that you type as an argument.

There is an older brother, **HOTP** (RFC 4226). It counts how often you pressed the button, and not the time.

## Clocks and windows
Two clocks are never exactly the same, and you need some seconds to type. So the server accepts also the step before and the step after. This is the **window**.

If somebody sets the clock of the phone by hand, and it is some minutes wrong, all codes are wrong. The cure is on the phone: set the time automatically. The wrong cure is a larger window on the server.

```
oathtool --totp -b -w 20 -N '2026-11-18 09:18:30 UTC' KEY CODE
```

With a code behind the key, `oathtool` checks it. `-w 20` tries 20 steps in both directions, and prints how many steps away it found the code. Without `-N` it uses the time of now.

| Setting in Harbour ID | Good value | Why |
|---|---|---|
| `TOTP_WINDOW` | `1` | 3 codes are valid: before, now, after. With 20, there are 20 + 1 + 20 |
| `TOTP_ONLY_ONCE` | `True` | Somebody who has seen your code cannot use it after you |
| `MFA_TRIES` | `5` or less | Six digits are only a million possibilities. Without a limit, a program tries them all |

With three valid codes and five tries, a guess works in 15 of a million cases. With 41 valid codes and no limit, a program that sends a hundred codes a second needs a few minutes.

## In the terminal
Harbour ID also takes the two proofs as two requests. The cookie connects them:

```
curl -s -c jar.txt -d 'user=probe&password=Night-Watch-Robot-5' https://id.harbourline.lab/api/login
curl -s -b jar.txt -c jar.txt -d "code=$(oathtool --totp -b NVQXE5DJNZUXGZLL)" https://id.harbourline.lab/api/second
```

Look at the file of the robot: name, password and key, all in one place. For whoever reads this file, the second proof is no second proof. Programs should not sign in like people at all. You will see a better way in the lab about OAuth.

## When the phone is gone
Phones are lost, broken and replaced. Without a plan, you are locked out of your own account. The plan has two parts:

- **Recovery codes**: some random codes that work once each, in the place of the phone. The server shows them one time. Keep them in your password manager or on paper, not on the phone.
- **A second method**, for example a passkey on another device (lab 6).

What the service desk may do for you, and how attackers use it, is the subject of lab 7.

A code from an app is much better than a password alone. It stops stuffing and spraying. But you can still be tricked into typing it into a false page. That is the next lab.

## Walkthrough
1. `Security`, `Set up`. On the phone: `Codes`, `Add an account`, type the key, `Add`. Then type the six digits into the page.
2. `Account`, `Sign out`. Then password and code.
3. The first command of "Calculate it yourself".
4. The command with `openssl`.
5. The command with `%`.
6. The two commands of "In the terminal".
7. `sudo hidctl drop-method lily totp`
8. The command of "Clocks and windows", with key and code from `martin.txt`.
9. 20 + 1 + 20.
10. `sudo nano /srv/harbour-id/settings.py`, three lines, then `sudo systemctl restart harbour-id`.
11. Save a code: `C=$(oathtool --totp -b NVQXE5DJNZUXGZLL)`. Then both requests, twice, with `code=$C`.
12. `Security`, `Make new recovery codes`.
13. Sign out, password, then the field `Recovery code`.

## Further reading
- [RFC 6238, TOTP](https://datatracker.ietf.org/doc/html/rfc6238)
- [RFC 4226, HOTP, with the cutting of the digits](https://datatracker.ietf.org/doc/html/rfc4226)
- [The manual of oathtool](https://www.nongnu.org/oath-toolkit/oathtool.1.html)
- [Multifactor Authentication Cheat Sheet, OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html)
