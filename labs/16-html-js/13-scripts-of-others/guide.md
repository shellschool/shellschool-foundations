# Where do the numbers go?
## foreign > Who is in the page?
Paige has read the script of the company. She has not read the others. A page has as many authors as it has scripts.
? View the page source, or open Sources and look at the hosts in the list on the left.
? Count the `<script>` elements whose address begins with `https://`.
? There are **2**: the chat and the countdown.
~ ans 3: One of the three is our own: `/js/fair.js` has no other host in front of it.
~ ans 1: Scroll to the end of the source. There are more than one.
## send > Who is in the page?
Watch what happens in the moment of sending. The first request goes to our own server, and that is right. The other one is why the phones ring.
? DevTools, Network. Then fill in both fields and press Register.
? Click the line that you do not expect, and read its address under Headers.
? It goes to **collect.fair-chat.example**.
~ ans cdn.widgets.example: The script comes from there. But where does it send the data?
~ ans fair.harbourline.lab: That is our own server. There is one more request in the same moment.
## who > Who is in the page?
A request does not tell who has ordered it, but the browser knows. The column shows file and line.
? If the details are open, close them. Then the columns appear.
? Or search in all files for `collect.fair-chat`.
? It is **chat.js**.
~ ans fair.js: That one sends to our own server. Look at the line with the other host.
## version > Who is in the page?
Now read it. The authors were so kind to leave a comment. Most are not. Then you look for `submit`, `FormData` and `sendBeacon`.
? Open `chat.js` in Sources, below `cdn.widgets.example`.
? The comment says "since", followed by a number, and calls it better statistics.
? Since version **2.5.0**.
~ ans 2.4.1: That version is fine. In which one does the sending begin?
# Trust a file, not a company
## pin > Pin the version
Yesterday `latest` was a harmless chat. Tonight it became something else, and nobody at Harbourline has decided that. With a number in the address, an update is your decision.
? Open `~/fair/public/index.html` in the editor.
? `https://cdn.widgets.example/chat/2.4.1/chat.js`. Save, then reload the page of the fair.
! sed -i 's|chat/latest/|chat/2.4.1/|' ~/fair/public/index.html
~ if has(/home/learner/fair/public/index.html, /chat\/2\.4\.1\//): The file is right. Reload `https://fair.harbourline.lab/`.
## hash > Subresource integrity
curl gets the file, openssl makes the hash, and Base64 writes it with 64 characters that fit into HTML. The browser will do the same calculation at every visit.
? The address is the one from your page, with 2.4.1.
? `curl -s https://cdn.widgets.example/chat/2.4.1/chat.js | openssl dgst -sha384 -binary | openssl base64 -A`
? The value is **6k6ptrlk34oU8GJWuedcRPKJOGS1tnjAhsB1VM2507VXsMIN+6GT5dh2ITM0Wg0H**.
! curl -s https://cdn.widgets.example/chat/2.4.1/chat.js | openssl dgst -sha384 -binary | openssl base64 -A
~ cmd /chat\/latest/: That is the bad version. Make the hash of 2.4.1.
~ cmd /dgst -sha384 (?!.*-binary)/: Without `-binary` you get hexadecimal digits. The attribute wants the raw hash in Base64.
~ prog openssl
## sri > Subresource integrity
From now on the browser starts this script only if it is exactly the file that you have looked at. The second attribute is needed, because the file comes from another origin.
? Both attributes stand in the same start tag as `src`.
? `<script src="https://cdn.widgets.example/chat/2.4.1/chat.js" integrity="sha384-6k6ptrlk34oU8GJWuedcRPKJOGS1tnjAhsB1VM2507VXsMIN+6GT5dh2ITM0Wg0H" crossorigin="anonymous"></script>`
? Save and reload. If the chat is gone, the console tells you why.
! H=$(curl -s https://cdn.widgets.example/chat/2.4.1/chat.js | openssl dgst -sha384 -binary | openssl base64 -A)
! sed -i "s|chat/2.4.1/chat.js\"|chat/2.4.1/chat.js\" integrity=\"sha384-$H\" crossorigin=\"anonymous\"|" ~/fair/public/index.html
~ if probe.refused == true: The browser refused the script. Read the console: is `crossorigin` missing, or does the hash not fit? Before the hash stands `sha384-`.
~ if has(/home/learner/fair/public/index.html, /integrity=/): The attribute is in the file. Reload the page. `crossorigin="anonymous"` is needed as well.
# The day of the attack
## attack > Subresource integrity
Somebody breaks into the CDN and changes all files behind their old addresses, the pinned versions as well. A number in an address is only a name. Look at what happens to our page.
? Open `https://cdn.widgets.example/lab/attack`, then `https://fair.harbourline.lab/`.
? The large heading is new. One of the two scripts has written it. Is the chat still there?
? The chat has disappeared, so it was the **countdown**.
~ ans chat: The chat is not even there: the browser has refused it. The other script has no `integrity`.
## refused > Subresource integrity
The browser compared the hash and did not start the file. A page without a chat is annoying. A page with a changed script is a catastrophe.
? DevTools, Console. If it is empty, reload the page.
? "The script ... was not started: its content does not fit the ... attribute"
? It is the attribute **integrity**.
~ ans crossorigin: This one allows the browser to look into the file. Which attribute does the line name?
## own > Keep a copy
Six lines that show a number. For that, you do not need another company in your page. Martin has kept the original file, from the time before the attack.
? `cp ~/fair/vendor/countdown-3.1.0.js ~/fair/public/js/countdown.js`
? In `index.html` the address becomes `/js/countdown.js`. Then reload the page.
! cp ~/fair/vendor/countdown-3.1.0.js ~/fair/public/js/countdown.js
! sed -i 's|https://cdn.widgets.example/countdown/3.1.0/countdown.js|/js/countdown.js|' ~/fair/public/index.html
~ if exists(/home/learner/fair/public/js/countdown.js): The copy is there. Now change the address in `index.html`, and reload.
~ if has(/home/learner/fair/public/index.html, /"\/js\/countdown\.js"/): The page points to your copy. Is the file in `~/fair/public/js`, with this name? Then reload.
## csp > Limit the rest with a policy
Everything is only allowed from the own site. There is one exception for scripts. Connections need no entry of their own, because `default-src` counts for them as well.
? The parts are separated by a semicolon. `'self'` needs its single quotes.
? `Content-Security-Policy: default-src 'self'; script-src 'self' https://cdn.widgets.example`
? Save `~/fair/server/headers.txt`, then load any page of the fair.
! echo "Content-Security-Policy: default-src 'self'; script-src 'self' https://cdn.widgets.example; connect-src 'self'" >> ~/fair/server/headers.txt
! curl -I https://fair.harbourline.lab/
~ if rawLike(/content-security-policy: ?[^\n]*fair-chat/i): You have allowed the stranger. The host that collects the numbers must not be in the policy.
~ if rawLike(/content-security-policy: ?[^\n]*default-src self/i): The word needs single quotes: `'self'`.
~ if rawLike(/content-security-policy: ?(?![^\n]*cdn\.widgets)/i): Without an exception for `https://cdn.widgets.example` in `script-src`, the chat does not work any more.
~ if has(/home/learner/fair/server/headers.txt, /Content-Security-Policy/i): The line is in the file. Load a page, so that the server sends it.
## proof > Limit the rest with a policy
Somebody has forgotten the old page. There, the bad chat still runs: its host is allowed. But it cannot call home any more. This is what a second line is for.
? Open `https://fair.harbourline.lab/old.html`, fill in the form and press Register.
? The console shows the line with **Policy**, and the list of the collector has no new entry.
~ if sentLike(/ \/old\.html 200/): The page is open. Now register there, with a name and a number.
~ if tide.url ~ /old\.html/: The page is open. Now register there, with a name and a number.
