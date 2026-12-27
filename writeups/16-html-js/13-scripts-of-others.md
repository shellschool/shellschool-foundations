# Scripts of other companies

A chat, a countdown, a counter for visitors. Each of them is one line in the page, and each of them may do everything that the page can. One has begun to copy telephone numbers last night. You find it, pin it, check it with a hash, and limit what is left.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/16-html-js/13-scripts-of-others) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Where do the numbers go?

### 1. How many scripts does the page `https://fair.harbourline.lab/` load from **another** company?

Paige has read the script of the company. She has not read the others. A page has as many authors as it has scripts.

- View the page source, or open Sources and look at the hosts in the list on the left.
- Count the `<script>` elements whose address begins with `https://`.

**Answer:** `2`

### 2. Open **Network**, then register with a name and an invented telephone number. Two requests go out. To which host does the second go?

Watch what happens in the moment of sending. The first request goes to our own server, and that is right. The other one is why the phones ring.

- DevTools, Network. Then fill in both fields and press Register.
- Click the line that you do not expect, and read its address under Headers.

**Answer:** `collect.fair-chat.example`

### 3. The column **Initiator** names the script. Which file is it?

A request does not tell who has ordered it, but the browser knows. The column shows file and line.

- If the details are open, close them. Then the columns appear.
- Or search in all files for `collect.fair-chat`.

**Answer:** `chat.js`

### 4. Read this script. Since which **version** does it do that?

Now read it. The authors were so kind to leave a comment. Most are not. Then you look for `submit`, `FormData` and `sendBeacon`.

- Open `chat.js` in Sources, below `cdn.widgets.example`.
- The comment says "since", followed by a number, and calls it better statistics.

**Answer:** `2.5.0`

## Trust a file, not a company

### 5. The page asks for `latest`. In `~/fair/public/index.html`, take the fixed version **2.4.1** instead, and reload the page

Yesterday `latest` was a harmless chat. Tonight it became something else, and nobody at Harbourline has decided that. With a number in the address, an update is your decision.

```
sed -i 's|chat/latest/|chat/2.4.1/|' ~/fair/public/index.html
```

### 6. Make a fingerprint of this version, for the attribute `integrity`: SHA-384 in Base64

curl gets the file, openssl makes the hash, and Base64 writes it with 64 characters that fit into HTML. The browser will do the same calculation at every visit.

- The address is the one from your page, with 2.4.1.
- `curl -s https://cdn.widgets.example/chat/2.4.1/chat.js | openssl dgst -sha384 -binary | openssl base64 -A`

**Answer:** `6k6ptrlk34oU8GJWuedcRPKJOGS1tnjAhsB1VM2507VXsMIN+6GT5dh2ITM0Wg0H`

### 7. Write it into the `<script>` of the chat: `integrity="sha384-..."` and `crossorigin="anonymous"`. The chat must still appear

From now on the browser starts this script only if it is exactly the file that you have looked at. The second attribute is needed, because the file comes from another origin.

```
H=$(curl -s https://cdn.widgets.example/chat/2.4.1/chat.js | openssl dgst -sha384 -binary | openssl base64 -A)
sed -i "s|chat/2.4.1/chat.js\"|chat/2.4.1/chat.js\" integrity=\"sha384-$H\" crossorigin=\"anonymous\"|" ~/fair/public/index.html
```

## The day of the attack

### 8. Now let the CDN be attacked: open `https://cdn.widgets.example/lab/attack`, then the page of the fair. Which script writes the new heading: `chat` or `countdown`?

Somebody breaks into the CDN and changes all files behind their old addresses, the pinned versions as well. A number in an address is only a name. Look at what happens to our page.

- Open `https://cdn.widgets.example/lab/attack`, then `https://fair.harbourline.lab/`.
- The large heading is new. One of the two scripts has written it. Is the chat still there?

**Answer:** `countdown`

### 9. The chat was attacked as well, but it did not start. Which word in the red line of the **Console** names the attribute that stopped it?

The browser compared the hash and did not start the file. A page without a chat is annoying. A page with a changed script is a catastrophe.

- DevTools, Console. If it is empty, reload the page.
- "The script ... was not started: its content does not fit the ... attribute"

**Answer:** `integrity`

### 10. The countdown needs no other company. Copy `~/fair/vendor/countdown-3.1.0.js` to `~/fair/public/js/countdown.js`, and load it from there

Six lines that show a number. For that, you do not need another company in your page. Martin has kept the original file, from the time before the attack.

```
cp ~/fair/vendor/countdown-3.1.0.js ~/fair/public/js/countdown.js
sed -i 's|https://cdn.widgets.example/countdown/3.1.0/countdown.js|/js/countdown.js|' ~/fair/public/index.html
```

### 11. Last line: a `Content-Security-Policy` in `~/fair/server/headers.txt`. Everything only from us, scripts also from `https://cdn.widgets.example`, and no connections to strangers

Everything is only allowed from the own site. There is one exception for scripts. Connections need no entry of their own, because `default-src` counts for them as well.

```
echo "Content-Security-Policy: default-src 'self'; script-src 'self' https://cdn.widgets.example; connect-src 'self'" >> ~/fair/server/headers.txt
curl -I https://fair.harbourline.lab/
```

### 12. The proof: `/old.html` still loads the bad chat. Register there. The policy must stop the request to the stranger

Somebody has forgotten the old page. There, the bad chat still runs: its host is allowed. But it cannot call home any more. This is what a second line is for.

- The console shows the line with **Policy**, and the list of the collector has no new entry.
