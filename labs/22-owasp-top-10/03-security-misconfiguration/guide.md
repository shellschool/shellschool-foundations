# Look at it like a stranger
## crash > Debug mode
A developer wants to know everything about an error. A stranger should learn nothing. This program was started with the settings of a developer, so it tells the whole story to everybody. All it takes is a word where a number should be.
? Click a ship in the plan. The address ends with `?number=1`.
? Change the number to `abc` in the address bar, and press Enter.
? The big headline names the error: **ValueError**.
~ ans 500: That is the status of the answer. What does the headline of the page say?
~ ans traceback: That is the list of steps. The kind of error stands in the headline.
## key > Debug mode
The page shows the lines around the error, so that the developer finds it quickly. Somebody has written a key right above this function. Two small mistakes, and together they give a stranger the access to another service.
? Read the grey box with the numbered lines.
? Look a few lines above the marked line.
? `TIDE_KEY` has the value **tide-5520-north**.
~ ans tide_key: That is the name of the variable. Which value does it have?
~ ans docks-secret: That key comes from another place. Look at the lines above `def ship`.
## first > Default accounts
Many programs come with a first account, so that you can get in after the installation. Its name and password stand in the manual, and the manual is public. Attackers have lists with thousands of them. The step "change the password" is easy to forget, because everything works without it.
? `cat README.md` in the terminal.
? Open `https://docks.harbourline.lab/admin` in Tidebrowser. Name `admin`, password `admin`.
? With curl: `curl -u admin:admin https://docks.harbourline.lab/admin`
! cat README.md
! curl -u admin:admin https://docks.harbourline.lab/admin
~ if sentLike(/GET \S+\/admin 401/): 401 means: please sign in. The name is `admin`, and the password is `admin` too.
~ prog curl
## list > Folder lists and leftovers
The folder `/files/` has no start page. nginx shows a list of everything that lies in it. That is handy for the crews, and for everybody who looks for things that were forgotten. Names like `.bak`, `.old`, `.sql` and `.zip` are the first that a stranger opens.
? Click `Files` in the menu of the site.
? Two files are for the crews of the ships. The third one is a copy of the settings.
? It is **settings.py.bak**. Open it, and you see the password and the `SECRET_KEY`.
~ ans tides-2026.txt: The tide table is for the crews. Which file is for nobody?
~ ans settings.py: Nearly. Write the whole name with its ending.
## server > Security headers
Every answer has headers, and some of them talk too much. The version of a server saves an attacker time: he can look up its known holes. What you do **not** see is also a finding: the headers that protect a visitor are missing.
? `curl -I https://docks.harbourline.lab/`
? Look at the line `server:`.
? It says **nginx/1.24.0**.
~ ans ubuntu: That is the system. Which number stands after `nginx/`?
~ prog curl
## who > Folder lists and leftovers
Now you know what a stranger could take. The next question is always: has somebody taken it? The access log knows every download, and the answer decides how much work is left.
? `grep 'settings.py.bak' /var/log/nginx/docks.access.log`
? The first field of a line is the address of the visitor. Your own requests are in the log too: `10.20.4.31` or the address of this server.
? It was **203.0.113.44**, on 17 November at 03:12. One minute later he was in `/admin`.
~ ans 10.20.4.52: This is Paige, from our own network. She has seen the list, but she has not opened the file.
~ ans 198.51.100.14: This visitor has only read the plan and the tides.
~ prog grep
# Close it
## debug > Debug mode
One word decides. The error itself is a small thing, and you repair it later. Important is that the visitor sees a short sentence, and the details go to the log, where only you can read them.
? The file is `~/docks/settings.py`.
? Change `DEBUG = True` to `DEBUG = False`. Python writes both words with a capital letter.
? `sed -i 's/^DEBUG = True/DEBUG = False/' settings.py`, then `sudo systemctl restart docks`
! sed -i 's/^DEBUG = True/DEBUG = False/' settings.py
! sudo systemctl restart docks
~ if srcLike(docks, settings.py, /^DEBUG = True/m) && srcLike(docks, app.py, /try|isdigit|isdecimal|type=int/): The page for a wrong number is repaired, and that is good. But the next mistake shows the traceback again. Switch `DEBUG` off.
~ if srcLike(docks, settings.py, /^DEBUG = false/m): Python wants `False` with a capital F. `journalctl -u docks -n 5` shows the error.
~ if srcLike(docks, settings.py, /^DEBUG = False/m) && open(docks, F1): The file is right. The service still runs with the old settings: `sudo systemctl restart docks`
~ prog systemctl
## journal > Debug mode
Hiding the error from the visitor does not mean that you lose it. The program writes the same traceback to its standard error output, and systemd keeps it in the journal. There you find the time, the address and the line.
? Open the address with `abc` once more, or use curl.
? Then `journalctl -u docks -n 30`.
? The last lines name the error and the line in `app.py`.
! curl -s 'https://docks.harbourline.lab/ship?number=abc'
! journalctl -u docks -n 30 --no-pager
~ if sinceLike(debug, /ship\?number=\w+ 500/): Good, the visitor sees only a short text. Now read the log of the service: `journalctl -u docks -n 30`
~ prog journalctl
## account > Default accounts
A password in a settings file is not perfect. In lab 14 you will move such secrets out of the project. For today the first step counts: a password that stands in no manual and in no list.
? Change `ADMIN_PASSWORD` in `settings.py`. Take 12 signs or more.
? Three or four random words are easy to type: `ADMIN_PASSWORD = "copper-lantern-river-88"`. Think of your own.
? Restart the service, and try `curl -u admin:admin` again. The answer must be `401`.
! sed -i 's/^ADMIN_PASSWORD.*/ADMIN_PASSWORD = "copper-lantern-river-88"/' settings.py
! sudo systemctl restart docks
~ if srcLike(docks, settings.py, /^ADMIN_PASSWORD = "admin"/m): The old password is still in the file.
~ if srcLike(docks, settings.py, /^ADMIN_PASSWORD = ".{1,11}"$/m): This password is too short. Take 12 signs or more.
~ if srcLike(docks, settings.py, /^ADMIN_PASSWORD = "/m) && open(docks, F2): Restart the service, then ask `retest docks F2` what is still wrong.
## folder > Folder lists and leftovers
Two things are wrong here, and each needs its own repair. The backup does not belong into a public folder. And without a list, the next forgotten file is at least not offered on a plate.
? `mv public/files/settings.py.bak ~/` takes the file out of the public folder. Or delete it with `rm`.
? In the file of nginx, change `autoindex on;` to `autoindex off;`, or remove the line. You need `sudo` for it.
? `sudo sed -i 's/autoindex on;/autoindex off;/' /etc/nginx/sites-available/docks`, then `sudo nginx -t` and `sudo systemctl reload nginx`
! rm public/files/settings.py.bak
! sudo sed -i 's/autoindex on;/autoindex off;/' /etc/nginx/sites-available/docks
! sudo nginx -t
! sudo systemctl reload nginx
~ if exists(/home/learner/docks/public/files/settings.py.bak): The backup still lies in the public folder. Without a list it is hidden, but whoever knows the name gets it.
~ if has(/etc/nginx/sites-available/docks, /autoindex off/) && open(docks, F3): nginx still uses the old settings: `sudo systemctl reload nginx`
~ if gone(/home/learner/docks/public/files/tides-2026.txt): The crews need the tide table. Put it back, or press Reset.
## rotate > What has leaked stays leaked
With the `SECRET_KEY`, a stranger can write session cookies that your application believes. The copy on his computer does not disappear when you delete yours. So the key gets a new value. All visitors get a new session. That is a small price.
? `openssl rand -hex 32` prints 64 random signs.
? Put them between the quotes of `SECRET_KEY` in `settings.py`, and restart.
? In one line: `sed -i "s/^SECRET_KEY.*/SECRET_KEY = \"$(openssl rand -hex 32)\"/" settings.py`
! sed -i "s/^SECRET_KEY.*/SECRET_KEY = \"$(openssl rand -hex 32)\"/" settings.py
! sudo systemctl restart docks
~ if srcLike(docks, settings.py, /^SECRET_KEY = "docks-secret"/m): The old key is still in the file.
~ if srcLike(docks, settings.py, /^SECRET_KEY = "[0-9a-f]{64}"/m) && open(docks, F5): The new key is in the file. Restart the service.
~ if srcLike(docks, settings.py, /\$\(openssl/): The command stands in the file, not its result. Use double quotes around the whole `sed` expression.
## headers > Security headers
These headers are orders for the browser. They repair no bug in your program. They make many attacks harder that need a bug somewhere else. In nginx, one place is enough for the whole site, and `always` sends them with error pages too.
? Into the `server` block: `server_tokens off;` and three lines with `add_header`: `X-Content-Type-Options nosniff`, `Strict-Transport-Security "max-age=31536000"` and `Content-Security-Policy "frame-ancestors 'none'"`. Each ends with ` always;`.
? Into `settings.py`: `SESSION_COOKIE_SECURE = True` and `SESSION_COOKIE_SAMESITE = "Lax"`. `HttpOnly` is the default of Flask.
? Then reload nginx **and** restart docks. `retest docks F4` names what is still missing.
! sudo sed -i 's/^    server_name docks.*/&\n    server_tokens off;\n    add_header X-Content-Type-Options nosniff always;\n    add_header Strict-Transport-Security "max-age=31536000" always;\n    add_header Content-Security-Policy "frame-ancestors '"'none'"'" always;/' /etc/nginx/sites-available/docks
! sudo nginx -t
! sudo systemctl reload nginx
! echo 'SESSION_COOKIE_SECURE = True' >> settings.py
! echo 'SESSION_COOKIE_SAMESITE = "Lax"' >> settings.py
! sudo systemctl restart docks
~ if has(/etc/nginx/sites-available/docks, /location[^}]*add_header/): Headers in a `location` count only there. Put them into the `server` block, above the locations.
~ if has(/etc/nginx/sites-available/docks, /add_header/) && open(docks, F4): `retest docks F4` says which header is still missing. Did you reload nginx and restart docks?
~ prog nginx
## retest > The same setup every time
You have changed two files on one server. The next server will come, and the next update. That is why the list is worth more than the repair: run it after every change, and you see at once when an old setting comes back.
? Type `retest`.
? A line with `FAIL` has the reason below it.
? For one finding: `retest docks F3`.
! retest
~ if retested(docks) && open(docks, F2): F2 fails. Look at `ADMIN_PASSWORD`.
~ if retested(docks) && open(docks, F3): F3 fails. Look into `public/files` and at `autoindex`.
~ if retested(docks) && open(docks, F4): F4 fails. Look at the headers.
