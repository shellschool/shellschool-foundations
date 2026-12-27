# Fine, or almost
## ok > The five classes
Every line in the panel Network has a status. Two hundred and something means that it worked. Get used to looking at this column first, before you read the page itself.
? Press F12, and then click `/rota` on the start page.
? The number stands in the column `Status`.
? It is **200**, which means OK.
~ ans 301: That belongs to `/old-rota`. Open `/rota`.
~ ans 304: This number can appear when you reload. Then it means that the stored copy is still good. What came the first time?
## moved > Codes that send you away
The first answer has no page. It only says: go there. The browser obeys without asking you, so you hardly notice it. The DevTools show both requests.
? Click `/old-rota` on the start page, and then the first line in the list.
? The number is 301. Look at the response headers. One of them has the new address as its value.
? The header is called **Location**, and its value is `/rota`.
~ ans /rota: That is the value. What is the name of the header?
~ ans 301: That is the status. The new address stands in a header.
## none > Codes that say yes
The button prints the rota, and the server has nothing to show you. There is a status for that. The browser stays on the page where you are.
? Look at the last line in the panel Network.
? The status begins with 2, so it worked.
? It is **204** No Content.
~ ans 200: 200 would bring a new page, even an empty one. Look at the list again.
# Who are you?
## sign > Codes that say: your turn
The status 401 always comes with a header that explains how to sign in. Here it asks for the method `Basic`, a name and a password. The word `realm` says for what.
? `curl -i https://desk.harbourline.lab/inbox`
? Look for a header with the word `Basic` in its value.
? The header is **WWW-Authenticate**.
~ ans authorization: That is the header with which **you** answer. The question of the server has another name.
~ ans Basic: That is the value, the way to sign in. What is the name of the header?
## inbox > Codes that say: your turn
Now give the server what it asks for. In the browser a small window appears. With curl you use `-u`. Name and password then travel with every request, in the header `Authorization`.
? Your name is `mira`, the password is in the message of Lena.
? The password is `Lantern-Quay-7`. Capital letters count.
? `curl -u mira:Lantern-Quay-7 https://desk.harbourline.lab/inbox`
! curl -u mira:Lantern-Quay-7 https://desk.harbourline.lab/inbox
~ if sentLike(/^curl \w+ \S+\/inbox 401/): Still 401. Write name and password with a colon and no space: `-u mira:Lantern-Quay-7`.
~ prog curl
## wages > Codes that say: your turn
Signing in answers the question **who** you are. It does not answer **what you may do**. Only team leads may see the wages, and mira is not one of them.
? The same command as before, with `/wages`.
? Add `-i`, and read the first line.
? The status is **403** Forbidden. Another try with the same name would not help.
~ ans 401: You are not signed in. Use `-u mira:Lantern-Quay-7`.
~ ans 404: The page exists, and the server says so. Look at the first line again.
## gone > Codes that say: your turn
404 leaves it open: perhaps there was something here, perhaps it comes back. There is a stricter code for things that were removed on purpose. Search engines then forget the address much faster.
? Ask for both: `/summer-party-2019`, and something like `/nothing-here`.
? `curl -i https://desk.harbourline.lab/summer-party-2019`
? The party has **410** Gone, the other one 404 Not Found.
~ ans 404: That is the ordinary one for unknown addresses. What do you get for the photos of the party?
## note > Codes that say yes
When something new comes into being, a good server says 201 and gives you the address of the new thing in `Location`. This is a form field, so `-d` is right.
? curl sends a form with `-d 'name=value'`. The field is called `text`.
? Add `-i`, so that you see the status and the address of your note.
? `curl -i -d 'text=Buy coffee' https://desk.harbourline.lab/notes`
! curl -i -d 'text=Buy coffee' https://desk.harbourline.lab/notes
~ if sentLike(/ POST \S+\/notes 422/): 422: the server found no field `text`. Write `-d 'text=...'`.
~ if sentLike(/ GET \S+\/notes 405/): You sent GET. With `-d`, curl switches to POST.
~ prog curl
# Somebody else's fault
## crash > Finding the cause in the logs
A visitor should see only a short text. The people who run the server need more, so the program writes the reason into the error log. Lena cannot do anything about this one. A programmer can, if you tell them the line.
? Open the page once, if you like. Then read the error log.
? `cat /var/log/nginx/desk.error.log`. Look for `report`.
? A division by zero in `report.py`, line **88**: there were no ships in November.
~ ans 500: That is the status. The log says exactly where it happened.
## tides > Codes that say: our fault
The staff desk does not know the tides. It asks the tide office, and passes the answer on. Today it got rubbish. For this case there is a status of its own, so that nobody searches in the wrong place.
? Begins with 5. Ask for the page with `curl -i`.
? Not 500: this server is healthy. It is the one behind it that fails.
? The status is **502** Bad Gateway.
~ ans 500: That would be a crash in the staff desk itself. Ask for `/tides` and read the first line.
~ ans 504: 504 is the brother of this code: no answer in time. Here an answer came, but a bad one.
## stock > Codes that say: our fault
A server under repair says 503. If it is polite, it says how long. A good program waits this time and then tries again. A bad one asks ten times a second and makes it worse.
? `curl -I https://desk.harbourline.lab/stock`
? The header is `retry-after`. The number goes down while you wait.
? At the first time it says **120**, which is two minutes.
~ ans 503: That is the status. The number of seconds stands in the header `Retry-After`.
## many > Codes that say: your turn
Many servers count how often you ask. This is called **rate limiting**. It protects against guessing, for example against somebody who tries thousands of passwords. Reach the limit here, on purpose.
? The limit is five questions in one minute.
? Arrow up and Enter, six times. Or let a loop do it.
? `for i in 1 2 3 4 5 6; do curl -s -o /dev/null -w '%{http_code}\n' 'https://desk.harbourline.lab/lookup?name=Lena'; done`
! for i in 1 2 3 4 5 6; do curl -s -o /dev/null -w '%{http_code}\n' 'https://desk.harbourline.lab/lookup?name=Lena'; done
~ if sentLike(/\/lookup\S* 200/): That was fine. Now again and again, quickly.
~ if sentLike(/\/lookup 400/): The question needs a name: `/lookup?name=Lena`, in quotes.
# The big picture
## fives > Finding the cause in the logs
One number says more than ten complaints. In this log format, the status is the ninth field of a line, if you cut at the spaces. `awk` is good at that.
? `awk '{print $9}' /var/log/nginx/desk.access.log | sort | uniq -c` counts every status.
? Add the numbers for 500, 502 and 503, or let awk choose: `$9 ~ /^5/`.
? `awk '$9 ~ /^5/' /var/log/nginx/desk.access.log | wc -l` gives **8**.
~ ans 3: There are three kinds: 500, 502 and 503. Add up all their lines.
~ ans 14: That is too many. Did you also count the 4xx? These are mistakes of the client.
