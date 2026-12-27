# Third-party cookies and tracking

A newspaper, a cooking page and a tide table do not know each other. Still, somebody who sits on all three knows what you read. Look at your own file, block the cookies, and find out what breaks and what goes on.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/15-cookies/04-third-party-cookies) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Somebody is always there

### 1. Open `https://harbour-times.example/storm`. In the panel `Network`: which **foreign** host gets a request, too?

You open one page of a newspaper. The browser fetches more than one file for it, and not all of them come from the newspaper. The panel Network lists every request with its host.

- Open `https://harbour-times.example/storm`, and then the `DevTools`, `Network`. Reload if the list is empty.
- Hold the mouse over a name, or click it, to see the whole address. The advertisement at the bottom of the page comes from somewhere else.

**Answer:** `pixel.adwave.example`

### 2. This host has put a cookie into your browser. What is its name?

The picture is only an excuse. The important part of the answer is a header. With it, your browser gets a number, and it will show this number again.

- Click `ad.svg` in the panel `Network`, and choose the tab `Cookies`.
- Read the line under `Set by the server`, or the line under `Sent` if you were here before.

**Answer:** `aw_uid`

### 3. Which value has its `SameSite`, so that it may travel inside the pages of others?

A normal cookie would stay at home here, because the page belongs to somebody else. This one has the attribute that opens the door. You have seen it in the last lab.

- Read the end of the same line.
- It has `Secure`, `HttpOnly` and `SameSite`.

**Answer:** `None`

### 4. The newspaper has a cookie of its own. It counts your free articles. What is its name?

Not every cookie is there to follow you. The newspaper counts how many free articles you have read. Only the newspaper gets this cookie back. It is first-party.

- Click the first request of the list, `storm`, and choose the tab `Cookies`.
- It is also in `Storage`. The column `Domain` tells you who owns a cookie.

**Answer:** `reader`

## Your file

### 5. Now live a little: open `https://sea-kitchen.example/fish-pie` and `https://tide-table.example/today`. Then read your file at `https://pixel.adwave.example/me`

Three sites, three owners. Visit all of them, and then look into the file that a fourth company has written about you. In real life, you cannot open such a page so easily.

- Then `https://pixel.adwave.example/me`.
- Open the newspaper once more afterwards: it has a new advertisement.

### 6. Look at the address of the advertisement on the cooking page. Which field of the query tells Adwave **which page** you read?

The browser tells Adwave only on which site you are. The path is not in the `Referer`. But the cooking page wants to earn money, so it says the rest by itself.

- Open the fish pie, and click `ad.svg` in the panel `Network`. The tab `Payload` shows the query.
- There are two fields. One is the site.

**Answer:** `page`

## Block it

### 7. Defend yourself: in the menu of Tidebrowser, choose `Block third-party cookies`, and clear all cookies. Open the newspaper again. The browser refuses the cookie of Adwave

Now switch it off. The advertisement still appears, because the request still goes out. But the browser takes no number from a stranger any more, and shows none.

- `Network`, `ad.svg`, tab `Cookies`: Refused, this browser blocks third-party cookies.

### 8. Open `https://pixel.adwave.example/me` once more. You are new for them. But which of your data do they still see with every advertisement?

The page of Adwave does not find a number, so for them you are new. That is a success. But read to the end. Something came along with every request, and no cookie switch can change it.

- Open `https://pixel.adwave.example/me`, and read the last sentence.
- In the last hour we delivered advertisements to the ...

**Answer:** `IP address`

### 9. Somebody else suffers, too: open `https://harbour-times.example/help`, and tell the chat window your name. It forgets you at once

The switch does not know who is good and who is bad. The chat window on the help page belongs to another company. It needs a cookie to remember your name, and it is third-party, too.

- It asks again: Who are you?
- In `Network` you see why: the cookie `chat_name` was refused.

## One jar per site

### 10. The cooking page has a newer chat window. Open `https://sea-kitchen.example/help`, and tell your name there. This one remembers you, although the block is on

The same chat company has a newer version. Its cookie carries one more word. With it, the browser knows: this cookie shall never leave the cooking page. So it is harmless, and it is allowed.

- In `Network`, the request `box` with the method POST, tab `Cookies`: at the end stands `Partitioned`.

### 11. Open `https://tide-table.example/help`, with the same chat company. Does it know you? Tell it your name, too. How many cookies called `chat_name` does your browser have now?

Now the test: the same company, the same browser, another site around it. If the chat knew you here, it could follow you from site to site. It does not.

- Open `https://tide-table.example/help`. It asks for your name. Tell it.
- `Storage`, `Cookies`. Count the lines with `chat_name`.

**Answer:** `2`

### 12. `Storage` has a new column: `Partition Key`. What stands there for the cookie from the tide table?

Name, domain and path of the two cookies are the same. Still, the browser keeps them apart. So there must be one more thing that belongs to a cookie: the site around it.

- Look at the last columns of the table. Scroll to the right if the window is small.
- The line of the cookie that you made on the tide table.

**Answer:** `https://tide-table.example`

### 13. The block is still on. On the start page of the newspaper, click the advertisement for the fish pie. Look at the address bar: which field carries your number to the cooking page?

Trackers did not give up. If the number may not travel in a cookie, it travels in the address. A click on an advertisement goes through the tracker first, and comes out with your number at the end.

- Open `https://harbour-times.example/`, and click the text behind `Advertisement:`.
- You arrive at the fish pie. Read the end of the address.

**Answer:** `awclid`
