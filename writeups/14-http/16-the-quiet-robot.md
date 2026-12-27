# Case file: the quiet robot

Yesterday night a search robot visited the shop, very politely, one page every few seconds. It was no search robot. Read the log, find out what it took, close the doors and write the report.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/14-http/16-the-quiet-robot) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A normal day?

### 1. How many requests are in `/var/log/nginx/shop.access.log.1`?

Begin with the size of the problem. This log is from yesterday, that is why its name ends with `.1`. Nobody reads so many lines one by one, so let the commands do the work.

- A command counts lines: `wc`.
- `wc -l /var/log/nginx/shop.access.log.1`

**Answer:** `1486`

### 2. In which hour came the most requests?

A shop has a rhythm: busy in the afternoon, quiet at night. If you count the lines of each hour, something that does not fit stands out at once. The hour is the second piece, if you cut at the colons.

- `cut -d: -f2` takes the hour out of each line.
- `cut -d: -f2 /var/log/nginx/shop.access.log.1 | sort | uniq -c`

**Answer:** `02`

### 3. Which address made the most requests on this day?

Who was awake at two o'clock? Count the addresses. Be careful with the result: the visitor with many requests is not always a bad one. The one in second place, for example, belongs to our own monitoring.

- The address is the first field: `awk '{print $1}'`.
- Then `sort | uniq -c | sort -rn | head`.

**Answer:** `203.0.113.66`

## Who are you?

### 4. What does this visitor call itself?

Look at the lines of this visitor. Every program introduces itself in the last field. Martin saw this name, and he was satisfied. You will be more careful.

- `grep '^203.0.113.66 ' /var/log/nginx/shop.access.log.1 | head`
- The last text in quotes is the `User-Agent`.

**Answer:** `FindBot`

### 5. A second address uses the same name. Which one?

If FindBot is a real search engine, then the real one was perhaps here as well. Search for the name instead of the address, and see who uses it.

- `grep FindBot /var/log/nginx/shop.access.log.1`, and then only the first field.
- `grep FindBot /var/log/nginx/shop.access.log.1 | awk '{print $1}' | sort | uniq -c`

**Answer:** `198.51.100.7`

### 6. A real search robot asks for one certain file first. What is the path of this file?

Compare how the two behave. The polite one begins with a file in which a website writes down what robots should leave alone. The other one never asked for it.

- `grep '^198.51.100.7 ' /var/log/nginx/shop.access.log.1 | head -3`
- The path is the seventh field.

**Answer:** `/robots.txt`

### 7. Ask DNS for the name behind each of the two addresses. What is the name of the genuine one?

Anybody can write a name into a header. But only the owner of an address can give it a name in DNS. Ask for both of them. One has a name of the search engine, and the other one has none at all.

- The command `host` accepts an address.
- `host 198.51.100.7` and `host 203.0.113.66`

**Answer:** `crawl-7.search.example`

## What did it do?

### 8. The false robot is as regular as a clock. How many seconds are between two of its requests?

People read a page, click, wait, go back. Look at the times of the false robot. It wanted to stay unnoticed, so it was slow. But it was slow in a way in which no person is.

- `grep '^203.0.113.66 ' /var/log/nginx/shop.access.log.1 | head`
- Compare the seconds: 04, 11, 18, 25.

**Answer:** `7`

### 9. It tried many order numbers. For how many orders did it really get the page?

It asked for one order number after the other. Most of them do not exist, and give a 404. Count only those with the status 200. Each of them is a page with the name and the address of a customer.

- You need two conditions: field 7 begins with `/orders/`, and field 9 is 200.
- `grep '^203.0.113.66 ' /var/log/nginx/shop.access.log.1 | awk '$7 ~ /^\/orders\// && $9 == 200' | wc -l`

**Answer:** `40`

### 10. See with your own eyes how that was possible: open one of these orders in the live shop, without signing in

Why did the shop show these pages at all? Try it yourself. You are not signed in, you have no cookie, and you know nothing but a number. This is your own shop, and the ticket asks you to look.

```
curl https://shop.harbourline.lab/orders/7007
```

### 11. Then it tried to sign in. How often did it fail?

After the orders it turned to the accounts. A wrong password is answered with 401. This is a program with a long list of names and passwords, probably stolen from another site.

- Look for `POST /login` with the status 401.
- `grep '^203.0.113.66 ' /var/log/nginx/shop.access.log.1 | grep 'POST /login' | awk '$9 == 401' | wc -l`

**Answer:** `187`

### 12. And at what time did it succeed?

The last try got another answer: 303, on the way to the account. So one password on the list was right. The time is important for the report, because the customer will ask what happened after it.

- The same lines, but with the status 303.
- `grep '^203.0.113.66 ' /var/log/nginx/shop.access.log.1 | grep 'POST /login' | grep ' 303 '`

**Answer:** `02:52:40`

## Close the doors

### 13. First aid: block the address in `/etc/nginx/sites-available/shop`, and reload nginx

Stop this visitor now. It is only first aid, because tomorrow he can come from somewhere else. The line goes into the block `server` for port 443, before the first `location`.

```
sudo sed -i 's/^ *listen 443 ssl;/&\n    deny 203.0.113.66;/' /etc/nginx/sites-available/shop
sudo nginx -t && sudo systemctl reload nginx
```

### 14. The next one comes from another address. Allow only 5 sign-ins in a minute for each address, and prove it: ask for `/login` until you get a **429**

Now something that also works against the next one. nginx counts the sign-ins of each address. Think about the speed of our visitor before you choose the number: one try every 7 seconds.

```
sudo sed -i -e '1i limit_req_zone $binary_remote_addr zone=login:10m rate=5r/m;' -e 's#location = /login {#&\n        limit_req zone=login burst=5 nodelay;\n        limit_req_status 429;#' /etc/nginx/sites-available/shop
sudo nginx -t && sudo systemctl reload nginx
for i in {1..10}; do curl -s -o /dev/null -w '%{http_code}\n' https://shop.harbourline.lab/login; done
```

## Tell the others

### 15. Fill in the **Incident Report**

Without a report, your work is lost tomorrow. Open the app Incident Report. Everything that it asks for is in the log, or you have seen it yourself. If a field turns red, it tells you where to look again.

- 203.0.113.66, the search robot FindBot, no name of search.example and no robots.txt, 40, the shop does not check the owner, 02:52:40, the body is not logged, and at the end: repair, reset, inform.
