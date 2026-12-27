# A pair of tokens
## two > Two tokens
The sign-in looks as before, but the answer is longer. Read the names on the left side. One token you know already. The other one is the answer to Martin's wish to type his password only once.
? Run the command from the task.
? The answer has four fields. Two of them are tokens.
? The second one is called **refresh_token**.
~ ans access_token: You know this one from the last labs. There is another one below it.
~ ans token_type: This says only how the token is sent. Look for another token.
## begin > Two tokens
You can take the access token apart. The other one has nothing inside. It is a random text, and only the server knows what it stands for. Exactly like a session id.
? Store the answer in variables. The three lines stand in the lesson, under "Two tokens".
? `jwt decode $R` says: The JWT provided is invalid. It has no three parts. `echo $R` shows it.
? It begins with **rt_**.
~ ans eyJ: That is the access token. Look at the refresh token.
## days > Two tokens
Such a token must live long, otherwise it would be useless. How long, stands in the settings of the service. The number is written as a calculation, so that people can read it.
? `grep REFRESH /srv/fleet/settings.py`
? `14 * 86400`. A day has 86400 seconds.
? So it lives **14** days.
~ ans 1209600: These are the seconds. The setting shows you the days, too.
~ ans 15: These are the minutes of the access token.
## renew > Two tokens
Now the normal life of an app. The access token has expired, the service says 401. The app does not ask you. It shows the refresh token, gets a new access token, and tries again.
? `labclock +20m`, and then the refresh: `curl -d "refresh_token=$R" https://fleet.harbourline.lab/token/refresh`. Double quotes, so that bash replaces `$R`.
? Store the answer, and take the new access token out of it, as at the sign-in.
? Then `curl -H "Authorization: Bearer $T" https://fleet.harbourline.lab/ships`
! A=$(curl -s -d 'user=mary&password=Lantern-Quay-7' https://fleet.harbourline.lab/login)
! R=$(echo "$A" | grep refresh_token | cut -d'"' -f4)
! labclock +20m
! A=$(curl -s -d "refresh_token=$R" https://fleet.harbourline.lab/token/refresh)
! T=$(echo "$A" | grep access_token | cut -d'"' -f4)
! curl -s -H "Authorization: Bearer $T" https://fleet.harbourline.lab/ships
~ cmd /-d '[^']*\$R/: In single quotes, bash does not replace `$R`. Use double quotes.
~ if handLike(/^POST \/token\/refresh [\s\S]*unknown refresh token/): The server does not know this token. Look at it with `echo $R`. It must begin with `rt_`.
~ if handLike(/^POST \/token\/refresh [\s\S]*=>\nHTTP\/\S+ 200/): You have a new access token. Take it out of the answer, and use it for `/ships`.
~ prog curl
# The long one is stolen
## again > Rotation
The app has used the refresh token, and still has it. So a copy still works. Imagine that somebody has read it from the backup of a phone. Nobody would ever notice.
? Send exactly the same `$R` as before.
? `curl -d "refresh_token=$R" https://fleet.harbourline.lab/token/refresh`
? Repeat it as often as you like. It always works.
! curl -s -d "refresh_token=$R" https://fleet.harbourline.lab/token/refresh
~ if handLike(/^POST \/token\/refresh [\s\S]*=>\nHTTP\/\S+ 200/): That worked. Now the same command again, with the same `$R`.
~ prog curl
## rotate > Rotation
A ticket that works only once is much harder to steal. Each refresh brings two new tokens, and the old refresh token is dead. The app must remember the new one each time.
? `REFRESH_ROTATE = True`, then `sudo systemctl restart fleet`.
? Sign in again and store `$R`. Then use the same `$R` two times.
? The first time you get a pair. The second time: refresh token was already used.
! sudo sed -i 's/^REFRESH_ROTATE.*/REFRESH_ROTATE = True/' /srv/fleet/settings.py
! sudo systemctl restart fleet
! A=$(curl -s -d 'user=mary&password=Lantern-Quay-7' https://fleet.harbourline.lab/login)
! R=$(echo "$A" | grep refresh_token | cut -d'"' -f4)
! curl -s -d "refresh_token=$R" https://fleet.harbourline.lab/token/refresh
! curl -s -d "refresh_token=$R" https://fleet.harbourline.lab/token/refresh
~ if setting(fleet, REFRESH_ROTATE == True): The setting is active. Sign in, and then use one refresh token two times.
~ if has(/srv/fleet/settings.py, /^REFRESH_ROTATE\s*=\s*True/m): The file is right. Restart the service.
~ prog systemctl
## reuse > Rotation
Now the clever part. If a used token comes back, something is wrong: somebody has a copy. The server ends the whole sign-in, with all tokens that came from it. Play both people, one after the other.
? `REFRESH_REUSE_ENDS_ALL = True`, restart, sign in as Mary, and store her token in `$R`.
? The thief is faster: `B=$(curl -s -d "refresh_token=$R" https://fleet.harbourline.lab/token/refresh)`, and `R2=$(echo "$B" | grep refresh_token | cut -d'"' -f4)`. Then Mary uses `$R`.
? Then the thief tries his new token: `curl -d "refresh_token=$R2" https://fleet.harbourline.lab/token/refresh`. The answer: this sign-in was ended.
! sudo sed -i 's/^REFRESH_REUSE_ENDS_ALL.*/REFRESH_REUSE_ENDS_ALL = True/' /srv/fleet/settings.py
! sudo systemctl restart fleet
! A=$(curl -s -d 'user=mary&password=Lantern-Quay-7' https://fleet.harbourline.lab/login)
! R=$(echo "$A" | grep refresh_token | cut -d'"' -f4)
! B=$(curl -s -d "refresh_token=$R" https://fleet.harbourline.lab/token/refresh)
! R2=$(echo "$B" | grep refresh_token | cut -d'"' -f4)
! curl -s -d "refresh_token=$R" https://fleet.harbourline.lab/token/refresh
! curl -s -d "refresh_token=$R2" https://fleet.harbourline.lab/token/refresh
~ if has(/var/log/fleet/app.log, /event=reuse-detected/): The server has noticed it. Now try the **new** token, the one that the thief got.
~ if setting(fleet, REFRESH_REUSE_ENDS_ALL == True): The setting is active. Sign in, use the token once, and then use the same one again.
~ prog systemctl
## wrong > Two tokens
Each token has its own door. The access token opens the services, the refresh token opens only the refresh. A server that mixes them up gives a thief a longer life than he deserves.
? The same request as before, but with `$T` instead of `$R`.
? `curl -d "refresh_token=$T" https://fleet.harbourline.lab/token/refresh`
? The field `error` says **invalid_grant**. This word comes from the standard OAuth 2.0.
~ ans invalid_token: This is the answer of the services. What does `/token/refresh` say?
~ ans unknown refresh token: This is the message. What stands at `error`?
# Signing out
## out > Signing out
Martin is right. The sign-out ends the refresh token, and that is all. The access token was signed earlier, and its end is still in the future. The service checks it, and finds nothing wrong.
? Sign in, and store `$T` and `$R`.
? `curl -d "refresh_token=$R" https://fleet.harbourline.lab/logout`
? Then `curl -H "Authorization: Bearer $T" https://fleet.harbourline.lab/ships`. The ships still come.
! A=$(curl -s -d 'user=mary&password=Lantern-Quay-7' https://fleet.harbourline.lab/login)
! T=$(echo "$A" | grep access_token | cut -d'"' -f4)
! R=$(echo "$A" | grep refresh_token | cut -d'"' -f4)
! curl -s -d "refresh_token=$R" https://fleet.harbourline.lab/logout
! curl -s -H "Authorization: Bearer $T" https://fleet.harbourline.lab/ships
~ if sentLike(/POST https:\/\/fleet\S+\/logout 200/): You are signed out. Now use the access token `$T` that came from the **same** sign-in.
~ prog curl
## minutes > Signing out
How bad is it? That depends on one number. In the worst case, somebody signs out directly after the sign-in.
? `grep ACCESS_TOKEN_SECONDS /srv/fleet/settings.py`
? 900 seconds. Divide by 60.
? At most **15** minutes.
~ ans 900: These are the seconds. Divide by 60.
~ ans 14: Those are the days of the refresh token. It is ended at once. The question is about the access token.
## shorter > Signing out
The simplest way: make the number smaller. It costs nothing but a few more refreshes, and nobody sees them. Many services use five to fifteen minutes.
? `ACCESS_TOKEN_SECONDS = 300`, then restart.
? Sign in again. The answer says `"expires_in": 300`.
? Tokens that were made before keep their old end.
! sudo sed -i 's/^ACCESS_TOKEN_SECONDS.*/ACCESS_TOKEN_SECONDS = 300/' /srv/fleet/settings.py
! sudo systemctl restart fleet
! curl -s -d 'user=mary&password=Lantern-Quay-7' https://fleet.harbourline.lab/login
~ if setting(fleet, ACCESS_TOKEN_SECONDS == 5): These are seconds. Five minutes are 300.
~ if setting(fleet, ACCESS_TOKEN_SECONDS == 300): The setting is active. Sign in once, and look at `expires_in`.
## list > Signing out
If five minutes are too long, the service must look into a list with every request. It finds the number of the sign-in in the claim `jti`. Now a sign-out works at once, and the service has to do more work.
? `CHECK_REVOKED = True`, then restart.
? The same test as before: sign in, sign out, then `/ships` with the access token of this sign-in.
? The answer is 401: token was revoked.
! sudo sed -i 's/^CHECK_REVOKED.*/CHECK_REVOKED = True/' /srv/fleet/settings.py
! sudo systemctl restart fleet
! A=$(curl -s -d 'user=mary&password=Lantern-Quay-7' https://fleet.harbourline.lab/login)
! T=$(echo "$A" | grep access_token | cut -d'"' -f4)
! R=$(echo "$A" | grep refresh_token | cut -d'"' -f4)
! curl -s -d "refresh_token=$R" https://fleet.harbourline.lab/logout
! curl -s -H "Authorization: Bearer $T" https://fleet.harbourline.lab/ships
~ if setting(fleet, CHECK_REVOKED == True): The setting is active. Test it: sign in, sign out with `$R`, then ask for the ships with `$T`.
~ prog systemctl
