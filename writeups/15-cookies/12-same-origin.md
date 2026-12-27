# The same-origin policy

You have your mailbox open in one tab and a silly page in another. Why can the silly page not read your mails? One rule of the browser stands between them. Walk along the wall, and find out what it holds back and what it lets through.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/15-cookies/12-same-origin) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What is an origin?

### 1. Open `https://board.harbourline.lab/archive?year=2025#top`, and type `location.origin` into the console of the DevTools. What is the answer?

Every page has an origin. The browser calculates it from the address. The address in this task is long, but only a part of it counts. Ask the page itself.

- Open the address, then `DevTools`, `Console`.
- Type `location.origin` and press Enter.

**Answer:** `https://board.harbourline.lab`

### 2. Go to the start page of the board. Let a script read something from its **own** origin: `fetch('/api/tide').then((r) => r.json()).then(console.log)`

A script may read what comes from its own house. The function `fetch` sends a request, and gives the answer to the script. This is how a page loads its data without a reload.

- You see the times: high 14:52, low 08:41.

### 3. Now from **another** origin: `fetch('https://rates.harbourline.lab/today').then((r) => r.json()).then(console.log)`

The prices belong to the same company, and the name ends the same way. But the host is another one, and this is enough. Read the red line in the console.

- The console says that the answer was blocked by the same-origin policy.

## Where does the wall stand?

### 4. The console says: blocked. But look at the panel `Network`. Which status did the server answer?

Many people believe that the browser stops the request. Look closer. The server has received it, has worked on it, and has answered. The data is in your computer.

- `DevTools`, `Network`. Click the request `today`.
- Look at the line `Status`, and at the note above it: The browser hid this answer from the script.

**Answer:** `200`

### 5. Ask for the same address with curl. Does the rule stop curl, too?

Is the data secret now? No. The rule belongs to the browser. A program without a browser does not know it. The prices of today are public, so this is fine.

```
curl https://rates.harbourline.lab/today
```

### 6. The board also listens on another port. Try from the start page: `fetch('https://board.harbourline.lab:8443/api/tide')`. The same computer, the same name, and still another origin

The same computer, the same name, the same program. Only the number of the door is different. For the browser, this is a stranger, because another person could run a program behind another door.

- The console says blocked, and names the reason.

### 7. How many addresses in `~/addresses.txt` have the same **origin** as `https://board.harbourline.lab/`?

Now you are the browser. Compare each address with `https://board.harbourline.lab/`: the scheme, the host, the port. If the port is missing, it is 443 for https.

- `cat ~/addresses.txt`
- The path does not matter, and `:443` is the normal port of https.

**Answer:** `2`

### 8. And how many of them belong to the same **site**?

The site is a larger circle. It asks only: https or not, and who has registered the name? The cookies with SameSite use this circle.

- The registered name is `harbourline.lab`. Everything in front of it does not matter, and the port does not matter either.
- The scheme does matter. And one address in the list has another ending.

**Answer:** `5`

## Seeing without reading

### 9. The page of the board shows a picture from another origin, and nobody complains. From which host does it come?

On the start page of the board there is a ship. It does not come from the board. The browser fetches it and shows it to you. You may look, only the script may not.

- Open the start page. `Network`, click `ship.svg`, and read the address.
- Or `curl -s https://board.harbourline.lab/ | grep img`

**Answer:** `pics.harbourline.lab`

### 10. The prices stand in a frame of another origin. You can see them, but can the page read them? Try `document.querySelector('iframe').contentDocument` in the console

A frame is a page inside a page. If its origin is another one, the outer page sees only a closed window. The console says so with one word.

- The answer is `null`: there is a document, but not for you.

## The stranger

### 11. Now the stranger: open `https://nosy.example/`, and press the button that reads the tide board. The wall stands

Until now, both sides belonged to us. Now a page that only wants your data. It sends the request with your browser. See if it gets something for it.

- The page says itself: the browser did not let me read it.

### 12. Look at this request in `Network`. The browser told the board how near the sender is. Which value has the header `Sec-Fetch-Site`?

The server could have known that this request came from outside. The browser wrote it into a header, and no script can change it. You know it from the lab about CSRF.

- `Network`, click the request `tide`. It is the one with the type fetch.
- `Headers`, `Request headers`, `Sec-Fetch-Site`.

**Answer:** `cross-site`

### 13. Cookies are older than this rule, and they do not know ports. Open `https://board.harbourline.lab:8443/`, and see that it gets the cookie `view` of the other origin

One thing does not fit into the picture. For a script, port 8443 is a stranger. For a cookie, it is not. Cookies were invented before the rule, and nobody could change them later without breaking the web.

- Under `Sent` stands `view`, although it came from port 443.
