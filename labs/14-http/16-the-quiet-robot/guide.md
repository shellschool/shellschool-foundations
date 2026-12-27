# A normal day?
## lines > One line, one request
Begin with the size of the problem. This log is from yesterday, that is why its name ends with `.1`. Nobody reads so many lines one by one, so let the commands do the work.
? A command counts lines: `wc`.
? `wc -l /var/log/nginx/shop.access.log.1`
? There are **1486** requests.
~ cmd /wc .*shop\.access\.log$/: This is the log of today. The one from yesterday ends with `.1`.
~ prog wc
## hour > Questions and commands
A shop has a rhythm: busy in the afternoon, quiet at night. If you count the lines of each hour, something that does not fit stands out at once. The hour is the second piece, if you cut at the colons.
? `cut -d: -f2` takes the hour out of each line.
? `cut -d: -f2 /var/log/nginx/shop.access.log.1 | sort | uniq -c`
? In the hour **02**, there are 422 requests. No other hour has even 100.
~ ans 422: That is the number of requests. In which hour was it?
~ ans 16: This is the busiest hour of the day. But look at the night.
## top > Questions and commands
Who was awake at two o'clock? Count the addresses. Be careful with the result: the visitor with many requests is not always a bad one. The one in second place, for example, belongs to our own monitoring.
? The address is the first field: `awk '{print $1}'`.
? Then `sort | uniq -c | sort -rn | head`.
? The largest number, 410, belongs to **203.0.113.66**.
~ ans 10.20.4.5: That is the monitor. It asks every five minutes if the shop is alive. Somebody has more.
# Who are you?
## claim > One line, one request
Look at the lines of this visitor. Every program introduces itself in the last field. Marble saw this name, and he was satisfied. You will be more careful.
? `grep '^203.0.113.66 ' /var/log/nginx/shop.access.log.1 | head`
? The last text in quotes is the `User-Agent`.
? It calls itself **FindBot**, the robot of a search engine.
~ ans Mozilla: Those are browsers of people. Choose only the lines of 203.0.113.66.
~ prog grep
## twin > Good robots and bad ones
If FindBot is a real search engine, then the real one was perhaps here as well. Search for the name instead of the address, and see who uses it.
? `grep FindBot /var/log/nginx/shop.access.log.1`, and then only the first field.
? `grep FindBot /var/log/nginx/shop.access.log.1 | awk '{print $1}' | sort | uniq -c`
? The other address is **198.51.100.7**, with only 16 requests.
~ ans 203.0.113.66: That one you know. There is another line in the result.
## polite > Good robots and bad ones
Compare how the two behave. The polite one begins with a file in which a website writes down what robots should leave alone. The other one never asked for it.
? `grep '^198.51.100.7 ' /var/log/nginx/shop.access.log.1 | head -3`
? The path is the seventh field.
? It is **/robots.txt**.
~ ans /: That is its second request. What did it ask for before?
## ptr > Good robots and bad ones
Anybody can write a name into a header. But only the owner of an address can give it a name in DNS. Ask for both of them. One has a name of the search engine, and the other one has none at all.
? The command `host` accepts an address.
? `host 198.51.100.7` and `host 203.0.113.66`
? The genuine one is **crawl-7.search.example**.
~ ans search.example: That is the domain. What is the full name of this computer?
~ prog host
# What did it do?
## pace > Traces in a log
People read a page, click, wait, go back. Look at the times of the false robot. It wanted to stay unnoticed, so it was slow. But it was slow in a way in which no person is.
? `grep '^203.0.113.66 ' /var/log/nginx/shop.access.log.1 | head`
? Compare the seconds: 04, 11, 18, 25.
? There are exactly **7** seconds between them, all the time.
## orders > Traces in a log
It asked for one order number after the other. Most of them do not exist, and give a 404. Count only those with the status 200. Each of them is a page with the name and the address of a customer.
? You need two conditions: field 7 begins with `/orders/`, and field 9 is 200.
? `grep '^203.0.113.66 ' /var/log/nginx/shop.access.log.1 | awk '$7 ~ /^\/orders\// && $9 == 200' | wc -l`
? It got **40** orders.
~ ans 160: That is how many numbers it tried. How many were answered with 200?
~ ans 120: Those are the ones with 404. How many had 200?
## hole > Traces in a log
Why did the shop show these pages at all? Try it yourself. You are not signed in, you have no cookie, and you know nothing but a number. This is your own shop, and the ticket asks you to look.
? Take one of the numbers that worked, such as 7007.
? `curl https://shop.harbourline.lab/orders/7007`
! curl https://shop.harbourline.lab/orders/7007
~ if sentLike(/ GET https:\/\/shop\S+\/orders\/\S+ 404/): This number does not exist. The good ones are 7001 to 7040.
~ prog curl
## guess > Traces in a log
After the orders it turned to the accounts. A wrong password is answered with 401. This is a program with a long list of names and passwords, probably stolen from another site.
? Look for `POST /login` with the status 401.
? `grep '^203.0.113.66 ' /var/log/nginx/shop.access.log.1 | grep 'POST /login' | awk '$9 == 401' | wc -l`
? It failed **187** times.
~ ans 188: One of them was not a failure. Look at the status.
## inside > Traces in a log
The last try got another answer: 303, on the way to the account. So one password on the list was right. The time is important for the report, because the customer will ask what happened after it.
? The same lines, but with the status 303.
? `grep '^203.0.113.66 ' /var/log/nginx/shop.access.log.1 | grep 'POST /login' | grep ' 303 '`
? It happened at **02:52:40**.
~ ans 02:52:47: That is the next request, when it opened the account. When was the sign-in?
~ ans 02:52:33: This one still failed with 401. The next one worked.
# Close the doors
## block > First aid with nginx
Stop this visitor now. It is only first aid, because tomorrow he can come from somewhere else. The line goes into the block `server` for port 443, before the first `location`.
? `sudo nano /etc/nginx/sites-available/shop`
? `deny 203.0.113.66;`, then `sudo nginx -t` and `sudo systemctl reload nginx`.
! sudo sed -i 's/^ *listen 443 ssl;/&\n    deny 203.0.113.66;/' /etc/nginx/sites-available/shop
! sudo nginx -t && sudo systemctl reload nginx
~ if has(/etc/nginx/sites-available/shop, /deny\s+198\.51\.100\.7/): This is the genuine search robot. Block the other address, or nobody will find the shop any more.
~ if has(/etc/nginx/sites-available/shop, /deny\s+203\.0\.113/): The line is there. Now run `sudo nginx -t` and reload nginx.
~ prog nginx
## slow > First aid with nginx
Now something that also works against the next one. nginx counts the sign-ins of each address. Think about the speed of our visitor before you choose the number: one try every 7 seconds.
? `limit_req_zone $binary_remote_addr zone=login:10m rate=5r/m;` goes to the very top of the file, outside of `server`.
? Into `location = /login`: `limit_req zone=login burst=5 nodelay;` and `limit_req_status 429;`. Then test and reload.
? Then ask ten times: `for i in {1..10}; do curl -s -o /dev/null -w '%{http_code}\n' https://shop.harbourline.lab/login; done`
! sudo sed -i -e '1i limit_req_zone $binary_remote_addr zone=login:10m rate=5r/m;' -e 's#location = /login {#&\n        limit_req zone=login burst=5 nodelay;\n        limit_req_status 429;#' /etc/nginx/sites-available/shop
! sudo nginx -t && sudo systemctl reload nginx
! for i in {1..10}; do curl -s -o /dev/null -w '%{http_code}\n' https://shop.harbourline.lab/login; done
~ if rawLike(/ \/login [\s\S]*=>\nHTTP\/\S+ 503/): The limit works, but it answers 503. Add `limit_req_status 429;`.
~ if nginx-test == bad: Read the message of `nginx -t`. `limit_req_zone` must stand outside of `server`, and both lines must use the same name for the zone.
~ if has(/etc/nginx/sites-available/shop, /^\s*limit_req\s+zone=/m): The lines are in the file. Reload nginx, and then ask for `/login` ten times in a row.
~ prog nginx
# Tell the others
## rep > What really has to be repaired
Without a report, your work is lost tomorrow. Open the app Incident Report. Everything that it asks for is in the log, or you have seen it yourself. If a field turns red, it tells you where to look again.
? The icon `Incident Report` is on the desktop.
? The address, the number of orders and the time are answers that you have already given.
? 203.0.113.66, the search robot FindBot, no name of search.example and no robots.txt, 40, the shop does not check the owner, 02:52:40, the body is not logged, and at the end: repair, reset, inform.
~ if app(report): Fill in every field, and press `Submit report`. Wrong fields get a hint.
