# Case file: the wrong account

Passengers have paid for the ferry, and the ferry has no money. The page on the server is right, and still everybody sees a wrong account number. Follow it through the page, the data and the logs, find the hole, close it in three places and write the report.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/16-html-js/14-the-wrong-account) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What do the passengers see?

### 1. Open the ticket page. Which **account number** does a passenger see?

Begin with the complaint, not with the code. Look at the page with the eyes of a passenger, and write the number down exactly.

- Open `https://ferry.harbourline.lab/` and read the table.
- Wait until the page has loaded completely. The number is the one that stands there at the end.

**Answer:** `HARB-0091-3306`

### 2. And which number does the **server** send?

Now the other end. Lily is right: the file is fine. So the change happens after the page has left the server.

- In the menu with the three dots choose View page source. Or use curl.
- `curl -s https://ferry.harbourline.lab/ | grep account`

**Answer:** `HARB-0042-7719`

### 3. Something in the browser changes it. The **Console** shows one failed request. For which picture?

Somebody who works in the page leaves traces. A failed request that nobody can explain is one of the best.

- Open DevTools and reload the page. Then look into the Console or into Network.
- A picture answers with 404.

**Answer:** `/img/lift.png`

### 4. The page asks `/api/notices` for data. Which **id** has the notice that brings this picture with it?

Nobody finds this name in `index.html`. So it must have come with data. The page loads two kinds: the ticket, and the notices.

- Network, request `notices`, tab Response.
- Search the answer for `lift.png`, and read the `id` of this entry. Do you see what stands behind `onerror`?

**Answer:** `3`

## How was it possible?

### 5. A picture in a text should be harmless. Which **original file** puts the text into the page as HTML?

Data is only data, until somebody turns it into a page. The minified file hides the place badly, and the source map shows it at once.

- In Sources open the folder `src`. Or search in all files for `innerHTML`.
- The file is about the notices of the harbour master.

**Answer:** `banner.js`

### 6. How did a stranger find the form for notices? The original files mention its path in a comment. Which path?

"No link, so that passengers do not find it", says the comment. It stands in a file that everybody can download.

- Read the comments in `src/main.js`.
- The path begins with `/crew/`.

**Answer:** `/crew/notice.html`

### 7. Do what he did, but harmless: publish a notice with the word **test**. You are not signed in

Prove it, with something that does nobody any harm. You are not signed in anywhere. If your notice appears, everybody can write one.

```
curl -s https://ferry.harbourline.lab/api/notices -H 'Content-Type: application/json' -d '{"text":"This is a test","by":"Test","role":"crew"}'
```

### 8. `~/ferry/server/notices.log` remembers. From which **address** came notice 3, without a session?

The notice says Tyler. The log says something else: the server has written down the address and the session by itself. Look at the three lines before midnight. They tell the whole story.

- `cat ~/ferry/server/notices.log`
- The line with `id=3` has no session. The address stands behind the time.

**Answer:** `203.0.113.77`

## Close every door

### 9. Close the first hole: repair `mayWrite` in `~/ferry/server/rules.js`. Then try to publish once more. It must give **403**

The first cause: the server asks the sender whether he is crew. It must ask its own session. Then prove it with the same request as before.

```
sed -i "s/return notice.role === 'crew';/return who?.role === 'crew';/" ~/ferry/server/rules.js
rules-test
curl -s https://ferry.harbourline.lab/api/notices -H 'Content-Type: application/json' -d '{"text":"This is a test","by":"Test","role":"crew"}'
```

### 10. Close the second hole: in `~/ferry/public/js/ferry.min.js`, notices must become text. Reload: the right account number is back

The second cause: text becomes a program. The bad notice is still in the data. If the right number comes back now, you have proved that this repair works alone.

```
sed -i 's/innerHTML/textContent/' ~/ferry/public/js/ferry.min.js
```

### 11. Take the bad notice out of `~/ferry/server/notices.json`. The others must stay, and the page must still show them

Now it is only an ugly text on the page. Take it out. In JSON, every entry but the last ends with a comma, so delete the whole line and nothing else.

```
sed -i '/lift.png/d' ~/ferry/server/notices.json
```

### 12. Add the belt: a `Content-Security-Policy` with `default-src 'self'` in `~/ferry/server/headers.txt`

If somebody makes the same mistake next year, the browser itself shall say no. Event attributes such as `onerror` do not run with this line.

```
echo "Content-Security-Policy: default-src 'self'" >> ~/ferry/server/headers.txt
curl -I https://ferry.harbourline.lab/
```

### 13. Fill in the **Incident Report**

Mary has to call the bank, and 31 people wait for an answer. Write down what you know, and nothing that you only believe.

- Thief: `HARB-0091-3306`, planted at `23:41` from `203.0.113.77`.
- Two causes: the server believed the role, and the page used the text as HTML.
