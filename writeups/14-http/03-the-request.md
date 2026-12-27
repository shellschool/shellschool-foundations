# The request, letter by letter

A request is only a few lines of text. Write it by hand, break it on purpose, and learn why a server needs every single part.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/14-http/03-the-request) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Write a request

### 1. Send the request that is already in the HTTP Workbench

The Workbench shows a request as it really is: a few lines of text. No browser stands in between. On the left you write, on the right you see the answer. Begin with the request that is already there.

- Press the button `Send`, or Ctrl+Enter.

### 2. Read the first line of the answer. Which version of HTTP does the server speak here?

The answer has the same shape as the request: one special line, then headers, an empty line, and the body. The first line tells you the version of HTTP and how it went.

- Look at the very first word on the right side.
- It stands before the number 200.

**Answer:** `HTTP/1.1`

### 3. Ask for another page: change the request so that you get the list of products

The address in the first line says what you want. It begins with a slash, and it does not contain the name of the server. Change it, and you get another page.

- `GET /products HTTP/1.1`, and the rest stays the same.
- Then `Send`.

## Break it

### 4. Delete the line `Host` and send it. How does the server answer?

Martin forgot this line in his program. HTTP/1.1 requires it, because one address can hold many sites. See what the server says about a request without a host.

- Delete the whole line that begins with `Host:`. Do not leave an empty line there.
- Send it, and read the number in the first line of the answer.

**Answer:** `400`

### 5. Stay connected to `shop.harbourline.lab`, but write `Host: www.harbourline.lab`. What is the title of the page that you get?

The connection goes to the machine. The header `Host` chooses the website on it. Two sites of Harbourline live on the same machine, so you can ask one of them through the door of the other.

- The server in the bar above stays `shop.harbourline.lab`. Only the line in the request changes.
- Write `Host: www.harbourline.lab` and send `GET /`. Look for `<title>` in the body.

**Answer:** `Harbourline Logistics`

### 6. Martin asks for `/search?q=wool cap`, with a space, and gets an error. Send the corrected request

A server cuts the first line at the spaces. "wool cap" makes four parts out of three, and it cannot know what you mean. You learned in the last lab how to write a space in an address.

- `GET /search?q=wool%20cap HTTP/1.1`, with `Host: shop.harbourline.lab`.

### 7. One small space breaks everything: send a header with a space **before** the colon, such as `Accept : */*`

Good servers are strict. In old times, some programs ignored a space before the colon, and others did not. Attackers used the difference to smuggle requests past a filter. Today such a line is simply refused.

- Change the line to `Accept : */*` and send.
- The answer is 400.

## Where does it end?

### 8. One connection, two requests: write a second complete request under the first one, and send both together

A connection is not finished after one answer. The browser uses it again and again. You can even write two requests one after the other without waiting. This is only possible because the server knows exactly where the first one ends.

- `GET / HTTP/1.1`, `Host: shop.harbourline.lab`, empty line, then the same three lines again.
- The Workbench says "2 answers on one connection".

### 9. Send a `POST` to `/echo` on `echo.harbourline.lab`. Switch off `Correct the length`, and promise more bytes than you send. What does the server do?

A body needs a length. The server believes you and waits. If you promise 50 bytes and send 9, it waits for the rest until it loses patience. Attackers use this to keep a server busy with very little effort.

- Choose the template `POST, a form`, set the server to `echo.harbourline.lab`, and take the tick away from `Correct the length`.
- Write `Content-Length: 50`, although the body is much shorter. Then send.

**Answer:** `408`

### 10. Now promise too little: `Content-Length: 4`, with the body `name=Mary`. Which body arrives?

Now the opposite. The server reads exactly as many bytes as you promised, and not one more. What is left over stays in the line and looks like the beginning of the next request. Imagine that it belongs to another visitor.

- Write `Content-Length: 4` and the body `name=Mary`. The tick stays off.
- The echo server shows in `body` what arrived. It has four letters.

**Answer:** `name`

## Without any help

### 11. Speak HTTP without any help: send a complete request from the terminal with `nc` to `shop.harbourline.lab`, port 80

`nc` opens a connection and passes on what you give it. No version, no headers, nothing is added. `printf` writes the line ends as `\r\n`. If this works, you have understood what a request is.

```
printf 'GET /products HTTP/1.1\r\nHost: shop.harbourline.lab\r\nConnection: close\r\n\r\n' | nc shop.harbourline.lab 80
```

### 12. Let `curl -v` show its own request. How does curl introduce itself?

Most programs introduce themselves with the header `User-Agent`. With `-v`, curl shows its request in the lines that begin with `>`. Servers write this name into their logs, and you will look for it there later in this module.

- `-v` means verbose, so it talks a lot. `-o /dev/null` throws the page away.
- `curl -v https://shop.harbourline.lab/ -o /dev/null`. Look for a line with `user-agent`.

**Answer:** `curl/8.5.0`
