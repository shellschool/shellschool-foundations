# How he became Tyler
## how > A second entrance
Nobody guessed the 25 characters of Tyler. Nobody needed them. The log shows three failures and then a new password, all within five minutes. The word behind `by=` tells you which door it was.
? Look for all lines about tyler from the evening.
? `grep 'user=tyler' /var/log/harbour-id/auth.log | tail`
? He came by the **question**.
~ ans link: That was Owen, at noon, and he did it himself. Look at the line of tyler.
~ ans password: The password was the result. What stands behind `by=`?
## ship > Questions are no proof
The page asks for the name of the first ship. The stranger needed some tries, and perhaps he read a little in between. The company itself had printed the answer.
? There is a file in your home folder that was made for customers.
? `cat newsletter.txt`
? His first ship was the **Aurora**.
~ ans fish pie: That is his favourite food. The question was about a ship.
~ ans nordlys: This ship belongs to another person. Read the interview with Tyler.
## off > Questions are no proof
First the intruder, then the hole. If you close the hole and forget the session, he stays inside. If you throw him out and leave the hole, he is back in a minute.
? `sudo hidctl end tyler`, then `sudo hidctl new-password tyler`.
? `RESET_BY_QUESTION = False` in `/srv/harbour-id/settings.py`, then `sudo systemctl restart harbour-id`.
? `sudo sed -i 's/^RESET_BY_QUESTION.*/RESET_BY_QUESTION = False/' /srv/harbour-id/settings.py`
! sudo hidctl end tyler
! sudo hidctl new-password tyler
! sudo sed -i 's/^RESET_BY_QUESTION.*/RESET_BY_QUESTION = False/' /srv/harbour-id/settings.py
! sudo systemctl restart harbour-id
~ if idset(RESET_BY_QUESTION == False) && !nosession(tyler): The question is gone. But the stranger is still inside: `sudo hidctl sessions tyler`.
~ if nosession(tyler) && !idset(RESET_BY_QUESTION == False): He is out. Now the setting, and the restart.
# A link by email
## link > A good link
Play the normal way once, as an honest person who has forgotten the password. It looks fine. The page is friendly, the mail arrives, and the new password works.
? Open `https://id.harbourline.lab/reset`, and type `mary`.
? Then `https://mail.harbourline.lab/`. Open the message, and click the link in it.
? Type a new password with 15 characters or more, for example `grey otter paints the shed`, and `Save`.
~ if logLike(/event=reset-asked user=mary/): The mail is on its way. Open `https://mail.harbourline.lab/`.
~ if rawLike(/POST \/reset\/new[\s\S]*Too short/): 15 characters or more.
## token > A good link
Only ten digits, no letters. That is suspicious. Ask for a second link and compare: the number has grown by a few. You have met this number three labs ago.
? Compare the token with the output of `date +%s`.
? It is the time of the request, in **seconds** since 1970.
~ ans requests: A counter would grow by one for each request. This one grows also when nobody asks.
~ ans users: Ask for two links with some time between them, and compare.
## forge > A good link
The stranger does not wait for a mail. He asks for a link in the name of Mary, looks at his clock, and knows the token better than she does. She sees the message ten minutes later, and then the door is open already.
? Two steps in one line: the request, and at once `T=$(date +%s)`.
? Then `https://id.harbourline.lab/reset/new?token=` with `$T`, or one or two seconds less.
? The two lines in the lesson do it. You must see `A new password for mary`.
! curl -s -o /dev/null -d 'user=mary' https://id.harbourline.lab/reset; T=$(date +%s)
! for t in $((T-2)) $((T-1)) $T; do curl -s "https://id.harbourline.lab/reset/new?token=$t" | grep 'A new password'; done
~ if handLike(/^GET \/reset\/new\?token=\d{10} [\s\S]*=>\nHTTP\/\S+ 410/): Nearly. The server may have used the second before or after. Try T-2, T-1 and T.
~ if handLike(/^POST \/reset [\s\S]*user=mary/): The link exists. Now build the address yourself, with the seconds of this moment.
~ prog curl
## strong > A good link
Three lines, three properties: nobody can calculate it, it does not lie around for a week, and it is used up after the first time. Each of them closes another way.
? `RESET_TOKEN`, `RESET_SECONDS` and `RESET_ONLY_ONCE`.
? `"random"`, `900` and `True`. Then the restart.
? `sudo sed -i 's/^RESET_TOKEN.*/RESET_TOKEN = "random"/; s/^RESET_SECONDS.*/RESET_SECONDS = 900/; s/^RESET_ONLY_ONCE.*/RESET_ONLY_ONCE = True/' /srv/harbour-id/settings.py`
! sudo sed -i 's/^RESET_TOKEN.*/RESET_TOKEN = "random"/; s/^RESET_SECONDS.*/RESET_SECONDS = 900/; s/^RESET_ONLY_ONCE.*/RESET_ONLY_ONCE = True/' /srv/harbour-id/settings.py
! sudo systemctl restart harbour-id
~ if idset(RESET_TOKEN == random): The token is random now. Look at the other two: 900 seconds, and only once.
~ if has(/srv/harbour-id/settings.py, /^RESET_TOKEN\s*=\s*"random"/m): The file has changed. Restart the service.
## once > A good link
Do not believe the settings. Take a real link through its whole life: asked for, sent, used, dead. The second visit must end at a closed door.
? Ask for a new link for `mary`, open it from the mailbox, and save a new password.
? Then open the same message, and click the link again.
? The page says: this link does not work. In the terminal, `jq -r '.[0].body'` shows you the token.
! curl -s -o /dev/null -d 'user=mary' https://id.harbourline.lab/reset
! T=$(curl -s https://mail.harbourline.lab/api/mail | jq -r '.[0].body' | grep -o 'token=[0-9a-f]*' | cut -d= -f2)
! for i in 1 2; do curl -s -o /dev/null -w '%{http_code}\n' -d "token=$T&password=blue heron mends the net" https://id.harbourline.lab/reset/new; done
~ if sinceRawLike(strong, /^POST \/reset\/new [\s\S]*=>\nHTTP\/\S+ 303/): The password is changed. Now open the same link again.
~ if sinceRawLike(strong, /^POST \/reset\/new [\s\S]*=>\nHTTP\/\S+ 422/): The password was refused. 15 characters or more, and not the old one.
# Small doors in the door
## host > A good link
This mail comes from the real service, with the right sender and the right words. Only the link leads to somebody else. Mary has no chance to notice it, except by the address.
? A header with curl: `-H 'Name: value'`.
? `curl -d 'user=mary' -H 'X-Forwarded-Host: win-a-boat.example' https://id.harbourline.lab/reset`
? Then open the newest message in `https://mail.harbourline.lab/`, or read it with `curl -s https://mail.harbourline.lab/api/mail`.
! curl -s -o /dev/null -d 'user=mary' -H 'X-Forwarded-Host: win-a-boat.example' https://id.harbourline.lab/reset
! curl -s https://mail.harbourline.lab/api/mail | jq -r '.[0].body'
~ if logLike(/event=reset-asked user=mary host=win-a-boat\.example/): The mail is sent. Now read it in the mailbox of Mary.
~ prog curl
## fixed > A good link
The server knows its own name. It must not ask the visitor for it. After the repair, the header is still sent, and nobody listens to it any more.
? `RESET_LINK_HOST` is `None` now. That means: take it from the request.
? `RESET_LINK_HOST = "id.harbourline.lab"`, restart, and the same curl command once more.
? `sudo sed -i 's/^RESET_LINK_HOST.*/RESET_LINK_HOST = "id.harbourline.lab"/' /srv/harbour-id/settings.py`
! sudo sed -i 's/^RESET_LINK_HOST.*/RESET_LINK_HOST = "id.harbourline.lab"/' /srv/harbour-id/settings.py
! sudo systemctl restart harbour-id
! curl -s -o /dev/null -d 'user=mary' -H 'X-Forwarded-Host: win-a-boat.example' https://id.harbourline.lab/reset
~ if idset(RESET_LINK_HOST == id.harbourline.lab): The setting works. Now send the trick again, with the header.
~ if idset(RESET_LINK_HOST ~ https): Only the name, without `https://`. The program writes that itself.
## hush > A good link
You closed the same leak on the sign-in page, two evenings ago. It is typical that it is open here as well: another page, another programmer, the same mistake.
? The line is `RESET_SAME_ANSWER`.
? `True`, then the restart. Then ask for a link for `nobody`.
? `curl -d 'user=nobody' https://id.harbourline.lab/reset`. The text says: if this account exists.
! sudo sed -i 's/^RESET_SAME_ANSWER.*/RESET_SAME_ANSWER = True/' /srv/harbour-id/settings.py
! sudo systemctl restart harbour-id
! curl -s -d 'user=nobody' https://id.harbourline.lab/reset
~ if idset(RESET_SAME_ANSWER == True): The setting works. Test it with the name `nobody`.
~ if has(/srv/harbour-id/settings.py, /^RESET_SAME_ANSWER\s*=\s*True/m): The file is right. Restart the service.
## after > After the change
Think of the stranger who was in the account of Tyler. A new password alone would not have disturbed him at all. And Tyler would have known on the same evening, if somebody had sent him a message.
? Two lines: `RESET_ENDS_SESSIONS` and `RESET_TELLS_OWNER`, both `True`. Then the restart.
? Then change the password of Mary once more, with a link.
? In her mailbox lies a new message afterwards: your account was changed.
! sudo sed -i 's/^RESET_ENDS_SESSIONS.*/RESET_ENDS_SESSIONS = True/; s/^RESET_TELLS_OWNER.*/RESET_TELLS_OWNER = True/' /srv/harbour-id/settings.py
! sudo systemctl restart harbour-id
! curl -s -o /dev/null -d 'user=mary' https://id.harbourline.lab/reset
! T=$(curl -s https://mail.harbourline.lab/api/mail | jq -r '.[0].body' | grep -o 'token=[0-9a-f]*' | cut -d= -f2)
! curl -s -o /dev/null -w '%{http_code}\n' -d "token=$T&password=nine ropes and a red buoy" https://id.harbourline.lab/reset/new
~ if idset(RESET_ENDS_SESSIONS == True) && idset(RESET_TELLS_OWNER == True): Both are on. Now one more reset for Mary, from the beginning.
~ if idset(RESET_ENDS_SESSIONS == True): The sessions end. The message to the owner is still missing.
## desk > The telephone
Now you sit at the desk, and four people call. Three of them want you to help quickly. None of them is unfriendly. Ask yourself each time: who gets the key, if this person is lying?
? What the caller knows about himself is no proof. What you look up yourself is one.
? Who asks for the codes of other people, or wants a second proof switched off, is never helped on the telephone.
? Owen: `Call back the number from our own staff list`. Grace: `Send a link to the address in the account`. The other two: `Refuse, and tell the security team`.
~ if case.grace == open: Grace can read her mails, and has time. The normal link is enough.
~ if case.paige == open: She is an administrator, and she wants the second proof off, by telephone, from a new number.
~ if case.owen == open: Perhaps he is really Owen. How can you find out, without believing the caller?
