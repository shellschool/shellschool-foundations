# A second proof
## setup > The idea
The page shows a key, and you give this key to the phone. That is the only moment at which they exchange anything. The six digits at the end prove to the server that the phone has understood it.
? Tidebrowser: sign in as mary, `Security`, and `Set up` in the line `Code from an app`.
? Open the window **Phone**, tab `Codes`, `Add an account`. Type the key from the page. Spaces do not matter.
? Then type the six digits of the phone into the page, and press `Connect`.
~ if codes(Harbour ID): The phone has the key. Now type its six digits into the page, and press `Connect`.
~ if logLike(/totp-setup-failed/): The code did not fit. Compare the key letter by letter, or take the newest code.
~ if proof(mary, pwd): You are signed in. The page `Security` is in the menu at the top.
## enter > The idea
Something that Mary knows, and something that she has. The thief from last night had only the first one. He would stand here now, and could not go on.
? `Account`, `Sign out`, then the sign-in page again.
? After the password, the page asks for six digits. The phone shows them.
? If the digits change while you type, take the new ones.
~ if logLike(/second-failed user=mary/): The code was wrong or too old. Look at the phone again.
~ if proof(mary, pwd): You are still signed in from before. Sign out first.
# Calculate it
## counter > Calculate it yourself
This is the whole secret of the clock: a number that grows by one every 30 seconds. Phone and server calculate it for themselves, and get the same number everywhere in the world.
? `date -d '...' +%s` gives the seconds since 1970. Divide by 30.
? `echo $(( $(date -d '2026-11-18 09:15:00 UTC' +%s) / 30 ))`
? The number is **59833110**.
~ ans 1794993300: These are the seconds. Divide them by 30.
~ cmd /^date\b(?!.*%s)/: You need the time in seconds. The format is `+%s`.
## last > Calculate it yourself
The counter goes through an HMAC together with the key. Without the key, nobody can calculate this result, even if he knows the time exactly. The last digit is a pointer to the place where the code is cut out.
? The command is step 2 in the lesson. The bytes of the number are 03 90 fb 16, with four zero bytes in front.
? `printf '\x00\x00\x00\x00\x03\x90\xfb\x16' | openssl dgst -sha1 -mac HMAC -macopt hexkey:48656c6c6f21deadbeef`
? The result ends with **5**.
~ cmd /hexkey:JBSW/: This is the Base32 form. After `hexkey:` you need the hex form: `48656c6c6f21deadbeef`.
~ cmd /echo.*openssl/: `echo` adds the end of the line, so the result is another one. Use `printf` with the eight bytes.
~ ans d65: Only the last digit.
## hand > Calculate it yourself
Four bytes are a large number, more than a billion. People cannot type that in 30 seconds. So only the last six decimal digits are used. That is the only reason why the code has six digits.
? In the shell, `%` gives the remainder of a division. A number in hex begins with `0x`.
? `echo $(( 0x5b46083d % 1000000 ))`
? The result is 316285. Check it: `oathtool --totp -b -N '2026-11-18 09:15:00 UTC' JBSWY3DPEHPK3PXP`
! echo $(( 0x5b46083d % 1000000 ))
~ cmd /0x5b46083d\s*\//: `/` divides. You need the remainder, that is `%`.
~ cmd /5b46083d/: Did you write `0x` in front, and one million with six zeros?
## robot > In the terminal
A program can do what your phone does, if it has the key. The robot signs in every hour, and nobody has to hold a phone. It is practical. It also shows that the key is everything.
? Name, password and key are in `robot.txt`. First `/api/login`, then `/api/second`, with the same cookie file.
? `curl -s -c jar.txt -d 'user=probe&password=Night-Watch-Robot-5' https://id.harbourline.lab/api/login`
? Then `curl -s -b jar.txt -c jar.txt -d "code=$(oathtool --totp -b NVQXE5DJNZUXGZLL)" https://id.harbourline.lab/api/second`
! curl -s -c jar.txt -d 'user=probe&password=Night-Watch-Robot-5' https://id.harbourline.lab/api/login
! curl -s -b jar.txt -c jar.txt -d "code=$(oathtool --totp -b NVQXE5DJNZUXGZLL)" https://id.harbourline.lab/api/second
~ if rawLike(/api\/second[\s\S]*sign in with the password first/): The second request needs the cookie of the first one: `-c jar.txt` in the first, `-b jar.txt` in the second.
~ if rawLike(/api\/second[\s\S]*wrong, or too old/): The code is wrong. The key is in Base32, so `oathtool` needs `-b`, and also `--totp`.
~ if rawLike(/api\/login[\s\S]*second proof needed/): The password is right. Now the code, to `/api/second`, with the cookie.
~ prog curl
# When the key gets out
## leak > The idea
Lily wanted help, and sent the text of her QR code to everybody. Tyler only wanted to be friendly. But from that moment, twelve people could make her codes, and the chat keeps the message for years.
? The word behind `secret=` is the key. A new password would not change it.
? The key must be thrown away. `sudo hidctl --help` shows how.
? `sudo hidctl drop-method lily totp`. Tomorrow she sets up a new app, with a new key.
! sudo hidctl drop-method lily totp
~ cmd /hidctl (off|new-password|end)/: This does not change the key. You want to remove the method: `drop-method`.
~ cmd /^hidctl/: This command needs root: put `sudo` in front.
## drift > Clocks and windows
Martin did nothing wrong, except that he set his clock by hand. His app calculates perfectly, but for another moment. `oathtool` can look for the step to which his code belongs.
? `-w 20` looks 20 steps to both sides, `-N` says at which time. Behind the key comes the code.
? `oathtool --totp -b -w 20 -N '2026-11-18 09:18:30 UTC' KRUGKIDROVUWG2ZA` and the code from `martin.txt`.
? It prints **7**. Seven steps of 30 seconds: his phone is three and a half minutes slow.
~ ans 0: That would be a perfect clock. Did you use the time of the message, with `-N`?
~ ans 3.5: These are minutes. One step has 30 seconds.
~ cmd /oathtool(?!.*-N).*KRUG/: Without `-N`, it uses the time of now. Martin wrote at 09:18:30.
## many > Clocks and windows
This setting helped Martin, and it helped every attacker, too. A code that somebody saw ten minutes ago still works. And guessing is fourteen times easier than before.
? 20 steps before, 20 steps after.
? And the one of now.
? 20 + 1 + 20 = **41**.
~ ans 40: And the code of this moment?
~ ans 20: In both directions.
~ ans 3: That is the good setting, with a window of 1.
## tight > Clocks and windows
Three lines. After this, a stolen code is worth nothing, and a program that guesses is thrown out after five tries. Martin gets a better help: `Set the time automatically`.
? The lines are `TOTP_WINDOW`, `TOTP_ONLY_ONCE` and `MFA_TRIES`.
? `1`, `True` and `5`, then `sudo systemctl restart harbour-id`.
? `sudo sed -i 's/^TOTP_WINDOW.*/TOTP_WINDOW = 1/; s/^TOTP_ONLY_ONCE.*/TOTP_ONLY_ONCE = True/; s/^MFA_TRIES.*/MFA_TRIES = 5/' /srv/harbour-id/settings.py`
! sudo sed -i 's/^TOTP_WINDOW.*/TOTP_WINDOW = 1/; s/^TOTP_ONLY_ONCE.*/TOTP_ONLY_ONCE = True/; s/^MFA_TRIES.*/MFA_TRIES = 5/' /srv/harbour-id/settings.py
! sudo systemctl restart harbour-id
~ if idset(TOTP_WINDOW == 0): Zero is too strict. The code would be refused when it changes while you type.
~ if idset(TOTP_WINDOW == 1): The window is right. Look at the other two lines.
~ if has(/srv/harbour-id/settings.py, /^TOTP_WINDOW\s*=\s*1\s*(#|$)/m): The file has changed. Restart the service.
## twice > Clocks and windows
Imagine somebody behind you, who reads the six digits over your shoulder and is quick. Before the repair he had more than ten minutes. Now you were first, and the code is used up.
? Store the code in a variable, so that both sign-ins use the same: `C=$(oathtool --totp -b NVQXE5DJNZUXGZLL)`
? Then twice: the password with `-c jar.txt`, and the code with `-d "code=$C"`.
? The second time, the answer is: this code was used already.
! C=$(oathtool --totp -b NVQXE5DJNZUXGZLL)
! for i in 1 2; do curl -s -c jar.txt -o /dev/null -d 'user=probe&password=Night-Watch-Robot-5' https://id.harbourline.lab/api/login; curl -s -b jar.txt -c jar.txt -d "code=$C" https://id.harbourline.lab/api/second; done
~ if sinceLogLike(tight, /event=login user=probe method=pwd.otp/): The first one worked. Now sign in again from the beginning, with the same code.
~ if sinceLogLike(tight, /user=probe method=totp why=wrong-code/): This code was wrong, not used. It must be a fresh one that has just worked. `echo $C` shows it.
# Without the phone
## codes > When the phone is gone
Eight codes, each of them for one use. The server shows them one time, and then never again. Whoever has one needs no phone, so treat them like a key to your flat.
? `Security`, the line `Recovery code`, then `Make new recovery codes`.
? If you are signed out: sign in with the password and a code from the phone.
? Write one of the codes down, or copy it. You need it in the next task.
~ if proof(mary, pwd+otp): You are signed in. Click `Security`, and look at the last line of the table.
~ if logLike(/user=mary method=totp why=code-used/): Each code works only once now. Wait for the next one on the phone.
## lost > When the phone is gone
The phone lies on the ground of the harbour. The account does not, because Mary had a plan. After this, one code is used up, and she gets a message about it. If it was not her, she would know.
? `Account`, `Sign out`. Then the password as usual.
? On the next page, do not fill in the first field. Look for `Lost your phone?`.
? Type one of the recovery codes, for example `ab12-cd34`, and press `Use it`.
~ if logLike(/user=mary method=codes why=wrong-code/): This code is not on the list, or it was used. If you have lost them, make new ones.
~ if user(mary, codes >= 1) && proof(mary, pwd+otp): Sign out first, and then sign in with the password and a recovery code.
