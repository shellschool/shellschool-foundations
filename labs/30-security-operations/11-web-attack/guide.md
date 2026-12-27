# A visitor at night
## peak > 1. Looking for doors
At night there are three or four requests per hour. Then suddenly more than two hundred. You do not need a rule for this, only the picture of a normal night, from lab 6.
? "Choose a time...", from 2026-11-16 to 2026-11-17.
? `index=web NOT src=10.20.4.5 | timechart span=1h count`, then look at the chart.
? The peak begins at **02:00**, with 221 requests.
~ ans 14:00: By day many customers come, that is normal. Look at the night.
~ ans 03:00: That is still him. Where does it begin?
## who > A line of the access log
One single address makes the whole peak. That is good for you: with this address you can follow him through all logs.
? Click on the bar of this hour in the chart, and look at the events.
? On the left, click on the field `src`.
? **203.0.113.180**
~ ans 10.20.4.5: That is the monitor. Leave it out with `NOT src=10.20.4.5`.
## tool > A line of the access log
He does not even hide. The name of the tool is a gift: you will need it at the end, when the address changes.
? Every request has a field about the program of the visitor.
? `src=203.0.113.180`, field `useragent`.
? **dirsweep/1.4**, a program that tries a list of paths.
~ ans Tidebrowser: That is the browser of the customers. Look only at this address.
## found > 1. Looking for doors
404 means "there is nothing here". 403 means "there is something, but not for you". For somebody who looks for doors, this difference is worth a lot. A page that must stay secret should answer 404.
? Only this address, and everything that is not 404.
? `src=203.0.113.180 NOT status=404`, before 03:05, or shorter: `status=403`.
? The path is **/backup/**.
~ ans /track: That one everybody may open. Which path was forbidden, status 403?
# The door
## quote > 2. SQL injection
One small sign, and the page falls over. For him that is the best news of the night: what he types reaches the database without a check.
? Look at the requests of this address after 03:05:00.
? `%27` is the single quote. The first of them is `/track?ref=HL-7701%27`.
? The server answered **500**: an error inside the server.
~ ans 200: That is the next one, with two quotes. Look at the very first one, 03:05:02.
~ ans 404: That was before, when he was looking for paths. Look at `/track`.
## size > Did it work?
Status 200 alone proves nothing. But a page that is 84 times as large as usual has brought something that was not meant for him.
? Only `/track` from this address, sorted by size.
? `src=203.0.113.180 uri_path=/track | sort -bytes | table _time status bytes`
? The largest answer had **286412** bytes, at 03:18:26.
~ ans 9817: That was the list of tables, a minute earlier. There is a larger one.
~ ans 3391: That is a normal answer. Sort by `bytes`, largest first.
## table > Signs in a web address
In the encoded form you see only per cent signs. Decoded, it is a clear sentence: give me name, email and phone of all customers.
? `eval` has a function for it: `urldecode(uri)`.
? `src=203.0.113.180 bytes>200000 | eval u=urldecode(uri) | table u`
? `... UNION SELECT name,email,phone,4,5,6 FROM customers`: the table is **customers**.
~ ans information_schema.tables: That was the step before: there he read the names of all tables.
~ ans tables: That attempt gave an error, 500. Look at the largest answer.
## others > Did it work?
Say also what did **not** work. It saves others a lot of work, and it shows that you have looked at everything.
? Both pages in one search, with brackets around the OR.
? `src=203.0.113.180 (uri_path=/download OR uri_path=/login)`, then look at the field `status`.
? Only 400, 401 and 404. Below 400: **0**.
~ ans 65: That is the number of attempts. How many had a status below 400?
## again > The second address
He has not come back to search. He has come back to fetch, one single request. If you search only for the first address, you miss it.
? What stayed the same? The tool.
? `index=web useragent=dirsweep* NOT src=203.0.113.180`, last 7 days.
? At 06:10:44 it came from **198.51.100.77**.
~ ans 203.0.113.180: That is the first one. Leave it out with NOT.
# After it
## term > What next?
Watchroom keeps seven days. In four days these lines are gone, and lawyers work slowly. So the evidence gets its own file, now.
? The tool stands in each of the lines. `grep` finds them.
? `grep dirsweep ~/case/access.log > ~/case/evidence.log`, then count with `wc -l`.
! grep dirsweep ~/case/access.log > ~/case/evidence.log
! wc -l ~/case/evidence.log
~ cmd /grep 203\.0\.113\.180/: This misses the visit at 06:10. Search for the name of the tool instead.
~ cmd /grep .*evidence\.log.*evidence/: Do not read and write the same file. Source: `access.log`, target: `evidence.log`.
~ prog grep
## sev > Did it work?
The rule cannot know whether it worked, so it always says medium. You know it. This is the value of a person in this chain.
? Open A-2301 on the page Alerts, and change its severity.
? The attack worked, and customer data is out: Critical.
? Then "Put into a case...", "A new case".
~ if al.A-2301.sev == high: The data of all customers was read, by a stranger, twice. That is more than high.
~ if al.A-2301.status == closed: Not so fast. Open it again: this one is not like the ones of every week.
## block > What next?
It takes him five minutes to get a new address. But these five minutes are Lily's. A block buys time, nothing more.
? "Respond..." in the alert or in the case.
? "Block an address or a domain", `203.0.113.180`.
? The same again for `198.51.100.77`.
~ if blocked.203.0.113.180: One of two. The second visit came from 198.51.100.77.
~ if blocked.198.51.100.77: One of two. The first visit came from 203.0.113.180.
## lily > What next?
You are the only one who has seen everything. Lily must be able to start in the next minute, and Mary must be able to answer questions. Give both what they need, and say what you do not know.
? The mail appears after the first block.
? Which of the answers names page, parameter, time and what was taken?
? "Page, parameter, time, what was taken, what is not known".
~ if mail.lily.reply == vague: Would you know what to repair now? Answer again.
~ if mail.lily.reply == all: That moves the work, it does not do it. Answer again.
