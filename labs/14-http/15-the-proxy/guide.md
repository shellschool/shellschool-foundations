# In the middle
## connect > A place in the middle
Until now, your browser talked to the server directly. Now everything goes through a small program on your own computer. It is called Sluice, like the gate that stops the water in a canal.
? Look at the window of Sluice. It says that Tidebrowser does not use it yet.
? Press `Connect Tidebrowser`. In the browser, a small sign `via Sluice` appears beside the address.
~ if app(sluice): Press the button `Connect Tidebrowser` in the tab `Intercept`.
## look > A place in the middle
Load the page again. Nothing looks different, but Sluice has written down every request and every answer. Click a line, and you see both of them as text, like in the Workbench.
? Reload the page in Tidebrowser.
? In Sluice, open the tab `History`, and click a line.
~ if tide.proxy == off: The browser does not use Sluice. Press `Connect Tidebrowser` first.
## cert > Reading https
You see passwords, cookies, everything, although the page came over https. How is that possible? The lock tells you, if you look closely. Compare it with what you saw in the lab about HTTPS.
? Click the lock at the left of the address in Tidebrowser.
? Read the line `Issued by`.
? The certificate was issued by **Sluice Interception CA**, an authority that exists only on this computer.
~ ans Lighthouse R7: That is the real one. Load the page again while Sluice is connected, and then click the lock.
# Stop and change
## hold > Holding and changing
Close the gate. The next request stops in front of the server and waits for you. The browser believes that it is still loading. First only look, and let it go on as it is.
? Sluice, tab `Intercept`, switch on `Hold requests`.
? In Tidebrowser, choose Bergen and 400 kg, and press `Show the price`. Then look at Sluice again.
? The request waits: `GET /offer?to=bergen&kg=400`. Press `Forward`.
~ if sluice.intercept == on: The gate is closed. Now press `Show the price` in Tidebrowser, and then `Forward` in Sluice. If a picture or a style sheet waits first, forward it as well.
## field > What the browser may not decide
Now the booking. The form shows only your name, but the request contains more. There are three hidden fields. Two of them are your choice. One is something that the server should know by itself.
? Press `Book it` in Tidebrowser, and look at the last line in Sluice.
? It says `to=bergen&kg=400&price=480&name=Mira`.
? The field **price** comes from the browser, so the visitor can write any price.
~ ans kg: You may choose the weight, and the server checks it. Which value is not your decision?
~ ans to: You may choose the port. Which value is not your decision?
## pound > Holding and changing
This is what the cheater did. The server believes the number that arrives. You do it now with permission, to prove it. Change nothing but the price, and let the request go on.
? The request must still wait in Sluice. If not, go back to the offer and press `Book it` again.
? Change `price=480` to `price=1`, and press `Forward`.
? The page in Tidebrowser says: Booked, for £1.
~ if sluice.drop: You dropped it. Go back in the browser, and press `Book it` again.
~ if rawLike(/ \/book [\s\S]*=>\nHTTP\/\S+ 200/): A booking was stored, but with another price. Hold the next one, and write `price=1`.
# Again and again
## rep > Using the Repeater
Clicking through the form for every try is slow. Take the request out of the history, and put it into the Repeater. There you can change it and send it as often as you like, without the browser.
? Switch `Hold requests` off first, so that nothing hangs.
? Tab `History`, click the line with `/book`, and press `Copy to the repeater`.
? Press `Send`. The answer appears on the right.
~ if sluice.torepeater: The request is in the Repeater. Press `Send`.
## minus > Using the Repeater
Test the edges. What does the program do with a number that makes no sense? If a shop accepts a price below zero, does it pay the customer? You only have to change a few characters.
? Change the price in the last line to a negative number, for example `-50`.
? Press `Send`, and read the answer. The booking was stored.
~ if repeater.sent >= 1: Change `price=` in the last line to `-50`, and press `Send` again.
## weight > Using the Repeater
Perhaps the server checks nothing at all? Try another field. The form allows 2000 kg at most. It is interesting to see which rules the programmer remembered, and which not.
? Change `kg=` to `999999`, and press `Send`.
? Read the first line of the answer.
? The status is **422**. So the server checks the weight, but not the price.
~ ans 200: Then the weight was still allowed. Is `kg=999999` in the last line?
~ ans 413: That would be about the size of the body. Read the first line of the answer.
## other > What the browser may not decide
Your booking has a number, and the next one has the next number. So it is easy to guess the others. The server should ask: is this yours? Here it does not. One example is enough as a proof. Do not collect more.
? Send `GET /booking/498` in the Repeater, with the same `Host` and an empty line at the end. Or use curl.
? `curl https://quote.harbourline.lab/booking/498`
? The booking belongs to **Voss**. You should not be able to see it.
~ ans Mira: That is your own. Ask for number 498.
~ ans Lindgren: That is number 499. Ask for 498.
## curl > A place in the middle
Sluice is not only for browsers. Any program that can use a proxy can go through it. So you can see what an app or a script really sends. The proxy speaks http with you, even if the target is https.
? The option for a proxy is `-x`, with `http://127.0.0.1:8118`.
? curl does not trust the authority of Sluice, so it needs `-k` here.
? `curl -k -x http://127.0.0.1:8118 https://quote.harbourline.lab/`
! curl -k -x http://127.0.0.1:8118 https://quote.harbourline.lab/
~ if sluice.intercept == on: Does curl hang? The gate is closed, and your request waits in Sluice. Press `Forward` there, or open the gate.
~ if curl-error == 60: curl does not trust the certificate that Sluice made. In this case `-k` is right, because you know who sits in the middle.
~ if curl-error == 7: Nobody listens there. The window of Sluice must be open, and the port is 8118.
~ prog curl
# Repair and tidy up
## fix > What the browser may not decide
The program can calculate the price itself, but somebody has switched this off. A setting is quickly changed. It is more important to understand why: the server may use only what the visitor is allowed to choose.
? Open `~/quote/settings.ini` in the editor, or with `nano ~/quote/settings.ini`.
? Change the last line to `check_price = on`. The program reads the file by itself.
! sed -i 's/^check_price = off/check_price = on/' ~/quote/settings.ini
~ if read(/home/learner/quote/settings.ini): Change `off` to `on` in the line `check_price`, and save the file.
~ prog sed
## proof > Using the Repeater
The request is still in the Repeater. Send the cheat again, exactly like before. Now the server compares the price with its own, and says no.
? Set the weight back to `400`, and the price to `1`.
? Press `Send`. Or: `curl -i -d 'to=bergen&kg=400&price=1&name=Mira' https://quote.harbourline.lab/book`
? The answer must be 422: this price is not ours.
! curl -i -d 'to=bergen&kg=400&price=1&name=Mira' https://quote.harbourline.lab/book
~ if sinceLike(fix, /\/book 200/): This one was accepted. Did you send the right price? Write `price=1`.
~ prog curl
## off > Reading https
A proxy that you forget is a danger. It keeps every password in its history, and your browser trusts its certificates. After the work, you take it out again.
? In Sluice, tab `Intercept`: `Stop that`.
? Or in the menu of Tidebrowser with the three dots: `Stop using Sluice`.
