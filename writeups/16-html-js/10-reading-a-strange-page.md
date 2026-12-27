# Reading a strange page

Real scripts arrive as one endless line. You make them readable, get the original files back through a source map, and search them for what should never have been published: test servers, forgotten addresses and a key that still works. Then you close the leak in the right order.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/16-html-js/10-reading-a-strange-page) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## One endless line

### 1. Open `visit.min.js` in **Sources**. It is one line. Press **{ }** below the text to make it readable

All spaces are gone, and the names have one letter. The program is complete all the same. One button puts lines and indents back.

- The button with the two curly brackets stands at the lower edge, below the text.

### 2. This script reports your visit. To which path does it send?

Addresses cannot be shortened, so they are the first thing to look for. `sendBeacon` sends something without waiting for an answer.

- Look for a text that begins with a slash.
- `navigator.sendBeacon("...", ...)`

**Answer:** `/t/visit`

### 3. Which of these does it send: the names of your parcels, the number of your **clicks**, or your password?

Look at the object that is turned into JSON. The short names on the right side do not matter. The names on the left are what the server gets.

- Read the names behind `JSON.stringify({`.
- `why`, `seconds`, `clicks`, `depth`, `screen`.

**Answer:** `clicks`

## The original files

### 4. Now `app.min.js`. Its last line names a **source map**. Which file is it?

The large script has a comment at its very end. It is not for people. It is for DevTools.

- Open `app.min.js` in Sources and go to the last line. Or `curl -s https://portal.harbourline.lab/js/app.min.js | tail -1`.
- Behind `sourceMappingURL=`

**Answer:** `app.min.js.map`

### 5. The browser has already used it: in Sources there is a folder `src`. How many original files does it hold?

DevTools have loaded the map and show the files as their author wrote them, with long names and with comments. You did nothing for it, and neither does an attacker.

- In the list on the left there is a folder `src`, with names in italics.
- Count the files in it.

**Answer:** `6`

### 6. **Search in all files** (three dots of the DevTools, or Ctrl+Shift+F) for `https://`. Which server for tests do the comments name?

Comments disappear when a script is minified. In the source map they come back. This one names a server that is not meant for visitors.

- The search is in the menu with the three dots at the right end of the DevTools.
- Search for `https://`. The hit in `api.js` is a comment.

**Answer:** `stage.harbourline.lab`

### 7. Find the key of the mail service in the original files

There are two keys in this file. One is for pictures of a map and may be public. The other one sends mails in the name of the company, and its author knew that it was wrong.

- Open `src/config.js`, or search in all files for `KEY`.
- The comment behind it begins with TODO.

**Answer:** `hbl_live_9f2c71d4e8`

## What can a stranger do with it?

### 8. Does the key still work? Ask `GET /api/mail/status` with the header `X-Api-Key`. Console or curl

A key in a file may be old. You check with a request that changes nothing: ask for the status, do not send a mail. This is your own company, so you may.

```
curl -H 'X-Api-Key: hbl_live_9f2c71d4e8' https://portal.harbourline.lab/api/mail/status
```

### 9. `api.js` contains an old address that only the finance team used. Ask it. How many customers does it give to a stranger?

The comment asks: does anybody still need it? Nobody dared to switch it off. So names, telephone numbers and debts are open to everybody who reads the script.

- The address stands in the last line of `src/api.js`.
- `curl -s https://portal.harbourline.lab/api/v1/customers/export`

**Answer:** `4`

### 10. `debug.js` opens a panel for a secret word in the address. Open it

A door with a secret word, and the word stands next to the door. The part of an address behind `#` is never sent to the server, so nobody there notices.

- `https://portal.harbourline.lab/#ropeladder`

## Close the leak

### 11. Stop the thief: put a **new** key into `~/portal/.env`. Then prove that the old one is dead

First the key, then everything else. As long as it works, the thief sends mails. A new value makes all copies worthless at once.

```
sed -i 's/^MAIL_KEY=.*/MAIL_KEY=hbl_live_5b80aa13c6/' ~/portal/.env
curl -i -H 'X-Api-Key: hbl_live_9f2c71d4e8' https://portal.harbourline.lab/api/mail/status
```

### 12. Take the source map off the public server: delete it from `~/portal/public/js`, and see that its address gives **404**

The map is useful for Lily, but not for the world. On her own computer it stays, and the public server does not need it.

```
rm ~/portal/public/js/app.min.js.map
curl -I https://portal.harbourline.lab/js/app.min.js.map
```

### 13. Is the old key out of the page now? Look into `app.min.js` with `grep`. Is it still in there?

You have taken away the comfortable way. But the page itself uses the key, so it must be in the minified file as well. That is why changing it was the first step.

- `grep -o 'hbl_live_[0-9a-f]*' ~/portal/public/js/app.min.js`

**Answer:** `yes`
