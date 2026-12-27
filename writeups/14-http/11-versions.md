# From HTTP/1.1 to HTTP/3

The same page comes over three versions of HTTP. See with your own eyes why the old one queues, why the new one shares a line, and why bad Wi-Fi changes the winner.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/14-http/11-versions) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The new server

### 1. Open `https://wall.harbourline.lab/` in Tidebrowser. The page tells you over which version it came

This page knows how it was delivered, and tells you. It looks the same in every version. The difference is on the way, and most visitors never notice it.

- Type the address into Tidebrowser, or click it on the start page.
- Read the first sentence under the heading.

**Answer:** `HTTP/2`

### 2. The server can do more. Which header invites the browser to use HTTP/3 next time?

The browser cannot guess that this server also speaks HTTP/3. So the server says it in a header, together with the port and the time for which the browser may remember it.

- Look at the response headers in the DevTools, or use `curl -I`.
- One value contains `h3`.

**Answer:** `alt-svc`

### 3. Accept the invitation: reload the page, so that it comes over HTTP/3

The browser has read the invitation. The next visit goes over QUIC. Reload, and read the sentence on the page again.

- The sentence must say HTTP/3 now.
- In the DevTools, `Protocol` says the same.

### 4. Look at the start of a connection with `curl -v`. Client and server choose the version there. Which one does the server of `wall` accept?

curl prints the whole conversation. Lines with `*` are its own remarks. At the start, curl offers a list of versions, and the server picks one of them.

- `curl -v https://wall.harbourline.lab/ -o /dev/null`
- Search for the word `ALPN`. There are two lines.

**Answer:** `h2`

## What is different

### 5. In HTTP/2 there is no line `Host`. Which field carries the name of the site instead?

There is no request line any more, and no `Host`. Both were taken apart into fields that begin with a colon. curl shows them in brackets, before the lines that you know.

- Use the same output as before.
- Look for a line that contains the name of the site: `wall.harbourline.lab`.

**Answer:** `:authority`

### 6. Make curl speak the old version with the **new** server, and compare the first line

You can force the old version. Then compare the first line, and the names of the headers. In HTTP/1.1 there is a text after the number, and names may have capital letters.

```
curl -i --http1.1 https://wall.harbourline.lab/
```

### 7. Now the server of 2012. Which version does `oldwall` accept?

curl offers the same list to the old server. But it has never heard of HTTP/2, which came three years after it. So both agree on what they have in common.

- The same command as for `wall`, with the name `oldwall`.
- Look at the line `ALPN: server accepted`.

**Answer:** `http/1.1`

## The queue

### 8. Open `https://oldwall.harbourline.lab/` with the DevTools, click the picture `24.svg`, and look at its `Timing`. What did it wait for first?

Twenty-four pictures, and only a few connections. In the waterfall you see a staircase: groups of files start one after the other. The last picture spends most of its time waiting in the queue.

- The first line in the table is `Waiting for a free connection`.

### 9. Open the Protocol Race and press `Start`. How many connections does HTTP/1.1 use for one site?

The race shows one page over three versions, at the same time and on the same line. Each bar is a file. Read what stands beside the names.

- Open the app `Protocol Race` and press `Start`.
- The number stands in the heading of the first track.

**Answer:** `6`

## Bad lines

### 10. Ships are far away: set the distance to 200 ms or more, and start again

The way over a satellite takes long. Every question and answer costs a round trip. The version that needs the fewest of them wins. Watch how the distance between the three grows.

- Move it to 200 ms or more, then press `Start`.

### 11. Leave `Files` at 24, set `Lost packets` to 5 %, and start. Which version is now the **last**?

At sea, packets get lost. This changes everything. One version puts all files on one line that must stay in order, so each loss stops all of them. The red parts show it.

- Move the slider `Lost packets` all the way to the right. Leave `Files` at 24.
- Press `Start`, and compare the times on the right side.

**Answer:** `HTTP/2`

## Inside

### 12. One connection, many streams: load `/tile/1.svg` and `/tile/2.svg` with **one** curl command and `-v`. Which number has the stream of the second request?

curl can load several files over one connection. Every request gets a stream of its own. The numbers tell you who opened it: those of the client are always odd, so one number is left out.

- `curl -v https://wall.harbourline.lab/tile/1.svg https://wall.harbourline.lab/tile/2.svg -o /dev/null -o /dev/null`
- Look for the lines with `OPENED stream`. The number stands in brackets.

**Answer:** `3`

### 13. Look `Inside HTTP/2` in the Protocol Race. Which kind of frame carries the method and the path?

Here you see the first moments of a connection as a list. Pieces of different answers are mixed, and each has the number of its stream. A small file can overtake a large one.

- Open the second tab in the Protocol Race.
- Look for the line that contains `:method GET`.

**Answer:** `HEADERS`
