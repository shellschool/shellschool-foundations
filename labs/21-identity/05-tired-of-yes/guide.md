# The night of Jason
## rings > Push fatigue
Each question means that somebody has typed the right password of Jason. So the first one was already the alarm. The log has one line for each time that the phone rang.
? Look for `push-sent`, for jason, on 18 November.
? `grep 'push-sent user=jason' /var/log/harbour-id/auth.log | grep -c '2026-11-18'`. `-c` counts the lines.
? The phone rang **14** times.
~ ans 13: One more: the last question was the one with the yes.
~ ans 28: These are questions and answers together. Count only `push-sent`.
## yes > Push fatigue
Ten times no, three times no answer. Then he was too tired. He did not think that this was a stranger. He thought that his phone was broken.
? The answers are in the lines with `push-answer`.
? `grep 'user=jason answer=yes' /var/log/harbour-id/auth.log`
? It was **01:58**.
~ ans 02:03: At this time the stranger was already inside and did something else.
~ ans 01:12: That was the first question.
## stay > When it has happened
The stranger knows that the password will be changed tomorrow. So he built a second door for himself. If you forget this step, he is back in a week.
? Look at the last lines about jason.
? `grep 'method-added' /var/log/harbour-id/auth.log`
? He connected his own app for codes: **totp**.
~ ans push: This is the method that Jason had. Look for `method-added` in the log.
~ ans sms: This belongs to Lily. Look for `method-added` in the log.
## clean > When it has happened
Three steps, and all of them are needed. A new password does not end the session. Ending the session does not remove the app. And the password must go, because everything began with it.
? `sudo hidctl show jason` tells you the state at any time.
? `end jason`, `drop-method jason totp`, `new-password jason`
? Each with `sudo hidctl` in front.
! sudo hidctl end jason
! sudo hidctl drop-method jason totp
! sudo hidctl new-password jason
~ if nosession(jason) && user(jason, totp == true): He is out, but his app still works: `drop-method jason totp`.
~ if nosession(jason) && user(jason, totp == false): The stranger still knows the password: `new-password jason`.
~ cmd /hidctl off jason/: This stops the stranger, but also Jason. For this task, switch him on again and clean the account.
# Try it on the desk
## feel > Push fatigue
You play both sides now. In the browser you are the stranger with the password. On the phone you are Mary. Look at what the phone tells you, and how easy it would be to tap the wrong button.
? Sign in as mary with `Lantern-Quay-7`, then `Send a question to my phone`.
? Open the window **Phone**, tab `Sign-ins`.
? Press `No`. The page then says that the phone said no.
~ if phone.answer == yes: You said yes, so you are in. Sign out, and do it again with `No`.
~ if logLike(/event=push-sent user=mary/): The question is on the phone. Tab `Sign-ins`, button `No`.
## number > Push fatigue
With the number, the phone asks for something that only the person before the sign-in page can know. For Jason in his bed, there would have been nothing to tap. And with the limit, he would have slept.
? Two lines in the settings: `PUSH_NUMBER` and `PUSH_LIMIT`.
? `True` and `3`, then `sudo systemctl restart harbour-id`.
? `sudo sed -i 's/^PUSH_NUMBER.*/PUSH_NUMBER = True/; s/^PUSH_LIMIT.*/PUSH_LIMIT = 3/' /srv/harbour-id/settings.py`
! sudo sed -i 's/^PUSH_NUMBER.*/PUSH_NUMBER = True/; s/^PUSH_LIMIT.*/PUSH_LIMIT = 3/' /srv/harbour-id/settings.py
! sudo systemctl restart harbour-id
~ if idset(PUSH_NUMBER == True): The number is on. Now the limit: `PUSH_LIMIT = 3`.
~ if has(/srv/harbour-id/settings.py, /^PUSH_NUMBER\s*=\s*True/m): The file has changed. Restart the service.
## match > Push fatigue
Now you are Mary, and you really want to sign in. It costs you one second more than before. This second is the whole protection.
? Sign in as mary, `Send a question to my phone`, and look at the large number on the page.
? On the phone: `Yes, it is me`, then the same number.
? The page goes on by itself after a moment, or press `I have answered`.
~ if phone.answer == wrong: That was another number. Press `Try again` on the page, and compare.
~ if logLike(/event=push-limit user=mary/): The limit is reached. `labclock +1h` in the terminal, then try again.
~ if phone.answer == yes: The phone said yes. Press `I have answered` on the page.
## flood > The loop of the stranger
Four questions within an hour, that is one too many. The stranger gets no further, and the log has a clear word for it. A good security team gets an alarm at this moment.
? In the browser: sign in as mary again and again, and send a question each time. Or use the loop from the lesson.
? With curl: first `/api/login` with `-c jar.txt`, then `/second/push` with `-b jar.txt -d ''`, four times.
? `for i in 1 2 3 4; do curl -s -o /dev/null -b jar.txt -d '' https://id.harbourline.lab/second/push; done`
! curl -s -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://id.harbourline.lab/api/login
! for i in 1 2 3 4; do curl -s -o /dev/null -w '%{redirect_url}\n' -b jar.txt -d '' https://id.harbourline.lab/second/push; done
~ if rawLike(/second\/push[\s\S]*ocation: \/login/): The server does not know you. Sign in with `-c jar.txt` first, and send the cookie with `-b jar.txt`.
~ prog curl
# The number is not yours
## sim > The SIM swap
Compare the two stories. At ten past two, the network of Lily is gone. At half past two, "Lily" signs in with a code by SMS. The code was right, and it went to the right number. But the number was in another phone.
? The proofs of a sign-in are in `method=`.
? `grep 'pwd+sms' /var/log/harbour-id/auth.log`
? The address is **192.0.2.61**, and that is not our office.
~ ans 10.20.4.58: This is the real Lily, at her desk. Look for the sign-in with sms.
~ ans +44 7700 900103: That is the telephone number. The task asks for the IP address.
## nosms > The SIM swap
Lily can do nothing about it, and neither can you: the phone company decides who gets a number. So the only good answer is not to trust the number at all. She will get an app or a passkey.
? First the stranger: `sudo hidctl end lily`.
? Then the line `MFA_METHODS`. It is a list. Leave `totp` and `push` in it.
? `sudo sed -i 's/^MFA_METHODS.*/MFA_METHODS = ["totp", "push"]/' /srv/harbour-id/settings.py`, then the restart.
! sudo hidctl end lily
! sudo sed -i 's/^MFA_METHODS.*/MFA_METHODS = ["totp", "push"]/' /srv/harbour-id/settings.py
! sudo systemctl restart harbour-id
~ if !idset(MFA_METHODS ~ sms) && !nosession(lily): The method is gone. But the stranger is still signed in: `sudo hidctl end lily`.
~ if nosession(lily): The stranger is out. Now take `"sms"` out of the list in the settings, and restart.
# The page in the middle
## relay > The page in the middle
Mary did everything right that you taught her. She compared the number, and it was the same. Look at the address bar while you do it. This is the only place where the lie is visible.
? Open `https://id-harbourline.example/login`, and sign in as mary with her password.
? The page shows a number, as always. On the phone: `Yes, it is me`, and the same number.
? Then press `I have answered` on the page. If there are too many questions: `labclock +1h`, and begin again.
~ if logLike(/event=push-limit user=mary/) && tide.url ~ /id-harbourline/: The limit protects Mary at the moment. `labclock +1h` in the terminal, then open the false page again.
~ if tide.url ~ /id\.harbourline\.lab/: This is the real page. For this task, open the false one: `https://id-harbourline.example/login`.
~ if phone.answer == yes && tide.url ~ /id-harbourline/: The phone said yes. Press `I have answered` on the page.
## panel > When it has happened
The panel shows the attack from the other side, line by line. In real life you never see it. But you can see the result: Mary has two sessions, and one of them comes from an address that does not belong to you.
? Open `https://id-harbourline.example/panel`, then `sudo hidctl sessions mary` in the terminal.
? `hidctl end` ends all sessions of a person. With an address behind the name, only the ones from there.
? `sudo hidctl end mary 203.0.113.66`. If Mary has no session of her own any more, sign in on the real page.
~ if nosession(mary, 203.0.113.66) && !in(mary, 10.20.4.70): The stranger is out, but Mary, too. Sign in once more on the real page, with the phone.
~ if nosession(mary, 203.0.113.66): The stranger is out. Open the panel as well: `https://id-harbourline.example/panel`.
~ if sentLike(/id-harbourline\.example\/panel 200/): You have seen it. Now end the session of the stranger.
## five > Which method against what?
Every method is better than a password alone. But they are not equal. Ask for each of them: what does an attacker really need?
? Three of them you have seen in this lab: Jason, Lily and Mary. The robot is from the last lab.
? The security key does not ask the person whether the address is right. It checks it itself.
? Question: `Ask until the person gives up`. SMS: `Take over the phone number`. App: `Pass it on through a false page`. Robot: `Read the file in which it is stored`. Security key: `None of these`.
~ if case.app == open: The app: no network and no number is needed. But where does the person type the six digits?
~ if case.key == open: The security key signs only for the address for which it was made. What can the false page do with that?
