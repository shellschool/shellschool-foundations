# A number on the phone
## number > One number for every program
A customer calls: the page with the prices is broken, and it shows a number. The number is not for him, it is for you. The same number stands in the log, next to the reason.
? Ask for the page yourself: `curl -s https://moorings.harbourline.lab/prices`. Copy the number.
? `journalctl -u moorings-1 -u moorings-2 | grep THE-NUMBER`
? One line says that the relation (that means: the table) **price_list** does not exist.
~ ans prices: That is the page. Which table did it want to read? Look at the line with `relation`.
~ prog journalctl
## level > Levels
Without a number, you want to see the errors first. Each line has a level, and the journal can filter by it.
? The option is `-p`, for priority.
? `journalctl -u moorings-1 -u moorings-2 -p err`
! journalctl -u moorings-1 -u moorings-2 -p err --no-pager
~ prog journalctl
# One number for all
## pass > One number for every program
The number of Moorings is known only to Moorings. nginx stands in front, so nginx should give the number, and hand it on. Moorings takes the number if it finds one in the request.
? The line belongs to the other `proxy_set_header` lines in `location /`.
? `proxy_set_header X-Request-ID $request_id;`, then `sudo nginx -t`, reload, and ask for `/debug/request`.
! sudo sed -i 's#^        proxy_set_header X-Forwarded-Proto $scheme;#&\n        proxy_set_header X-Request-ID $request_id;#' /etc/nginx/sites-available/moorings
! sudo nginx -t && sudo systemctl reload nginx
! curl -s https://moorings.harbourline.lab/debug/request
~ if nginx-test == bad: `sudo nginx -t` found a mistake, and it names the line.
~ if has(/etc/nginx/sites-available/moorings, /X-Request-ID/i): The line is there. Reload nginx, and ask for `/debug/request`.
~ prog nginx
## format > One number for every program
nginx hands the number on, but its own log does not show it yet. Give the log a new format. On this occasion you also add the time, because the normal format does not contain it.
? The lesson has a complete `log_format`. It stands above the blocks `server`, for example right after the first line.
? In the server block for 443, the line becomes `access_log /var/log/nginx/moorings.access.log timed;`
? Test, reload, make a request, and read the log with `sudo tail -2`.
! sudo sed -i "1a log_format timed '\$remote_addr [\$time_local] \"\$request\" \$status \$body_bytes_sent rt=\$request_time up=\$upstream_addr id=\$request_id';\n" /etc/nginx/sites-available/moorings
! sudo sed -i 's#moorings.access.log;#moorings.access.log timed;#' /etc/nginx/sites-available/moorings
! sudo nginx -t && sudo systemctl reload nginx
! curl -s 'https://moorings.harbourline.lab/track?ref=HB-26-0147' > /dev/null
! sudo tail -2 /var/log/nginx/moorings.access.log
~ if nginx-test == bad: `sudo nginx -t` found a mistake. `log_format` may not stand inside of `server`, and the text needs single quotes.
~ if has(/etc/nginx/sites-available/moorings, /log_format/) && !has(/etc/nginx/sites-available/moorings, /access_log\s+\S+\s+\w+;/): The format exists, but nobody uses it. Write its name at the end of the line `access_log`.
~ if has(/etc/nginx/sites-available/moorings, /log_format/) && !has(/etc/nginx/sites-available/moorings, /\$request_time/): Good. `$request_time` is still missing in the format.
~ if has(/etc/nginx/sites-available/moorings, /log_format/): Reload nginx, then make a request. The new format counts only for new lines.
~ prog nginx
## follow > One number for every program
Now play it through once. You see something strange in the log of nginx, and you want to know what the application did at this moment.
? `sudo tail -1 /var/log/nginx/moorings.access.log`. The number stands behind `id=`.
? `journalctl -u moorings-1 -u moorings-2 | grep THE-NUMBER`, with your number of 32 signs.
? If nothing comes, take a line that is not about a file below `/static/`. These never reach Moorings.
! journalctl -u moorings-1 -u moorings-2 --no-pager | grep $(sudo tail -1 /var/log/nginx/moorings.access.log | grep -o '[0-9a-f]\{32\}')
~ cmd /journalctl/: Send the journal through a pipe into `grep`, and give it the complete number.
# Let a program read
## json > Logs for programs
Reading line by line works for ten requests. For a day with thousands, let a program do it. Moorings can write each line as a JSON object.
? The setting is `LOG_FORMAT`.
? `sudo sed -i 's/^LOG_FORMAT=.*/LOG_FORMAT=json/' /etc/moorings/moorings.env`, then `sudo systemctl restart moorings-1 moorings-2`
? Then make a request, and look: `journalctl -u moorings-1 -u moorings-2 -n 2 -o cat`
! sudo sed -i 's/^LOG_FORMAT=.*/LOG_FORMAT=json/' /etc/moorings/moorings.env
! sudo systemctl restart moorings-1 moorings-2
! curl -s https://moorings.harbourline.lab/ > /dev/null
! journalctl -u moorings-1 -u moorings-2 -n 2 -o cat --no-pager
~ if has(/etc/moorings/moorings.env, /^LOG_FORMAT=json/m) && !runs(LOG_FORMAT == json): The file is right. Restart both copies.
~ if runs(LOG_FORMAT == json): It is running. Now make a request.
~ prog systemctl
## bad > Logs for programs
Now the question of Tyler: what was wrong yesterday? The file has 520 lines. You are looking for answers with a status of 500 or more. Those are the ones where the server was at fault.
? `select` keeps only the lines that fit.
? `jq -r 'select(.status >= 500) | .status' /var/log/moorings/yesterday.json | wc -l`
? There were **9**.
~ ans 520: That is the number of all lines. Keep only those with a status of 500 or more.
~ prog jq
## noon > Logs for programs
Nine errors in a day could be bad luck. Nine errors within one minute have a common cause. So always look at the time as well.
? The field is called `time`.
? `jq -r 'select(.status >= 500) | .time + " " + .path' /var/log/moorings/yesterday.json`
? All of them happened at **12:40**. The status was 503: the database did not answer.
~ prog jq
## slow > Logs for programs
And which page was the slowest? For this question `jq` has to compare all lines with each other. So it must read them into one list first.
? The option for this is `-s`.
? `jq -rs 'max_by(.ms) | .path' /var/log/moorings/yesterday.json`
? It is **/report**, with almost a minute. You know the cure from the lab about queues.
~ ans /bookings: More than two seconds are slow, but there is something worse.
~ prog jq
## guess > What must not be in a log
Not every problem shows up as a 500. 401 means that somebody was not let in. Once is a typing mistake. Twenty times from the same address is something else.
? Count the addresses: `... | sort | uniq -c | sort -rn`
? `jq -r 'select(.status == 401) | .client' /var/log/moorings/yesterday.json | sort | uniq -c`
? It is **203.0.113.77**, with 22 attempts in less than a minute.
~ ans 198.51.100.14: This one failed only once. Count them.
~ prog jq
## secret > What must not be in a log
That single other 401 is interesting, too. Look at the complete line. A customer has sent his key in the wrong place, and now everybody who may read this log knows it.
? `jq -c 'select(.status == 401 and .client == "198.51.100.14")' /var/log/moorings/yesterday.json`
? Or search for the beginning of such keys: `grep mk_ /var/log/moorings/yesterday.json`
? The key is **mk_tea_51bd60**. Northwind Tea needs a new one.
~ prog grep
# How are you?
## alive > Alive or ready?
A load balancer does not read logs. It asks a page, every few seconds, whether this copy can work. Moorings has two such pages. Find out how they differ, by making the portal ill.
? `sudo systemctl stop postgresql`
? Then `curl -i https://moorings.harbourline.lab/healthz` and the same for `/readyz`.
? **/readyz** says 503, and names the database. `/healthz` says ok, because the process is alive.
~ ans /healthz: It says `ok`, whatever happens to the database. Look at the other one.
## ready > Alive or ready?
Repair it. A load balancer would now notice by itself that the copy can work again, and send visitors to it. No person has to do anything.
? The service is called `postgresql`.
? `sudo systemctl start postgresql`, then ask for `/readyz`.
! sudo systemctl start postgresql
! curl -i https://moorings.harbourline.lab/readyz
~ if active(postgresql): The database runs. Now ask for `/readyz`.
~ prog systemctl
