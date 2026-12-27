# Two drawers
## dark > Two drawers in the browser
A simple start: a setting that only you need. The server never hears that you like dark colours. The app writes it into a drawer of your browser, and reads it again when the page opens.
? Sign in at `https://notes.harbourline.lab/login`, with `mary` and `Lantern-Quay-7`. Then press `Dark colours`.
? `DevTools`, `Storage`, and there `Local storage`.
? The entry `theme` has the value `dark`.
~ if store.theme == dark: The colours are dark. Now open `Storage`, and choose `Local storage`.
~ if store.theme == light: That was one click too many. Press the button once more.
## token > The key to the account
There are three entries now. The app needs one of them to prove who you are. Ask yourself for each one: what could a stranger do with it?
? One entry is about colours, one about your role. Look at the long value.
? It begins with `tok-`.
? The key is **token**.
~ ans role: This one only decides which buttons you see. Look at the long value.
~ ans theme: What would a thief do with your colours? Look at the long value.
## draft > Two drawers in the browser
The app is kind: it keeps what you type, before you save it. If you reload the page, your words are still there. Look where they lie.
? Type into the field `New note`, and do not press the button.
? Look into both: `Local storage` and `Session storage`.
? The key `draft` stands in the **session storage**.
~ ans local storage: There you find theme, role and token. Look into the other one.
~ ans cookies: The app has no cookies yet. Look at the two entries below `Cookies`.
## gone > Two drawers in the browser
One drawer belongs to the tab, the other one to the origin. When the browser is closed, the tab is gone, and so is its drawer. This is right for a draft, and wrong for colours.
? The menu of Tidebrowser: `Close and reopen the browser`.
? Open `https://notes.harbourline.lab/`, and look into both storages again.
? The page is still dark. The **theme** has survived.
~ ans draft: Look at the field `New note` after the restart. It is empty.
## console > Two drawers in the browser
The storage has no lock and no owner inside the page. Whatever runs on this page may read and write everything. The console runs inside the page, so you may do it, too.
? `DevTools`, `Console`. The function is called `setItem`, with a key and a value.
? `localStorage.setItem('ship', 'Tern')`
? Look into `Local storage` afterwards.
~ if console.ran ~ /setItem\(\s*ship/: Text needs quotes: `localStorage.setItem('ship', 'Tern')`.
~ if tide.url ~ /^http:/: You are on the page with http. Use `https://notes.harbourline.lab/`.
# Who may do what?
## travel > Cookie or storage?
A cookie would travel by itself. An entry in the storage stays where it is, until a script takes it out and puts it into a request. Find the place where this happens.
? Reload the app. `Network`, click the request `notes`, tab `Headers`.
? Look under `Request headers` for your token. It begins with `tok-`.
? The header is **Authorization**, with the word `Bearer` in front of the token.
~ ans cookie: There is no cookie yet. Look for the line with `Bearer`.
~ ans bearer: This is the word in front of the token. What is the name of the whole line?
## role > The browser belongs to the user
The app reads your role from the storage, and shows a button to admins. You own the storage, so you can promote yourself. The interesting question is what the server thinks about it.
? In `Local storage`, click the value of `role`, and write `admin`. Reload the page.
? Press `Delete all notes of everybody`. It says: The server said no.
? The status is **403**. The server knows your real role.
~ ans 401: This would mean that the server does not know you. Sign in again, and try once more.
~ ans 200: Then all notes would be gone. Read the line under the button.
## http > Cookie or storage?
The same host, the same app, only one letter less. For the storage, this is a different house. Your token is not there, and the page asks you to sign in.
? Type `http://notes.harbourline.lab/` into the address bar.
? Look into `Local storage`.
? It has no token. Scheme, host and port must all be the same.
~ if tide.url ~ /^https:/: This is the normal page. Write `http://` in front.
# Somebody reads along
## seen > Whose script is it?
At the bottom of the page stands the weather. It comes from another company, as a script. Last week this script got a new version. Look at the page where the company collects its "statistics".
? Open `https://notes.harbourline.lab/` over https and signed in, so that the script runs once more.
? Then open `https://widgets.example/seen`.
? The newest entry is at the top. Your whole local storage is in it, with the token.
~ if store(widgets, last.token == yes): The script has your token. Open `https://widgets.example/seen`, and look at it.
~ if tide.url ~ /widgets\.example\/seen/: The newest entry has no token. Open the app with https, sign in, and come back.
## use > Whose script is it?
Is it really so bad? Try it from the other side. You are somewhere else, without a browser and without a password. You have only the text that the weather window has sent you.
? Copy the token from the page, or get it with curl: `curl -s https://widgets.example/seen | grep -o 'tok-[0-9a-f]*' | head -1`
? The header is `Authorization: Bearer` and then the token.
? `T=$(curl -s https://widgets.example/seen | grep -o 'tok-[0-9a-f]*' | head -1)`, then `curl -H "Authorization: Bearer $T" https://notes.harbourline.lab/api/notes`
! T=$(curl -s https://widgets.example/seen | grep -o 'tok-[0-9a-f]*' | head -1); echo $T
! curl -H "Authorization: Bearer $T" https://notes.harbourline.lab/api/notes
~ cmd /-H '[^']*\$T/: In single quotes, bash does not replace `$T`. Use double quotes.
~ if handLike(/^GET \/api\/notes [\s\S]*=>\nHTTP\/\S+ 401/): The server does not know this token. Is the header complete: `Authorization: Bearer tok-...`?
~ prog curl
# A better place
## cookie > The key to the account
The app does not need to see the key. It only needs that the key travels. A cookie does this by itself, and with `HttpOnly` no script can read it.
? `sudo nano /srv/notes/settings.py`: `TOKEN_STORE = "cookie"`. Then `sudo systemctl restart notes`.
? Then sign in again at `https://notes.harbourline.lab/login`.
? The token is gone from `Local storage`. Look into `Cookies`.
! sudo sed -i 's/^TOKEN_STORE.*/TOKEN_STORE = "cookie"/' /srv/notes/settings.py
! sudo systemctl restart notes
~ if setting(notes, TOKEN_STORE == cookie): The service is ready. Now sign in again, so that you get the cookie.
~ if has(/srv/notes/settings.py, /^TOKEN_STORE\s*=\s*"cookie"/m): The file is right. Restart the service: `sudo systemctl restart notes`.
~ prog systemctl
## proof > Whose script is it?
The weather window still runs, and still sends everything home that it can find. See what it finds now. This is the difference that one word in a cookie makes.
? Open the app once, so that the script runs. Then `https://widgets.example/seen`.
? The newest entry stands at the top.
? It has `role` and `theme`, but no token, and `cookie` is empty.
~ if store(widgets, last.token == no): The last visit was clean. Open `https://widgets.example/seen`, and compare it with the older entries.
~ if store(widgets, last.token == yes): There is still a token in the storage. Sign in again, now that the app uses a cookie.
## widget > Whose script is it?
A thief in the house is still a thief, even if the key is in the safe. The script could press buttons in your name. So it must go. And while you are in the file, let the app clean up after itself.
? Two lines: `WIDGET = False` and `CLEAR_SITE_DATA = True`.
? `sudo systemctl restart notes`
? `sudo sed -i 's/^WIDGET.*/WIDGET = False/; s/^CLEAR_SITE_DATA.*/CLEAR_SITE_DATA = True/' /srv/notes/settings.py`, then the restart.
! sudo sed -i 's/^WIDGET.*/WIDGET = False/; s/^CLEAR_SITE_DATA.*/CLEAR_SITE_DATA = True/' /srv/notes/settings.py
! sudo systemctl restart notes
~ if setting(notes, WIDGET == False): The window is gone. The other setting is `CLEAR_SITE_DATA`.
~ if setting(notes, CLEAR_SITE_DATA == True): Good. Now the other one: `WIDGET = False`.
## clean > Cleaning up
The last person has gone home, and the computer stands in the hall. What does it still know? With one header, the server asks the browser to forget the cookies and the storage of this app.
? Open the app over https, and press `Sign out` at the bottom of the page.
? Look into `Local storage`. It is empty.
? In `Network`, the request `logout` has the header `clear-site-data`.
~ if local(https://notes.harbourline.lab, theme): There is still something in the drawer. Press `Sign out` on the page with **https**.
