# Responses and status codes

The staff desk answers with many numbers, and Lily calls every one of them an error. Read what each number says, and find out whose turn it is to do something.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/14-http/05-responses) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Fine, or almost

### 1. Open the page `/rota` in Tidebrowser. Which status does it have?

Every line in the panel Network has a status. Two hundred and something means that it worked. Get used to looking at this column first, before you read the page itself.

- Press F12, and then click `/rota` on the start page.
- The number stands in the column `Status`.

**Answer:** `200`

### 2. The page `/old-rota` works too, but it has two lines in the DevTools. Which header of the first answer tells the browser where to go?

The first answer has no page. It only says: go there. The browser obeys without asking you, so you hardly notice it. The DevTools show both requests.

- Click `/old-rota` on the start page, and then the first line in the list.
- The number is 301. Look at the response headers. One of them has the new address as its value.

**Answer:** `location`

### 3. Click `/print`. Nothing seems to happen. Which status came back?

The button prints the rota, and the server has nothing to show you. There is a status for that. The browser stays on the page where you are.

- Look at the last line in the panel Network.
- The status begins with 2, so it worked.

**Answer:** `204`

## Who are you?

### 4. Ask for `/inbox` with curl, without a password. Which header tells you how to sign in?

The status 401 always comes with a header that explains how to sign in. Here it asks for the method `Basic`, a name and a password. The word `realm` says for what.

- `curl -i https://desk.harbourline.lab/inbox`
- Look for a header with the word `Basic` in its value.

**Answer:** `www-authenticate`

### 5. Sign in as `mary` and read the inbox

Now give the server what it asks for. In the browser a small window appears. With curl you use `-u`. Name and password then travel with every request, in the header `Authorization`.

```
curl -u mary:Lantern-Quay-7 https://desk.harbourline.lab/inbox
```

### 6. Now ask for `/wages` as mary. The server knows you, and still says no. With which status?

Signing in answers the question **who** you are. It does not answer **what you may do**. Only team leads may see the wages, and mary is not one of them.

- The same command as before, with `/wages`.
- Add `-i`, and read the first line.

**Answer:** `403`

### 7. Compare `/summer-party-2019` with an address that never existed. Which status says **gone for good**?

404 leaves it open: perhaps there was something here, perhaps it comes back. There is a stricter code for things that were removed on purpose. Search engines then forget the address much faster.

- Ask for both: `/summer-party-2019`, and something like `/nothing-here`.
- `curl -i https://desk.harbourline.lab/summer-party-2019`

**Answer:** `410`

### 8. Leave a note: send the form field `text` with `POST` to `/notes`, and get a **201**

When something new comes into being, a good server says 201 and gives you the address of the new thing in `Location`. This is a form field, so `-d` is right.

```
curl -i -d 'text=Buy coffee' https://desk.harbourline.lab/notes
```

## Somebody else's fault

### 9. `/report` answers with 500 and says almost nothing. Read `/var/log/nginx/desk.error.log`. In which line of `report.py` is the mistake?

A visitor should see only a short text. The people who run the server need more, so the program writes the reason into the error log. Lily cannot do anything about this one. A programmer can, if you tell them the line.

- Open the page once, if you like. Then read the error log.
- `cat /var/log/nginx/desk.error.log`. Look for `report`.

**Answer:** `88`

### 10. `/tides` fails as well, but the staff desk is innocent. Which status says that **another** server behind it gave a bad answer?

The staff desk does not know the tides. It asks the tide office, and passes the answer on. Today it got rubbish. For this case there is a status of its own, so that nobody searches in the wrong place.

- Begins with 5. Ask for the page with `curl -i`.
- Not 500: this server is healthy. It is the one behind it that fails.

**Answer:** `502`

### 11. `/stock` is not ready yet. How many seconds does the server ask you to wait, when you ask for the first time?

A server under repair says 503. If it is polite, it says how long. A good program waits this time and then tries again. A bad one asks ten times a second and makes it worse.

- `curl -I https://desk.harbourline.lab/stock`
- The header is `retry-after`. The number goes down while you wait.

**Answer:** `120`

### 12. Ask `/lookup?name=Lily` so often in one minute that the server has enough of you

Many servers count how often you ask. This is called **rate limiting**. It protects against guessing, for example against somebody who tries thousands of passwords. Reach the limit here, on purpose.

```
for i in 1 2 3 4 5 6; do curl -s -o /dev/null -w '%{http_code}\n' 'https://desk.harbourline.lab/lookup?name=Lily'; done
```

## The big picture

### 13. Lily wants numbers. How many requests in `/var/log/nginx/desk.access.log` were answered with a **server error**?

One number says more than ten complaints. In this log format, the status is the ninth field of a line, if you cut at the spaces. `awk` is good at that.

- `awk '{print $9}' /var/log/nginx/desk.access.log | sort | uniq -c` counts every status.
- Add the numbers for 500, 502 and 503, or let awk choose: `$9 ~ /^5/`.

**Answer:** `8`
