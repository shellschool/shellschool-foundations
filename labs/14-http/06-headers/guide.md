# Read the small print
## powered > Headers of the answer
Servers like to talk about themselves. `Server` names the web server in front. Another header often names the language that makes the pages, with its exact version. A tester writes both down first.
? `curl -I` shows only the headers.
? Look for a name that begins with `x-`.
? `x-powered-by` says **PHP/8.1.2**.
~ ans nginx: nginx is the web server in front. Which program works behind it?
~ ans nginx/1.24.0: That is the web server in front. Look one line further down, at `x-powered-by`.
## own > What a header is
A header is only a name, a colon and a value. Nobody has to give you permission for a new one. The echo server sends back what it received, so you can see that your line arrived.
? With curl, the option is `-H`, followed by the whole line in quotes.
? `-H 'X-Berth: 5'`
? `curl -H 'X-Berth: 5' https://echo.harbourline.lab/headers`
! curl -H 'X-Berth: 5' https://echo.harbourline.lab/headers
~ cmd /curl .*-h /: The option is a capital `-H`. The small one shows the help.
~ prog curl
# One address, many versions
## json > Asking for a version
People want a page, programs want data. With `Accept`, the client says which format it can read. The names are the same as in `Content-Type`.
? The name of the format is `application/json`.
? `-H 'Accept: application/json'`
? `curl -H 'Accept: application/json' https://port.harbourline.lab/notice`
! curl -H 'Accept: application/json' https://port.harbourline.lab/notice
~ if rawLike(/\/notice [\s\S]*=>[\s\S]* 406/): 406 means that no version fits. Is it spelled `application/json`?
~ cmd /Content-Type:/: `Content-Type` describes a body that you send. What you want to get is `Accept`.
~ prog curl
## german > Asking for a version
Your browser sends your languages with every request. That is why many sites greet you in your own language, without asking. Languages have short codes: `en`, `de`, `fr`.
? The header is called `Accept-Language`.
? Add `-H 'Accept-Language: de'` to the command from before.
? The title is **Hinweis für Schiffe**.
~ ans Notice to ships: That is the English version. Did the header `Accept-Language: de` go with it?
## weights > Asking for a version
This visitor has three wishes with different weights. There is no Italian version. So the server takes the next best wish. Do not look at the order in the line, look at the numbers.
? Send exactly this header, in single quotes, and read the page.
? No Italian here. Between English with 0.5 and French with 0.8, the higher number wins.
? The page comes in **fr**, French.
~ ans en: English has only 0.5. Somebody else has more.
~ ans it: It is the first wish, but the server has no Italian version.
## vary > Asking for a version
Many visitors share one cache. If it stored the German page under this address and gave it to everybody, there would be complaints. The server names the request headers that made a difference.
? `curl -I https://port.harbourline.lab/notice`
? One header has the value `Accept, Accept-Language`.
? It is called **Vary**.
~ ans content-language: That is the language of this one version. Which header lists what the choice depends on?
~ ans accept: That is a part of the value. What is the name of the header?
# What clients say about themselves
## ref > Headers of the request
Nobody asked you, but your browser said where you came from. Sites use it for statistics. It can also give away addresses that nobody should see, for example the name of an internal page.
? Open the DevTools, click the last request, and read the request headers.
? The value is `https://port.harbourline.lab/`. The page shows it in the row `You come from`.
? The header is **Referer**, with a spelling mistake that is more than 30 years old.
~ ans referrer: That is the correct English word. But the header has an old spelling mistake. Look closely.
~ ans origin: This one is sent with forms and scripts. After a click on a link, another one tells the page.
## old > Headers can lie
Some servers send another page to old programs. They recognise them by the name in `User-Agent`. A name costs nothing, so anybody can get the other version. Testers do this often: old versions are rarely looked after.
? curl has a short option for this header: `-A`.
? The name must be `Dockhand/1.3`.
? `curl -A 'Dockhand/1.3' https://port.harbourline.lab/berths`
! curl -A 'Dockhand/1.3' https://port.harbourline.lab/berths
~ if rawLike(/GET \/berths [\s\S]*=>[\s\S]*Free berths/i): That is the normal page. The name has to be `Dockhand/1.3`, with a capital D.
~ prog curl
# The hole
## only > The address of the visitor
Here is the page with the secret code. It refuses you, and it is too friendly: it tells you what it checks, and what it thinks who you are. Both help an attacker.
? `curl https://port.harbourline.lab/control`
? Read the sentence in the paragraph. There are two addresses.
? Only the control room, **10.20.4.5**, may see it.
~ ans 10.20.4.32: That is you. Which address is allowed?
## forge > The address of the visitor
The application cannot see who really connects, because nginx stands in front. So it reads the address from a header. Nobody thought about a visitor who writes this header himself.
? It is a header like every other: `-H 'X-Forwarded-For: ...'`.
? Write the address of the control room as the value.
? `curl -H 'X-Forwarded-For: 10.20.4.5' https://port.harbourline.lab/control` shows the code **tern-58**.
~ ans 10.20.4.5: That is the address that you claim to have. What does the page show then?
# Close it
## fix > Changing nginx
nginx knows the real address of every visitor. It is in the variable `$remote_addr`. If nginx writes this value into the header, whatever the visitor sent is gone before the application reads it.
? Open the file with `sudo nano /etc/nginx/sites-available/port`. The new line belongs into the block `location /`, under the other `proxy_set_header`.
? `proxy_set_header X-Forwarded-For $remote_addr;`, with the semicolon. Then `sudo nginx -t`.
? Then `sudo systemctl reload nginx`. Without it, nginx still uses the old settings.
! sudo sed -i 's/^ *proxy_set_header Host .*/&\n        proxy_set_header X-Forwarded-For $remote_addr;/' /etc/nginx/sites-available/port
! sudo nginx -t
! sudo systemctl reload nginx
~ if has(/etc/nginx/sites-available/port, /proxy_add_x_forwarded_for/): This variable keeps the lie of the visitor in front, and the application reads the first address. Use `$remote_addr`.
~ if has(/etc/nginx/sites-available/port, /^\s*proxy_set_header\s+X-Forwarded-For/mi) && !has(/etc/nginx/sites-available/port, /location\s+\/\s*\{[^}]*X-Forwarded-For/i): Your line stands in the block `server`. But `location /` has a `proxy_set_header` of its own, so it forgets those of the server. Move your line into `location /`.
~ if has(/etc/nginx/sites-available/port, /X-Forwarded-For\s+\$remote_addr\s*;/i): The file looks good. Now nginx has to read it: `sudo systemctl reload nginx`.
~ if nginx-test == bad: `nginx -t` found a mistake. It tells you the line. Is there a semicolon at the end?
~ prog nginx
## proof > The address of the visitor
A repair without a test is only a hope. Do the attack once more. The answer should be 403, with your real address in the text.
? The same command as before, arrow up helps.
? `curl -i -H 'X-Forwarded-For: 10.20.4.5' https://port.harbourline.lab/control`
! curl -i -H 'X-Forwarded-For: 10.20.4.5' https://port.harbourline.lab/control
~ if rawLike(/10\.20\.4\.5\b[\s\S]*=>[\s\S]*tern-58/i): If you still see the code, nginx did not read the new file. Run `sudo nginx -t`, then reload.
~ prog curl
## hide > Changing nginx
The version of PHP is of no use to a visitor. nginx can take a header out of the answer. Remember the reload, and then look at the result with your own eyes.
? The line is `proxy_hide_header X-Powered-By;`, in the same block `location /`.
? Test, reload, then `curl -I https://port.harbourline.lab/`.
? `sudo nano /etc/nginx/sites-available/port`, add the line, `sudo nginx -t`, `sudo systemctl reload nginx`, `curl -I https://port.harbourline.lab/`
! sudo sed -i 's/^ *proxy_pass .*/&\n        proxy_hide_header X-Powered-By;/' /etc/nginx/sites-available/port
! sudo nginx -t && sudo systemctl reload nginx
! curl -I https://port.harbourline.lab/
~ if has(/etc/nginx/sites-available/port, /proxy_hide_header\s+X-Powered-By\s*;/i): The file is right. Reload nginx, and then ask for the headers with `curl -I https://port.harbourline.lab/`.
~ prog nginx
