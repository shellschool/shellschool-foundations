# A02: Security misconfiguration

## What you'll learn
- Which settings help an attacker, although the code is correct
- What debug mode, default accounts, folder lists and leftovers give away
- How to set the security headers of a site
- Why a key that has leaked must be changed, and how a setup stays right

## Good code, wrong settings
A program is made of code and of **settings**: which mode it runs in, which accounts exist, which folders are open. Good code with wrong settings is an open house with a strong door. This is **security misconfiguration**. It was number 5 of the OWASP Top 10 in 2021. In 2025 it is number 2, because more and more of the behaviour of software stands in settings.

| Mistake | What a stranger gets | CWE |
|---|---|---|
| Debug mode on a public server | code, paths, keys, sometimes a console | CWE-489 |
| First account never changed | the administration | CWE-1392 |
| List of a folder | names of all files, also the forgotten ones | CWE-548 |
| Backup files in public folders | settings with passwords | CWE-530 |
| Cookies without `Secure` and `HttpOnly` | easier theft of sessions | CWE-614, CWE-1004 |
| Open storage in the cloud | everything in it | CWE-732 |
| XML parser that loads outside files (XXE) | files of the server | CWE-611 |

## Debug mode
A **traceback** is the list of steps that led to an error. In debug mode, Flask sends it to the browser, with the lines of the program around each step. For the developer this is wonderful. For a stranger it is a map of the program.

In Flask, `DEBUG = True` in the settings, `app.run(debug=True)` or `flask run --debug` turn it on. The real page of Flask can even open a Python console. It is protected with a PIN, but it does not belong on a public server at all. The lab shows a page without this console.

| Framework | Off means |
|---|---|
| Flask | `DEBUG = False`, and a real server such as gunicorn in place of `app.run()` |
| Django | `DEBUG = False` and `ALLOWED_HOSTS` |
| Express (JavaScript) | `NODE_ENV=production`, then errors come without the stack |

The visitor gets a short text and the status 500. The details go to the log:
```bash
journalctl -u docks -n 30
```

## Default accounts
A **default account** is a name and a password that come with a product, like `admin` and `admin`. They stand in the manual and in long lists on the internet. True story: in 2016 the malware Mirai took over hundreds of thousands of cameras and routers. It needed only about 60 pairs of default names and passwords.

- Change the first password **before** the system goes online. Better: the program refuses to start until it is changed.
- Delete accounts, samples and test pages that nobody needs.
- Take a long password. Three or four random words are easy to type.

## Folder lists and leftovers
nginx can show the content of a folder that has no `index.html`. The setting is `autoindex`:
```nginx
location /files/ {
    root /home/learner/docks/public;
    autoindex on;
}
```
With `root`, the path of the request is added to the folder: `/files/tides-2026.txt` is `/home/learner/docks/public/files/tides-2026.txt`.

`autoindex off` hides the list. It does **not** close the files. Who knows or guesses the name still gets them. So look for leftovers, and take them out of public folders:
```bash
find public -name '*.bak' -o -name '*.old' -o -name '*.sql' -o -name '*.zip' -o -name '.git'
```
The program and its settings never belong into a public folder. Only the files for visitors do.

## What has leaked stays leaked
When a password or a key was public, even for an hour, somebody may have a copy. To delete the file is not enough. **Change the secret**, then delete the file, then look into the log for who has used the old one. The order for a session key of Flask:
```bash
openssl rand -hex 32          # 32 random bytes, written as 64 signs
```
Put the result into `SECRET_KEY`, and restart. All old session cookies are worth nothing now, also the forged ones.

## Security headers
| Header | It tells the browser |
|---|---|
| `Strict-Transport-Security: max-age=31536000` | come only with https, for one year |
| `X-Content-Type-Options: nosniff` | do not guess the type of a file, believe `Content-Type` |
| `Content-Security-Policy: frame-ancestors 'none'` | nobody may show this page inside of his own |
| `X-Frame-Options: DENY` | the same, for old browsers |
| `Referrer-Policy: strict-origin-when-cross-origin` | tell other sites only the host, not the whole address |

In nginx they stand in the `server` block:
```nginx
server_tokens off;
add_header X-Content-Type-Options nosniff always;
add_header Strict-Transport-Security "max-age=31536000" always;
add_header Content-Security-Policy "frame-ancestors 'none'" always;
```
`always` means: with error pages too. `server_tokens off` hides the version of nginx. A trap: when a `location` has an `add_header` of its own, the ones of the `server` block do not count there any more.

The session cookie gets its attributes from the application. In Flask:
```python
SESSION_COOKIE_SECURE = True      # only over https
SESSION_COOKIE_SAMESITE = "Lax"   # not with forms of other sites
```
`HttpOnly` is on by default. In Express, the package `helmet` sets most of these headers with one line: `app.use(helmet())`. And `app.disable('x-powered-by')` hides the name Express.

After a change in nginx: `sudo nginx -t` tests the file, `sudo systemctl reload nginx` loads it. After a change in the settings of the application: `sudo systemctl restart docks`.

## The same setup every time
A server that was set up by hand is different from the next one. What helps:

1. **One written setup** for all servers, kept in Git: a script, a container file, or a tool such as Ansible.
2. **Nothing extra.** What is not installed needs no setting and has no hole.
3. **Different secrets** in test and production, the same everything else.
4. **A program that checks** the result after every change, and from outside: headers, open ports, folder lists.
5. **A checklist** from somebody who knows: the CIS Benchmarks for nginx, Linux and databases are free to read.

## Walkthrough
1. Open `/ship?number=abc`, read the headline.
2. Read the lines above the marked one.
3. `cat README.md`, then sign in on `/admin`.
4. Open `/files/`.
5. `curl -I https://docks.harbourline.lab/`
6. `grep 'settings.py.bak' /var/log/nginx/docks.access.log`
7. `DEBUG = False`, then `sudo systemctl restart docks`.
8. Ask for the wrong number again, then `journalctl -u docks -n 30`.
9. Change `ADMIN_PASSWORD`, restart.
10. Remove the backup, `autoindex off;`, `sudo systemctl reload nginx`.
11. New `SECRET_KEY` with `openssl rand -hex 32`, restart.
12. Headers in the `server` block, attributes of the cookie in `settings.py`.
13. `retest`

## Further reading
- [OWASP Top 10:2025, A02 Security Misconfiguration](https://owasp.org/Top10/2025/A02_2025-Security_Misconfiguration/)
- [Flask: deploying to production](https://flask.palletsprojects.com/en/stable/deploying/)
- [OWASP Cheat Sheet: HTTP Headers](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html)
- [CISA: heightened threat of Mirai and other botnets](https://www.cisa.gov/news-events/alerts/2016/10/14/heightened-ddos-threat-posed-mirai-and-other-botnets)
