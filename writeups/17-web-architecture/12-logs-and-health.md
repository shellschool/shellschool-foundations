# Logs, metrics and health checks

A customer reads you a number over the phone, and you find his request among thousands. Give every request one number for all logs, let a program read them, and teach the portal to say honestly whether it is well.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/17-web-architecture/12-logs-and-health) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A number on the phone

### 1. Ask for `/prices`. The error page shows a number. Find this number in the journal of `moorings-1` or `moorings-2`. Which table is missing?

A customer calls: the page with the prices is broken, and it shows a number. The number is not for him, it is for you. The same number stands in the log, next to the reason.

- Ask for the page yourself: `curl -s https://moorings.harbourline.lab/prices`. Copy the number.
- `journalctl -u moorings-1 -u moorings-2 | grep THE-NUMBER`

**Answer:** `price_list`

### 2. Most lines say that all is well. Let the journal show **only errors** of both copies

Without a number, you want to see the errors first. Each line has a level, and the journal can filter by it.

```
journalctl -u moorings-1 -u moorings-2 -p err --no-pager
```

## One number for all

### 3. nginx and Moorings have no common number yet. Let nginx pass on its own number: the header `X-Request-ID` with `$request_id`. Check it with `/debug/request`

The number of Moorings is known only to Moorings. nginx stands in front, so nginx should give the number, and hand it on. Moorings takes the number if it finds one in the request.

```
sudo sed -i 's#^        proxy_set_header X-Forwarded-Proto $scheme;#&\n        proxy_set_header X-Request-ID $request_id;#' /etc/nginx/sites-available/moorings
sudo nginx -t && sudo systemctl reload nginx
curl -s https://moorings.harbourline.lab/debug/request
```

### 4. Now let nginx write this number into its log, together with `$request_time`

nginx hands the number on, but its own log does not show it yet. Give the log a new format. On this occasion you also add the time, because the normal format does not contain it.

```
sudo sed -i "1a log_format timed '\$remote_addr [\$time_local] \"\$request\" \$status \$body_bytes_sent rt=\$request_time up=\$upstream_addr id=\$request_id';\n" /etc/nginx/sites-available/moorings
sudo sed -i 's#moorings.access.log;#moorings.access.log timed;#' /etc/nginx/sites-available/moorings
sudo nginx -t && sudo systemctl reload nginx
curl -s 'https://moorings.harbourline.lab/track?ref=HB-26-0147' > /dev/null
sudo tail -2 /var/log/nginx/moorings.access.log
```

### 5. Follow one request: take its number from the log of nginx, and find the same request in the journal with `grep`

Now play it through once. You see something strange in the log of nginx, and you want to know what the application did at this moment.

```
journalctl -u moorings-1 -u moorings-2 --no-pager | grep $(sudo tail -1 /var/log/nginx/moorings.access.log | grep -o '[0-9a-f]\{32\}')
```

## Let a program read

### 6. Text is for people, JSON is for programs. Switch `LOG_FORMAT` to `json` in both copies, and make a request

Reading line by line works for ten requests. For a day with thousands, let a program do it. Moorings can write each line as a JSON object.

```
sudo sed -i 's/^LOG_FORMAT=.*/LOG_FORMAT=json/' /etc/moorings/moorings.env
sudo systemctl restart moorings-1 moorings-2
curl -s https://moorings.harbourline.lab/ > /dev/null
journalctl -u moorings-1 -u moorings-2 -n 2 -o cat --no-pager
```

### 7. Yesterday's log is in this form already: `/var/log/moorings/yesterday.json`. How many requests ended with a status of 500 or more?

Now the question of Tyler: what was wrong yesterday? The file has 520 lines. You are looking for answers with a status of 500 or more. Those are the ones where the server was at fault.

- `select` keeps only the lines that fit.
- `jq -r 'select(.status >= 500) | .status' /var/log/moorings/yesterday.json | wc -l`

**Answer:** `9`

### 8. At what time did they happen? Give hours and minutes, in UTC

Nine errors in a day could be bad luck. Nine errors within one minute have a common cause. So always look at the time as well.

- The field is called `time`.
- `jq -r 'select(.status >= 500) | .time + " " + .path' /var/log/moorings/yesterday.json`

**Answer:** `12:40`

### 9. Which path was the slowest of the whole day?

And which page was the slowest? For this question `jq` has to compare all lines with each other. So it must read them into one list first.

- The option for this is `-s`.
- `jq -rs 'max_by(.ms) | .path' /var/log/moorings/yesterday.json`

**Answer:** `/report`

### 10. One address got the status 401 again and again. Which one?

Not every problem shows up as a 500. 401 means that somebody was not let in. Once is a typing mistake. Twenty times from the same address is something else.

- Count the addresses: `... | sort | uniq -c | sort -rn`
- `jq -r 'select(.status == 401) | .client' /var/log/moorings/yesterday.json | sort | uniq -c`

**Answer:** `203.0.113.77`

### 11. Somebody has sent a key in the address, and now it stands in the log. Which key?

That single other 401 is interesting, too. Look at the complete line. A customer has sent his key in the wrong place, and now everybody who may read this log knows it.

- `jq -c 'select(.status == 401 and .client == "198.51.100.14")' /var/log/moorings/yesterday.json`
- Or search for the beginning of such keys: `grep mk_ /var/log/moorings/yesterday.json`

**Answer:** `mk_tea_51bd60`

## How are you?

### 12. Moorings has two pages about its health, `/healthz` and `/readyz`. Stop the database, and ask for both. Which one says that something is wrong?

A load balancer does not read logs. It asks a page, every few seconds, whether this copy can work. Moorings has two such pages. Find out how they differ, by making the portal ill.

- `sudo systemctl stop postgresql`
- Then `curl -i https://moorings.harbourline.lab/healthz` and the same for `/readyz`.

**Answer:** `/readyz`

### 13. Start the database, and let `/readyz` tell you that all is well again

Repair it. A load balancer would now notice by itself that the copy can work again, and send visitors to it. No person has to do anything.

```
sudo systemctl start postgresql
curl -i https://moorings.harbourline.lab/readyz
```
