# Who is asking?
## seen > What gets lost on the way
The application cannot tell you how it feels, but this page comes close. It repeats the request exactly as it arrived behind nginx. Compare it with what you sent.
? `curl -s https://moorings.harbourline.lab/debug/request`
? Look into the part `headers`. The name that you typed is not there.
? The application sees **127.0.0.1:8001**. nginx wrote the address of its own connection into `Host`.
~ ans moorings.harbourline.lab: That is what you typed. What stands behind `Host` in the answer?
~ prog curl
## client > What gets lost on the way
Imagine that somebody tries passwords all night. You open the log of the application to find his address, and there is only this one, for everybody.
? It stands in the same answer.
? The line is called `client_address_in_the_log`.
? It says **127.0.0.1**. That is nginx, which speaks to the application from the same computer.
~ ans 10.20.4.20: That is where you are now, and what it should say. What does it really say?
## facts > What gets lost on the way
nginx knows all three facts. It only has to pass them on. Every reverse proxy in the world needs these lines, so you will meet them again and again.
? The lines are in the lesson. They belong into `location /`, below `proxy_pass`.
? `sudo nano /etc/nginx/sites-available/moorings`, then `sudo nginx -t` and `sudo systemctl reload nginx`.
? Then ask for `/debug/request` again. All three values must be right.
! sudo sed -i 's#^        proxy_pass http://127.0.0.1:8001;#&\n        proxy_set_header Host $host;\n        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n        proxy_set_header X-Forwarded-Proto $scheme;#' /etc/nginx/sites-available/moorings
! sudo nginx -t && sudo systemctl reload nginx
! curl -s https://moorings.harbourline.lab/debug/request
~ if nginx-test == bad: `sudo nginx -t` found a mistake, and it names the line. Is there a semicolon at each end?
~ if has(/etc/nginx/sites-available/moorings, /X-Forwarded-Proto/): Some lines are there. Test, reload, and ask for `/debug/request`. All three facts must be right: Host, client address and https.
~ prog nginx
# Three copies
## group > Sharing the work
Three copies are running, but two of them have nothing to do. Give the group a name, and send the requests to the name. From now on you can change the group without touching the rest.
? The `upstream` block stands at the top of the file, outside of `server`. The lesson has it.
? In `location /`, the line becomes `proxy_pass http://moorings_app;`. Test and reload.
? Then ask for some pages, until all three copies have answered. Wake shows which one it was.
! sudo sed -i '1a upstream moorings_app {\n    server 127.0.0.1:8001;\n    server 127.0.0.1:8002;\n    server 127.0.0.1:8003;\n}\n' /etc/nginx/sites-available/moorings
! sudo sed -i 's#proxy_pass http://127.0.0.1:8001;#proxy_pass http://moorings_app;#' /etc/nginx/sites-available/moorings
! sudo nginx -t && sudo systemctl reload nginx
! for i in 1 2 3; do curl -s https://moorings.harbourline.lab/debug/request | jq -r .answered_by; done
~ if nginx-test == bad: `sudo nginx -t` found a mistake. An `upstream` block may not stand inside of `server`.
~ if has(/etc/nginx/sites-available/moorings, /upstream/) && has(/etc/nginx/sites-available/moorings, /proxy_pass http:\/\/127/): The group exists, but nobody uses it. Change the line with `proxy_pass`.
~ if has(/etc/nginx/sites-available/moorings, /upstream/): Reload nginx, then ask at least three times.
~ prog nginx
## turns > Sharing the work
Round robin means: one after the other, like dealing cards. Count it yourself. A loop in the shell saves you from typing the same line six times.
? The lesson has the loop in step 5 of the walkthrough.
? `for i in 1 2 3 4 5 6; do curl -s https://moorings.harbourline.lab/debug/request | jq -r .answered_by; done`
? Six requests, three copies: each one gets **2**.
~ ans 6: Then nginx does not use the group yet. Look at the task before this one.
~ ans 3: That is the number of copies. How often does `moorings-1` appear in six lines?
## weight > Sharing the work
Computers are not always equal. A strong one can take more. `weight=2` means: two turns, while the others get one. So the first copy gets two of four requests.
? The word stands behind the address, before the semicolon.
? `server 127.0.0.1:8001 weight=2;`, then test, reload, and run the loop again.
! sudo sed -i 's#server 127.0.0.1:8001;#server 127.0.0.1:8001 weight=2;#' /etc/nginx/sites-available/moorings
! sudo nginx -t && sudo systemctl reload nginx
! for i in 1 2 3 4; do curl -s https://moorings.harbourline.lab/debug/request | jq -r .answered_by; done
~ if nginx-test == bad: `sudo nginx -t` found a mistake. No spaces around the `=`.
~ if has(/etc/nginx/sites-available/moorings, /weight=2/): The line is there. Test it, reload nginx, and send some requests.
~ prog nginx
# One falls out
## stop > When one copy fails
Now the test that counts. Switch off one of the three while visitors are coming. With one copy, this was a 502 for everybody.
? `sudo systemctl stop moorings-2`
? Then ask for the start page four or five times, and look at the status.
? `for i in 1 2 3 4 5; do curl -s -o /dev/null -w '%{http_code}\n' https://moorings.harbourline.lab/; done`
! sudo systemctl stop moorings-2
! for i in 1 2 3 4 5; do curl -s -o /dev/null -w '%{http_code}\n' https://moorings.harbourline.lab/; done
~ if !appup(moorings-2): It is off. Now send some requests, until it would have been its turn.
~ prog systemctl
## tries > When one copy fails
All answers were 200. But one visitor waited a little longer than the others, and nginx learned something from it. Afterwards it left the dead copy out for ten seconds.
? In Wake, choose `Only with errors`, and open the trace.
? A line that begins with `try` is a failed attempt. After it comes the copy that answered.
? nginx tried **2** servers: the dead one, then the next.
~ ans 1: One attempt failed. But then somebody else answered.
~ ans 3: How many lines with `try` are there? Add the one that worked.
## signin > The lost session
Three copies are fast, and now Nora writes: "I sign in, I click, and I have to sign in again." On your own computer you would never have found this. It takes several copies and more than one click.
? Start the copy: `sudo systemctl start moorings-2`. Then sign in with `curl`, and save the cookie with `-c jar.txt`.
? Then four times: `curl -s -o /dev/null -w '%{http_code}\n' -b jar.txt https://moorings.harbourline.lab/account`
? 200 means signed in. 302 sends you back to the sign-in page. You need to see both.
! sudo systemctl start moorings-2
! curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login
! for i in 1 2 3 4 5 6; do curl -s -o /dev/null -w '%{http_code}\n' -b jar.txt https://moorings.harbourline.lab/account; done
~ if !appup(moorings-2): First start `moorings-2` again.
~ cmd /curl.*login/: Look at the answer. 303 is good, then you have a cookie in `jar.txt`. 401 means: wrong name or password.
~ prog curl
## why > The lost session
The copy that let Nora in remembers her. The others do not know her. So the question is: where does Moorings keep its sessions? Its settings know the answer.
? `sudo cat /etc/moorings/moorings.env`
? Look for the word session. The comment above it explains both values.
? The setting is **SESSION_STORE**, and it says `memory`.
~ cmd /^cat .*moorings\.env/: Only root may read the settings. Put `sudo` in front.
~ ans memory: That is the value. What is the name of the setting?
# Two cures
## sticky > The lost session
If only one copy knows Nora, then always send her to this one. nginx calculates a number from her address, and the number chooses the copy. It takes one line, and it helps at once.
? The line `ip_hash;` stands inside the `upstream` block.
? `sudo sed -i 's/^upstream moorings_app {/&\n    ip_hash;/' /etc/nginx/sites-available/moorings`, then test and reload.
! sudo sed -i 's/^upstream moorings_app {/&\n    ip_hash;/' /etc/nginx/sites-available/moorings
! sudo nginx -t && sudo systemctl reload nginx
~ if nginx-test == bad: `sudo nginx -t` found a mistake. The line belongs into the block `upstream`, and it needs a semicolon.
~ if has(/etc/nginx/sites-available/moorings, /ip_hash;/): The line is there. Reload nginx.
~ prog nginx
## shared > The lost session
Sticky sessions hide the problem. If this one copy stops, Nora is out again. The clean way: no copy keeps anything for itself. Put the sessions where all can read them.
? In the settings: `SESSION_STORE=database`. Then restart all three copies.
? `sudo sed -i 's/^SESSION_STORE=.*/SESSION_STORE=database/' /etc/moorings/moorings.env`, then `sudo systemctl restart moorings-1 moorings-2 moorings-3`
? Then delete the line `ip_hash;`, and reload nginx.
! sudo sed -i 's/^SESSION_STORE=.*/SESSION_STORE=database/' /etc/moorings/moorings.env
! sudo systemctl restart moorings-1 moorings-2 moorings-3
! sudo sed -i '/ip_hash;/d' /etc/nginx/sites-available/moorings
! sudo nginx -t && sudo systemctl reload nginx
~ if runs(SESSION_STORE == database) && reloaded(ip_hash): The copies share their sessions now. Take `ip_hash;` out of the settings, and reload nginx.
~ if has(/etc/moorings/moorings.env, /^SESSION_STORE=database/m) && !runs(SESSION_STORE == database): The file is right, but a program reads it only when it starts. Restart all three.
~ prog systemctl
## proof > The lost session
Never call something repaired before you have seen it work. The old cookie is worthless now, because the restart emptied the memory. So sign in again, then ask often enough.
? The same three commands as before: sign in with `-c jar.txt`, then ask for `/account` with `-b jar.txt`.
? All answers must be 200, although different copies give them. Wake shows which ones.
! curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login
! for i in 1 2 3 4 5 6; do curl -s -o /dev/null -w '%{http_code}\n' -b jar.txt https://moorings.harbourline.lab/account; done
~ if sinceRawLike(shared, / \/account [\s\S]*=>\nHTTP\/\S+ 302/): 302 means: this cookie is not known. Sign in again first, the old sessions are gone.
~ prog curl
