# The new server
## first > A short history
This page knows how it was delivered, and tells you. It looks the same in every version. The difference is on the way, and most visitors never notice it.
? Type the address into Tidebrowser, or click it on the start page.
? Read the first sentence under the heading.
? It came over **HTTP/2**.
~ ans HTTP/3: Then you have already loaded it twice. What was it the first time? curl can tell you as well: `-w '%{http_version}'`.
## alt > How they agree
The browser cannot guess that this server also speaks HTTP/3. So the server says it in a header, together with the port and the time for which the browser may remember it.
? Look at the response headers in the DevTools, or use `curl -I`.
? One value contains `h3`.
? The header is **alt-svc**, short for alternative service.
~ ans h3: That is the name of the version. In which header does it stand?
## second > How they agree
The browser has read the invitation. The next visit goes over QUIC. Reload, and read the sentence on the page again.
? Press the button for reloading, next to the address bar.
? The sentence must say HTTP/3 now. In the DevTools, `Protocol` says the same.
~ if overLike(/^browser h2 https:\/\/wall\S* 200/): The invitation has arrived. Now reload the page once.
## alpn > How they agree
curl prints the whole conversation. Lines with `*` are its own remarks. At the start, curl offers a list of versions, and the server picks one of them.
? `curl -v https://wall.harbourline.lab/ -o /dev/null`
? Search for the word `ALPN`. There are two lines.
? The server accepted **h2**.
~ ans http/1.1: curl offers this one as well. Which one does the server accept?
# What is different
## host > HTTP/2: many streams on one line
There is no request line any more, and no `Host`. Both were taken apart into fields that begin with a colon. curl shows them in brackets, before the lines that you know.
? Use the same output as before.
? Look for a line that contains the name of the site: `wall.harbourline.lab`.
? The field is **:authority**.
~ ans :path: That is the address without the name. Which field holds `wall.harbourline.lab`?
~ ans host: curl still knows it, but on the line it has another name, with a colon in front.
## one > HTTP/2: many streams on one line
You can force the old version. Then compare the first line, and the names of the headers. In HTTP/1.1 there is a text after the number, and names may have capital letters.
? The option is called `--http1.1`.
? `curl -i --http1.1 https://wall.harbourline.lab/`
! curl -i --http1.1 https://wall.harbourline.lab/
~ cmd /curl .*oldwall/: This is the old server. The task wants the old version with the new server, `wall`.
~ prog curl
## old > How they agree
curl offers the same list to the old server. But it has never heard of HTTP/2, which came three years after it. So both agree on what they have in common.
? The same command as for `wall`, with the name `oldwall`.
? Look at the line `ALPN: server accepted`.
? It accepts **http/1.1**.
~ ans h2: That was the new server. Look at `oldwall.harbourline.lab`.
# The queue
## queue > HTTP/1.1: the queue
Twenty-four pictures, and only a few connections. In the waterfall you see a staircase: groups of files start one after the other. The last picture spends most of its time waiting in the queue.
? Open the DevTools first, then the page. Look at the shape of the waterfall.
? Scroll down in the list, click `24.svg`, and open the tab `Timing`.
? The first line in the table is `Waiting for a free connection`.
~ if dev.request ~ /oldwall\S*24\.svg/: This is the right picture. Now open its tab `Timing`.
~ if dev.request ~ /\/\/wall\./: That is the new server. Open `https://oldwall.harbourline.lab/`.
## conns > HTTP/1.1: the queue
The race shows one page over three versions, at the same time and on the same line. Each bar is a file. Read what stands beside the names.
? Open the app `Protocol Race` and press `Start`.
? The number stands in the heading of the first track.
? HTTP/1.1 uses **6** connections, the others only one.
~ ans 24: That is the number of files. How many connections stand beside the name?
~ ans 1: That is right for HTTP/2 and HTTP/3. Look at HTTP/1.1.
# Bad lines
## far > HTTP/3: when packets get lost
The way over a satellite takes long. Every question and answer costs a round trip. The version that needs the fewest of them wins. Watch how the distance between the three grows.
? The slider in the middle is called `Distance`.
? Move it to 200 ms or more, then press `Start`.
~ if race.runs >= 1: Set the slider `Distance` to at least 200 ms, and press `Start` once more.
## loss > HTTP/3: when packets get lost
At sea, packets get lost. This changes everything. One version puts all files on one line that must stay in order, so each loss stops all of them. The red parts show it.
? Move the slider `Lost packets` all the way to the right. Leave `Files` at 24.
? Press `Start`, and compare the times on the right side.
? **HTTP/2** is the last one now, even behind the old HTTP/1.1.
~ ans HTTP/1.1: That is true without losses, or with only a few files. Set `Files` to 24 and `Lost packets` to 5 %, and start again.
~ ans HTTP/3: Look at the times on the right. The smallest number wins.
# Inside
## stream > HTTP/2: many streams on one line
curl can load several files over one connection. Every request gets a stream of its own. The numbers tell you who opened it: those of the client are always odd, so one number is left out.
? `curl -v https://wall.harbourline.lab/tile/1.svg https://wall.harbourline.lab/tile/2.svg -o /dev/null -o /dev/null`
? Look for the lines with `OPENED stream`. The number stands in brackets.
? The first request has stream 1, the second one **3**.
~ ans 2: Even numbers belong to the server. Look at the line `OPENED stream` for the second file.
~ ans 1: That is the first request. Look for the second line with `OPENED stream`.
## frames > HTTP/2: many streams on one line
Here you see the first moments of a connection as a list. Pieces of different answers are mixed, and each has the number of its stream. A small file can overtake a large one.
? Open the second tab in the Protocol Race.
? Look for the line that contains `:method GET`.
? It is a frame of the kind **HEADERS**.
~ ans DATA: This kind carries the body. Where do `:method` and `:path` stand?
