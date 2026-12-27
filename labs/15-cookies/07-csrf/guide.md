# Three forged requests
## profile > How a forged request works
Begin like Mary on that morning: signed in to the portal, with everything in order. The address on this page is important. Links for a new password are sent there.
? `https://bridge.harbourline.lab/login`, `mary`, `Lantern-Quay-7`.
? Then click `Profile` at the top.
? It says: New passwords are sent to mary@harbourline.lab.
~ if cook(bridge_sid): You are signed in. Now click `Profile`.
## claim > How a forged request works
Now the page of the stranger. It looks silly and harmless. Press the button, and watch where you land. This is our own test page against our own portal.
? Open `https://win-a-boat.example/` in the same browser. You must be signed in to the portal.
? Press `Claim my boat`.
? You land in your own profile. Read the email address.
~ if sentLike(/POST https:\/\/bridge\S+\/profile\/email 303/) && !cook(bridge_sid): You were not signed in, so nothing happened. Sign in to the portal first, then claim the boat.
~ if tide.url ~ /win-a-boat/: You are on the page of the stranger. Press the button.
## origin > How to see it
The portal could have known it. The browser wrote into the request which page was behind it, and no script can change this line. Nobody looked at it.
? `DevTools`, `Network`. The first requests are `email` (POST) and `profile`. Click `email`.
? Tab `Headers`, part `Request headers`, line `Origin`. If the list is empty, switch on `Keep log`, and claim the boat again.
? It says **https://win-a-boat.example**.
~ ans https://bridge.harbourline.lab: This is where the request went. Origin says where it came from.
~ ans null: Look at the request `email` with the method POST, after the click on the boat.
## source > How a forged request works
Look behind the curtain. There is no magic and no virus on this page, only a normal form. Its destination is not the page with the boat, but our portal.
? Open the page with the boat, then the menu of Tidebrowser: `View page source`. Or use curl.
? Look for `type="hidden"`.
? The field is called **email**, exactly like the field on the profile page.
~ ans captain@win-a-boat.example: This is the value. What stands at `name=`?
~ ans hidden: This is the type. What stands at `name=`?
## photos > How a forged request works
A click was needed for the form. For a GET, nothing is needed: the page asks for a "picture", and the address of this picture is an order to our portal. The picture stays broken, but the order is carried out.
? Sign in to the portal if you are not. Open `https://win-a-boat.example/photos`.
? Then open `https://bridge.harbourline.lab/leave`.
? Holiday number 312 is cancelled.
~ if store(bridge, leave.1.state == cancelled): It has happened already. Open `https://bridge.harbourline.lab/leave`, and see for yourself.
## log > How to see it
Every change stands in the log of the portal, with the header that the browser sent. In normal life all changes come from the portal itself: `same-origin`. These ones look different.
? `grep leave-cancelled /var/log/bridge/app.log`, or the same with `email-changed`.
? Read the last field of the line, `site=`.
? It says **cross-site**.
~ ans same-origin: That is a change that you made on the page of the portal. Look at the one from the boat.
~ ans https://win-a-boat.example: This is the field `origin`. What stands at `site`?
# The first two defences
## lax > Four defences
The cookie came along because its rule says `None`. With `Lax`, the browser keeps it back when a foreign page sends a form. The portal gets the order, but does not know from whom.
? Change the setting to `"Lax"`, with quotes. `sudo systemctl restart bridge`. Sign in again, so that you get a cookie with the new rule.
? On the page `Profile`, set `mary@harbourline.lab` again.
? Then open the boat and claim it once more. You land on the sign-in page, and the address stays right.
! sudo sed -i 's/^SESSION_COOKIE_SAMESITE.*/SESSION_COOKIE_SAMESITE = "Lax"/' /srv/bridge/settings.py
! sudo systemctl restart bridge
~ if cook(bridge_sid, sameSite == None): Your cookie still has the old rule. Restart the service, and sign in again.
~ if heldLike(/profile\/email bridge_sid => SameSite/): The browser held the cookie back. Now set your email address right on the page `Profile`.
~ if store(bridge, users.mary.email == captain@win-a-boat.example): The address of the stranger is still there. Set `mary@harbourline.lab` on the page `Profile` first.
~ if cook(bridge_sid, sameSite == Lax): Ready. Now claim the boat once more.
## ticket > Four defences
Lax lets links pass, because people want to come from a search and be signed in. The stranger knows this, too. So he uses a link, and the order stands in its address.
? You must be signed in to the portal.
? Open `https://win-a-boat.example/ticket`, and click `Show me my ticket`.
? You land on the page `Leave`. Number 311 is cancelled.
~ if !cook(bridge_sid): You are not signed in. Sign in to the portal first.
~ if sentLike(/GET https:\/\/bridge\S+\/leave\/cancel\?id=311 303/): The order arrived without your session. Sign in, and click the link again.
## get > No change by GET
The real mistake is on our side. A GET shall only ask, never change. With this setting, the portal has a button with POST instead of the link, and refuses the old address.
? `CHANGES_BY_GET = False`, then restart.
? Click the link on `https://win-a-boat.example/ticket` again.
? The answer is `405`: this method is not allowed here.
! sudo sed -i 's/^CHANGES_BY_GET.*/CHANGES_BY_GET = False/' /srv/bridge/settings.py
! sudo systemctl restart bridge
! curl -i 'https://bridge.harbourline.lab/leave/cancel?id=311'
~ if setting(bridge, CHANGES_BY_GET == False): The setting is active. Now try the link of the stranger again.
~ if has(/srv/bridge/settings.py, /^CHANGES_BY_GET\s*=\s*False/m): The file is right. Restart the service.
# Token and origin
## token > The token in the form
SameSite looks only at the name of the site. A bad page on another host of our own company would still get through. So each form gets a secret value, which only the pages of the portal contain.
? `CSRF_TOKENS = True`, restart. Then open `Profile` in Tidebrowser.
? `DevTools`, `Elements`: open `main` and `form`. Or use `View page source`.
? The new hidden field is called **csrf_token**.
~ ans email: That is the old field. A new one stands above it.
~ ans hidden: This is the type of the field. What is its name?
## without > The token in the form
Now you are the attacker with better tools. You even have a valid session, but you send the form without the secret value. This is what the stranger's page would do, because it cannot read the token.
? First a cookie jar: `curl -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://bridge.harbourline.lab/login`
? Then the change: `-b jar.txt -d 'email=x@win-a-boat.example'`, and the address `https://bridge.harbourline.lab/profile/email`.
? The answer is `403`: the CSRF token is missing or wrong.
! curl -s -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://bridge.harbourline.lab/login
! curl -i -b jar.txt -d 'email=x@win-a-boat.example' https://bridge.harbourline.lab/profile/email
~ if handLike(/^POST \/profile\/email [\s\S]*=>\nHTTP\/\S+ 303/): You were sent to the sign-in page. The request needs the session: `-b jar.txt`.
~ if !setting(bridge, CSRF_TOKENS == True): The tokens are not switched on yet: `CSRF_TOKENS = True`, and a restart.
~ prog curl
## with > The token in the form
A defence that also stops the real users will be switched off by Friday. So test the good case, too. The page contains the token, and the form sends it along. Mary notices nothing.
? Open `Profile` in Tidebrowser. Sign in if you have to.
? Type `mary@harbourline.lab` and press `Save`.
? It says: Saved. In `Network`, tab `Payload`, you see the field `csrf_token`.
~ if sinceRawLike(token, /^POST \/profile\/email [\s\S]*=>\nHTTP\/\S+ 403/): The form was refused. Perhaps the page was older than the setting. Reload `Profile`, and send it again.
## meta > Look at the origin
The last one is the simplest. The browser says how near the sender is, and the server refuses changes from far away. With curl you can write this header yourself. It proves nothing about curl, but it shows how the portal reacts.
? `FETCH_METADATA_CHECK = True`, then restart.
? The same command as before, with one header more: `-H 'Sec-Fetch-Site: cross-site'`.
? `curl -i -b jar.txt -H 'Sec-Fetch-Site: cross-site' -d 'email=x@win-a-boat.example' https://bridge.harbourline.lab/profile/email`
! sudo sed -i 's/^FETCH_METADATA_CHECK.*/FETCH_METADATA_CHECK = True/' /srv/bridge/settings.py
! sudo systemctl restart bridge
! curl -i -b jar.txt -H 'Sec-Fetch-Site: cross-site' -d 'email=x@win-a-boat.example' https://bridge.harbourline.lab/profile/email
~ if !setting(bridge, FETCH_METADATA_CHECK == True): Switch it on first: `FETCH_METADATA_CHECK = True`, and restart the service.
~ prog curl
