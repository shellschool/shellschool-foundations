# Web server and application server

The portal is down. nginx is running, and still every visitor sees 502. Find the program behind it, read why it refuses to start, repair it, and learn to tell 502 from 504.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/17-web-architecture/03-web-and-app-servers) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Nobody at home

### 1. What do visitors get? Ask for `https://moorings.harbourline.lab/`, and give the status

Begin where the visitor stands. The status is the first piece of evidence: it says which of the programs is unhappy, and with whom.

- `curl -I https://moorings.harbourline.lab/`
- The number stands in the first line of the answer.

**Answer:** `502`

### 2. nginx wanted to pass the request on. To which address and port? Its error log knows: `/var/log/nginx/moorings.error.log`

nginx is only the messenger. In its error log it writes down whom it asked and what went wrong. The end of such a line is the most useful part.

- Read the end of the file: `tail -2 /var/log/nginx/moorings.error.log`
- Look for the word `upstream:`. Behind it stands an address.

**Answer:** `127.0.0.1:8001`

### 3. Nobody listens at this port. The application is the unit `moorings`. Try to start it

Connection refused: the computer is there, but no program listens at port 8001. `sudo ss -tlnp` shows the same. So the application is not running. Start it, and watch what happens.

```
sudo systemctl start moorings
```

### 4. It gives up at once. Read its log with `journalctl -u moorings`. Which value could it not turn into a number?

systemd tried several times and gave up. That is not its fault: the program ends by itself, and it says why. Read the last line of the traceback first.

- `journalctl -u moorings -n 20`
- The last line begins with `ValueError`. It complains about a text where a number should be.

**Answer:** `three`

### 5. Correct the setting in `/etc/moorings/moorings.env` to `3`, and start the application

The settings stand in a file of their own, not in the program. That is good: you can repair it without touching the code. The program reads the file when it starts.

```
sudo sed -i 's/^DB_POOL=.*/DB_POOL=3/' /etc/moorings/moorings.env
sudo systemctl start moorings
```

## Without the web server

### 6. Talk to the application **directly**, without nginx: `curl -I http://127.0.0.1:8001/`. What does it call itself in the header `Server`?

Leave out nginx, and speak to the application yourself. This is the quickest way to find out on which side a problem lies. From outside you never see this program, because nginx answers in its own name.

- It is http here, not https. The encryption ends at nginx.
- `curl -I http://127.0.0.1:8001/`

**Answer:** `gunicorn`

### 7. Ask the application directly for `/static/app.css`. Which status do you get?

Each server has its own job. The application makes pages. It knows nothing about the files that nginx gives out from the disk.

- `curl -I http://127.0.0.1:8001/static/app.css`

**Answer:** `404`

### 8. Try the same port from outside: `http://10.20.4.20:8001/`. curl cannot connect. Which setting in `moorings.env` decides this?

Would it not be easier for visitors to speak to the application directly? It would, also for bad visitors. All rules of nginx would be gone. So the program listens only on the inner address.

- Try it: `curl http://10.20.4.20:8001/`
- Then `sudo cat /etc/moorings/moorings.env`. One line contains only an address.

**Answer:** `BIND`

## When it falls

### 9. Programs crash. Kill the application with `sudo pkill -9 gunicorn`, and see in the journal that systemd starts it again

A program can crash at three in the morning. The unit has the line `Restart=on-failure`, so nobody has to get up. Test it. You should know that it works before you need it.

```
sudo pkill -9 gunicorn
sleep 1
journalctl -u moorings -n 8 --no-pager
```

### 10. One question is left: why was it off after last night's restart of web01? Repair that, too

The wrong setting was only one of two problems. After the restart of web01, nobody even tried to start the application. There is a switch for this.

```
sudo systemctl enable moorings
```

## Too slow

### 11. The page `/report` collects numbers for more than a minute. nginx does not wait so long. Which status does it give?

Lily needs the report of the year. The application is running and works hard, but it needs 75 seconds. In this lab the time passes quickly for you. nginx still counts it.

- `curl -I https://moorings.harbourline.lab/report`
- It is not 502 this time, because somebody is at home.

**Answer:** `504`

### 12. Give this one page more time: `120s` in a `location` of its own. Reload nginx, and get the report

One page may take longer, all others may not. So you write a `location` for this one address. It needs its own `proxy_pass`, because settings of another location do not count here.

```
sudo sed -i 's#^    location / {#    location = /report {\n        proxy_pass http://moorings_app;\n        proxy_set_header Host $host;\n        proxy_read_timeout 120s;\n    }\n\n    location / {#' /etc/nginx/sites-available/moorings
sudo nginx -t && sudo systemctl reload nginx
curl -I https://moorings.harbourline.lab/report
```

### 13. Visitors should never see a naked 502 again. Let nginx show `/srv/www/moorings/sorry.html` when the application is down, and prove it

One day the application will be down again. Then the visitors should see a page that calms them. The file is ready, nginx only has to use it. To prove it, you have to stop the application for a moment.

```
sudo sed -i 's#^    location = /about.html {#    error_page 502 503 504 /sorry.html;\n    location = /sorry.html {\n        root /srv/www/moorings;\n        internal;\n    }\n\n    location = /about.html {#' /etc/nginx/sites-available/moorings
sudo nginx -t && sudo systemctl reload nginx
sudo systemctl stop moorings
curl -i https://moorings.harbourline.lab/
```

### 14. Leave everything running: the start page answers with 200

You switched the portal off for a test. Never forget the last step. Many failures are longer than necessary, because somebody forgot to switch something on again.

```
sudo systemctl start moorings
curl -I https://moorings.harbourline.lab/
```
