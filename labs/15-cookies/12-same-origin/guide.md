# What is an origin?
## origin > What is an origin?
Every page has an origin. The browser calculates it from the address. The address in this task is long, but only a part of it counts. Ask the page itself.
? Open the address, then `DevTools`, `Console`.
? Type `location.origin` and press Enter.
? The answer is **https://board.harbourline.lab**. No path, no query, no fragment.
~ ans board.harbourline.lab: The scheme belongs to it. Copy the whole answer, without the quotes.
~ ans https://board.harbourline.lab/archive: The path does not belong to it. What does the console say?
## own > The wall between the tabs
A script may read what comes from its own house. The function `fetch` sends a request, and gives the answer to the script. This is how a page loads its data without a reload.
? Open `https://board.harbourline.lab/`. The console runs inside this page.
? Copy the whole line from the task into the console.
? You see the times: high 14:52, low 08:41.
~ if console.ran ~ /fetch\('\/api\/tide'\)\s*$/: The answer is only a promise. The rest of the line prints it: `.then((r) => r.json()).then(console.log)`.
~ if tide.url ~ /nosy|rates/: You are on another page. Open `https://board.harbourline.lab/` first.
## other > The wall between the tabs
The prices belong to the same company, and the name ends the same way. But the host is another one, and this is enough. Read the red line in the console.
? You must still be on `https://board.harbourline.lab/`.
? `fetch('https://rates.harbourline.lab/today').then((r) => r.json()).then(console.log)`
? The console says that the answer was blocked by the same-origin policy.
~ if tide.url ~ /^https:\/\/rates/: On the page of the prices itself, the script may read them. Go back to `https://board.harbourline.lab/`.
# Where does the wall stand?
## sent > Embed, send, read
Many people believe that the browser stops the request. Look closer. The server has received it, has worked on it, and has answered. The data is in your computer.
? `DevTools`, `Network`. Click the request `today`.
? Look at the line `Status`, and at the note above it: The browser hid this answer from the script.
? The status is **200**.
~ ans 403: The server did not refuse anything. Look at the column `Status`.
~ ans 0: The script sees nothing. But what does the panel `Network` say?
## curl > Only in the browser
Is the data secret now? No. The rule belongs to the browser. A program without a browser does not know it. The prices of today are public, so this is fine.
? In the terminal, the same address.
? `curl https://rates.harbourline.lab/today`
! curl https://rates.harbourline.lab/today
~ prog curl
## port > What is an origin?
The same computer, the same name, the same program. Only the number of the door is different. For the browser, this is a stranger, because another person could run a program behind another door.
? In the console of `https://board.harbourline.lab/`.
? `fetch('https://board.harbourline.lab:8443/api/tide')`
? The console says blocked, and names the reason.
~ if tide.url ~ /:8443/: You are on the page of port 8443 yourself. Open `https://board.harbourline.lab/` without a port.
## count > What is an origin?
Now you are the browser. Compare each address with `https://board.harbourline.lab/`: the scheme, the host, the port. If the port is missing, it is 443 for https.
? `cat ~/addresses.txt`
? The path does not matter, and `:443` is the normal port of https.
? The first and the second line. So there are **2**.
~ ans 1: Port 443 is the normal one for https. It does not make a difference.
~ ans 3: One of them differs in the scheme or the port. Look at `http://` and at `:8443`.
## site > Origin and site
The site is a larger circle. It asks only: https or not, and who has registered the name? The cookies with SameSite use this circle.
? The registered name is `harbourline.lab`. Everything in front of it does not matter, and the port does not matter either.
? The scheme does matter. And one address in the list has another ending.
? All but `http://...` and `harbourline.example`. So there are **5**.
~ ans 6: Look at the scheme. `http` and `https` are not the same site.
~ ans 4: The port does not matter for a site. Count `:8443`, too.
~ ans 7: One address has another ending, and one has another scheme.
# Seeing without reading
## picture > Embed, send, read
On the start page of the board there is a ship. It does not come from the board. The browser fetches it and shows it to you. You may look, only the script may not.
? Open the start page. `Network`, click `ship.svg`, and read the address.
? Or `curl -s https://board.harbourline.lab/ | grep img`
? It comes from **pics.harbourline.lab**.
~ ans board.harbourline.lab: This is the page around it. Look at the address of the picture.
## frame > Embed, send, read
A frame is a page inside a page. If its origin is another one, the outer page sees only a closed window. The console says so with one word.
? Open the start page of the board. The frame with the price is at the bottom.
? Type the line from the task into the console.
? The answer is `null`: there is a document, but not for you.
~ if console.result ~ /null/ && tide.url ~ /archive/: This page has no frame. Use the start page `https://board.harbourline.lab/`.
~ if console.result ~ /Cannot read|null \(/: There is no frame on this page. Open `https://board.harbourline.lab/`.
# The stranger
## nosy > The wall between the tabs
Until now, both sides belonged to us. Now a page that only wants your data. It sends the request with your browser. See if it gets something for it.
? Open `https://nosy.example/`.
? Press `Read the tide board of Harbourline`.
? The page says itself: the browser did not let me read it.
~ if tide.url ~ /nosy\.example/: You are there. Press the first button.
## header > Origin and site
The server could have known that this request came from outside. The browser wrote it into a header, and no script can change it. You know it from the lab about CSRF.
? `Network`, click the request `tide`. It is the one with the type fetch.
? `Headers`, `Request headers`, `Sec-Fetch-Site`.
? The value is **cross-site**. From `rates` or `pics` it would be `same-site`.
~ ans same-site: That is for hosts of the same company. This page is `nosy.example`.
~ ans cors: This is the value of `Sec-Fetch-Mode`. Look one line further.
## cookie > Origin and site
One thing does not fit into the picture. For a script, port 8443 is a stranger. For a cookie, it is not. Cookies were invented before the rule, and nobody could change them later without breaking the web.
? The start page has given you a cookie, `view`. Now open `https://board.harbourline.lab:8443/`.
? `Network`, click the first request, tab `Cookies`.
? Under `Sent` stands `view`, although it came from port 443.
~ if tide.url ~ /:8443/: The page is open, but the cookie did not come along. Open `https://board.harbourline.lab/` once, so that you get it, and then this one again.
