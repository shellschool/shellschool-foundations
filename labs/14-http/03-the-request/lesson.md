# The request, letter by letter

## What you'll learn
- The four parts of a request, and what each of them does
- Why one IP address can hold thousands of websites
- How the server finds the end of the headers and the end of the body
- Which mistakes a server refuses, and why this strictness protects you

## The shape of a request
An HTTP/1.1 request is text. You can write it with a pencil.

```
POST /echo?x=1 HTTP/1.1              <- request line
Host: echo.harbourline.lab           <- headers
Content-Type: application/x-www-form-urlencoded
Content-Length: 9
                                     <- empty line
name=Mary                            <- body
```

| Part | Rules |
|---|---|
| **Request line** | Method, address and version, with exactly one space between them |
| **Headers** | One per line: name, colon, value. Upper and lower case do not matter in the name. No space before the colon |
| **Empty line** | Ends the headers. Always needed, even without a body |
| **Body** | Any bytes. Most requests have none |

Every line ends with two invisible characters: **carriage return** and **line feed**, written `\r\n`. They come from old typewriters: back to the left, then one line down. Many servers also accept `\n` alone. The Workbench writes them for you, `printf` in the terminal needs them from you.

HTTP/2 and HTTP/3 pack the same information into another form, but the meaning stays the same. If you can read HTTP/1.1, you can read them all. The DevTools and curl show them almost in this form.

## The request line
`GET /products?group=deck HTTP/1.1`

- **Method:** what you want to do. `GET` means "give me". The next lab is only about methods.
- **Address:** the path and the query. No scheme, no host, no fragment. A space is forbidden, because spaces separate the three parts. Write `%20`.
- **Version:** `HTTP/1.1`, or `HTTP/1.0` for very old programs.

## The Host header
One server often holds many websites, and all of them have the same IP address. This is called **virtual hosting**. The connection only leads to the machine. The header `Host` says which site you mean.

That is why HTTP/1.1 requires it. Without `Host`, the server answers `400 Bad Request`. If the name is unknown, most servers show their first site, whatever it is.

A tester uses this. If you know an address, you can ask for other names on the same machine:

```
curl -H 'Host: www.harbourline.lab' https://shop.harbourline.lab/
```

Remember: `Host` comes from the client, so anybody can write anything there. A program that builds links out of it can be tricked. For example, a password mail could then contain a link to the server of an attacker.

## Where does the message end?
A TCP connection is an endless stream of bytes. Several requests can follow each other, so the server must know exactly where each of them ends.

| How | Meaning |
|---|---|
| No body | The empty line is the end. Normal for GET |
| `Content-Length: 9` | Exactly 9 **bytes** follow. Not 9 letters: é has two bytes |
| `Transfer-Encoding: chunked` | The body comes in pieces, each with its size in front. The piece with size 0 is the end |

If the length is wrong, strange things happen:

- **Too large:** the server waits for the missing bytes. After a while it gives up with `408 Request Timeout`, or it closes the connection.
- **Too small:** the server cuts the body. The rest stays in the line and is read as the beginning of the **next** request.

The second case is the root of an attack called **request smuggling**. Two servers stand in a row, and they disagree about the end of a message. Then an attacker can hide a second request inside the first one. The protection is strictness: refuse a request with both `Content-Length` and `Transfer-Encoding`, with two different lengths, or with a space before a colon. In this lab you see that a good server does exactly this.

## Mistakes and answers

| Mistake | Answer |
|---|---|
| No `Host` in HTTP/1.1, or two of them | 400 Bad Request |
| Space in the address | 400 Bad Request |
| Space before the colon | 400 Bad Request |
| Unknown method | 501 Not Implemented |
| Address longer than the server allows, often 8 kB | 414 URI Too Long |
| Headers larger than the server allows | 431 Request Header Fields Too Large |
| Body shorter than promised | 408, or the line is closed |

A tester reads error messages carefully. They tell which program reads the request first, and how strict it is.

## Your tools
**HTTP Workbench:** the request on the left, the answer on the right. Nothing is hidden, and nothing is repaired, except the length, if you leave the tick on. Move the mouse over a part of the answer to read what it means. Every request stays in the history. Click one to change it, tick two to compare them.

**curl -v** shows what curl sends (lines with `>`) and what it gets (lines with `<`).

**nc**, or netcat, opens a plain connection. What you type goes to the server as it is:

```
printf 'GET / HTTP/1.1\r\nHost: shop.harbourline.lab\r\nConnection: close\r\n\r\n' | nc shop.harbourline.lab 80
```

`Connection: close` asks the server to hang up after the answer. nc speaks no TLS, so use port 80. For port 443 there is `openssl s_client -connect host:443`.

## Walkthrough
1. Press `Send` in the Workbench.
2. Read the first line on the right.
3. Change `GET /` into `GET /products`.
4. Delete the line `Host: ...` and send.
5. Write `Host: www.harbourline.lab`, but leave the server in the bar as it is.
6. Write `/search?q=wool%20cap`.
7. Write `Accept : */*` with a space before the colon.
8. Copy the request, and put the copy under the empty line of the first.
9. Server `echo.harbourline.lab`, method POST, tick off, `Content-Length: 50`.
10. The same with `Content-Length: 4`.
11. Use `printf` and `nc`, as shown above.
12. `curl -v https://shop.harbourline.lab/ -o /dev/null`

## Further reading
- [RFC 9112, HTTP/1.1](https://www.rfc-editor.org/rfc/rfc9112)
- [HTTP messages, MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Messages)
- [HTTP request smuggling, CWE-444](https://cwe.mitre.org/data/definitions/444.html)
