# The first door
## missing > The idea
You know this error from the last lab. The server has answered, but the browser does not show it to the script. This time read the message to the end. It names exactly what it was looking for.
? Press the first button. Then `DevTools`, `Console`.
? The red line ends with: the answer has no ... header.
? The header is **Access-Control-Allow-Origin**.
~ ans origin: This is the header of the request. The browser misses one in the answer.
~ ans cors: This is the name of the whole system. Which header does the console name?
## allow > The settings of Rates
The page belongs to us, and the prices belong to us. So the prices may say: this one origin is allowed. Write the full origin, with https and without a slash at the end.
? The setting is a list: `CORS_ALLOWED_ORIGINS = ["https://office.harbourline.lab"]`
? `sudo nano /srv/rates/settings.py`, then `sudo systemctl restart rates`.
? Then press the button on the office page again.
! sudo sed -i 's|^CORS_ALLOWED_ORIGINS.*|CORS_ALLOWED_ORIGINS = ["https://office.harbourline.lab"]|' /srv/rates/settings.py
! sudo systemctl restart rates
! curl -si -H 'Origin: https://office.harbourline.lab' https://rates.harbourline.lab/today
~ if setting(rates, CORS_ALLOWED_ORIGINS ~ harbourline.lab/): There is a slash at the end. An origin has none.
~ if setting(rates, CORS_ALLOWED_ORIGINS ~ office): The setting is active. Now press the button on the office page.
~ if has(/srv/rates/settings.py, /^CORS_ALLOWED_ORIGINS\s*=\s*\[?.*office/m): The file is changed. Restart the service. If it does not start, look at `journalctl -u rates -n 20`: are the brackets and the quotes complete?
~ prog systemctl
## partner > Simple requests
A second name goes into the same list, with a comma. In the answer there is still only one, the one that has asked. The header `Vary` tells the caches that the answer depends on it.
? `["https://office.harbourline.lab", "https://partner.example"]`
? Restart the service. Then play the page of the partner with curl.
? `curl -i -H 'Origin: https://partner.example' https://rates.harbourline.lab/today`
! sudo sed -i 's|^CORS_ALLOWED_ORIGINS.*|CORS_ALLOWED_ORIGINS = ["https://office.harbourline.lab", "https://partner.example"]|' /srv/rates/settings.py
! sudo systemctl restart rates
! curl -si -H 'Origin: https://partner.example' https://rates.harbourline.lab/today
~ if setting(rates, CORS_ALLOWED_ORIGINS ~ harbourline.lab/): The first origin has a slash at the end, so the office page is locked out. An origin has none.
~ if setting(rates, CORS_ALLOWED_ORIGINS ~ partner.example): The setting is active. Send a request with the header `Origin: https://partner.example`, or open the page of the partner.
~ prog systemctl
# With cookies, and with PUT
## cookies > With cookies
Prices are for everybody. Your quotes are not. So the script asks the browser to send the cookie along. Now the browser is stricter: a simple yes is not enough for private data.
? Sign in at `https://rates.harbourline.lab/login`, with `mary` and `Lantern-Quay-7`. Then open the office page.
? Press `Show my quotes`, and read the newest red line in the console.
? The header is **Access-Control-Allow-Credentials**. It must be `true`.
~ ans access-control-allow-origin: This one is there now. Read the newest line in the console.
~ ans cookie: The cookie was sent. What does the browser miss in the answer?
## creds > With cookies
Think before you write `True`. From now on, every origin on your list can read private data of the people who are signed in. Is the partner on the list a good idea then? For this lab it may stay. In real life, put public and private data on two services.
? `CORS_ALLOW_CREDENTIALS = True`, then restart.
? Press `Show my quotes` again.
? If the answer is 401, sign in at `https://rates.harbourline.lab/login` once more.
! sudo sed -i 's/^CORS_ALLOW_CREDENTIALS.*/CORS_ALLOW_CREDENTIALS = True/' /srv/rates/settings.py
! sudo systemctl restart rates
~ if rawLike(/^GET \/quotes [\s\S]*office[\s\S]*=>\nHTTP\/\S+ 401/i): The service does not know you. Sign in at `https://rates.harbourline.lab/login` first.
~ if setting(rates, CORS_ALLOW_CREDENTIALS == True): The setting is active. Press `Show my quotes` on the office page.
~ prog systemctl
## before > The preflight
Until now, the request was sent at once, and only the answer was checked. For a change with PUT, that would be too late. So the browser sends a question first. Look at it in the list.
? Press `Set the price for Leith to 355`.
? `DevTools`, `Network`. The newest line has the type `preflight`. Look at the column `Method`.
? The method is **OPTIONS**. The PUT itself was never sent.
~ ans put: This is what the script wanted. What did the browser send first?
~ ans preflight: This is the name of the question. Which method does it use?
## put > The preflight
The question has two parts: may I use the method PUT? And may I send the header `Content-Type` with JSON? The server must say yes to both of them. Add them to the two lists.
? `CORS_ALLOW_METHODS` needs `"PUT"`, and `CORS_ALLOW_HEADERS` needs `"content-type"`.
? `CORS_ALLOW_METHODS = ["GET", "POST", "PUT", "OPTIONS"]` and `CORS_ALLOW_HEADERS = ["accept", "content-type"]`, then restart.
? Press the button again. In `Network` there are two requests now: OPTIONS and PUT.
! sudo sed -i 's/^CORS_ALLOW_METHODS.*/CORS_ALLOW_METHODS = ["GET", "POST", "PUT", "OPTIONS"]/; s/^CORS_ALLOW_HEADERS.*/CORS_ALLOW_HEADERS = ["accept", "content-type"]/' /srv/rates/settings.py
! sudo systemctl restart rates
~ if setting(rates, CORS_ALLOW_METHODS ~ PUT) && !setting(rates, CORS_ALLOW_HEADERS ~ ontent-): The method is allowed. Now the header `content-type`, in `CORS_ALLOW_HEADERS`.
~ if setting(rates, CORS_ALLOW_HEADERS ~ ontent-) && !setting(rates, CORS_ALLOW_METHODS ~ PUT): The header is allowed. Now the method `PUT`, in `CORS_ALLOW_METHODS`.
~ if setting(rates, CORS_ALLOW_METHODS ~ PUT): Both are allowed. Press the button on the office page. If the answer is 401, sign in at `rates` again.
~ prog systemctl
## expose > Headers of the answer
One small thing is left. The number of prices stands in a header of its own. You see it in `Network`, but the script gets `null`. The browser shows a script only the harmless headers, unless the server names more.
? The setting is `CORS_EXPOSE_HEADERS`.
? `CORS_EXPOSE_HEADERS = ["X-Total-Count"]`, then restart.
? Press `How many prices are there?`. It says 3.
! sudo sed -i 's/^CORS_EXPOSE_HEADERS.*/CORS_EXPOSE_HEADERS = ["X-Total-Count"]/' /srv/rates/settings.py
! sudo systemctl restart rates
! curl -si -H 'Origin: https://office.harbourline.lab' https://rates.harbourline.lab/today
~ if setting(rates, CORS_EXPOSE_HEADERS ~ otal): The setting is active. Press the last button.
~ prog systemctl
# One lazy line
## all > The mistakes
This is the advice that Tyler has found. It makes every error disappear, and it feels great. Now go to the page of a stranger, with the browser in which you are signed in.
? `CORS_ALLOW_ALL_ORIGINS = True`, then restart. Sign in at `https://rates.harbourline.lab/login` if you are not signed in.
? Open `https://nosy.example/`, and press `Read your quotes`.
? The customers and the prices of Mary stand on the page of the stranger, and it has stored them.
! sudo sed -i 's/^CORS_ALLOW_ALL_ORIGINS.*/CORS_ALLOW_ALL_ORIGINS = True/' /srv/rates/settings.py
! sudo systemctl restart rates
~ if rawLike(/^GET \/quotes [\s\S]*nosy\.example[\s\S]*=>\nHTTP\/\S+ 401/i): You are not signed in, so there is nothing to steal. Sign in at `https://rates.harbourline.lab/login`, and press the button again.
~ if setting(rates, CORS_ALLOW_ALL_ORIGINS == True): The door is wide open. Now press the second button on `https://nosy.example/`.
~ prog systemctl
## undo > The mistakes
Close it at once. Your list with the two names is still there, and it is enough. Then test the attack again. A repair without a test is only a hope.
? `CORS_ALLOW_ALL_ORIGINS = False`, then restart.
? Press `Read your quotes` on `https://nosy.example/` again.
? The page says: the browser did not let me read it.
! sudo sed -i 's/^CORS_ALLOW_ALL_ORIGINS.*/CORS_ALLOW_ALL_ORIGINS = False/' /srv/rates/settings.py
! sudo systemctl restart rates
! curl -si -H 'Origin: https://nosy.example' https://rates.harbourline.lab/quotes
~ if setting(rates, CORS_ALLOW_ALL_ORIGINS == False): The setting is active. Now let the stranger try again.
~ prog systemctl
## pattern > The mistakes
Twenty hosts, and each month a new one: a pattern is tempting. It is easy to write one that lets in too much. Nail down both ends, and remember that a dot in a pattern means any sign.
? `^` is the beginning, `$` is the end, and `\.` is a real dot.
? `\w+` stands for one word, such as `wiki`. In Python, such a text gets an `r` in front of the quotes.
? `CORS_ALLOWED_ORIGIN_REGEXES = [r"^https://\w+\.harbourline\.lab$"]`, then restart.
! sudo sed -i 's|^CORS_ALLOWED_ORIGIN_REGEXES.*|CORS_ALLOWED_ORIGIN_REGEXES = [r"^https://\\w+\\.harbourline\\.lab$"]|' /srv/rates/settings.py
! sudo systemctl restart rates
! curl -si -H 'Origin: https://harbourline.lab.nosy.example' https://rates.harbourline.lab/today
~ if has(/srv/rates/settings.py, /^CORS_ALLOWED_ORIGIN_REGEXES\s*=\s*\[r?"[^"]*lab"/m): The end is open. Write a `$` behind `lab`, otherwise `https://wiki.harbourline.lab.nosy.example` fits, too.
~ if has(/srv/rates/settings.py, /^CORS_ALLOWED_ORIGIN_REGEXES\s*=\s*\[r?"[^"\\]*"/m): A dot alone fits any sign. Write `\.` for a real dot.
~ if has(/srv/rates/settings.py, /^CORS_ALLOWED_ORIGIN_REGEXES\s*=\s*\[r?"[^"]+\$"/m): Is the service restarted? If yes, test your pattern with curl: `https://wiki.harbourline.lab` must fit, `https://evilharbourline.lab` must not.
~ prog systemctl
## log > The mistakes
The service writes down each request from another origin. If a name appears there again and again that nobody knows, somebody is testing your doors. Compare the lines from before and after your repair.
? `grep nosy /var/log/rates/app.log`
? Look at the last line, field `allowed`.
? It says **no**. In the time of the lazy line, it said yes.
~ ans yes: That was while the door was open. Look at the last line.
