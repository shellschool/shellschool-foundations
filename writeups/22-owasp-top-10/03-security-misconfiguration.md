# A02: Security misconfiguration

The code of the berth plan is fine. Its settings are not. Debug mode shows the program to strangers, the first password was never changed, and a backup of the settings lies in a public folder. Close it all, and change what has leaked.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/22-owasp-top-10/03-security-misconfiguration) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Look at it like a stranger

### 1. Open the page of a ship, then write `abc` in place of the number: `/ship?number=abc`. Which kind of error stopped the program?

A developer wants to know everything about an error. A stranger should learn nothing. This program was started with the settings of a developer, so it tells the whole story to everybody. All it takes is a word where a number should be.

- Click a ship in the plan. The address ends with `?number=1`.
- Change the number to `abc` in the address bar, and press Enter.

**Answer:** `valueerror`

### 2. This page shows pieces of the program to everybody. Which **key for the tide service** can you read there?

The page shows the lines around the error, so that the developer finds it quickly. Somebody has written a key right above this function. Two small mistakes, and together they give a stranger the access to another service.

- Read the grey box with the numbered lines.
- Look a few lines above the marked line.

**Answer:** `tide-5520-north`

### 3. The `README.md` in `~/docks` names a first account. Does it still work on `/admin`? Sign in

Many programs come with a first account, so that you can get in after the installation. Its name and password stand in the manual, and the manual is public. Attackers have lists with thousands of them. The step "change the password" is easy to forget, because everything works without it.

```
cat README.md
curl -u admin:admin https://docks.harbourline.lab/admin
```

### 4. Open the folder `/files/` of the site. Which file does **not** belong there?

The folder `/files/` has no start page. nginx shows a list of everything that lies in it. That is handy for the crews, and for everybody who looks for things that were forgotten. Names like `.bak`, `.old`, `.sql` and `.zip` are the first that a stranger opens.

- Click `Files` in the menu of the site.
- Two files are for the crews of the ships. The third one is a copy of the settings.

**Answer:** `settings.py.bak`

### 5. Look at the headers with `curl -I`. Which version of nginx does the site tell every visitor?

Every answer has headers, and some of them talk too much. The version of a server saves an attacker time: he can look up its known holes. What you do **not** see is also a finding: the headers that protect a visitor are missing.

- `curl -I https://docks.harbourline.lab/`
- Look at the line `server:`.

**Answer:** `nginx/1.24.0`

### 6. Who has downloaded the backup file? Look into `/var/log/nginx/docks.access.log`

Now you know what a stranger could take. The next question is always: has somebody taken it? The access log knows every download, and the answer decides how much work is left.

- `grep 'settings.py.bak' /var/log/nginx/docks.access.log`
- The first field of a line is the address of the visitor. Your own requests are in the log too: `10.20.4.31` or the address of this server.

**Answer:** `203.0.113.44`

## Close it

### 7. Turn debug mode off in `settings.py`, and restart: `sudo systemctl restart docks`

One word decides. The error itself is a small thing, and you repair it later. Important is that the visitor sees a short sentence, and the details go to the log, where only you can read them.

```
sed -i 's/^DEBUG = True/DEBUG = False/' settings.py
sudo systemctl restart docks
```

### 8. Ask for `/ship?number=abc` again. The visitor sees nothing now. You do: find the traceback with `journalctl -u docks`

Hiding the error from the visitor does not mean that you lose it. The program writes the same traceback to its standard error output, and systemd keeps it in the journal. There you find the time, the address and the line.

```
curl -s 'https://docks.harbourline.lab/ship?number=abc'
journalctl -u docks -n 30 --no-pager
```

### 9. Give the page `/admin` a password of your own, with 12 signs or more. Change it in `settings.py`, and restart

A password in a settings file is not perfect. In lab 14 you will move such secrets out of the project. For today the first step counts: a password that stands in no manual and in no list.

```
sed -i 's/^ADMIN_PASSWORD.*/ADMIN_PASSWORD = "copper-lantern-river-88"/' settings.py
sudo systemctl restart docks
```

### 10. Take the backup out of `public/files`, and turn the folder list off in `/etc/nginx/sites-available/docks`. Then `sudo systemctl reload nginx`

Two things are wrong here, and each needs its own repair. The backup does not belong into a public folder. And without a list, the next forgotten file is at least not offered on a plate.

```
rm public/files/settings.py.bak
sudo sed -i 's/autoindex on;/autoindex off;/' /etc/nginx/sites-available/docks
sudo nginx -t
sudo systemctl reload nginx
```

### 11. The backup held the `SECRET_KEY`, and a stranger has it. Make a new one with `openssl rand -hex 32`, put it into `settings.py`, and restart

With the `SECRET_KEY`, a stranger can write session cookies that your application believes. The copy on his computer does not disappear when you delete yours. So the key gets a new value. All visitors get a new session. That is a small price.

```
sed -i "s/^SECRET_KEY.*/SECRET_KEY = \"$(openssl rand -hex 32)\"/" settings.py
sudo systemctl restart docks
```

### 12. Add the security headers in nginx, hide its version, and give the session cookie `Secure` and `SameSite` in `settings.py`

These headers are orders for the browser. They repair no bug in your program. They make many attacks harder that need a bug somewhere else. In nginx, one place is enough for the whole site, and `always` sends them with error pages too.

```
sudo sed -i 's/^    server_name docks.*/&\n    server_tokens off;\n    add_header X-Content-Type-Options nosniff always;\n    add_header Strict-Transport-Security "max-age=31536000" always;\n    add_header Content-Security-Policy "frame-ancestors '"'none'"'" always;/' /etc/nginx/sites-available/docks
sudo nginx -t
sudo systemctl reload nginx
echo 'SESSION_COOKIE_SECURE = True' >> settings.py
echo 'SESSION_COOKIE_SAMESITE = "Lax"' >> settings.py
sudo systemctl restart docks
```

### 13. Run `retest`. All 19 cases must pass

You have changed two files on one server. The next server will come, and the next update. That is why the list is worth more than the repair: run it after every change, and you see at once when an old setting comes back.

```
retest
```
