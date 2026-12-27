# Bodies: forms, JSON and uploads

Martin wants to send a damage report, and every try fails with another number. Learn the three ways to pack data, and how a server checks what you send.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/14-http/07-bodies) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Forms

### 1. Send `name=Martin&port=Leith` to `https://echo.harbourline.lab/echo` with `-d`. Which `Content-Type` does curl write?

This is what a browser sends when you press the button of a simple form: all fields in one line. The echo server shows you how it arrived, with every header. Look for the type that curl has written.

- `curl -d 'name=Martin&port=Leith' https://echo.harbourline.lab/echo`
- Search in the part `headers` for `Content-Type`.

**Answer:** `application/x-www-form-urlencoded`

### 2. Send the field `text` with the value `rope & tape`, so that it arrives in one piece

The sign & separates two fields. If it is a part of the text, it has to be encoded, or the server cuts your text in two. Try it with `-d` first, and look at `form` in the answer.

```
curl --data-urlencode 'text=rope & tape' https://echo.harbourline.lab/echo
```

### 3. Search forms put their fields into the address. Send `port=Leith` with `GET` to `/search` on the same server

Some forms only ask a question, for example a search. They use GET, and the fields stand in the address. So you can save the result as a bookmark. curl does the same with one capital letter.

```
curl -G -d 'port=Leith' https://echo.harbourline.lab/search
```

## JSON

### 4. Order 3 ropes with **JSON** at `https://drop.harbourline.lab/orders`: the fields are `item` and `count`

Programs prefer JSON, because it keeps numbers as numbers. Mind the quotes: single ones outside for the shell, double ones inside for JSON. Around the number there are none.

```
curl -i --json '{"item": "rope", "count": 3}' https://drop.harbourline.lab/orders
```

### 5. Send the same order as a form, `item=rope&count=3`. It is refused. What kind of value is `count` now?

A form has no numbers. The 3 travels as a character, and this server is strict. Read the sentence in `detail`: a good error message tells you what was expected and what came.

- `curl -d 'item=rope&count=3' https://drop.harbourline.lab/orders`
- Read the line `detail`.

**Answer:** `string`

### 6. The API at `https://api.harbourline.lab/v2/shipments` takes only JSON. Send JSON with `-d`, but without the right `Content-Type`. Which status comes?

The body is perfect JSON. But the header says "this is a form", because `-d` always writes that. The server believes the header, not its eyes. This is probably what happened to Martin first.

- `curl -i -d '{"from": "Leith"}' https://api.harbourline.lab/v2/shipments`
- Look at the first line of the answer.

**Answer:** `415`

## Files

### 7. Send the report of Martin: upload `~/Documents/damage.txt` to `https://drop.harbourline.lab/upload`

Files need another way of packing. Each `-F` is one part of the body, and `@` means "take the content of this file". The names of the fields are fixed by the server, so they must be exactly right.

```
curl -i -F sender=Martin -F shipment=HL-4402 -F document=@/home/learner/Documents/damage.txt https://drop.harbourline.lab/upload
```

### 8. Look at such a request on the echo server, `https://echo.harbourline.lab/raw`. A long line separates the parts. What is it called in the `Content-Type`?

Send the same form to a server that shows the request as it is. Between the parts stands a line with many dashes. The receiver learns it from the header `Content-Type`, and cuts the body there.

- `curl -F shipment=HL-4402 -F document=@/home/learner/Documents/damage.txt https://echo.harbourline.lab/raw`
- Look at the line `Content-Type: multipart/form-data;`. What comes after the semicolon?

**Answer:** `boundary`

### 9. Now the comfortable way: upload the same file with the form on `https://drop.harbourline.lab/` in Tidebrowser. Then look at the tab `Payload` of this request

Your browser does the same work behind a friendly button. Open the DevTools before you send, so that nothing is missed. The tab Payload shows the parts, and below them the raw text.

- Open the tab `Payload` on the right.

## What the server checks

### 10. Upload `damage.txt` again, but claim that it is a picture: `;type=image/png`. What does the server say it looks like?

You decide what stands in `Content-Type`, so you can lie. A careless server believes it, and that is how a program gets into the folder for pictures. This server looks into the file.

- Behind the file name comes `;type=image/png`. Put the whole thing in quotes, because of the semicolon.
- `-F 'document=@/home/learner/Documents/damage.txt;type=image/png'`, and do not forget `-F shipment=HL-4402`.

**Answer:** `text/plain`

### 11. Upload `~/Documents/all-shipments.csv`. Which status do you get?

Without a limit, one visitor could fill the disk of the server. So there is a largest size, and it is checked before anything else. On nginx the setting is called `client_max_body_size`.

- The same command as for the report, with the other file.
- Add `-i`, and read the first line.

**Answer:** `413`

## On the way back

### 12. Download `https://drop.harbourline.lab/manifest` under the name that the **server** proposes

The address ends with `manifest`, but the file is a table. The server proposes a better name in the header `Content-Disposition`. curl uses it only if you ask, because the server would choose a name in your folder.

```
curl -OJ https://drop.harbourline.lab/manifest
```

### 13. Open `https://drop.harbourline.lab/guestbook` in Tidebrowser. The letters are broken. Which character set does the server claim, wrongly?

A visitor from Munich wrote a greeting, and the browser shows rubbish. With curl it looks fine. So the bytes are right, and something tells the browser to read them in the wrong way.

- Look at the response header `Content-Type`, with the DevTools or with `curl -I`.
- After `charset=` stands an old name for Western European letters.

**Answer:** `iso-8859-1`
