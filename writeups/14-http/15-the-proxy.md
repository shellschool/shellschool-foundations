# The proxy that stops everything

Between your browser and the server there is a place where you can stop every message, read it and change it. Book a transport for one pound, and then make sure that nobody else can.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/14-http/15-the-proxy) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## In the middle

### 1. Connect Tidebrowser with **Sluice**, the proxy

Until now, your browser talked to the server directly. Now everything goes through a small program on your own computer. It is called Sluice, like the gate that stops the water in a canal.

- Press `Connect Tidebrowser`.
- In the browser, a small sign `via Sluice` appears beside the address.

### 2. Open `https://quote.harbourline.lab/` again, and look at the request in the `History` of Sluice

Load the page again. Nothing looks different, but Sluice has written down every request and every answer. Click a line, and you see both of them as text, like in the Workbench.

- In Sluice, open the tab `History`, and click a line.

### 3. The page came over https, and still Sluice could read it. Click the lock in Tidebrowser. Who issued the certificate **now**?

You see passwords, cookies, everything, although the page came over https. How is that possible? The lock tells you, if you look closely. Compare it with what you saw in the lab about HTTPS.

- Click the lock at the left of the address in Tidebrowser.
- Read the line `Issued by`.

**Answer:** `Sluice Interception CA`

## Stop and change

### 4. Close the gate: let Sluice hold the requests. Ask for the price of 400 kg to Bergen, read the request that waits, and let it pass unchanged

Close the gate. The next request stops in front of the server and waits for you. The browser believes that it is still loading. First only look, and let it go on as it is.

- The request waits: `GET /offer?to=bergen&kg=400`.
- Press `Forward`.

### 5. Press `Book it`, and read the request that waits. Which field should never come from the browser?

Now the booking. The form shows only your name, but the request contains more. There are three hidden fields. Two of them are your choice. One is something that the server should know by itself.

- Press `Book it` in Tidebrowser, and look at the last line in Sluice.
- It says `to=bergen&kg=400&price=480&name=Mary`.

**Answer:** `price`

### 6. Book the transport for **1** pound

This is what the cheater did. The server believes the number that arrives. You do it now with permission, to prove it. Change nothing but the price, and let the request go on.

- The page in Tidebrowser says: Booked, for £1.

## Again and again

### 7. Open the gate again. Copy this request into the **Repeater**, and send it from there

Clicking through the form for every try is slow. Take the request out of the history, and put it into the Repeater. There you can change it and send it as often as you like, without the browser.

- Press `Send`.
- The answer appears on the right.

### 8. In the Repeater: what happens with a price **below zero**? Try it

Test the edges. What does the program do with a number that makes no sense? If a shop accepts a price below zero, does it pay the customer? You only have to change a few characters.

- Press `Send`, and read the answer.
- The booking was stored.

### 9. Does the server check anything at all? Send a weight of 999999 kg. Which status comes back?

Perhaps the server checks nothing at all? Try another field. The form allows 2000 kg at most. It is interesting to see which rules the programmer remembered, and which not.

- Change `kg=` to `999999`, and press `Send`.
- Read the first line of the answer.

**Answer:** `422`

### 10. Your bookings have numbers from 501 on, at `/booking/501`. Look at number `498` in the Repeater, or with curl. Whose booking is it?

Your booking has a number, and the next one has the next number. So it is easy to guess the others. The server should ask: is this yours? Here it does not. One example is enough as a proof. Do not collect more.

- Send `GET /booking/498` in the Repeater, with the same `Host` and an empty line at the end. Or use curl.
- `curl https://quote.harbourline.lab/booking/498`

**Answer:** `Voss`

### 11. Programs can use the proxy as well. Send any request with curl **through Sluice**

Sluice is not only for browsers. Any program that can use a proxy can go through it. So you can see what an app or a script really sends. The proxy speaks http with you, even if the target is https.

```
curl -k -x http://127.0.0.1:8118 https://quote.harbourline.lab/
```

## Repair and tidy up

### 12. Now repair it: in `~/quote/settings.ini`, let the server check the price

The program can calculate the price itself, but somebody has switched this off. A setting is quickly changed. It is more important to understand why: the server may use only what the visitor is allowed to choose.

```
sed -i 's/^check_price = off/check_price = on/' ~/quote/settings.ini
```

### 13. Try your one-pound booking once more. It must be refused

The request is still in the Repeater. Send the cheat again, exactly like before. Now the server compares the price with its own, and says no.

```
curl -i -d 'to=bergen&kg=400&price=1&name=Mary' https://quote.harbourline.lab/book
```

### 14. Tidy up: Tidebrowser goes back to its direct way

A proxy that you forget is a danger. It keeps every password in its history, and your browser trusts its certificates. After the work, you take it out again.

- Or in the menu of Tidebrowser with the three dots: `Stop using Sluice`.
