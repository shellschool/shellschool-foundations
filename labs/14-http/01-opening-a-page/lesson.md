# What happens when you open a page

## What you'll learn
- What a browser does between the key Enter and the finished page
- How to read the list of requests, their types and their sizes
- How to find missing files and heavy files
- Why the page that you see is not the text that the server sent
- What a **waterfall** says about time

## From the address to the first byte
You type `shop.harbourline.lab` and press Enter. This happens, in this order:

| Step | What the browser does | You know it from |
|---|---|---|
| 1. DNS | Asks for the address that belongs to the name | the modules about networks |
| 2. TCP | Opens a connection to this address, port 80 or 443 | the modules about networks |
| 3. TLS | Agrees on encryption and checks the certificate (only for https) | Lab 12 of this module |
| 4. Request | Sends a short text: "please give me /" | Lab 3 |
| 5. Response | The server answers with a status, headers and a body | Labs 5 and 6 |
| 6. Build | Reads the HTML and finds more addresses in it | this lab |

**HTTP** is the language of steps 4 and 5. It means Hypertext Transfer Protocol. One **request** from the client, one **response** from the server. The server never begins by itself.

Two words that you will read all the time: the **client** is the program that asks. A browser is a client, and so is `curl`. The **server** is the program that answers, for example nginx.

## One page, many requests
The first answer is a **document**, written in **HTML**. HTML is plain text, and it contains no pictures. It only names them:

```
<link rel="stylesheet" href="/static/app.css">
<script src="/static/app.js" defer></script>
<img src="/img/mug.svg" alt="Enamel mug">
```

The browser reads the text from top to bottom. Each time it meets such an address, it sends one more request. So a simple page needs ten requests, and a large news site needs several hundred.

| Type | What it is | Found in |
|---|---|---|
| document | The HTML of the page | the address bar |
| stylesheet | CSS: colours, sizes, places | `<link rel="stylesheet">` |
| script | JavaScript: programs that run in the page | `<script src>` |
| image | A picture | `<img>` or a style sheet |
| fetch | Data that a script asked for later | a line in a script |

## The DevTools
Every browser has **developer tools**. They are made for the people who build pages, and they are the most important window for people who test them. In Tidebrowser, press the button `DevTools` or F12. They always show the traffic of the page in front of you.

The panel **Network** lists every request:

| Column | Meaning |
|---|---|
| Name | The last part of the address. The title shows all of it |
| Method | What the browser wants: GET means "give me" |
| Status | The answer of the server as a number. 200 is good, 404 means not found |
| Type | What the browser needs it for |
| Started by | Which file, or who, caused this request |
| Size | Bytes that came over the network. `(cache)` means that nothing was sent |
| Time | From the start to the last byte |
| Waterfall | The same time as a bar, next to the other requests |

Useful to know:
- A click on a title sorts the list, a second click turns the order round. A third click gives the normal order back.
- Drag the line between two titles to make a column wider.
- The filter takes a piece of an address, and also words such as `status:404`, `type:image`, `larger:10k` or `-svg` (everything without svg).
- The arrow keys move through the list.
- A right click on a line offers more, for example `Copy as curl`.

Click a line to see the details: **Headers** (information about the message), **Preview** and **Response** (the content), **Timing**.

## Reading the waterfall
Every bar has the same parts, from left to right:

| Phase | What happens | Long, because... |
|---|---|---|
| Waiting for a free connection | The browser is allowed only a few connections at once | too many files |
| DNS lookup | Name to address | the DNS server is slow |
| Connecting (TCP) | TCP says hello | the way is long |
| Securing (TLS) | TLS says hello | the way is long |
| Sending | The request leaves | usually nothing, a request is short |
| Waiting for the server | One trip there and back, and the server thinks | the way is long, or the server is busy |
| Receiving | The body arrives | the file is large, or the line is slow |

Two rules help in most cases:
1. **Many short bars, one after the other:** the way is long. Fewer requests help.
2. **One long bar with a long end:** the file is too large. Make it smaller.

You can choose another line in the DevTools, for example `Slow satellite`. Do this before you say that a page is fast. The developers sit next to the server, the customers do not. Tick `No cache` as well: your browser keeps copies of files, and a new visitor has none. Then every file travels again, and you see the page like somebody who comes for the first time.

## The source and the living page
`View page source` shows the text exactly as the server sent it. The panel **Elements** shows the page as it is now. A script may have changed it in the meantime.

The shop uses this. The HTML contains a sentence that only holds the place. Then `app.js` runs, asks the server for the data, and puts the answer into the page:

```
fetch('/api/today')
```

This is important for your later work. A tool like `curl` gets only the source. It runs no scripts, and it does not fetch pictures. If something is on the screen but not in the source, look for a request of the type **fetch**.

## Missing files
A page can look fine and still have errors. Each file has its own status. When a picture has the status **404**, the server does not know it, and the browser shows a small broken frame, or nothing. The reasons are almost always the same: a spelling mistake, a file that was moved or deleted, or upper and lower case. On Linux, `Flags.svg` and `flags.svg` are two different files.

## Walkthrough
1. Open the shop.
2. Open the DevTools with F12.
3. Read the number of requests at the bottom of the list.
4. Look at the first line and its type.
5. Look for a red line, or filter with `status:404`.
6. Sort by size and read the largest one.
7. Click the first request and find the response header `Server`.
8. Open the tab `Timing`.
9. In the terminal, `dig +short shop.harbourline.lab`.
10. Tick `No cache`, choose `Slow satellite`, and reload the page.
11. Open the source of the page and look for the high tide.
12. Look for the request of the type fetch.

## Further reading
- [An overview of HTTP, MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview)
- [How browsers work, MDN](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work)
- [RFC 9110, HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110)
