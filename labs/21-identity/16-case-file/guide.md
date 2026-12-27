# What happened?
## spray > Everything together
Begin where it began. Three addresses, two rounds, four seconds between the tries. No single account looks strange.
? `grep 'ip=192.0.2' /var/log/harbour-id/auth.log`
? Print only the names, and each name once: `grep -o 'user=[a-z]*' | sort -u | wc -l`
? He tried **12** accounts.
~ ans /^2[0-9]$/: That is the number of tries. Count each account only once: `sort -u`.
~ ans 7: These are the accounts that exist. He also tried names that nobody has, such as `info`.
## hit > Everything together
A wrong password gives `login-failed`. When the password is right, the next question comes, and this leaves a different line.
? Look only at the second round, from 11:11.
? `grep second-failed /var/log/harbour-id/auth.log`
? It was **tyler**.
~ ans lily: Her password was right, too, but her second proof did not hold. Who has codes from an app?
## yes > A picture of the time
Lily pressed No many times. Read the answers one after the other, and look at the clock.
? `grep 'push-answer user=lily' /var/log/harbour-id/auth.log`
? The last one is `answer=yes`.
? It was at **12:44**.
~ ans /12[:.]31/: That is the first question. Look for the answer `yes`.
~ ans /11[:.]/: In the morning her phone was only asked once, and nobody answered. Look at the time of lunch.
## back > A picture of the time
Lily was asleep, and no question reached her phone. So he had brought his own second proof. When did he make it?
? `grep 'user=lily' /var/log/harbour-id/auth.log | grep -v push`
? Look at `method=` in the line of 06:30, and at the line `method-added` of the day before.
? He used **otp**, a code from his own app.
~ ans push: The method of 06:30 is another one. Read the line again.
~ ans pwd: That is the first proof. What stands behind the plus?
## app > A picture of the time
Code apps can be found. An application with the right `offline_access` is quieter. It does not even need a sign-in.
? Look for the event `consent`.
? `grep 'event=consent' /var/log/harbour-id/auth.log`
? The client is **port-sync**.
~ ans crew-app: This one belongs to Paige and to the company. Look at the account of Lily.
## took > Everything together
Now you know his two addresses, the one from noon and the one from this morning. See what they did in Locker, and in which order.
? `cat evidence/locker.log`, and look at both addresses that do not begin with `10.`.
? You know this address from the last lab. It gives a list, not a single payslip.
? The path is **/api/staff**.
~ ans /payslips/: That was only the list of Lily's own payslips. What came three minutes later?
# Out with him
## out > The commands
Four things hang on this account that are not hers, or that he knows. Take them one by one, and look with `show` between.
? `sudo hidctl show lily`, `sudo hidctl sessions lily`, `sudo hidctl apps lily`
? You need `end`, `new-password`, `drop-method` and `drop-app`.
? `sudo hidctl end lily`, `sudo hidctl new-password lily`, `sudo hidctl drop-method lily totp`, `sudo hidctl drop-app lily port-sync`
! sudo hidctl end lily
! sudo hidctl new-password lily
! sudo hidctl drop-method lily totp
! sudo hidctl drop-app lily port-sync
~ if user(lily, must == true) && user(lily, totp == true): The password is new. But his code app is still in her account: `sudo hidctl drop-method lily totp`
~ if user(lily, must == true) && !nosession(lily): He does not need the password at the moment, because he is still signed in: `sudo hidctl end lily`
~ if user(lily, must == true) && nosession(lily) && !noconsent(lily, port-sync): One thing is left. An application does not need a session. Look at `sudo hidctl apps`.
~ if user(lily, off == true): Lily has to work. Switch her on again with `sudo hidctl on lily`, and clean the account.
## saved > A picture of the time
This door held. But half of the key is in foreign hands, and the same password was used by two people.
? The person is Tyler.
? `sudo hidctl new-password tyler`
! sudo hidctl new-password tyler
~ if user(tyler, totp == false): His code app was the hero of the story. It should stay: `sudo hidctl allow tyler totp`, and he sets it up again.
## second > A picture of the time
On 15 November, somebody at a normal desk of the company said yes to the same application. He had probably followed a link in a mail.
? `sudo hidctl apps` shows the applications of everybody.
? `sudo hidctl drop-app jason port-sync`
! sudo hidctl apps
! sudo hidctl drop-app jason port-sync
~ if noconsent(paige, crew-app): You took the application of Paige away as well. That was the good one. Begin the lab again, or tell her to allow it once more.
# New rules
## guard > Prove it
He could try as often as he liked, and weak passwords were welcome as long as they had a sign in them.
? The names are `LIMIT_PER_ADDRESS`, `PASSWORD_MIN_LENGTH` and `PASSWORD_BLOCKLIST`.
? Edit `/srv/harbour-id/settings.py` with `sudo nano`, then `sudo systemctl restart harbour-id`.
? `sudo sed -i -e 's/^LIMIT_PER_ADDRESS = None/LIMIT_PER_ADDRESS = 20/' -e 's/^PASSWORD_MIN_LENGTH = 8/PASSWORD_MIN_LENGTH = 15/' -e 's/^PASSWORD_BLOCKLIST = False/PASSWORD_BLOCKLIST = True/' /srv/harbour-id/settings.py`
! sudo sed -i -e 's/^LIMIT_PER_ADDRESS = None/LIMIT_PER_ADDRESS = 20/' -e 's/^PASSWORD_MIN_LENGTH = 8/PASSWORD_MIN_LENGTH = 15/' -e 's/^PASSWORD_BLOCKLIST = False/PASSWORD_BLOCKLIST = True/' /srv/harbour-id/settings.py
! sudo systemctl restart harbour-id
~ if has(/srv/harbour-id/settings.py, /LIMIT_PER_ADDRESS = \d/) && idset(LIMIT_PER_ADDRESS == None): The file is changed, but the service still has the old rules. Restart it.
## quiet > Everything together
A question that can be answered in the sleep is not a proof. With the number, Lily would have needed to see his screen.
? The names begin with `PUSH_`.
? `PUSH_NUMBER = True` and `PUSH_LIMIT = 3`, then restart.
! sudo sed -i -e 's/^PUSH_NUMBER = False/PUSH_NUMBER = True/' -e 's/^PUSH_LIMIT = None/PUSH_LIMIT = 3/' /srv/harbour-id/settings.py
! sudo systemctl restart harbour-id
~ if idset(PUSH_NUMBER == True) && idset(PUSH_LIMIT == None): The number is there. The limit is missing: no phone should ring all night.
## proof > Prove it
Play the attacker of 11:02 against your own rule. The line is ready in the lesson.
? A loop with `for i in $(seq 25)`, and `curl` with JSON in it.
? Look at the last numbers. They must be 429.
! for i in $(seq 25); do curl -s -o /dev/null -w '%{http_code} ' -H 'Content-Type: application/json' -d '{"user": "mary", "password": "wrong"}' https://id.harbourline.lab/api/login; done
~ if logLike(/event=login-failed user=mary why=wrong-password agent=\S*curl/) && !logLike(/why=address-limit/): You got 401, that is a good start. The limit counts to 20 in ten minutes. Go on.
## rep > The report
Everything that you need is in your notes. Each wrong field tells you where to look again.
? Open the app **Incident Report**.
? The times and names stand in the log, the rest is in the talk with Lily.
? The access of Lily's role was correct. The person behind it was not.
