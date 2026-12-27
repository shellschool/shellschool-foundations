# URLs, piece by piece

An address on the web has up to seven parts, and each has its own rules. Take addresses apart, encode them correctly, and unmask the ones that lie.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/14-http/02-urls) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Seven parts

### 1. The URL Lens shows an address in colours. Which part never leaves the browser?

Every colour is one part of the address. Most of them travel to the server. One is only for the browser: it says where to scroll on the finished page. Move the mouse over the parts, or tap them, to read what they do.

- Look at the last part, after the sign #.
- The lens says at the bottom what goes to the server. Which part is missing there?

**Answer:** `fragment`

### 2. Type `http://echo.harbourline.lab/ip` into the lens. Which port does the browser use, although nobody wrote one?

A server has many doors, and each one has a number, the **port**. In addresses you rarely see it, because every scheme has a usual one. The browser fills it in without telling you.

- Delete the address in the lens, and type the new one.
- Read the line `Port`. Be careful: it is http, not https.

**Answer:** `80`

## Encoding

### 3. Read `links.txt`. What did the customer search for in link 1?

The query carries extra values. Characters with a job are encoded, so the text looks strange: `+` stands for a space, and `%26` for the sign &. The lens decodes it for you.

- Show the file with `cat links.txt` in the terminal, or open it in Files. Paste link 1 into the lens.
- Look at the line `Query`. There are two values, `q` and `page`.

**Answer:** `crane & gate 7`

### 4. Encode the text `50% off & more` so that it can be one value in a URL

Now the other way round. If you put `50% off & more` into an address as it is, the server stops reading at the &, and it stumbles over the %. Every special character has to become a percent sign with two digits.

- The right side must say `50%25%20off%20%26%20more`.
- The percent sign itself became `%25`.

### 5. Link 7 ends with `caf%C3%A9`. Which letter do the two bytes C3 A9 stand for?

Letters such as é are not in the English alphabet of 128 characters. UTF-8 stores them with two bytes or more, and each byte is encoded on its own. So one letter can need six characters in an address.

- The tab `Encode` works in both directions. Type into the right field.
- Type `caf%C3%A9` on the right, and read the left side.

**Answer:** `é`

### 6. Link 6 does not work, because somebody encoded it twice. What is the real name of the file?

If a program encodes something that is already encoded, the percent sign becomes `%25`. So `%20` turns into `%2520`. The server decodes once, finds `%20` in the name, and knows no such file. To read it, you decode twice.

- Copy the end of link 6 into the right field of the tab `Encode`, and read the left side.
- The left side still has percent signs. Copy it to the right field again.

**Answer:** `notes for Mary.txt`

## Follow a link

### 7. The page `https://shop.harbourline.lab/products/rope/20m.html` contains the link `../mug.html`. Where does it lead?

Pages rarely contain whole addresses. The browser completes a short link with the address of the page around it. Two dots mean one folder up, as in the shell.

- The lens has a tab for this: `Follow a link`.
- The page is in the folder `/products/rope/`. Two dots leave `rope`.

**Answer:** `https://shop.harbourline.lab/products/mug.html`

## Who is behind it?

### 8. Link 2 looks like our shop. To which server does it really lead?

Before the host, a URL can contain a user name, followed by an @. Hardly anybody uses it. Swindlers do, because the text before the @ can be anything, even the name of our shop.

- Paste link 2 into the lens and look at the colours. The name of our shop has the wrong colour.
- The host stands after the @, and before the next slash.

**Answer:** `quay-offers.example`

### 9. Who owns the server in link 3?

A domain is read from the right. Whoever has bought `parcel-check.example` may invent as many names as they like in front of it, for free. The beginning of the name proves nothing.

- Paste link 3 into the lens and read the line `Host`.
- Take the last two parts of the name.

**Answer:** `parcel-check.example`

### 10. Link 4 has a number instead of a name. Which address is it?

An IPv4 address is a number with 32 bits. Usually we write it as four small numbers. But programs also accept it as one large number, and people read over it.

- Paste link 4 into the lens. It translates the number.
- The line `Host` shows four numbers with dots.

**Answer:** `10.20.4.20`

### 11. Link 5 looks perfect, but one letter is not what it seems. Which name does DNS see?

Many alphabets have letters that look alike. The Cyrillic letter а and the Latin letter a look the same, but for a computer they are different. DNS knows only simple letters, so the real name is written in **Punycode**.

- Paste link 5 from the file, do not type it. If you type it, you use the normal letter.
- The lens shows a warning with the real name, and the line `Host`.

**Answer:** `xn--hrbourline-zqi.lab`

## Send it yourself

### 12. Use `curl` to search for `crane & gate 7`: the server `echo.harbourline.lab/search` must receive all of it in `q`

`curl` does not clean up an address for you. A space is an error, and & belongs to the shell. The clean way: let curl encode the value with `--data-urlencode`, and put it into the address with `-G`.

```
curl -G --data-urlencode 'q=crane & gate 7' https://echo.harbourline.lab/search
```

### 13. Send a path with dots to the server without curl cleaning it: `/echo/a/../b`

Browsers and curl remove dots from a path before they send it. A tester wants to know what the **server** does with them, so the client must not help. The echo server shows you the path that arrived.

```
curl --path-as-is https://echo.harbourline.lab/echo/a/../b
```
