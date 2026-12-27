# Encoding is not encryption

## What you'll learn
- Why an encoding protects nothing
- How bytes become text, and why one letter can be two bytes
- How to recognise and undo Base64, hex, Base32 and URL encoding
- How to open texts that were packed several times

## Three words that people mix up
| | What it is for | Can it be undone? | Needs a key? |
|---|---|---|---|
| **Encoding** | Write data in another form, so that it survives a trip | Yes, by everybody | No |
| **Encryption** | Keep data secret | Yes, with the key | Yes |
| **Hashing** | Make a fingerprint of data | No | No |

This lab is about the first one. Encodings look mysterious, and that is the danger. Again and again, somebody finds a password in a file that was "encrypted" with Base64.

Why do encodings exist? Many old systems were made for plain text only. An email server of the 1980s would have damaged a picture. So people wrote the picture with letters and digits that every system knows.

## Bytes and text
A computer stores bytes, numbers from 0 to 255. Text is only an agreement about which number means which letter.

- **ASCII** has 128 characters: A to Z, a to z, digits, signs, and some control codes such as the new line.
- **UTF-8** has every letter in the world, and emoji. The ASCII characters still take one byte. All others take two to four.

| Text | Bytes in hex | Number of bytes |
|---|---|---|
| `Z` | 5a | 1 |
| `ë` | c3 ab | 2 |
| `€` | e2 82 ac | 3 |

`wc -c` counts bytes. Look out for the new line: `echo` adds one at the end, which is one more byte (0a). `echo -n` and `printf` do not. In this module that byte matters often, because one more byte gives a completely different result.

```
echo A | xxd
echo -n A | xxd
```

## Base64
**Base64** writes every 3 bytes as 4 characters. It uses 64 of them: `A-Z`, `a-z`, `0-9`, `+` and `/`. If the data does not end at a multiple of 3, one or two `=` fill the gap.

| Command | Does |
|---|---|
| `base64 file` | Encode, 76 characters per line |
| `base64 -w0 file` | Encode without line breaks |
| `base64 -d file` | Decode |
| `echo -n text \| base64` | Encode a word |

The result is one third longer than the original: 3 become 4.

There is a second alphabet for web addresses, **base64url**. It uses `-` and `_` in place of `+` and `/`, and usually has no `=` at the end.

## Hex
**Hex** writes every byte as two digits from 0 to 9 and a to f. The result is twice as long. You see it for hashes, keys and memory addresses.

| Command | Does |
|---|---|
| `xxd file` | Shows a file in hex, with the text at the right |
| `xxd -p file` | Only the hex digits |
| `xxd -r -p file` | Turns hex digits back into bytes |

## Magic numbers
Many kinds of files start with fixed bytes. Programs look at these and not at the name. Attackers rename files, but they rarely change the first bytes, because then the file would not work.

| First bytes | Text | Kind of file |
|---|---|---|
| `89 50 4e 47` | .PNG | PNG picture |
| `ff d8 ff` | ... | JPEG picture |
| `25 50 44 46` | %PDF | PDF document |
| `50 4b 03 04` | PK.. | ZIP, and also DOCX and XLSX |
| `7f 45 4c 46` | .ELF | Linux program |
| `4d 5a` | MZ | Windows program |

`file name` looks them up for you.

## Codes you meet on the web
**Basic authentication.** A browser can send the name and password in a header: `Authorization: Basic b3BzOnNlY3JldA==`. That is only `name:password` in Base64. Without HTTPS, everybody on the way can read it.

**URL encoding.** A web address may not contain spaces or special characters. They are written as `%` and the byte in hex: `%20` is a space, `%25` is the percent sign itself, `%C3%AB` is ë. In forms, `+` means a space too.

**JWT.** A JSON Web Token is a login token with three parts, with dots between them: header, content and signature. The first two are base64url. Everybody can read them. The signature at the end makes sure that nobody can change them.

```
cut -d. -f2 token.txt | base64 -d
```

This decodes the middle part. The missing `=` at the end makes `base64` complain, but the text is there.

**Base32** has only `A-Z` and `2-7`. It is made for people who type or read aloud. The secret codes for authenticator apps are Base32. `base32 -d` decodes it.

## How to recognise them
| You see | Think of |
|---|---|
| Only 0-9 and a-f, an even number of digits | Hex |
| Exactly 32, 40, 64 or 128 hex digits | A hash, which cannot be decoded |
| Large and small letters, digits, `+`, `/`, `=` at the end | Base64 |
| Large and small letters with `-` and `_` | base64url |
| Only capitals and 2-7, `=` at the end | Base32 |
| Many `%` signs | URL encoding |
| `eyJ` at the start | Base64 of `{"`, so JSON, often a JWT |

And how do you recognise encryption? Encrypted data is often written as Base64 as well. You decode it, and get no sense, only random bytes.

## The Galley
The **Galley** runs a chain of operations. You put the input at the top right, choose operations at the left, and see the result at once. The steps in the middle, the recipe, run from top to bottom. It is built like the kitchens that analysts use in real life, so you will find your way there too.

When something was packed several times, undo one layer, look at the result, recognise the next one, and go on.

## Walkthrough
1. `echo -n Harbourline | base64 > hello.b64`
2. `base64 -d note.b64`: behind the tide table
3. `echo ship | wc -c`: 5, with the new line
4. `printf 'Zoë' | wc -c`: 4
5. `xxd -r -p label.hex`: the brake
6. `xxd upload.dat | head -1` or `file upload.dat`: PNG
7. `echo b3BzOkdhbmd3YXktTW9uZGF5 | base64 -d`: Gangway-Monday
8. `base32 -d berth.txt`: 0600
9. `cut -d. -f2 session.txt | base64 -d`: planner
10. Galley, form.txt, URL Decode: 50%
11. Galley, parcel.txt: From Base64, From Hex, ROT13
12. `base64 -w0 photo.jpg | wc -c`: 4000
13. `base64 -d protected/b.txt` gives only noise, so b.txt is the encrypted one

## Further reading
- [RFC 4648, the Base16, Base32 and Base64 encodings](https://www.rfc-editor.org/rfc/rfc4648)
- [RFC 3629, UTF-8](https://www.rfc-editor.org/rfc/rfc3629)
- [RFC 7519, JSON Web Token](https://www.rfc-editor.org/rfc/rfc7519)
