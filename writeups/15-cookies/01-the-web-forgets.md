# The web forgets you

The ferry greets you by name, and one click later it does not know you any more. Find out why HTTP forgets, how a cookie helps, and why a price should never stand in one.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/15-cookies/01-the-web-forgets) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## HTTP has no memory

### 1. Tell the ferry your name: send the form `name=Lily` to `https://ferry.harbourline.lab/hello`, with curl

Begin with the complaint. Lily typed her name into a form, and the page was friendly. You send the same form with curl, so that you see exactly one request and one answer.

```
curl -d 'name=Lily' https://ferry.harbourline.lab/hello
```

### 2. Now ask for `/who`, on the same server. What does the page call you?

The page met you two seconds ago. But this is a new request, and nothing in it says who you are. The server has no way to know. It did not forget you, it never knew that it is you.

- Ask for `https://ferry.harbourline.lab/who`.
- Read the large heading of the page.

**Answer:** `stranger`

## A note that comes back

### 3. Ask for the start page `/` with its headers. Which header asks the browser to remember something?

The start page is cleverer. It counts your visits. So it needs a note that lies on your side. Look at the headers of the answer: one of them carries a value that is meant to come back.

- `curl -i` shows the headers above the page.
- `curl -i https://ferry.harbourline.lab/`. Look for a line with `visits=1`.

**Answer:** `Set-Cookie`

### 4. How many cookies does this one answer bring?

Many headers can hold several values in one line. This one cannot. Each cookie has its own line, because the date of a cookie may contain a comma.

- Count the lines that begin with `set-cookie`.
- `curl -si https://ferry.harbourline.lab/ | grep -ic '^set-cookie:'`

**Answer:** `2`

### 5. Be the browser: ask for `/` once more, and send the cookie `visits=7` along

Now you play the browser. You have never been here seven times, but the server only sees the note that you show. Look at the number on the page, and at the new cookie in the answer.

```
curl -i -b 'visits=7' https://ferry.harbourline.lab/
```

### 6. Let curl do this work: keep the cookies in the file `jar.txt` and send them back, until the page says that this is your visit number **3**

Nobody wants to do this by hand. curl has a cookie jar, a simple text file. With both options in one command, it behaves like a browser. Run the command three times and watch the number grow.

```
curl -s -b jar.txt -c jar.txt https://ferry.harbourline.lab/ | grep visit
curl -s -b jar.txt -c jar.txt https://ferry.harbourline.lab/ | grep visit
curl -s -b jar.txt -c jar.txt https://ferry.harbourline.lab/ | grep visit
cat jar.txt
```

### 7. The cookie `lang` lives longer than the other one. After how many **days** does it end?

The cookie `visits` has no end date. `lang` has one, because nobody wants to choose the language every morning. The number behind `Max-Age` is in seconds.

- Look at the line `set-cookie: lang=...` once more.
- `Max-Age=2592000`. A day has 86400 seconds. `echo $((2592000 / 86400))`

**Answer:** `30`

## The browser does it for you

### 8. Open `https://ferry.harbourline.lab/` in Tidebrowser, and reload it until your visit number is 3 or more there, too

Now the real thing. A browser stores each cookie and sends it back, without a word to you. It has its own jar. It knows nothing about the file of curl, so it begins at 1.

- The page must say: This is your visit number 3.

### 9. Open the DevTools, `Storage`, `Cookies`. Change the value of `visits` to **99**, and reload the page

The note lies in your browser, and you are its owner. You may write on it. In the DevTools you do not need any trick for that: click the value, type another one, and the next request carries it.

- Then reload the page.
- It says: This is your visit number 100.

## What a server may believe

### 10. Open `/ticket`. The discount stands in a cookie, too. What does the ticket cost, if you change `discount` to **50**?

For visits, it is only funny. For money, it is not. Somebody put the discount into a cookie, because it was easy. This is how the cheap ticket was sold. This is a test page of our own company. Never try it in a real shop.

- Open `https://ferry.harbourline.lab/ticket`. A new cookie appears in the list.
- Change `discount` to `50`, and reload the page. Or use curl: `curl -b 'discount=50' https://ferry.harbourline.lab/ticket`

**Answer:** `£10.00`

### 11. Open `/points`. This cookie has a **seal**. Give yourself more points, reload, and see what the server does

If a value must live in a cookie, the server can seal it. Behind the dot stands a signature. It is made from the value and a key that only the server knows. Try to beat it.

- The page says: This cookie was changed.
- With curl: `curl -b 'points=4000.abc' https://ferry.harbourline.lab/points`

### 12. Choose `Close and reopen the browser` in the menu of Tidebrowser. Look at the cookies again. Which cookie of the ferry is still there?

Two kinds of cookies: those with an end date, and those without. The second kind lives only until the browser is closed. Do it, and look who survived.

- The menu is the button with three dots, at the top right of Tidebrowser.
- After `Close and reopen the browser`, open `https://ferry.harbourline.lab/who`. This page sets no cookies. Look into `Storage` there.

**Answer:** `lang`
