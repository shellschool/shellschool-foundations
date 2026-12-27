# Bodies: forms, JSON and uploads

## What you'll learn
- The three common ways to pack data into a request
- What `Content-Type` decides, and what happens if it is wrong
- How a file upload looks from the inside
- What a server must check before it accepts a file

## The body is only bytes
The empty line ends the headers. After it comes the body, and it can be anything: text, a picture, a film. Two headers tell the other side how to read it.

| Header | Says |
|---|---|
| `Content-Type` | What is it? A **media type** such as `text/html`, `application/json`, `image/png` |
| `Content-Length` | How many **bytes**? |

A media type has a group and a name, and sometimes parameters: `text/plain; charset=utf-8`. The old name is MIME type, because the idea comes from e-mail.

## Forms
When you press the button of a simple form, the browser sends all fields in one line:

```
POST /echo HTTP/1.1
Host: echo.harbourline.lab
Content-Type: application/x-www-form-urlencoded
Content-Length: 22

name=Marcus&port=Leith
```

`=` stands between name and value, `&` between the fields. So these characters must be encoded if they are part of a value. A space becomes `+` or `%20`, and `&` becomes `%26`.

```
curl -d 'name=Marcus&port=Leith' https://...              sent exactly as you write it
curl --data-urlencode 'text=rope & tape' https://...      curl encodes the value for you
curl -d 'name=Marcus' -d 'port=Leith' https://...          several fields
```

With `-d`, curl sends POST and writes the form type. It does not look at your text. With `-d 'text=rope & tape'`, two fields arrive: `text` and ` tape`.

**Forms with GET.** A form for a search usually has `method="get"`. Then the fields go into the address, behind the `?`, and there is no body. You can bookmark such a page. With curl, `-G` moves the data into the address. Never do this with a password: addresses are stored in the history of the browser and in the logs of servers.

## JSON
A form knows only texts. **JSON** also knows numbers, yes and no, lists, and things inside things:

```
{"item": "rope", "count": 3, "express": true, "marks": ["wet", "heavy"]}
```

- Names and texts stand in **double** quotes. Numbers, `true`, `false` and `null` have none.
- No comma after the last field, and no comments.

```
curl --json '{"item": "rope", "count": 3}' https://drop.harbourline.lab/orders
```

`"3"` is a text and `3` is a number. In a form, everything is a text. A program has to change it into a number itself, and it has to decide what to do with `count=many`.

## When the type is wrong
Three different answers, three different mistakes:

| Status | Means | Example |
|---|---|---|
| **415** Unsupported Media Type | I do not read this kind of data | JSON was sent, but the header says form |
| **400** Bad Request | It is the right kind, but broken | A bracket is missing in the JSON |
| **422** Unprocessable Content | I can read it, but the content is wrong | The weight is minus 5 |

A frequent accident: `curl -d '{"from": "Leith"}'`. The body is JSON, but `-d` writes `application/x-www-form-urlencoded`. Use `--json`, or add the header yourself.

A tester tries the opposite as well: does the server accept a type that nobody expected, and is it checked there too?

## Files: multipart/form-data
A file can contain every byte, also `&` and `=`. So a form with a file is packed differently. The body has **parts**, and each part has its own small headers.

```
Content-Type: multipart/form-data; boundary=------------------------a4f8dae3

--------------------------a4f8dae3
Content-Disposition: form-data; name="shipment"

HL-4402
--------------------------a4f8dae3
Content-Disposition: form-data; name="document"; filename="damage.txt"
Content-Type: text/plain

Damage report, shipment HL-4402
...
--------------------------a4f8dae3--
```

The **boundary** is a line that does not occur in the data. The client invents it. In the body it has two more dashes in front, and at the very end two more behind.

```
curl -F shipment=HL-4402 -F document=@damage.txt https://...        @ means: read this file
curl -F 'document=@damage.txt;type=image/png' https://...           claim another type
```

`-F` means form with parts. Do not write the `Content-Type` yourself here. You do not know the boundary that curl will choose.

## What a careful server checks
Everything in the upload comes from the client: name, type and content.

| Check | Why |
|---|---|
| Size | Somebody sends 50 GB. Answer: **413** Content Too Large. Older servers call it Request Entity Too Large |
| Type, by looking **into** the file | `Content-Type` and the ending are only claims. A PNG begins with the bytes `89 50 4E 47` |
| Name | `../../etc/passwd` is also a name. Better: invent a new one |
| Place | A folder where the web server runs no programs |
| On the way out | `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff`, so that the browser saves the file and does not open it as a page |

If one of these is missing, an attacker uploads a small program instead of a picture, and calls its address. This is one of the oldest ways into a web server.

## Files on the way back
A server can propose a name: `Content-Disposition: attachment; filename="manifest.csv"`.

```
curl -O  https://.../manifest       save under the last part of the address: manifest
curl -OJ https://.../manifest       save under the name from the server
```

Use `-J` only where you trust the server. It decides then what a file in your folder is called.

## Letters are bytes, too
A computer stores numbers, not letters. The **character set** says which number is which letter. Today almost everything is **UTF-8**. There, `a` needs one byte, `ü` needs two, and an emoji needs four.

If the header names the wrong one, the bytes are right and the picture is wrong: `Grüße` becomes `GrÃ¼ÃŸe`. When you see `Ã` again and again, somebody reads UTF-8 as ISO-8859-1. For broken letters there is a Japanese word: **mojibake**.

curl shows the bytes as they are, and your terminal reads them as UTF-8. The browser believes the header. So the same page can look right in one and wrong in the other.

## Walkthrough
1. `curl -d 'name=Marcus&port=Leith' https://echo.harbourline.lab/echo`
2. The same with `--data-urlencode 'text=rope & tape'`.
3. `curl -G -d 'port=Leith' https://echo.harbourline.lab/search`
4. `curl -i --json '{"item": "rope", "count": 3}' https://drop.harbourline.lab/orders`
5. `curl -i -d 'item=rope&count=3' https://drop.harbourline.lab/orders`
6. `curl -i -d '{"from": "Leith"}' https://api.harbourline.lab/v2/shipments`
7. `curl -i -F sender=Marcus -F shipment=HL-4402 -F document=@Documents/damage.txt https://drop.harbourline.lab/upload`
8. `curl -F shipment=HL-4402 -F document=@Documents/damage.txt https://echo.harbourline.lab/raw`
9. Fill in the form in Tidebrowser. Open the DevTools first.
10. Number 7 with `;type=image/png` behind the file name, in quotes.
11. Number 7 with the other file.
12. `curl -OJ https://drop.harbourline.lab/manifest`
13. Look at the header with `curl -I`, or in the DevTools.

## Further reading
- [RFC 7578, multipart/form-data](https://www.rfc-editor.org/rfc/rfc7578)
- [File Upload Cheat Sheet, OWASP](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
- [Media types, MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/MIME_types)
