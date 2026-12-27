# Somebody is always there
## visit > First party and third party
You open one page of a newspaper. The browser fetches more than one file for it, and not all of them come from the newspaper. The panel Network lists every request with its host.
? Open `https://harbour-times.example/storm`, and then the `DevTools`, `Network`. Reload if the list is empty.
? Hold the mouse over a name, or click it, to see the whole address. The advertisement at the bottom of the page comes from somewhere else.
? The host of `ad.svg` is **pixel.adwave.example**.
~ ans harbour-times.example: This is the newspaper itself, the first party. Which request goes to another host?
~ ans adwave.example: Almost. Write the whole name of the host.
## uid > How the tracking works
The picture is only an excuse. The important part of the answer is a header. With it, your browser gets a number, and it will show this number again.
? Click `ad.svg` in the panel `Network`, and choose the tab `Cookies`.
? Read the line under `Set by the server`, or the line under `Sent` if you were here before.
? The name is **aw_uid**. The value is your number.
~ ans reader: This one belongs to the newspaper. Look at the request `ad.svg`.
## none > First party and third party
A normal cookie would stay at home here, because the page belongs to somebody else. This one has the attribute that opens the door. You have seen it in the last lab.
? Read the end of the same line.
? It has `Secure`, `HttpOnly` and `SameSite`.
? The value is **None**.
~ ans lax: With Lax, the browser would not send it from the page of the newspaper.
~ ans secure: This is another attribute. What stands behind `SameSite=`?
## own > First party and third party
Not every cookie is there to follow you. The newspaper counts how many free articles you have read. Only the newspaper gets this cookie back. It is first-party.
? Click the first request of the list, `storm`, and choose the tab `Cookies`.
? It is also in `Storage`. The column `Domain` tells you who owns a cookie.
? Its name is **reader**.
~ ans aw_uid: This one belongs to the advertising company. Look at the column `Domain`.
# Your file
## collect > How the tracking works
Three sites, three owners. Visit all of them, and then look into the file that a fourth company has written about you. In real life, you cannot open such a page so easily.
? Open `https://sea-kitchen.example/fish-pie`. Wait for the picture at the bottom.
? Then `https://tide-table.example/today`.
? Then `https://pixel.adwave.example/me`. Open the newspaper once more afterwards: it has a new advertisement.
~ if sincegot(own, https://pixel.adwave.example/ad.svg?site=tide-table.example, aw_uid): Adwave has seen you there. Now open `https://pixel.adwave.example/me`.
~ if sincegot(own, https://pixel.adwave.example/ad.svg?site=sea-kitchen.example, aw_uid): The pie is in your file. Next: `https://tide-table.example/today`.
~ if tide.third == block: The third-party cookies are blocked already. Allow them again in the menu for this task.
## field > How the tracking works
The browser tells Adwave only on which site you are. The path is not in the `Referer`. But the cooking page wants to earn money, so it says the rest by itself.
? Open the fish pie, and click `ad.svg` in the panel `Network`. The tab `Payload` shows the query.
? There are two fields. One is the site.
? The other one is **page**, with the value `/fish-pie`.
~ ans site: This one tells which site. Which field tells the page?
~ ans referer: This is a header, and it holds only the name of the site. Look into the address of the picture.
# Block it
## block > Blocking third-party cookies
Now switch it off. The advertisement still appears, because the request still goes out. But the browser takes no number from a stranger any more, and shows none.
? The menu of Tidebrowser (three dots): `Block third-party cookies`, and then `Clear all cookies and site data`.
? Open `https://harbour-times.example/storm`.
? `Network`, `ad.svg`, tab `Cookies`: Refused, this browser blocks third-party cookies.
~ if tide.third == block: The block is on. Now open or reload the newspaper.
~ if tide.cookiescleared: The cookies are gone. Now switch the block on, in the same menu.
## still > Tracking without cookies
The page of Adwave does not find a number, so for them you are new. That is a success. But read to the end. Something came along with every request, and no cookie switch can change it.
? Open `https://pixel.adwave.example/me`, and read the last sentence.
? In the last hour we delivered advertisements to the ...
? They still see your **IP address**. A whole house or office shares it, so it is not exact, but it is a beginning.
~ ans cookie: There is none any more. Read the last sentence of the page.
~ ans name: They never had it. What stands at the end of the last sentence?
## chat > Blocking third-party cookies
The switch does not know who is good and who is bad. The chat window on the help page belongs to another company. It needs a cookie to remember your name, and it is third-party, too.
? Open `https://harbour-times.example/help`.
? Type a name into the small window, and press `Begin`.
? It asks again: Who are you? In `Network` you see why: the cookie `chat_name` was refused.
~ if sentLike(/GET https:\/\/chat-dock\.example\/box 200/): The chat is open. Type a name into it, and press `Begin`.
~ if tide.third == allow: The block is off, so the chat works. Switch it on again in the menu.
# One jar per site
## chips > Partitioned: one jar per site
The same chat company has a newer version. Its cookie carries one more word. With it, the browser knows: this cookie shall never leave the cooking page. So it is harmless, and it is allowed.
? Open `https://sea-kitchen.example/help`, type a name, and press `Begin`.
? The chat says hello, with your name.
? In `Network`, the request `box` with the method POST, tab `Cookies`: at the end stands `Partitioned`.
~ if cook(chat_name): There is a cookie, but not from the cooking page. Use `https://sea-kitchen.example/help`.
## jars > Partitioned: one jar per site
Now the test: the same company, the same browser, another site around it. If the chat knew you here, it could follow you from site to site. It does not.
? Open `https://tide-table.example/help`. It asks for your name. Tell it.
? `Storage`, `Cookies`. Count the lines with `chat_name`.
? There are **2**, one for each site.
~ ans 1: Did you tell the chat your name on `https://tide-table.example/help`, too?
~ ans 3: The newspaper could not store one, because its chat is the old version. Count again.
## key > Partitioned: one jar per site
Name, domain and path of the two cookies are the same. Still, the browser keeps them apart. So there must be one more thing that belongs to a cookie: the site around it.
? Look at the last columns of the table. Scroll to the right if the window is small.
? The line of the cookie that you made on the tide table.
? It says **https://tide-table.example**.
~ ans https://sea-kitchen.example: This is the other one. Look at the second line.
~ ans https://chat-dock.example: This is the owner of the cookie. The key is the site around it.
## click > Tracking without cookies
Trackers did not give up. If the number may not travel in a cookie, it travels in the address. A click on an advertisement goes through the tracker first, and comes out with your number at the end.
? Open `https://harbour-times.example/`, and click the text behind `Advertisement:`.
? You arrive at the fish pie. Read the end of the address.
? The field behind the question mark is **awclid**. With `Storage`, you see that the cooking page has stored it in a cookie of its own.
~ ans page: That was the picture. Now look into the address bar, after the click.
~ ans _aw: This is the cookie that comes out of it. How is the field in the address called?
