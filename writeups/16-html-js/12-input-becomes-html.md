# When input becomes HTML

A guest book shows the words of strangers. In this one, the words can become a program that runs in the browser of every reader. You see how it happens, repair it in three places, and put a second belt around the whole site.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/16-html-js/12-input-becomes-html) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Text becomes a page

### 1. Write into the guest book: `<b>hello</b>`. It appears in bold

This is what the guest did. He did not break anything. He wrote HTML, and the page took it for its own.

- Both tags are needed: `<b>` in front, `</b>` behind.

### 2. Which property in `wall.js` writes the message into the page as HTML?

Look for the line that brings name and message together. One property reads its text as HTML. It is the first word that a tester searches for in any script.

- In Sources open `js/wall.js` and read the loop.
- `li.` ... `= m.name + ': ' + m.text;`

**Answer:** `innerHTML`

### 3. Write a message with a script: `<script>alert(1)</script>`. Does a window appear?

The standard says: a script that comes in through `innerHTML` is not run. Some authors take that for a protection. The next task shows why it is none.

- Write the message, press Write, and wait two seconds.
- In Elements you find the element in the list. It is there, and it does nothing.

**Answer:** `no`

### 4. Now a picture that does not exist: `<img src=x onerror=alert(1)>`. Its error handler runs

The browser wants to load the picture, fails, and does what the page asked it to do in this case. Then reload. The message comes from the server, so from now on it happens to everybody who reads the book. That is called stored.

- A window with a 1 appears.
- Close it with OK.

## Repair the book

### 5. Repair `~/guests/public/js/wall.js`, so that messages are only text. Reload the book

You do not have to look for bad words. You only have to tell the browser that this is text. The old messages stay in the database, and they become harmless at once.

```
sed -i 's/li\.innerHTML = /li.textContent = /' ~/guests/public/js/wall.js
```

### 6. The search is made on the **server**. Open `/search?q=` with a script behind it that shows a window with a **2**

Here the server builds the page. It takes the word from the address and puts it into the HTML. In this case even `<script>` works, because it arrives together with the page. Somebody could send such an address to Mary.

- `https://guests.harbourline.lab/search?q=<script>alert(2)</script>`

### 7. Search for `coffee` and look at the page source. In how many places did the server write your word?

Before you repair, find all places. One that is forgotten is enough for an attacker, and each place has its own characters that matter.

- Search for `coffee`, then choose View page source in the menu with the three dots.
- In the title, in the value of the field, and in the line with the results.

**Answer:** `3`

### 8. Repair `~/guests/server/search.js`: encode the word before it goes into the page

One small function turns the characters with a meaning into entities. Use it at the beginning of `searchPage`, then all three places are safe.

```
cat >> ~/guests/server/search.js << 'EOF'
function encode(text) {
  return String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}
EOF
sed -i 's/^function searchPage(q, hits) {/function searchPage(q, hits) {\n  q = encode(q);/' ~/guests/server/search.js
rules-test
```

## The places that are left

### 9. Text is safe now. The field **Your home page** is not: write a message with a link that starts a program instead of opening a page, and click it. It must show a **3**

The words of a link are safe now, but its address is not. An address can begin with `https:`, with `mailto:`, and with `javascript:`. The last one is a program.

- Then click **home page** next to your message.

### 10. Repair this, too: `wall.js` may only make a link when the address begins with `https://` or `http://`

Say what is allowed: `http://` and `https://` at the beginning. Everything else gets no link. The honest link of Lily must stay.

```
sed -i 's|if (m.link) {|if (/^https?:\\/\\//i.test(m.link)) {|' ~/guests/public/js/wall.js
```

### 11. The second belt: in `~/guests/server/headers.txt`, add a `Content-Security-Policy` that allows only files of the own site

Tomorrow a colleague adds a new page and forgets to encode. For this day there is the policy. One line, and the browser refuses all scripts that are not files of the own site.

```
echo "Content-Security-Policy: default-src 'self'" >> ~/guests/server/headers.txt
curl -I https://guests.harbourline.lab/
```

### 12. Nobody has repaired `/old.html`. Open it. The mistake is still there, but the handler does not run. Read the console

The old page has the old mistake, and your message with the picture is still in the database. Without the policy, a window would appear now. The console shows what the browser has refused.

- Then DevTools, Console.
- The line begins with **Policy**.
