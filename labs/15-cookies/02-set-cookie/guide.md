# How long?
## first > One line, many rules
The bakery sends exactly the line that you write. Nobody corrects it. The browser reads it, and decides alone what to do with it. This is how you learn the rules without guessing.
? Open `https://bakery.harbourline.lab/`. There is one field.
? Type only what stands behind `Set-Cookie:`.
? `colour=blue; Path=/`, then press `Bake it`.
~ if cook(colour): The name is right. The value must be `blue`.
~ if sentLike(/POST https:\/\/bakery\S+ 200/): The line was sent. Compare it with `colour=blue; Path=/`: a `=` between name and value, a semicolon behind it.
## session > How long does it live?
You gave no end. So the browser decides, and the DevTools have one word for this kind of cookie.
? `DevTools`, `Storage`, `Cookies`.
? Look at the line `colour`, in the column `Expires / Max-Age`.
? It says **Session**.
~ ans never: So the browser did not write a date. Which word stands in the column?
~ ans blue: This is the value. Look three columns further to the right.
## gone > How long does it live?
Session means here: until the browser is closed. In real life, many people never close their browser, and many browsers bring everything back after a restart. So never build a security rule on this.
? Tidebrowser has a menu at the top right, with three dots.
? `Close and reopen the browser`. All tabs are closed.
? Afterwards open the bakery again, and look into `Storage`. The cookie is not there.
~ if cook(colour): It is still there. Use the menu entry `Close and reopen the browser`. Closing one tab is not enough.
## maxage > How long does it live?
A cookie for a dark page may live longer than one evening. `Max-Age` counts in seconds, and begins at the moment when the cookie arrives.
? One hour has 3600 seconds.
? `theme=dark; Path=/; Max-Age=3600`
? Type this line into the field, and press `Bake it`.
~ if cook(theme, life == session): It arrived, but without an end. Is `Max-Age` spelled with a hyphen, and is there a semicolon in front of it?
~ if cook(theme): It lives, but not for 3600 seconds. Bake it again: the new one replaces the old one.
## clock > How long does it live?
In a real browser you would wait one hour now. Here you can move the clock. Watch the list: the line disappears by itself. The server is not asked, and it is not told either.
? `DevTools`, `Storage`, `Cookies`. Above the list stands `Lab clock`.
? Press `+1 hour`.
? If it is still there, press `+1 min` once more.
~ if cook(theme): It is still alive. Give the clock another push.
## both > How long does it live?
Old servers wrote only `Expires`, new ones like `Max-Age`. Some write both, for safety. If they say different things, there must be a rule. Let the browser show you.
? Copy the whole line from the task into the field.
? Look into `Storage`, line `race`. Is the end in one minute, or in 2031?
? In one minute. So **Max-Age** wins.
~ ans expires: Then it would live until 2031. Read the date in the list once more.
## limit > How long does it live?
Some sites wished that you never forget them. The browsers had enough of that, and cut every lifetime. Look at the date that you really get, and count the days from today.
? `forever=1; Path=/; Max-Age=315360000`
? Compare the date in the list with today. `date` in the terminal tells you the day of the lab. The lesson knows the number, too.
? The browser allows **400** days.
~ ans 3650: This is what you asked for. Look at the date that the browser wrote into the list.
~ ans 365: Near, but it is a little more than a year. Count again, or look into the lesson.
# Which pages, which hosts?
## path > Which pages get it?
The page `/show` tells which cookies arrived at the server. It exists in several folders. So you can see for each folder if the browser sent the cookie or kept it.
? `oven=hot; Path=/oven`
? Then use the links at the bottom of the page: first `/oven/show`, then `/show`.
? The first page lists `oven`, the second one does not. Try `/ovenware/show`, too.
~ if cook(oven, path == /): The path is `/`, so all pages get it. Bake it with `Path=/oven`.
~ if gotcookie(https://bakery.harbourline.lab/oven/show, oven): `/oven/show` gets it. Now open `/show` and compare.
~ if cook(oven): The cookie is ready. Open `https://bakery.harbourline.lab/oven/show`.
## default > Which pages get it?
Many people forget the path. The browser does not complain, it takes the folder of the page that sent the cookie. This time the form stands in a folder.
? Open `https://bakery.harbourline.lab/oven/`. The form there is sent to `/oven/bake`.
? Bake `tray=2`. Then look into the column `Path`.
? It is the folder without the last part: **/oven**.
~ ans /: That is the path if you bake on the start page. Use the form on `https://bakery.harbourline.lab/oven/`.
~ ans /oven/bake: This is the whole address of the page. The browser takes only the folder.
## host > Which hosts get it?
This was the question of Martin. The shop window is another host: `window.` stands in front. A normal cookie stays with exactly the host that sent it. You have to widen it.
? You need the attribute `Domain`.
? `Domain=bakery.harbourline.lab`. This is the name that both hosts share.
? `sign=open; Path=/; Domain=bakery.harbourline.lab`, then open `https://window.bakery.harbourline.lab/show`.
~ if refusedLike(/domain=\.?window/i): A host cannot set a cookie for a host below it only. Take the name that both have: `bakery.harbourline.lab`.
~ if cook(sign, hostOnly == true): It has no `Domain`, so only one host gets it. Bake it again with `Domain=bakery.harbourline.lab`.
~ if cook(sign): The cookie is wide enough. Now open `https://window.bakery.harbourline.lab/show`.
# What the browser refuses
## foreign > When the browser says no
If this worked, every site could write cookies for your bank. The page of the bakery looks as always, because the server does not know that its cookie was thrown away. Only the browser tells you.
? `x=1; Domain=sea-kitchen.example`
? Then `DevTools`, `Network`. Click the request `bake`, and choose the tab `Cookies`.
? It says: Refused, `Domain=sea-kitchen.example` does not belong to `bakery.harbourline.lab`.
~ if sentLike(/POST https:\/\/bakery\S+ 200/): Write the attribute exactly so: `x=1; Domain=sea-kitchen.example`.
## ending > When the browser says no
`bakery.harbourline.lab` really ends in `lab`. By the simple rule it would fit. But then the cookie would go to thousands of strangers. So the browsers keep a list of endings that nobody owns alone.
? The same idea, with a shorter name.
? `x=1; Domain=lab`
? Bake it, and read the reason in `Network`, tab `Cookies`.
~ if refusedLike(/domain=/i): One name is refused. Now try the ending alone: `Domain=lab`.
## remove > Deleting a cookie
A server cannot reach into the browser. It can only send the same cookie with an end in the past. Same means: name, domain and path. If one of them is missing, you bake a second cookie, and the old one stays.
? Look at the line `sign` in the DevTools. Which `Domain` and which `Path` does it have?
? The line needs `Max-Age=0`, and the same `Domain` and `Path` as before.
? `sign=; Path=/; Domain=bakery.harbourline.lab; Max-Age=0`
~ if dev.cookiegone == sign: You deleted it in the DevTools. A server cannot do that. Bake `sign` again with its `Domain`, and then send the line that ends it.
~ if rawLike(/\nset-cookie: ?sign=[^\n]*max-age=0/i): The line was right, but the cookie has a `Domain`. Without the same `Domain` it is another cookie.
