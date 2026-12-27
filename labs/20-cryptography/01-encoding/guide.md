# Base64, there and back
## make > Base64
**Base64** writes any data with 64 harmless characters. You make some yourself first, so that you see how little magic there is. No password was asked for, and none is needed to undo it.
? The command has the same name as the encoding.
? Send the word through a pipe: `echo -n Harbourline | base64`.
? Add the arrow for the file: `echo -n Harbourline | base64 > hello.b64`.
! echo -n Harbourline | base64 > hello.b64
~ cmd /^echo (-n )?Harbourline *\| *base64 *$/: That is the right text. Now save it, with `> hello.b64` at the end.
~ cmd /base64 -d/: `-d` decodes. To encode, leave it out.
~ if exists(/home/learner/encoding/hello.b64): The file is there, but it holds something else. Is the word spelled `Harbourline`, with a capital H?
~ prog base64
## note > Base64
The first file that the supplier calls encrypted. Letters, digits and `==` at the end: you know this look now. Whoever has the file has the secret.
? The same command undoes it, with one option.
? The option is `-d`, for decode.
? `base64 -d note.b64` says that the key hangs behind the **tide table**.
! base64 -d note.b64
~ ans harbour office: That is the room. Behind what in the harbour office?
# Bytes and text
## newline > Bytes and text
A byte that you do not see. It does no harm on the screen, but later in this module it will change hashes, passwords and keys. Many people have lost an hour because of it.
? `wc -c` counts bytes.
? `echo ship | wc -c`. Then compare with `echo -n ship | wc -c`.
? It prints **5** bytes: four letters, and the new line at the end.
! echo ship | wc -c
~ ans 4: That would be right for `echo -n ship`. The normal `echo` adds something at the end.
## utf > Bytes and text
Text is stored in **UTF-8**. English letters take one byte. Letters with dots or accents take two, and emoji four. So the number of letters and the number of bytes are not the same.
? Use `printf` this time, because it adds nothing.
? `printf 'Zoë' | wc -c`, or look at the bytes: `printf 'Zoë' | xxd`.
? `Z` and `o` take one byte each, `ë` takes two. Together **4**.
! printf 'Zoë' | wc -c
~ ans 3: Three letters, but one of them is not in the old ASCII table. Count with `printf 'Zoë' | wc -c`.
~ ans 5: `echo` adds a new line. Try `printf`.
## hex > Hex
**Hex** is the other everyday encoding: two digits for every byte, only 0 to 9 and a to f. `xxd` makes it, and undoes it.
? `xxd` shows a file in hex. With `-r` it goes the other way.
? The file has only digits and no addresses, so `-p` for "plain" is needed too.
? `xxd -r -p label.hex` says that the **brake** of crane 7 is due.
! xxd -r -p label.hex
~ cmd /^xxd label\.hex/: That shows the hex digits in hex. Go backwards, with `xxd -r -p label.hex`.
~ ans crane 7: And which part of it?
## magic > Magic numbers
A name proves nothing. The first bytes of a file say what it is, and they are called the **magic number**. This is how you find a program that somebody renamed to holiday.jpg.
? Look at the first line of `xxd upload.dat`. The column at the right shows letters.
? `xxd upload.dat | head -1`, or let `file upload.dat` do the work.
? The bytes 89 50 4e 47 mean **PNG**, a picture.
! xxd upload.dat | head -1
~ ans jpg: The first bytes of a JPEG are ff d8 ff. Look again at the letters at the right.
~ ans data: That is what the name says. Look at the first bytes with `xxd`.
# Codes on the web
## basic > Codes you meet on the web
**Basic authentication** sends the password with every request. It looks scrambled, but it is Base64. That is why a website must use HTTPS: the protection is in the connection, not in this header.
? Show the file: `cat request.txt`. The interesting part comes after `Basic`.
? Copy the text after `Basic` and decode it: `echo TEXT | base64 -d`.
? You get `ops:Gangway-Monday`. The password is **Gangway-Monday**.
! grep Basic request.txt | cut -d' ' -f3 | base64 -d
~ ans ops:gangway-monday: That is the name and the password. Only the part after the colon.
~ ans ops: That is the name. The password comes after the colon.
## b32 > Codes you meet on the web
**Base32** has only capitals and the digits 2 to 7. No 0, no 1, no 8, because they look like O, I and B. It is good for reading aloud. Authenticator apps use it for their secret.
? There is a command for it, and its name is no surprise.
? `base32 -d berth.txt`
? The berth opens at **0600**.
! base32 -d berth.txt
~ cmd /base64 -d berth/: All characters of Base32 are also allowed in Base64, so there is no error, only nonsense. Try `base32`.
~ ans 12: That is the number of the berth. At what time does it open?
## jwt > Codes you meet on the web
A **JWT** says who you are. The website gives it to you after the login. Its content is only encoded, so never put a secret into one. The third part is a signature: you can read the token, but not change it without being noticed.
? The parts are separated by dots. The content is the second one.
? `cut -d. -f2 session.txt` cuts it out. Send it to `base64 -d`.
? `cut -d. -f2 session.txt | base64 -d` shows `"role":"planner"`. The role is **planner**.
! cut -d. -f2 session.txt | base64 -d
~ ans hs256: That is the kind of signature, from the first part. Decode the second part.
~ ans zoe: That is the user. Which role does she have?
~ cmd /^base64 -d session/: The dots are not Base64. Cut out the second part first: `cut -d. -f2 session.txt`.
## url > The Galley
**URL encoding** makes special characters safe for web addresses. The **Galley** does this kind of work with a click. Learn it now, because you need it for the next task.
? Open the Galley with the orange icon. Choose `encoding/form.txt` under "Open a file...".
? On the left, in the group Encodings, click **URL Decode**.
? The remark is "50% paid, rest on arrival", so she has paid **50%**. `%25` is the percent sign itself.
~ ans 12: That is the berth. Look at the remark.
~ ans 25%: `%25` is a percent sign in this encoding. The number stands before it.
# Layers, and a real one
## layers > The Galley
Attackers like to pack a text several times, so that a search does not find it. Every layer is still only an encoding. Work from the outside to the inside: look, recognise, undo, look again.
? Clear the recipe and open `encoding/parcel.txt`. What does the outer layer look like? Read the table "How to recognise them".
? After **From Base64** you see only 0 to 9 and a to f. After that you see words, but with wrong letters. An old trick from the forums moves each letter 13 places.
? The recipe is **From Base64**, **From Hex**, **ROT13**.
~ if galley.n == 1 && galley.ops == From Base64: One layer is gone. What has only 0 to 9 and a to f?
~ if galley.ops == From Base64,From Hex: These look like words, but the letters are wrong. Try ROT13, in the group "Old ciphers".
~ if galley.out == : The recipe has stopped. Read the red line, and check the order of the steps.
## grow > Base64
Encodings cost space. Three bytes become four characters. That is one reason why an email with a big attachment is larger than the file. It also helps you to recognise it: the length is a multiple of 4.
? `base64 -w0` leaves out the line breaks. Count the characters.
? `base64 -w0 photo.jpg | wc -c`
? 3000 / 3 × 4 = **4000**.
! base64 -w0 photo.jpg | wc -c
~ ans 4053: You counted the line breaks too. `-w0` leaves them out.
~ ans 6000: That is hex, two characters for each byte. Base64 is shorter.
## real > How to recognise them
Now tell Paige the truth. All three look alike at first sight. If you can open a text without a key, it was not encrypted. If you decode it and get only noise, there may be real encryption underneath.
? Decode all three. Two of them give English sentences.
? `base64 -d protected/a.txt`, `base64 -d protected/b.txt`, `xxd -r -p protected/c.txt`.
? `a.txt` and `c.txt` are readable. **b.txt** gives random bytes, so it is the one that is really encrypted.
! base64 -d protected/a.txt; echo; base64 -d protected/b.txt | xxd; xxd -r -p protected/c.txt
~ ans c.txt: This one is only hex: `xxd -r -p protected/c.txt`.
~ ans a.txt: This one is only Base64: `base64 -d protected/a.txt`.
