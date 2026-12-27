# One endless line
## pretty > Make it readable
All spaces are gone, and the names have one letter. The program is complete all the same. One button puts lines and indents back.
? Open DevTools, Sources, folder `js`, and click `visit.min.js`.
? The button with the two curly brackets stands at the lower edge, below the text.
~ if src.pretty == app.min.js: That is the other script. First `visit.min.js`.
~ if src.file == visit.min.js: The file is open. Now press **{ }** at the lower edge.
## where > Make it readable
Addresses cannot be shortened, so they are the first thing to look for. `sendBeacon` sends something without waiting for an answer.
? Look for a text that begins with a slash.
? `navigator.sendBeacon("...", ...)`
? It sends to **/t/visit**.
~ ans sendBeacon: That is the function that sends. The address stands in the brackets behind it.
## what > Make it readable
Look at the object that is turned into JSON. The short names on the right side do not matter. The names on the left are what the server gets.
? Read the names behind `JSON.stringify({`.
? `why`, `seconds`, `clicks`, `depth`, `screen`.
? It sends the **clicks**.
~ ans password: No, there is nothing about a password in it. Read the names behind `JSON.stringify({`.
~ ans parcels: The script does not know them. Read the names behind `JSON.stringify({`.
# The original files
## map > Source maps
The large script has a comment at its very end. It is not for people. It is for DevTools.
? Open `app.min.js` in Sources and go to the last line. Or `curl -s https://portal.harbourline.lab/js/app.min.js | tail -1`.
? Behind `sourceMappingURL=`
? The file is **app.min.js.map**.
~ ans app.min.js: That is the script itself. Its last line names one more file.
## files > Source maps
DevTools have loaded the map and show the files as their author wrote them, with long names and with comments. You did nothing for it, and neither does an attacker.
? In the list on the left there is a folder `src`, with names in italics.
? Count the files in it.
? There are **6**.
~ ans 5: One is missing. `api`, `config`, `debug`, `mail`, `main`, `view`.
~ ans 7: Only the files in the folder `src` count.
## stage > What does not belong into a page
Comments disappear when a script is minified. In the source map they come back. This one names a server that is not meant for visitors.
? The search is in the menu with the three dots at the right end of the DevTools.
? Search for `https://`. The hit in `api.js` is a comment.
? The server is **stage.harbourline.lab**.
~ ans portal.harbourline.lab: That is this site. The comment in `api.js` names another one.
## key > What does not belong into a page
There are two keys in this file. One is for pictures of a map and may be public. The other one sends mails in the name of the company, and its author knew that it was wrong.
? Open `src/config.js`, or search in all files for `KEY`.
? The comment behind it begins with TODO.
? The key is **hbl_live_9f2c71d4e8**.
~ ans pub-map-2207: This one is for the map, and the comment says that it may be public. Take the other one.
# What can a stranger do with it?
## works > What does not belong into a page
A key in a file may be old. You check with a request that changes nothing: ask for the status, do not send a mail. This is your own company, so you may.
? In the console: `const r = await fetch('/api/mail/status', { headers: { 'X-Api-Key': '...' } })`, then `await r.json()`.
? With curl: `curl -H 'X-Api-Key: hbl_live_9f2c71d4e8' https://portal.harbourline.lab/api/mail/status`
! curl -H 'X-Api-Key: hbl_live_9f2c71d4e8' https://portal.harbourline.lab/api/mail/status
~ if sentLike(/ GET \S*\/api\/mail\/status 401/): 401 means that the server did not get the right key. Is the header called `X-Api-Key`, and is the key complete?
~ prog curl
## old > What does not belong into a page
The comment asks: does anybody still need it? Nobody dared to switch it off. So names, telephone numbers and debts are open to everybody who reads the script.
? The address stands in the last line of `src/api.js`.
? `curl -s https://portal.harbourline.lab/api/v1/customers/export`
? It gives **4** customers.
! curl -s https://portal.harbourline.lab/api/v1/customers/export
~ ans 2: Those are the parcels of the page. Ask the old address from the last line of `api.js`.
## debug > What does not belong into a page
A door with a secret word, and the word stands next to the door. The part of an address behind `#` is never sent to the server, so nobody there notices.
? `src/debug.js` compares `location.hash` with a text.
? `https://portal.harbourline.lab/#ropeladder`
~ if tide.url ~ /#/: Compare the word with the one in `debug.js`. It has to stand behind the `#`.
# Close the leak
## rotate > When a key has leaked
First the key, then everything else. As long as it works, the thief sends mails. A new value makes all copies worthless at once.
? `~/portal/.env` holds the settings of the server. The point at the beginning hides the file: `ls -a ~/portal`.
? `nano ~/portal/.env`, and give `MAIL_KEY` another value.
? Then ask with the **old** key: `curl -i -H 'X-Api-Key: hbl_live_9f2c71d4e8' https://portal.harbourline.lab/api/mail/status`. It must say 401.
! sed -i 's/^MAIL_KEY=.*/MAIL_KEY=hbl_live_5b80aa13c6/' ~/portal/.env
! curl -i -H 'X-Api-Key: hbl_live_9f2c71d4e8' https://portal.harbourline.lab/api/mail/status
~ if !has(/home/learner/portal/.env, /hbl_live_9f2c71d4e8/): The new key is there. Now prove it: ask `/api/mail/status` with the **old** key.
~ if has(/home/learner/portal/.env, /hbl_live_9f2c71d4e8/): The old key is still in `~/portal/.env`.
## gone > Source maps
The map is useful for Lily, but not for the world. On her own computer it stays, and the public server does not need it.
? `rm ~/portal/public/js/app.min.js.map`
? Then `curl -I https://portal.harbourline.lab/js/app.min.js.map`
! rm ~/portal/public/js/app.min.js.map
! curl -I https://portal.harbourline.lab/js/app.min.js.map
~ if gone(/home/learner/portal/public/js/app.min.js.map): The file is deleted. Ask for its address to see the 404.
~ prog rm
## still > When a key has leaked
You have taken away the comfortable way. But the page itself uses the key, so it must be in the minified file as well. That is why changing it was the first step.
? `grep -o 'hbl_live_[0-9a-f]*' ~/portal/public/js/app.min.js`
? The key appears, so the answer is **yes**. It is dead now. The next version should let the server send the mails.
~ ans no: Look again: `grep -o hbl_live ~/portal/public/js/app.min.js`.
