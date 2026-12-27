# Seven parts
## frag > The parts
Every colour is one part of the address. Most of them travel to the server. One is only for the browser: it says where to scroll on the finished page. Move the mouse over the parts, or tap them, to read what they do.
? Look at the last part, after the sign #.
? The lens says at the bottom what goes to the server. Which part is missing there?
? The **fragment** stays at home. Here it is `reviews`.
~ ans colour=blue&size=large: That is the query. It goes to the server. Look further to the right.
~ ans https: The scheme decides how to connect. But one part is not used for the connection at all.
## port > The parts
A server has many doors, and each one has a number, the **port**. In addresses you rarely see it, because every scheme has a usual one. The browser fills it in without telling you.
? Delete the address in the lens, and type the new one.
? Read the line `Port`. Be careful: it is http, not https.
? http uses port **80**. For https it is 443.
~ ans 443: That is the port for https. This address begins with http.
# Encoding
## query > Percent encoding
The query carries extra values. Characters with a job are encoded, so the text looks strange: `+` stands for a space, and `%26` for the sign &. The lens decodes it for you.
? Show the file with `cat links.txt` in the terminal, or open it in Files. Paste link 1 into the lens.
? Look at the line `Query`. There are two values, `q` and `page`.
? The customer searched for **crane & gate 7**.
~ ans crane+%26+gate+7: That is the encoded form. What does a person read?
~ ans crane: The %26 is part of the text. It does not end the value.
## enc > Percent encoding
Now the other way round. If you put `50% off & more` into an address as it is, the server stops reading at the &, and it stumbles over the %. Every special character has to become a percent sign with two digits.
? Open the tab `Encode` in the lens.
? Choose `Percent (one value)` and type the text into the left field, exactly as in the task.
? The right side must say `50%25%20off%20%26%20more`. The percent sign itself became `%25`.
~ if lens.encoded ~ /\+/: That is the form encoding, with + for a space. Choose `Percent (one value)`.
~ if lens.plain ~ /^50% off & more\s+$/: There is a space or a line too much at the end.
## utf > Percent encoding
Letters such as é are not in the English alphabet of 128 characters. UTF-8 stores them with two bytes or more, and each byte is encoded on its own. So one letter can need six characters in an address.
? The tab `Encode` works in both directions. Type into the right field.
? Type `caf%C3%A9` on the right, and read the left side.
? The word is caf**é**, a small house for coffee. The two bytes are the letter é.
~ ans e: Almost, but this letter has an accent.
## twice > Percent encoding
If a program encodes something that is already encoded, the percent sign becomes `%25`. So `%20` turns into `%2520`. The server decodes once, finds `%20` in the name, and knows no such file. To read it, you decode twice.
? Copy the end of link 6 into the right field of the tab `Encode`, and read the left side.
? The left side still has percent signs. Copy it to the right field again.
? After the second time you read **notes for Miso.txt**.
~ ans notes%20for%20Miso.txt: That was once. Now decode this text again.
# Follow a link
## rel > Relative links
Pages rarely contain whole addresses. The browser completes a short link with the address of the page around it. Two dots mean one folder up, as in the shell.
? The lens has a tab for this: `Follow a link`.
? The page is in the folder `/products/rope/`. Two dots leave `rope`.
? It leads to **https://shop.harbourline.lab/products/mug.html**.
~ ans https://shop.harbourline.lab/mug.html: That is two folders up. The two dots go up only once.
~ ans https://shop.harbourline.lab/products/rope/mug.html: That is the same folder. The two dots go one up.
# Who is behind it?
## at > Who owns this address?
Before the host, a URL can contain a user name, followed by an @. Hardly anybody uses it. Swindlers do, because the text before the @ can be anything, even the name of our shop.
? Paste link 2 into the lens and look at the colours. The name of our shop has the wrong colour.
? The host stands after the @, and before the next slash.
? It leads to **quay-offers.example**. "shop.harbourline.lab" is only the user name.
~ ans shop.harbourline.lab: That stands before the @, so it is only a user name. What comes after it?
## owner > Who owns this address?
A domain is read from the right. Whoever has bought `parcel-check.example` may invent as many names as they like in front of it, for free. The beginning of the name proves nothing.
? Paste link 3 into the lens and read the line `Host`.
? Take the last two parts of the name.
? The owner has the domain **parcel-check.example**. He can do with it what he wants.
~ ans shop.harbourline.lab.parcel-check.example: That is the whole host. Who owns it? Take only the last two parts.
~ ans harbourline.lab: These words stand in the middle, so they are only decoration. Read from the right.
## num > Who owns this address?
An IPv4 address is a number with 32 bits. Usually we write it as four small numbers. But programs also accept it as one large number, and people read over it.
? Paste link 4 into the lens. It translates the number.
? The line `Host` shows four numbers with dots.
? It is **10.20.4.20**, our own web server. This one is harmless, but a customer cannot see that.
~ ans 169083924: That is the number in the link. Which four numbers are hidden in it?
## puny > Who owns this address?
Many alphabets have letters that look alike. The Cyrillic letter а and the Latin letter a look the same, but for a computer they are different. DNS knows only simple letters, so the real name is written in **Punycode**.
? Paste link 5 from the file, do not type it. If you type it, you use the normal letter.
? The lens shows a warning with the real name, and the line `Host`.
? It is **xn--hrbourline-zqi.lab**, and this domain does not belong to us.
~ ans harbourline.lab: That is what your eyes read. Copy the link out of the file and paste it into the lens.
# Send it yourself
## search > Percent encoding
`curl` does not clean up an address for you. A space is an error, and & belongs to the shell. The clean way: let curl encode the value with `--data-urlencode`, and put it into the address with `-G`.
? Write the value in single quotes: `'q=crane & gate 7'`.
? `curl -G --data-urlencode 'NAME=VALUE' ADDRESS`. Look in the answer at `query`: is everything there?
? `curl -G --data-urlencode 'q=crane & gate 7' https://echo.harbourline.lab/search`
! curl -G --data-urlencode 'q=crane & gate 7' https://echo.harbourline.lab/search
~ if sentLike(/^curl GET \S+\/search\?q=crane 200/): Only "crane" arrived. The & cut your text. Use `--data-urlencode`, and single quotes.
~ if sentLike(/^curl POST \S+\/search/): That was a POST, with the data in the body. Add `-G`, so that it goes into the address.
~ prog curl
## dots > Relative links
Browsers and curl remove dots from a path before they send it. A tester wants to know what the **server** does with them, so the client must not help. The echo server shows you the path that arrived.
? Try it without an option first, and read `path` in the answer. The dots are gone.
? curl has the option `--path-as-is`.
? `curl --path-as-is https://echo.harbourline.lab/echo/a/../b`
! curl --path-as-is https://echo.harbourline.lab/echo/a/../b
~ if sentLike(/^curl GET \S+\/echo\/b 200/): curl cleaned the path, so `/echo/b` arrived. Add `--path-as-is`.
~ prog curl
