# Forms
## type > Forms
This is what a browser sends when you press the button of a simple form: all fields in one line. The echo server shows you how it arrived, with every header. Look for the type that curl has written.
? `curl -d 'name=Marble&port=Leith' https://echo.harbourline.lab/echo`
? Search in the part `headers` for `Content-Type`.
? It is **application/x-www-form-urlencoded**.
~ ans application/json: That is the type of the answer. What did you send? Look into the part `headers`.
~ prog curl
## amp > Forms
The sign & separates two fields. If it is a part of the text, it has to be encoded, or the server cuts your text in two. Try it with `-d` first, and look at `form` in the answer.
? curl can encode for you. The option begins with `--data-`.
? `--data-urlencode 'text=rope & tape'`
? `curl --data-urlencode 'text=rope & tape' https://echo.harbourline.lab/echo`
! curl --data-urlencode 'text=rope & tape' https://echo.harbourline.lab/echo
~ if rawLike(/\n\ntext=rope & tape/): The body went out as it was, and two fields arrived. Let curl encode it with `--data-urlencode`.
~ prog curl
## get > Forms
Some forms only ask a question, for example a search. They use GET, and the fields stand in the address. So you can save the result as a bookmark. curl does the same with one capital letter.
? `-d` alone sends a POST. The option `-G` moves the data into the address.
? The server is `echo.harbourline.lab`, the path is `/search`.
? `curl -G -d 'port=Leith' https://echo.harbourline.lab/search`
! curl -G -d 'port=Leith' https://echo.harbourline.lab/search
~ if sentLike(/ POST \S+\/search/): That was a POST. Add the option `-G`.
~ prog curl
# JSON
## json > JSON
Programs prefer JSON, because it keeps numbers as numbers. Mind the quotes: single ones outside for the shell, double ones inside for JSON. Around the number there are none.
? The body is `{"item": "rope", "count": 3}`.
? `--json` sets the method, the body and the right header.
? `curl -i --json '{"item": "rope", "count": 3}' https://drop.harbourline.lab/orders`
! curl -i --json '{"item": "rope", "count": 3}' https://drop.harbourline.lab/orders
~ if rawLike(/"count": ?"[\s\S]*=>[\s\S]* 422/): `"3"` with quotes is a text. Write `3` without them.
~ if rawLike(/\/orders [\s\S]*application\/json[\s\S]*=>\nHTTP\/\S+ 400/i): The JSON is broken. Check the double quotes, the comma and the brackets.
~ prog curl
## string > JSON
A form has no numbers. The 3 travels as a character, and this server is strict. Read the sentence in `detail`: a good error message tells you what was expected and what came.
? `curl -d 'item=rope&count=3' https://drop.harbourline.lab/orders`
? Read the line `detail`.
? The server says that `count` is a **string**, which is the word for a text in programs.
~ ans number: That is what the server wants. What did it get?
## wrong > When the type is wrong
The body is perfect JSON. But the header says "this is a form", because `-d` always writes that. The server believes the header, not its eyes. This is probably what happened to Marble first.
? `curl -i -d '{"from": "Leith"}' https://api.harbourline.lab/v2/shipments`
? Look at the first line of the answer.
? The status is **415** Unsupported Media Type.
~ ans 422: Then the type was right, and only the content was wrong. Use `-d` and no other header.
~ ans 400: Is the address complete, with `/v2/shipments`?
# Files
## upload > Files: multipart/form-data
Files need another way of packing. Each `-F` is one part of the body, and `@` means "take the content of this file". The names of the fields are fixed by the server, so they must be exactly right.
? You need three times `-F`: sender, shipment and document.
? The file: `-F document=@Documents/damage.txt`. The path begins at the folder where you are.
? `curl -i -F sender=Marble -F shipment=HL-4402 -F document=@/home/learner/Documents/damage.txt https://drop.harbourline.lab/upload`
! curl -i -F sender=Marble -F shipment=HL-4402 -F document=@/home/learner/Documents/damage.txt https://drop.harbourline.lab/upload
~ if sentLike(/ POST \S+\/upload 415/): Files go with `-F`, not with `-d`.
~ if sentLike(/ POST \S+\/upload 422/): Read `detail` in the answer. A field is missing, or it has another name.
~ if sentLike(/ POST \S+\/upload 413/): This file is too large. Send `damage.txt`.
~ prog curl
## bound > Files: multipart/form-data
Send the same form to a server that shows the request as it is. Between the parts stands a line with many dashes. The receiver learns it from the header `Content-Type`, and cuts the body there.
? `curl -F shipment=HL-4402 -F document=@/home/learner/Documents/damage.txt https://echo.harbourline.lab/raw`
? Look at the line `Content-Type: multipart/form-data;`. What comes after the semicolon?
? The parameter is called **boundary**.
~ ans content-disposition: That is a header inside each part. It holds the name of the field. What separates the parts?
## browser > Files: multipart/form-data
Your browser does the same work behind a friendly button. Open the DevTools before you send, so that nothing is missed. The tab Payload shows the parts, and below them the raw text.
? Open `https://drop.harbourline.lab/`, press F12, fill in name and shipment, and choose `damage.txt`.
? After `Send`, click the request `upload` in the list.
? Open the tab `Payload` on the right.
~ if sentLike(/^browser\S* POST \S+\/upload 422/): The server did not like it. Is the shipment written as `HL-4402`, and is a file chosen?
~ if sentLike(/^browser\S* POST \S+\/upload 201/): It arrived. Now click this request in the panel Network, and open the tab `Payload`.
# What the server checks
## lie > What a careful server checks
You decide what stands in `Content-Type`, so you can lie. A careless server believes it, and that is how a program gets into the folder for pictures. This server looks into the file.
? Behind the file name comes `;type=image/png`. Put the whole thing in quotes, because of the semicolon.
? `-F 'document=@/home/learner/Documents/damage.txt;type=image/png'`, and do not forget `-F shipment=HL-4402`.
? The answer: it says it is image/png, but it looks like **text/plain**.
~ ans image/png: That is your lie. What does the server see when it looks inside?
## big > What a careful server checks
Without a limit, one visitor could fill the disk of the server. So there is a largest size, and it is checked before anything else. On nginx the setting is called `client_max_body_size`.
? The same command as for the report, with the other file.
? Add `-i`, and read the first line.
? The status is **413**. The page of this server calls it Request Entity Too Large, the new name is Content Too Large.
~ ans 422: Then the size was fine, and a field was wrong. Send `all-shipments.csv`.
# On the way back
## save > Files on the way back
The address ends with `manifest`, but the file is a table. The server proposes a better name in the header `Content-Disposition`. curl uses it only if you ask, because the server would choose a name in your folder.
? `-O` saves the file. A second letter tells curl to use the name from the server.
? The second letter is `-J`. You can write both as `-OJ`.
? `curl -OJ https://drop.harbourline.lab/manifest`
! curl -OJ https://drop.harbourline.lab/manifest
~ if exists(/home/learner/manifest): Now it is called `manifest`, after the address. Add the letter `J`: `-OJ`.
~ prog curl
## umlaut > Letters are bytes, too
A visitor from Munich wrote a greeting, and the browser shows rubbish. With curl it looks fine. So the bytes are right, and something tells the browser to read them in the wrong way.
? Look at the response header `Content-Type`, with the DevTools or with `curl -I`.
? After `charset=` stands an old name for Western European letters.
? The server says **iso-8859-1**, but the text is UTF-8.
~ ans utf-8: That would be right. What does the server say instead?
~ ans text/plain: That is the media type. The character set comes after it.
