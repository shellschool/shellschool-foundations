# Set-Cookie: where and how long

In the cookie bakery you write the Set-Cookie line yourself, and the browser is the judge. How long does it live, which pages get it, which hosts get it, and how do you get rid of it again?

[Open the lab](https://shellschool.net/tracks/foundations/#/m/15-cookies/02-set-cookie) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## How long?

### 1. Bake your first cookie: name `colour`, value `blue`, for all pages

The bakery sends exactly the line that you write. Nobody corrects it. The browser reads it, and decides alone what to do with it. This is how you learn the rules without guessing.

- `colour=blue; Path=/`, then press `Bake it`.

### 2. Find it in the DevTools, `Storage`. What stands in the column `Expires / Max-Age`?

You gave no end. So the browser decides, and the DevTools have one word for this kind of cookie.

- `DevTools`, `Storage`, `Cookies`.
- Look at the line `colour`, in the column `Expires / Max-Age`.

**Answer:** `Session`

### 3. Close and reopen the browser with the menu of Tidebrowser. The cookie `colour` must be gone

Session means here: until the browser is closed. In real life, many people never close their browser, and many browsers bring everything back after a restart. So never build a security rule on this.

- Afterwards open the bakery again, and look into `Storage`.
- The cookie is not there.

### 4. Bake `theme=dark`. It lives exactly **one hour**

A cookie for a dark page may live longer than one evening. `Max-Age` counts in seconds, and begins at the moment when the cookie arrives.

- Type this line into the field, and press `Bake it`.

### 5. Move the clock of the lab until the browser throws `theme` away

In a real browser you would wait one hour now. Here you can move the clock. Watch the list: the line disappears by itself. The server is not asked, and it is not told either.

- If it is still there, press `+1 min` once more.

### 6. Bake `race=1; Max-Age=60; Expires=Wed, 01 Jan 2031 00:00:00 GMT`. Which of the two does the browser obey?

Old servers wrote only `Expires`, new ones like `Max-Age`. Some write both, for safety. If they say different things, there must be a rule. Let the browser show you.

- Copy the whole line from the task into the field.
- Look into `Storage`, line `race`. Is the end in one minute, or in 2031?

**Answer:** `Max-Age`

### 7. Bake `forever=1` with a `Max-Age` of ten years, 315360000 seconds. How many **days** does the browser really allow?

Some sites wished that you never forget them. The browsers had enough of that, and cut every lifetime. Look at the date that you really get, and count the days from today.

- `forever=1; Path=/; Max-Age=315360000`
- Compare the date in the list with today. `date` in the terminal tells you the day of the lab. The lesson knows the number, too.

**Answer:** `400`

## Which pages, which hosts?

### 8. Bake `oven=hot`, only for the pages under `/oven`. Prove it: open `/oven/show`, and open `/show`

The page `/show` tells which cookies arrived at the server. It exists in several folders. So you can see for each folder if the browser sent the cookie or kept it.

- The first page lists `oven`, the second one does not.
- Try `/ovenware/show`, too.

### 9. Open the page `/oven/`, and bake `tray=2` there **without** any `Path`. Which path does the browser give it?

Many people forget the path. The browser does not complain, it takes the folder of the page that sent the cookie. This time the form stands in a folder.

- Open `https://bakery.harbourline.lab/oven/`. The form there is sent to `/oven/bake`.
- Bake `tray=2`. Then look into the column `Path`.

**Answer:** `/oven`

### 10. Bake `sign=open`, so that `window.bakery.harbourline.lab` gets it, too. Prove it with its page `/show`

This was the question of Martin. The shop window is another host: `window.` stands in front. A normal cookie stays with exactly the host that sent it. You have to widen it.

- `sign=open; Path=/; Domain=bakery.harbourline.lab`, then open `https://window.bakery.harbourline.lab/show`.

## What the browser refuses

### 11. Try to bake a cookie for somebody else: `Domain=sea-kitchen.example`. Find the reason of the browser in the panel `Network`, tab `Cookies`

If this worked, every site could write cookies for your bank. The page of the bakery looks as always, because the server does not know that its cookie was thrown away. Only the browser tells you.

- It says: Refused, `Domain=sea-kitchen.example` does not belong to `bakery.harbourline.lab`.

### 12. Now greedy: try to bake one for **every** site that ends in `.lab`

`bakery.harbourline.lab` really ends in `lab`. By the simple rule it would fit. But then the cookie would go to thousands of strangers. So the browsers keep a list of endings that nobody owns alone.

- Bake it, and read the reason in `Network`, tab `Cookies`.

### 13. Delete the cookie `sign` again, not in the DevTools, but with a line from the server

A server cannot reach into the browser. It can only send the same cookie with an end in the past. Same means: name, domain and path. If one of them is missing, you bake a second cookie, and the old one stays.

- `sign=; Path=/; Domain=bakery.harbourline.lab; Max-Age=0`
