# Encoding is not encryption

Recognise Base64, hex and other encodings, undo them in seconds, and tell them apart from real protection.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/20-cryptography/01-encoding) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Base64, there and back

### 1. Turn the word `Harbourline` into Base64. Save the result in `hello.b64`

**Base64** writes any data with 64 harmless characters. You make some yourself first, so that you see how little magic there is. No password was asked for, and none is needed to undo it.

```
echo -n Harbourline | base64 > hello.b64
```

### 2. Decode `note.b64`. Behind what does the spare key hang?

The first file that the supplier calls encrypted. Letters, digits and `==` at the end: you know this look now. Whoever has the file has the secret.

- The same command undoes it, with one option.
- The option is `-d`, for decode.

**Answer:** `tide table`

## Bytes and text

### 3. The word `ship` has four letters. How many bytes does `echo ship` print?

A byte that you do not see. It does no harm on the screen, but later in this module it will change hashes, passwords and keys. Many people have lost an hour because of it.

- `wc -c` counts bytes.
- `echo ship | wc -c`. Then compare with `echo -n ship | wc -c`.

**Answer:** `5`

### 4. How many bytes does the name `Zoë` take?

Text is stored in **UTF-8**. English letters take one byte. Letters with dots or accents take two, and emoji four. So the number of letters and the number of bytes are not the same.

- Use `printf` this time, because it adds nothing.
- `printf 'Zoë' | wc -c`, or look at the bytes: `printf 'Zoë' | xxd`.

**Answer:** `4`

### 5. Decode `label.hex`. Which part of crane 7 is due for inspection?

**Hex** is the other everyday encoding: two digits for every byte, only 0 to 9 and a to f. `xxd` makes it, and undoes it.

- `xxd` shows a file in hex. With `-r` it goes the other way.
- The file has only digits and no addresses, so `-p` for "plain" is needed too.

**Answer:** `brake`

### 6. `upload.dat` has a name that says nothing. Look at its first bytes. What kind of file is it?

A name proves nothing. The first bytes of a file say what it is, and they are called the **magic number**. This is how you find a program that somebody renamed to holiday.jpg.

- Look at the first line of `xxd upload.dat`. The column at the right shows letters.
- `xxd upload.dat | head -1`, or let `file upload.dat` do the work.

**Answer:** `png`

## Codes on the web

### 7. `request.txt` is a request to a website, copied from the network. What is the password of ops?

**Basic authentication** sends the password with every request. It looks scrambled, but it is Base64. That is why a website must use HTTPS: the protection is in the connection, not in this header.

- Show the file: `cat request.txt`. The interesting part comes after `Basic`.
- Copy the text after `Basic` and decode it: `echo TEXT | base64 -d`.

**Answer:** `Gangway-Monday`

### 8. `berth.txt` has only capitals and digits. Decode it. At what time does the berth open?

**Base32** has only capitals and the digits 2 to 7. No 0, no 1, no 8, because they look like O, I and B. It is good for reading aloud. Authenticator apps use it for their secret.

- There is a command for it, and its name is no surprise.
- `base32 -d berth.txt`

**Answer:** `0600`

### 9. `session.txt` is a login token with three parts. Which role does it give to zoe?

A **JWT** says who you are. The website gives it to you after the login. Its content is only encoded, so never put a secret into one. The third part is a signature: you can read the token, but not change it without being noticed.

- The parts are separated by dots. The content is the second one.
- `cut -d. -f2 session.txt` cuts it out. Send it to `base64 -d`.

**Answer:** `planner`

### 10. Open `form.txt` in the **Galley** and decode it. How much has Zoë paid?

**URL encoding** makes special characters safe for web addresses. The **Galley** does this kind of work with a click. Learn it now, because you need it for the next task.

- Open the Galley with the orange icon. Choose `encoding/form.txt` under "Open a file...".
- On the left, in the group Encodings, click **URL Decode**.

**Answer:** `50%`

## Layers, and a real one

### 11. Somebody packed `parcel.txt` three times. Build a recipe in the Galley that opens it completely

Attackers like to pack a text several times, so that a search does not find it. Every layer is still only an encoding. Work from the outside to the inside: look, recognise, undo, look again.

- The recipe is **From Base64**, **From Hex**, **ROT13**.

### 12. How many characters do 3000 bytes need in Base64? Try it with `photo.jpg`, without line breaks

Encodings cost space. Three bytes become four characters. That is one reason why an email with a big attachment is larger than the file. It also helps you to recognise it: the length is a multiple of 4.

- `base64 -w0` leaves out the line breaks. Count the characters.
- `base64 -w0 photo.jpg | wc -c`

**Answer:** `4000`

### 13. There are three texts in `protected`. Only one is really encrypted. Which one?

Now tell Paige the truth. All three look alike at first sight. If you can open a text without a key, it was not encrypted. If you decode it and get only noise, there may be real encryption underneath.

- Decode all three. Two of them give English sentences.
- `base64 -d protected/a.txt`, `base64 -d protected/b.txt`, `xxd -r -p protected/c.txt`.

**Answer:** `b.txt`
