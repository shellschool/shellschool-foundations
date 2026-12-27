# HTTP has no memory
## hello > HTTP has no memory
Begin with the complaint. Lily typed her name into a form, and the page was friendly. You send the same form with curl, so that you see exactly one request and one answer.
? A form is sent with `-d`.
? `-d 'name=Lily'`, then the address with `/hello` at the end.
? `curl -d 'name=Lily' https://ferry.harbourline.lab/hello`
! curl -d 'name=Lily' https://ferry.harbourline.lab/hello
~ cmd /curl .*-b/: `-b` sends a cookie. The name goes into the body, with `-d`.
~ cmd /\?name=/: This puts the name into the address. The form uses POST, so use `-d 'name=Lily'`.
~ prog curl
## who > HTTP has no memory
The page met you two seconds ago. But this is a new request, and nothing in it says who you are. The server has no way to know. It did not forget you, it never knew that it is you.
? Ask for `https://ferry.harbourline.lab/who`.
? Read the large heading of the page.
? It says: Hello **stranger**.
~ ans lily: You wish! Read the heading of `/who`.
~ ans nobody: Close. Look at the text between `<h1>` and `</h1>`.
# A note that comes back
## header > What a cookie is
The start page is cleverer. It counts your visits. So it needs a note that lies on your side. Look at the headers of the answer: one of them carries a value that is meant to come back.
? `curl -i` shows the headers above the page.
? `curl -i https://ferry.harbourline.lab/`. Look for a line with `visits=1`.
? The header is **Set-Cookie**.
~ ans cookie: This is the header of the way back, from the browser to the server. Here the server speaks.
~ ans cache-control: This one is about copies in the cache. Look for the line with `visits`.
## two > What a cookie is
Many headers can hold several values in one line. This one cannot. Each cookie has its own line, because the date of a cookie may contain a comma.
? Count the lines that begin with `set-cookie`.
? `curl -si https://ferry.harbourline.lab/ | grep -ic '^set-cookie:'`
? There are **2**: `visits` and `lang`.
~ ans 1: Look again. There is a second line of the same name.
## byhand > Cookies with curl
Now you play the browser. You have never been here seven times, but the server only sees the note that you show. Look at the number on the page, and at the new cookie in the answer.
? The option `-b` sends a cookie.
? `-b 'visits=7'` in front of the address. With `-i` you also see the new value.
? `curl -i -b 'visits=7' https://ferry.harbourline.lab/`
! curl -i -b 'visits=7' https://ferry.harbourline.lab/
~ cmd /-c/: `-c` stores cookies. To send one, use `-b`.
~ cmd /-H/: This works, too, if the header is complete: `-H 'Cookie: visits=7'`.
~ prog curl
## jar > Cookies with curl
Nobody wants to do this by hand. curl has a cookie jar, a simple text file. With both options in one command, it behaves like a browser. Run the command three times and watch the number grow.
? You need `-b` to read the file and `-c` to write it, with the same name.
? `curl -b jar.txt -c jar.txt https://ferry.harbourline.lab/`. Press the arrow key up to repeat it.
? Three times. The first time, `jar.txt` does not exist yet. curl starts with an empty jar, and then writes the file.
! curl -s -b jar.txt -c jar.txt https://ferry.harbourline.lab/ | grep visit
! curl -s -b jar.txt -c jar.txt https://ferry.harbourline.lab/ | grep visit
! curl -s -b jar.txt -c jar.txt https://ferry.harbourline.lab/ | grep visit
! cat jar.txt
~ if exists(/home/learner/jar.txt): The jar is there. Send it with `-b jar.txt`, and store the answer with `-c jar.txt`, both in one command. Then repeat it.
~ prog curl
## days > What a cookie is
The cookie `visits` has no end date. `lang` has one, because nobody wants to choose the language every morning. The number behind `Max-Age` is in seconds.
? Look at the line `set-cookie: lang=...` once more.
? `Max-Age=2592000`. A day has 86400 seconds. `echo $((2592000 / 86400))`
? 2592000 divided by 86400 is **30**.
~ ans 2592000: These are the seconds. Divide by 86400.
~ ans 720: These are the hours. A day has 24 of them.
# The browser does it for you
## browser > Cookies in the DevTools
Now the real thing. A browser stores each cookie and sends it back, without a word to you. It has its own jar. It knows nothing about the file of curl, so it begins at 1.
? Type `https://ferry.harbourline.lab/` into the address bar.
? Press the round arrow next to the address bar, two times.
? The page must say: This is your visit number 3.
~ if jar(visits): Good, the browser has the cookie. Reload until the page says number 3 or more.
~ if app(terminal): curl and Tidebrowser do not share their cookies. Use the window of Tidebrowser here.
## change > Cookies in the DevTools
The note lies in your browser, and you are its owner. You may write on it. In the DevTools you do not need any trick for that: click the value, type another one, and the next request carries it.
? Press `DevTools` at the top right, then `Storage`.
? In the list `Cookies`, click the value of `visits` and type `99`.
? Then reload the page. It says: This is your visit number 100.
~ if dev.cookie == visits: The value is changed. Now reload the page, so that the browser sends it.
~ if dev.panel == store: Click the number in the column `Value`, in the line `visits`.
# What a server may believe
## price > The visitor owns the cookie
For visits, it is only funny. For money, it is not. Somebody put the discount into a cookie, because it was easy. This is how the cheap ticket was sold. This is a test page of our own company. Never try it in a real shop.
? Open `https://ferry.harbourline.lab/ticket`. A new cookie appears in the list.
? Change `discount` to `50`, and reload the page. Or use curl: `curl -b 'discount=50' https://ferry.harbourline.lab/ticket`
? Half of £20.00 is **£10.00**.
~ ans £20.00: This is the normal price. Did you reload after the change?
~ ans £0.00: That was a discount of 100. Try 50.
## seal > The visitor owns the cookie
If a value must live in a cookie, the server can seal it. Behind the dot stands a signature. It is made from the value and a key that only the server knows. Try to beat it.
? Open `https://ferry.harbourline.lab/points`, and find the cookie `points` in the DevTools.
? Change the 40 in front of the dot into 4000. Leave the rest as it is. Reload.
? The page says: This cookie was changed. With curl: `curl -b 'points=4000.abc' https://ferry.harbourline.lab/points`
~ if dev.cookie == points: Changed. Now reload `/points`, so that the server can look at it.
~ if tide.url ~ /\/points/: The cookie is in the DevTools, under `Storage`. Change its value there.
## reopen > Cookies in the DevTools
Two kinds of cookies: those with an end date, and those without. The second kind lives only until the browser is closed. Do it, and look who survived.
? The menu is the button with three dots, at the top right of Tidebrowser.
? After `Close and reopen the browser`, open `https://ferry.harbourline.lab/who`. This page sets no cookies. Look into `Storage` there.
? Only **lang** has an end date, so only this one is left.
~ ans visits: If you opened the start page, it is a new one: it counts from 1 again. Look on the page `/who`.
~ ans discount: This one had no `Max-Age`. It ended with the browser.
