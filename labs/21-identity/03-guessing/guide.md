# One day, three guests
## count > Reading the log
A log with hundreds of lines says nothing until you count. Begin with the addresses, because that is what one attacker usually has in common with himself.
? Take the lines with `login-failed`, cut out the address, and count equal ones.
? `sort | uniq -c | sort -rn` counts and puts the largest number at the top.
? `grep login-failed /var/log/harbour-id/auth.log | grep -o 'ip=.*' | sort | uniq -c | sort -rn | head`. The first one is **198.51.100.23**.
~ ans 203.0.113.88: This is the second one. Sort by the number: `sort -rn`.
~ cmd /uniq -c(?!.*sort -r)/: Counted. Now put the largest number first: `| sort -rn`.
## loud > Three attacks
212 tries, one or two seconds apart. The name of the program is `python-requests`, so nobody sat there and typed. This is the attack that Paige has seen.
? Take only the lines of 198.51.100.23, and look at the names.
? `grep 198.51.100.23 /var/log/harbour-id/auth.log | grep -o 'user=[^ ]*' | sort -u`
? Only paige. So the answer is **1**, and this is brute force.
~ ans 212: That is the number of tries. How many different names are in these lines?
~ ans paige: Right, only she. The task asks for the number of accounts.
## list > Three attacks
This one looks completely different: a new name with every line. Many of them are addresses at mail providers. Nobody here has such a name.
? The same command as before, with the other address.
? Count the lines at the end with `wc -l`.
? `grep 203.0.113.88 /var/log/harbour-id/auth.log | grep -o 'user=[^ ]*' | sort -u | wc -l` gives **118**.
~ ans 117: You counted only the failed ones. One line of this address is no failure.
~ ans 1: That was the first attacker. This one has the address 203.0.113.88.
## hit > Reading the log
The list came from a website that has nothing to do with Harbourline. Somebody here used the same password in both places. Look for the one line that is not a failure.
? Successful ones have `event=login`, with a space behind it.
? `grep 203.0.113.88 /var/log/harbour-id/auth.log | grep 'event=login '`
? It is **tyler**.
~ ans jason: He is on the list, but his password here is another one. Look for `event=login` without `-failed`.
~ ans lily: She is on the list, but her password here is another one. Look for `event=login` without `-failed`.
## slow > Three attacks
No address stands out, no account has many failures. This is why Paige has not seen it. But look at the time: all eight accounts, one after the other, and then again from the beginning.
? Look at everything from 22:00 on.
? `grep '2026-11-17 22' /var/log/harbour-id/auth.log`. Look for the one line with `event=login `.
? At 22:49 it worked for **owen**.
~ ans tyler: He was the victim at half past three in the morning. This is another attack.
~ ans paige: Her account only had failures in the evening. Look for `INFO` at the beginning of a line.
## out > When somebody got in
Two strangers are inside, at this moment. First throw them out, then change the lock. In the other order, they stay where they are.
? `sudo hidctl sessions` shows who is signed in, and from where.
? `sudo hidctl end tyler` ends the sessions. `sudo hidctl new-password tyler` cancels the password.
? Do both for `tyler` and for `owen`.
! sudo hidctl end tyler
! sudo hidctl new-password tyler
! sudo hidctl end owen
! sudo hidctl new-password owen
~ if nosession(tyler) && nosession(owen): Both are out. But the strangers know the passwords, and can come back: `new-password`.
~ if user(tyler, must == true) && !nosession(tyler): The password is cancelled, but the session is still open: `sudo hidctl end tyler`.
~ if user(tyler, must == true): Tyler is done. Now the same for owen.
~ cmd /^hidctl/: This command needs root: put `sudo` in front.
# The page talks
## tells > Your page talks too much
To spray passwords, you need names. Some are on the website of the company. The others you can ask for, if the page is honest in the wrong place.
? `curl` with `-d 'user=mary&password=x'` to `https://id.harbourline.lab/api/login`.
? Then the same with `user=nobody`. Read the texts, not only the code.
? `curl -s -d 'user=mary&password=x' https://id.harbourline.lab/api/login` and `curl -s -d 'user=nobody&password=x' https://id.harbourline.lab/api/login`
! curl -s -d 'user=mary&password=x' https://id.harbourline.lab/api/login
! curl -s -d 'user=nobody&password=x' https://id.harbourline.lab/api/login
~ if rawLike(/user=mary[\s\S]*=>\n[\s\S]*The password is wrong/i): For mary: the password is wrong. So she exists. Now ask for `nobody`.
~ prog curl
## same > Your page talks too much
The page may know the difference, and so may your log. Only the visitor must not see it. After the repair, both cases give the same text, the same code, and need the same time.
? The setting is `LOGIN_SAME_ANSWER`. Then restart.
? `sudo sed -i 's/^LOGIN_SAME_ANSWER.*/LOGIN_SAME_ANSWER = True/' /srv/harbour-id/settings.py`, then `sudo systemctl restart harbour-id`
? Ask again for `nobody`: the name or the password is wrong.
! sudo sed -i 's/^LOGIN_SAME_ANSWER.*/LOGIN_SAME_ANSWER = True/' /srv/harbour-id/settings.py
! sudo systemctl restart harbour-id
! curl -s -d 'user=mary&password=x' https://id.harbourline.lab/api/login
! curl -s -d 'user=nobody&password=x' https://id.harbourline.lab/api/login
~ if idset(LOGIN_SAME_ANSWER == True): The setting works. Test it: send a wrong password for `nobody` once more.
~ if has(/srv/harbour-id/settings.py, /^LOGIN_SAME_ANSWER\s*=\s*True/m): The file is right. Restart the service, so that it reads the file.
# Limits
## limit > Limits and locks
The first two attackers sent hundreds of requests from one address. A limit would have stopped them after ten. Write it down, and then test it yourself. A defence that nobody has tested is only a hope.
? `LIMIT_PER_ADDRESS = 10`, then restart.
? A loop sends many tries: `for i in $(seq 12); do ...; done`. The lesson has it.
? `for i in $(seq 12); do curl -s -o /dev/null -w '%{http_code}\n' -d "user=mary&password=wrong$i" https://id.harbourline.lab/api/login; done`. The last ones say 429.
! sudo sed -i 's/^LIMIT_PER_ADDRESS.*/LIMIT_PER_ADDRESS = 10/' /srv/harbour-id/settings.py
! sudo systemctl restart harbour-id
! for i in $(seq 12); do curl -s -o /dev/null -w '%{http_code}\n' -d "user=mary&password=wrong$i" https://id.harbourline.lab/api/login; done
~ if idset(LIMIT_PER_ADDRESS == 10): The limit works. Now send more than ten wrong passwords within ten minutes.
~ if has(/srv/harbour-id/settings.py, /^LIMIT_PER_ADDRESS\s*=\s*\d+/m): The file has changed. Restart the service.
~ prog curl
## lock > Limits and locks
It sounds reasonable: three wrong passwords, and the account is closed for 15 minutes. Banks do it with your card. Now look at it with the eyes of somebody who does not want to get in at all. He wants that nobody else gets in.
? `LOCK_AFTER = 3`, restart, then `labclock +10m`, so that the limit for your address is over.
? Three wrong passwords for mary, for example with the loop and `$(seq 3)`.
? `for i in 1 2 3; do curl -s -d "user=mary&password=wrong$i" https://id.harbourline.lab/api/login; done`
! sudo sed -i 's/^LOCK_AFTER.*/LOCK_AFTER = 3/' /srv/harbour-id/settings.py
! sudo systemctl restart harbour-id
! labclock +10m
! for i in 1 2 3; do curl -s -d "user=mary&password=wrong$i" https://id.harbourline.lab/api/login; done
~ if idset(LOCK_AFTER == 3) && sinceLike(limit, /login 429/): Your address is over the limit. `labclock +10m`, then three wrong passwords.
~ if idset(LOCK_AFTER == 3): The lock is ready. Now three wrong passwords for mary, one after the other.
## victim > Limits and locks
Mary did nothing wrong. She sits at her desk with the right password, and the system does not let her in. You are not her thief, you are only a nuisance. And you could do it to all eight people, every 15 minutes.
? Send the correct password, `Lantern-Quay-7`, and let curl print the code.
? `curl -s -o /dev/null -w '%{http_code}\n' -d 'user=mary&password=Lantern-Quay-7' https://id.harbourline.lab/api/login`
? The answer is **423**, Locked.
~ ans 429: This is the limit for your address. Move the clock with `labclock +10m`, lock mary again with three wrong passwords, and then send the right one.
~ ans 200: The lock was over already, or never there. Send three wrong passwords first, and then at once the right one.
~ ans 401: Is the password right? `Lantern-Quay-7`, with capitals and hyphens.
## free > Limits and locks
The limit for the address stays. It hits the one who guesses, and not the one who is guessed. For the account, a much higher number is better, and a second proof is better still.
? `LOCK_AFTER = None`, then restart.
? Then the correct password once more.
? `sudo sed -i 's/^LOCK_AFTER.*/LOCK_AFTER = None/' /srv/harbour-id/settings.py`, restart, and sign in as mary.
! sudo sed -i 's/^LOCK_AFTER.*/LOCK_AFTER = None/' /srv/harbour-id/settings.py
! sudo systemctl restart harbour-id
! curl -s -d 'user=mary&password=Lantern-Quay-7' https://id.harbourline.lab/api/login
~ if idset(LOCK_AFTER == None): The lock is off. Now sign in as mary with the correct password. If you get 429, `labclock +10m` first.
~ if has(/srv/harbour-id/settings.py, /^LOCK_AFTER\s*=\s*None/m): The file is right. Restart the service.
## leaked > Reading the log
Tyler was not the only one on that list. The other names had luck: their stolen password was a different one. Somebody should tell them, before the thieves try again with `Summer2027!`.
? The reason stands in `why=`. For strangers it is `unknown-user`.
? `grep 203.0.113.88 /var/log/harbour-id/auth.log | grep -v unknown-user`. `-v` shows the lines that do *not* fit.
? tyler, jason and lily: **3**.
~ ans 2: These are the ones with a wrong password. Tyler belongs to them as well.
~ ans 118: That is the whole list. How many of them are not `unknown-user`?
