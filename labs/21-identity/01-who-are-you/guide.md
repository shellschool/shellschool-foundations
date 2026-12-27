# At the door
## claim > Four questions at every door
You say that you are Mary. This is identification, and it costs nothing. The server asks for a proof, and this one is wrong. Look at the answer: it does not even tell you whether the name exists.
? Tidebrowser is open at the sign-in page. Type the name and the wrong password.
? Name `mary`, password `I-am-Mary`, then `Sign in`.
? In the terminal it works, too: `curl -d 'user=mary&password=I-am-Mary' https://id.harbourline.lab/api/login`
~ if proof(mary, pwd): You are inside already. For this task, type a wrong password: choose `Sign out` first.
## prove > Four questions at every door
Now comes the authentication. The password is a secret that only Mary and the server share. She gave it to you for this test, in writing. Without this permission, the same click would be a crime.
? The same page, the same name, and the password `Lantern-Quay-7`.
? Mind the capital letters and the two hyphens.
? `https://id.harbourline.lab/login`, `mary`, `Lantern-Quay-7`, `Sign in`
~ if sentLike(/POST https:\/\/id\S+login 429/): Too many wrong tries from this computer. `labclock +10m` in the terminal helps.
## fixed > Four questions at every door
The account page shows what the service knows about Mary. The name and the address are for people. The rights hang on the number, because it never changes and nobody else will ever get it.
? You are signed in. Open the page `Account`.
? The second line of the table is the fixed number.
? It is **7f3a91c2**.
~ ans mary: That is the name. It may change one day.
~ ans mary@harbourline.lab: An address may be given to somebody else one day. Look for the number.
# Two kinds of no
## may > Two refusals
The proof was good, and still the door stays closed. The page says so itself: we know who you are. This is the authorisation. It is a separate question, and the server must ask it for every single page.
? Stay signed in, and type the address of the admin page.
? `https://id.harbourline.lab/admin`
? The page says 403 Forbidden, and which role would be needed.
~ if sentLike(/GET https:\/\/id\S+\/admin 303/): You were not signed in, so the server sent you to the sign-in page. Sign in as mary first.
~ if tide.url ~ /\/login/: Sign in as mary first, then open the address `/admin`.
## nobody > Two refusals
The program curl has no cookie of Mary. For the server it is a stranger. So the answer is another one than before: first tell me who you are.
? `curl` with the address. The code is not in the text, so ask for it with `-w`.
? `curl -s -o /dev/null -w '%{http_code}\n' https://id.harbourline.lab/me`. Or use `curl -i` and read the first line.
? The code is **401**.
~ ans 403: That was the answer for Mary at `/admin`. Here nobody has signed in.
~ ans 200: Did you send a cookie with `-b`? Try it without.
~ prog curl
## role > Two refusals
The same request, but now with a proof. The sign-in gave you a cookie, and the cookie stands for "this is Mary, she has shown her password". The answer also tells you her role. A role is a name for a set of rights.
? First the sign-in with `-c jar.txt`, then the question with `-b jar.txt`.
? `curl -s -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://id.harbourline.lab/api/login`, then `curl -s -b jar.txt https://id.harbourline.lab/me`
? The role is **staff**.
~ ans admin: Paige is the admin. Look at the answer for Mary.
~ cmd /curl.*-b.*\/me/: Look for the line with `role` in the answer.
# The book of the doorman
## who > Accounting: the log
Every step left a line. Your own visit to `/admin` is in there, too, with the date of today. Somebody else was curious yesterday. That alone is no crime, but a security team wants to know it.
? Look for the word `forbidden` in the log.
? `grep forbidden /var/log/harbour-id/auth.log`. Compare the dates.
? The line of 2026-11-17 belongs to **jason**.
~ ans mary: This was you, today. Look at the date at the beginning of the line.
~ prog grep
## list > Accounting: the log
Now the question of Mary. The log knows the event, the time, the account and the address. The address belongs to a computer. Whether that helps depends on who sits there.
? The event has `price-list` in its name.
? `grep price-list /var/log/harbour-id/auth.log`
? The address at the end is **10.20.4.9**.
~ ans 10.20.4.51: From there `office` signed in in the morning. Look for the line with the deletion.
~ ans office: That is the account. The task asks for the address.
## shared > Shared accounts and service accounts
So who sat at 10.20.4.9? See how many computers use this account. If it were one, the case would be solved.
? Take the lines with `event=login user=office`, and look only at the addresses.
? `grep 'event=login user=office' /var/log/harbour-id/auth.log | grep -o 'ip=.*' | sort -u`
? There are **4** addresses. Anybody who knows the password could have done it.
~ ans 5: Did you count the line with the deletion as well? Its address is one of the four.
~ ans 3: One address is used by two accounts. Count all addresses that have `user=office` in their line.
## machine > Shared accounts and service accounts
Programs have accounts, too. They work at night, they never forget their password, and nobody notices when somebody else uses it. That makes them interesting for attackers.
? Look at the line at 02:00 in the night.
? Its `agent` is not a browser: `grep -v Tidebrowser /var/log/harbour-id/auth.log`
? The account is **svc-backup**.
~ ans office: People use this one, too many of them. Look for an account of a program.
~ ans www-data: That one is on Linux, in a later task. Look into the log.
# The same on Linux
## uid > Four questions at every door
On this server, accounts stand in a file. The kernel compares only numbers. Two names with the same number would be the same person for it.
? The command `id` shows the numbers of an account.
? `id paige`
? The number is **1002**.
~ ans 1000: This is your own number. Ask for paige.
~ cmd /^id$/: This shows your own account. Write the name behind it: `id paige`.
## nologin > Shared accounts and service accounts
A web server needs an account, because its files need an owner. But no person should ever work with it. So the system puts a program into the place of the shell that says no and ends.
? `getent passwd` shows the entry of an account.
? `getent passwd www-data`. The shell is the last part of the line.
? It is **/usr/sbin/nologin**.
~ ans /var/www: This is the home folder. The shell stands behind the last colon.
~ ans /bin/bash: This would be a real shell. Look at the line of www-data, not at your own.
# Know, have, are
## six > Three kinds of proof
Six things that people call a proof. One of them proves nothing. For the others ask yourself: what must a thief do to use it instead of you?
? Read the card first. Can it be told on the telephone? Then somebody knows it.
? The code of an app proves that you have the phone. A number on a payslip proves nothing.
? Password and PIN: `Something you know`. Security key and app: `Something you have`. Finger: `Something you are`. Staff number: `Not a proof`.
~ if case.app == open: The app: you type digits, but could you say the next ones without the phone?
~ if case.name == open: The staff number: who can read it on a payslip?
~ if case.pin == open: The PIN: look only at the four digits, not at the card.
