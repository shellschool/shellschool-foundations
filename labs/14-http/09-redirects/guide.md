# Follow the trail
## first > How a redirect works
curl does not follow by itself. That is an advantage, because you see what the server really says. The answer has no page, only a number and a new address in `location`.
? `curl -I` shows only the headers.
? `curl -I https://track.harbourline.lab/2019/HL-4402`
? The first line says **301**, which means moved for ever.
~ ans 200: Did you use `-L`? Then you see the end of the trail. Leave it out, and look at the first answer.
~ ans 308: That one comes later on the trail. What is the first answer?
## hops > Following with curl
The first address leads to the second, and that is not the end. Somebody added a new redirect at every move, and never cleaned up. Each step costs the customer time.
? Now add `-L`, together with `-I`.
? Count the lines that begin with `location`, or let curl count: `-w '%{num_redirects}'`.
? `curl -sL -o /dev/null -w '%{num_redirects}\n' https://track.harbourline.lab/2019/HL-4402` prints **3**.
~ ans 4: Four answers came, and the last one is the page itself. How many of them were redirects?
## end > Following with curl
The first link could lead directly to this place. Then the customer would wait for one step instead of three. This is the repair for the first complaint.
? Look at the last line with `location`. It is written relative to the address before.
? `../v3/HL-4402`, seen from `/v2/HL-4402`, is `/v3/HL-4402`. curl can also tell you: `-w '%{url_effective}'`.
? The page is at **https://track.harbourline.lab/v3/HL-4402**.
~ ans ../v3/HL-4402: That is how the server writes it. What does it mean, if you are at `/v2/HL-4402`?
## today > Five codes for one job
Tomorrow this address leads somewhere else. If the browser remembered it for ever, you would see the timetable of today for the rest of your life. So the server uses a code that counts only this time.
? `curl -I https://track.harbourline.lab/today`
? Read the first line.
? The status is **302** Found.
~ ans 301: 301 means for ever. Browsers would remember it. What does the server really send?
# Round and round
## loop > Going in circles
This is the second complaint. The browser follows and follows, and after about 20 steps it has had enough. Open the DevTools and look at the list: two addresses take turns.
? Type the address into the address bar, with `https://`.
? `https://track.harbourline.lab/closed`. The browser shows an error, and that is what you want to see.
~ if tide.url ~ /track\.harbourline\.lab\/$/: That is the start page. Click `The old customer area`, or type the address with `/closed`.
## code > Going in circles
A script cannot see an error page. It looks at the **exit code** of the program: 0 is good, everything else is a problem. curl has its own number for too many redirects.
? The variable `$?` holds the exit code of the last command.
? `curl -sL https://track.harbourline.lab/closed; echo $?`
? curl prints an error and ends with **47**.
~ ans 50: After 50 steps it gives up. But which number does `echo $?` print?
~ ans 0: Without `-L`, curl does not follow, and is content. Add `-L`.
## member > Going in circles
Why does the page send you away? It looks for a cookie, `member`. The old sign-in used to set it, and the new one does not. If you bring the cookie yourself, the circle ends. So you have found the cause.
? curl sends a cookie with `-b 'name=value'`.
? Any value is enough here, for example `member=1`.
? `curl -L -b member=1 https://track.harbourline.lab/closed`
! curl -L -b member=1 https://track.harbourline.lab/closed
~ if sentLike(/\/welcome-back 302/): Still sent away. The cookie must be called exactly `member`.
~ prog curl
# What happens to a form?
## lost > Five codes for one job
This is the third complaint. The report is sent, no error appears, and nothing is stored. Look at both requests with `-v`. The lines with `>` are what curl sends.
? `curl -vL -d text=wet https://track.harbourline.lab/damage-old`
? Look for the lines that begin with `> POST` and `> GET`.
? After the 301, curl continues with **GET**, as browsers do. The body is lost.
~ ans POST: That was the first request. What comes after the 301? Look for the second line with `>`.
## kept > Five codes for one job
Only the number is different, and the report arrives. This code came later than the others, and it forbids to change the method. The old app can stay as it is, if the server uses it.
? The same command with `/damage-moved`. Add `-i` to see every answer.
? `curl -iL -d text=wet https://track.harbourline.lab/damage-moved`
? It is **308** Permanent Redirect.
~ ans 201: That is the last answer: the report is stored. Which status came before it?
~ ans 307: The brother of this one is only for this time. Read the first line again.
## form > A form that you can reload
After an order you see a page. If you reload it, is there a second order? Not here. The server answers the form with 303, and your browser loads the thank-you page with a normal GET.
? Open `https://track.harbourline.lab/damage`, write something and send it.
? Then press the button for reloading, or F5, on the page that says thank you.
? No question appears, and `/damage` still counts only one report from the form.
~ if sentLike(/^browser GET \S+\/damage-thanks 200/): Your report is stored. Now reload this page.
# Where does it lead?
## short > Following with curl
Before you click a short link, you can ask where it goes. curl does not run scripts and does not show pictures, so it is a safe way to look. Read every step on the way.
? `curl -IL https://track.harbourline.lab/s/tide`
? The last `location` is the place where it ends.
? It ends at **https://track.harbourline.lab/timetable/2026-11-19**.
~ ans /go?to=%2Ftimetable%2F2026-11-19: That is the second step, and an interesting one. Where does it lead?
## open > Open redirects
Think like somebody who wants to cheat. The address `/go` takes any target. Your link begins with the name of a company that people know, and it leads to a stranger. Open it yourself, and look at the address bar.
? The link begins with `https://track.harbourline.lab/go?to=`.
? Behind the equals sign comes the target, `https://prizes.example/`.
? `https://track.harbourline.lab/go?to=https://prizes.example/`
~ if sentLike(/\/go\?to=prizes\S* 302/): Without `https://`, the browser believes that it is a page on the same server. Write the whole address.
~ if sentLike(/^curl \w+ \S+\/go\?to=\S*prizes\.example\S* 302/): The link works. Now open it in Tidebrowser, as a customer would.
## fix > Open redirects
Do not collect a list of bad targets, there is always one more. Say what is allowed: one slash, then a letter. Everything else gets 400. Then test with the two usual tricks.
? `sudo nano /etc/nginx/sites-available/track`. The block `location = /go` is at the end.
? Put this in front of `proxy_pass`: `if ($arg_to !~* "^(/|%2F)\w") { return 400; }`. Then `sudo nginx -t` and `sudo systemctl reload nginx`.
? Test both: `curl -I 'https://track.harbourline.lab/go?to=https://prizes.example/'` and `curl -I 'https://track.harbourline.lab/go?to=//prizes.example/'`
! sudo sed -i 's#location = /go {#&\n        if ($arg_to !~* "^(/|%2F)\\w") {\n            return 400;\n        }#' /etc/nginx/sites-available/track
! sudo nginx -t && sudo systemctl reload nginx
! curl -I 'https://track.harbourline.lab/go?to=https://prizes.example/'
! curl -I 'https://track.harbourline.lab/go?to=//prizes.example/'
~ if nginx-test == bad: `nginx -t` found a mistake. Are the quotes, the brackets and the semicolon there?
~ if sentLike(/\/go\?to=https?\S* 400/): The first target is refused. Now try the one without a scheme: `//prizes.example/`.
~ if has(/etc/nginx/sites-available/track, /\$arg_to/): The rule is in the file. Reload nginx, and then test both targets.
~ prog nginx
## works > Open redirects
A lock that also keeps the owner out is not a good lock. The short links in the e-mails must still work. Follow one to its end.
? The same command as before: `curl -IL https://track.harbourline.lab/s/tide`
? The last answer must be 200.
! curl -IL https://track.harbourline.lab/s/tide
~ if sentLike(/\/go\?to=%2Ftimetable\S* 400/): Your rule refuses the good link too. In the address stands `%2F` instead of the slash, so the pattern must allow both.
~ prog curl
