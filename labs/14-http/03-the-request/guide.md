# Write a request
## send > Your tools
The Workbench shows a request as it really is: a few lines of text. No browser stands in between. On the left you write, on the right you see the answer. Begin with the request that is already there.
? Read the four lines on the left. The last line is empty, and it has to be.
? Press the button `Send`, or Ctrl+Enter.
~ if bench.status >= 400: The server refused it. Choose `GET, a page` from the templates and send that.
## lang > The shape of a request
The answer has the same shape as the request: one special line, then headers, an empty line, and the body. The first line tells you the version of HTTP and how it went.
? Look at the very first word on the right side.
? It stands before the number 200.
? The server says **HTTP/1.1**. The Workbench asks for this version, because it is readable text.
~ ans 200: That is the status, the number for "it worked". The version stands before it.
~ ans 2: The browser speaks HTTP/2 with this server. But look at what the Workbench got.
## path > The request line
The address in the first line says what you want. It begins with a slash, and it does not contain the name of the server. Change it, and you get another page.
? Only the first line has to change.
? Put `products` after the slash. Leave one space before HTTP/1.1.
? `GET /products HTTP/1.1`, and the rest stays the same. Then `Send`.
~ if bench.status == 404: 404 means that this address does not exist. Is it spelled `/products`?
~ if bench.status == 400: 400 means that the request is broken. Is there exactly one space between the three parts?
# Break it
## nohost > The Host header
Marcus forgot this line in his program. HTTP/1.1 requires it, because one address can hold many sites. See what the server says about a request without a host.
? Delete the whole line that begins with `Host:`. Do not leave an empty line there.
? Send it, and read the number in the first line of the answer.
? The server answers **400** Bad Request, and says that the Host header is missing.
~ ans 200: Is the line with `Host` really gone? An empty line in its place would end the headers.
## vhost > The Host header
The connection goes to the machine. The header `Host` chooses the website on it. Two sites of Harbourline live on the same machine, so you can ask one of them through the door of the other.
? The server in the bar above stays `shop.harbourline.lab`. Only the line in the request changes.
? Write `Host: www.harbourline.lab` and send `GET /`. Look for `<title>` in the body.
? The title is **Harbourline Logistics**. It is another site, behind the same address.
~ ans Everything for the harbour | Quayside: That is still the shop. Change the line `Host:` in the request.
## space > The request line
A server cuts the first line at the spaces. "wool cap" makes four parts out of three, and it cannot know what you mean. You learned in the last lab how to write a space in an address.
? Send `GET /search?q=wool cap HTTP/1.1` first, and read what the server says.
? A space is written `%20`.
? `GET /search?q=wool%20cap HTTP/1.1`, with `Host: shop.harbourline.lab`.
~ if bench.status == 400: There it is, the error of Marcus. Replace the space with `%20`.
## colon > Mistakes and answers
Good servers are strict. In old times, some programs ignored a space before the colon, and others did not. Attackers used the difference to smuggle requests past a filter. Today such a line is simply refused.
? Take a request that works, and add one space in a header line.
? The space must stand between the name and the colon: `Accept : */*`.
? Change the line to `Accept : */*` and send. The answer is 400.
~ if bench.status == 200: It was accepted. The space belongs **before** the colon, not after it.
# Where does it end?
## two > Where does the message end?
A connection is not finished after one answer. The browser uses it again and again. You can even write two requests one after the other without waiting. This is only possible because the server knows exactly where the first one ends.
? Copy the whole request. The empty line at its end belongs to it.
? Paste the copy right under the empty line, so that `GET` stands at the beginning of a line.
? `GET / HTTP/1.1`, `Host: shop.harbourline.lab`, empty line, then the same three lines again. The Workbench says "2 answers on one connection".
~ if bench.status == 400: One of them is broken. Between the two requests there must be exactly one empty line.
## long > Where does the message end?
A body needs a length. The server believes you and waits. If you promise 50 bytes and send 9, it waits for the rest until it loses patience. Attackers use this to keep a server busy with very little effort.
? Choose the template `POST, a form`, set the server to `echo.harbourline.lab`, and take the tick away from `Correct the length`.
? Write `Content-Length: 50`, although the body is much shorter. Then send.
? After 60 seconds (the lab clock jumps) the server answers **408** Request Timeout.
~ ans 400: The request is readable, so it is no 400. Is the tick at `Correct the length` gone?
~ ans 200: The length was right. Take the tick away and write a number that is too large.
## short > Where does the message end?
Now the opposite. The server reads exactly as many bytes as you promised, and not one more. What is left over stays in the line and looks like the beginning of the next request. Imagine that it belongs to another visitor.
? Write `Content-Length: 4` and the body `name=Mira`. The tick stays off.
? The echo server shows in `body` what arrived. It has four letters.
? Only **name** arrives. The rest, `=Mira`, is read as a new request, and it is broken.
~ ans name=Mira: That is all of it. The tick at `Correct the length` is still on.
# Without any help
## nc > Your tools
`nc` opens a connection and passes on what you give it. No version, no headers, nothing is added. `printf` writes the line ends as `\r\n`. If this works, you have understood what a request is.
? You need: the request line, `Host`, `Connection: close`, and an empty line at the end.
? Write `\r\n` after every line, and twice at the end. Pass the text with a pipe to `nc shop.harbourline.lab 80`.
? `printf 'GET /products HTTP/1.1\r\nHost: shop.harbourline.lab\r\nConnection: close\r\n\r\n' | nc shop.harbourline.lab 80`
! printf 'GET /products HTTP/1.1\r\nHost: shop.harbourline.lab\r\nConnection: close\r\n\r\n' | nc shop.harbourline.lab 80
~ cmd /^nc .* 443/: Port 443 expects TLS, and nc does not speak it. Use port 80.
~ cmd /^echo/: `echo` does not write `\r\n`. Use `printf`, with `\r\n` after every line.
~ if sentLike(/^nc .* 400/): The server got it, but it is broken. Is `Host:` there, and are there two `\r\n` at the end?
~ prog nc
## agent > Your tools
Most programs introduce themselves with the header `User-Agent`. With `-v`, curl shows its request in the lines that begin with `>`. Servers write this name into their logs, and you will look for it there later in this module.
? `-v` means verbose, so it talks a lot. `-o /dev/null` throws the page away.
? `curl -v https://shop.harbourline.lab/ -o /dev/null`. Look for a line with `user-agent`.
? It says **curl/8.5.0**. Anybody can change this name, so do not trust it.
~ ans curl: Yes, but with its version. Read the whole value.
