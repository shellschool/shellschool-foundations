# Nobody at home
## status > The errors with a 5
Begin where the visitor stands. The status is the first piece of evidence: it says which of the programs is unhappy, and with whom.
? `curl -I https://moorings.harbourline.lab/`
? The number stands in the first line of the answer.
? It is **502**. nginx itself is alive, otherwise you would get no answer at all.
~ prog curl
## where > The errors with a 5
nginx is only the messenger. In its error log it writes down whom it asked and what went wrong. The end of such a line is the most useful part.
? Read the end of the file: `tail -2 /var/log/nginx/moorings.error.log`
? Look for the word `upstream:`. Behind it stands an address.
? It is **127.0.0.1:8001**, a port on this same server.
~ ans 8001: That is the port. Give the address as well, with a colon in between.
~ ans 10.20.4.20: This is the visitor in this line. Look behind the word `upstream:`.
## silent > The application as a service
Connection refused: the computer is there, but no program listens at port 8001. `sudo ss -tlnp` shows the same. So the application is not running. Start it, and watch what happens.
? The unit is called `moorings`.
? `sudo systemctl start moorings`, then `systemctl status moorings`
! sudo systemctl start moorings
~ prog systemctl
## why > The application as a service
systemd tried several times and gave up. That is not its fault: the program ends by itself, and it says why. Read the last line of the traceback first.
? `journalctl -u moorings -n 20`
? The last line begins with `ValueError`. It complains about a text where a number should be.
? The value is **three**. Somebody wrote a word instead of 3.
~ ans DB_POOL: That is the name of the setting. Which value has it?
~ prog journalctl
## fix > The application as a service
The settings stand in a file of their own, not in the program. That is good: you can repair it without touching the code. The program reads the file when it starts.
? The line is `DB_POOL=three`. It says how many connections to the database each process keeps open.
? `sudo nano /etc/moorings/moorings.env`, or use `sed`. Then start the unit.
? `sudo sed -i 's/^DB_POOL=.*/DB_POOL=3/' /etc/moorings/moorings.env`, then `sudo systemctl start moorings`
! sudo sed -i 's/^DB_POOL=.*/DB_POOL=3/' /etc/moorings/moorings.env
! sudo systemctl start moorings
~ if has(/etc/moorings/moorings.env, /^DB_POOL=3$/m): The file is right. Now start the unit.
~ if has(/etc/moorings/moorings.env, /^DB_POOL=\s*$/m): The value is empty now. Write `DB_POOL=3`.
~ prog systemctl
# Without the web server
## name > The application as a service
Leave out nginx, and speak to the application yourself. This is the quickest way to find out on which side a problem lies. From outside you never see this program, because nginx answers in its own name.
? It is http here, not https. The encryption ends at nginx.
? `curl -I http://127.0.0.1:8001/`
? The header `Server` says **gunicorn**, the application server for Python.
~ ans nginx: You asked the web server. Use `http://127.0.0.1:8001/`.
~ cmd /curl.*https:\/\/127/: The application speaks only http. Leave out the `s`.
## files > Two servers, two jobs
Each server has its own job. The application makes pages. It knows nothing about the files that nginx gives out from the disk.
? `curl -I http://127.0.0.1:8001/static/app.css`
? The status is **404**. Through nginx, the same file works.
~ ans 200: That was nginx. Ask the port 8001 directly, with http.
## outside > Two servers, two jobs
Would it not be easier for visitors to speak to the application directly? It would, also for bad visitors. All rules of nginx would be gone. So the program listens only on the inner address.
? Try it: `curl http://10.20.4.20:8001/`
? Then `sudo cat /etc/moorings/moorings.env`. One line contains only an address.
? The setting is **BIND**. With `0.0.0.0` instead of `127.0.0.1`, the whole network could connect.
~ ans DATABASE_URL: This one says where the database is. Look for the line about the address where the program itself listens.
# When it falls
## crash > The application as a service
A program can crash at three in the morning. The unit has the line `Restart=on-failure`, so nobody has to get up. Test it. You should know that it works before you need it.
? `sudo pkill -9 gunicorn` ends the program without a chance to say goodbye.
? Then look: `journalctl -u moorings -n 8`
? You find `Main process exited`, then `Scheduled restart job`, then `Started`.
! sudo pkill -9 gunicorn
! sleep 1
! journalctl -u moorings -n 8 --no-pager
~ if journal(/moorings\.service: Main process exited, code=killed, status=9\/KILL/): It has started again. Look at it with `journalctl -u moorings -n 8`.
~ cmd /systemctl (stop|kill)/: A stop is an order, no crash. systemd obeys and leaves it off. Use `sudo pkill -9 gunicorn`.
## boot > The application as a service
The wrong setting was only one of two problems. After the restart of web01, nobody even tried to start the application. There is a switch for this.
? `systemctl is-enabled moorings` says `disabled`.
? `sudo systemctl enable moorings`
! sudo systemctl enable moorings
~ cmd /systemctl (re)?start/: That starts it now. For the next start of the computer you need another word.
~ prog systemctl
# Too slow
## slow > How long to wait?
Lily needs the report of the year. The application is running and works hard, but it needs 75 seconds. In this lab the time passes quickly for you. nginx still counts it.
? `curl -I https://moorings.harbourline.lab/report`
? It is not 502 this time, because somebody is at home.
? The status is **504**, Gateway Timeout. After 60 seconds nginx gave up.
~ ans 502: Is the application running? `systemctl status moorings`
~ ans 200: You have given it more time already. Which status came before that?
## wait > How long to wait?
One page may take longer, all others may not. So you write a `location` for this one address. It needs its own `proxy_pass`, because settings of another location do not count here.
? The lesson has the block. Put it above `location / {`.
? `location = /report { proxy_pass http://moorings_app; proxy_set_header Host $host; proxy_read_timeout 120s; }`, then test, reload, and ask for `/report`.
? Not in the block `server`: there it would count for all pages.
! sudo sed -i 's#^    location / {#    location = /report {\n        proxy_pass http://moorings_app;\n        proxy_set_header Host $host;\n        proxy_read_timeout 120s;\n    }\n\n    location / {#' /etc/nginx/sites-available/moorings
! sudo nginx -t && sudo systemctl reload nginx
! curl -I https://moorings.harbourline.lab/report
~ if nginx-test == bad: `sudo nginx -t` found a mistake, and it names the line.
~ if has(/etc/nginx/sites-available/moorings, /server\s*\{[^{}]*proxy_read_timeout/): This line stands in the block `server`, so it counts for every page. Move it into a location for `/report`.
~ if has(/etc/nginx/sites-available/moorings, /proxy_read_timeout/): The line is there. Test, reload nginx, then ask for `/report` again.
~ prog nginx
## sorry > A friendly error page
One day the application will be down again. Then the visitors should see a page that calms them. The file is ready, nginx only has to use it. To prove it, you have to stop the application for a moment.
? The lesson shows the lines. They belong into the block `server` for port 443, beside the locations.
? After the reload: `sudo systemctl stop moorings`, then `curl -i https://moorings.harbourline.lab/`
? You should see the status 502 and the text `We will be back in a moment`.
! sudo sed -i 's#^    location = /about.html {#    error_page 502 503 504 /sorry.html;\n    location = /sorry.html {\n        root /srv/www/moorings;\n        internal;\n    }\n\n    location = /about.html {#' /etc/nginx/sites-available/moorings
! sudo nginx -t && sudo systemctl reload nginx
! sudo systemctl stop moorings
! curl -i https://moorings.harbourline.lab/
~ if nginx-test == bad: `sudo nginx -t` found a mistake, and it names the line.
~ if has(/etc/nginx/sites-available/moorings, /error_page[^;]*\s=(200)?\s/): With `=200` or `=` the status changes. Leave it out: monitoring has to see the 502.
~ if has(/etc/nginx/sites-available/moorings, /error_page[^;]*502/) && active(moorings): The settings look good. Reload nginx, stop the application, and ask for a page.
~ if has(/etc/nginx/sites-available/moorings, /error_page[^;]*502/): Do you still see the old page? The file needs a `location = /sorry.html` with the right `root`.
~ prog nginx
## end > The application as a service
You switched the portal off for a test. Never forget the last step. Many failures are longer than necessary, because somebody forgot to switch something on again.
? Start the unit, then look at the start page.
? `sudo systemctl start moorings`, then `curl -I https://moorings.harbourline.lab/`
! sudo systemctl start moorings
! curl -I https://moorings.harbourline.lab/
~ if active(moorings): It is running. Now ask for the start page.
~ prog systemctl
