# Text becomes a page
## bold > Data becomes code
This is what the guest did. He did not break anything. He wrote HTML, and the page took it for its own.
? Write the text exactly as it stands in the task into **Your message**, and press Write.
? Both tags are needed: `<b>` in front, `</b>` behind.
~ if store(guests, messages.length >= 3): Your message is in the book, but nothing is bold. Were both brackets of each tag there?
## how > Cure 1: textContent
Look for the line that brings name and message together. One property reads its text as HTML. It is the first word that a tester searches for in any script.
? In Sources open `js/wall.js` and read the loop.
? `li.` ... `= m.name + ': ' + m.text;`
? The property is **innerHTML**.
~ ans textContent: That one is used for the words of the link, and it is harmless. Look at the line with `m.text`.
~ ans append: `append` puts finished elements into the page. Which property takes the text of the message?
## script > Not only script
The standard says: a script that comes in through `innerHTML` is not run. Some authors take that for a protection. The next task shows why it is none.
? Write the message, press Write, and wait two seconds.
? In Elements you find the element in the list. It is there, and it does nothing.
? No window appears. The answer is **no**.
~ ans yes: Did you put it into the search or into the address? That is a later task. Here it is about a message in the book.
## img > Not only script
The browser wants to load the picture, fails, and does what the page asked it to do in this case. Then reload. The message comes from the server, so from now on it happens to everybody who reads the book. That is called stored.
? Write `<img src=x onerror=alert(1)>` as a message.
? A window with a 1 appears. Close it with OK.
~ if store(guests, messages ~ onerror): The message is in the book. If no window came, compare the text: `onerror=alert(1)`, without spaces around the `=`.
# Repair the book
## wall > Cure 1: textContent
You do not have to look for bad words. You only have to tell the browser that this is text. The old messages stay in the database, and they become harmless at once.
? Open `~/guests/public/js/wall.js` in the editor. Only one word has to change.
? `li.textContent = m.name + ': ' + m.text;` Save, then reload the guest book.
! sed -i 's/li\.innerHTML = /li.textContent = /' ~/guests/public/js/wall.js
~ if !has(/home/learner/guests/public/js/wall.js, /innerHTML/): The file looks good. Now open the book again with a reload, and see the tags as text.
~ if has(/home/learner/guests/public/js/wall.js, /replace(All)?\(/): Do not remove characters. Somebody may want to write about `<b>`. Use `textContent`.
## search > Three ways into the page
Here the server builds the page. It takes the word from the address and puts it into the HTML. In this case even `<script>` works, because it arrives together with the page. Somebody could send such an address to Mary.
? Behind `?q=` stands what you are looking for. Take a script with `alert(2)`.
? `https://guests.harbourline.lab/search?q=<script>alert(2)</script>`
~ if tide.url ~ /search\?q=/: The search is open. Is the whole script in the address, with its end tag, and with a 2?
## places > Cure 2: encode on the server
Before you repair, find all places. One that is forgotten is enough for an attacker, and each place has its own characters that matter.
? Search for `coffee`, then choose View page source in the menu with the three dots.
? In the title, in the value of the field, and in the line with the results.
? There are **3** places. The message below them contains the word as well, but it comes from the book.
~ ans 4: One of them is the message that was found. Count only the places where the server repeats your word.
~ ans 2: Look into the head, too. The title contains your word.
## encode > Cure 2: encode on the server
One small function turns the characters with a meaning into entities. Use it at the beginning of `searchPage`, then all three places are safe.
? The function stands in the lesson, below "Cure 2". `&` must be the first character that is replaced.
? As the first line in `searchPage`: `q = encode(q);`
? Then run `rules-test` in the terminal.
! cat >> ~/guests/server/search.js << 'EOF'
! function encode(text) {
!   return String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
! }
! EOF
! sed -i 's/^function searchPage(q, hits) {/function searchPage(q, hits) {\n  q = encode(q);/' ~/guests/server/search.js
! rules-test
~ cmd /^rules-test/: Read the lines with FAIL. If `&lt;` fails, then `&` is not the first character that you replace. If the quote fails, `"` is missing.
~ if has(/home/learner/guests/server/search.js, /&lt;/): There is an encoding in the file. Is it used for all three places? `rules-test` tells you.
# The places that are left
## link > Cure 3: check addresses
The words of a link are safe now, but its address is not. An address can begin with `https:`, with `mailto:`, and with `javascript:`. The last one is a program.
? Write any message. As your home page, take `javascript:alert(3)`.
? Then click **home page** next to your message.
~ if store(guests, messages ~ javascript:): The link is in the book. Click it. It must be a 3 in the brackets.
## scheme > Cure 3: check addresses
Say what is allowed: `http://` and `https://` at the beginning. Everything else gets no link. The honest link of Lily must stay.
? The line is `if (m.link) {`. Its condition is too friendly.
? `if (/^https?:\/\//i.test(m.link)) {` Save, then reload the book. `m.link.startsWith('https://')` is good, too.
! sed -i 's|if (m.link) {|if (/^https?:\\/\\//i.test(m.link)) {|' ~/guests/public/js/wall.js
~ if has(/home/learner/guests/public/js/wall.js, /https/): The check is in the file. Reload the book. The link of Lily must still be there, and yours must be gone.
## csp > The second belt: Content Security Policy
Tomorrow a colleague adds a new page and forgets to encode. For this day there is the policy. One line, and the browser refuses all scripts that are not files of the own site.
? Open `~/guests/server/headers.txt`. Name, colon, value.
? `Content-Security-Policy: default-src 'self'` with the single quotes. Then load any page of the site.
! echo "Content-Security-Policy: default-src 'self'" >> ~/guests/server/headers.txt
! curl -I https://guests.harbourline.lab/
~ if rawLike(/content-security-policy: ?[^\n]*unsafe-inline/i): `'unsafe-inline'` allows exactly what you want to stop. Leave it out.
~ if rawLike(/content-security-policy: ?[^\n]*default-src self/i): The word needs single quotes: `'self'`.
~ if has(/home/learner/guests/server/headers.txt, /Content-Security-Policy/i): The line is in the file. Load a page, so that the server sends it.
## old > The second belt: Content Security Policy
The old page has the old mistake, and your message with the picture is still in the database. Without the policy, a window would appear now. The console shows what the browser has refused.
? Open `https://guests.harbourline.lab/old.html`.
? Then DevTools, Console. The line begins with **Policy**.
~ if sentLike(/ \/old\.html 200/): The page is open. Is there still a message with `onerror` in the book? If not, write one.
