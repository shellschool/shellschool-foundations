# Change one number
## mine > The program
First see how it should be. Mary signs in and sees her own two payslips. Nothing is wrong with that.
? The page is open in Tide. Sign in, then click `Open 4102`.
? The answer appears below, in the line `amount`.
? She gets **2780** pounds.
~ ans /^410[29]$/: That is the number of the payslip. The pay is in the line `amount`.
## other > Five holes
Now the smallest attack of the world. You do not need a tool, only the address bar.
? Type the address, or change the last digit.
? Read the line `owner`.
? It belongs to **paige**.
~ ans /mary/: Look at the number in the address. Is it 4101?
## count > Reading the log
The stranger did not know which numbers exist. So he tried them all, one per second.
? `grep 198.51.100.23 /var/log/locker/access.log`
? `grep 'ip=198.51.100.23 GET /api/payslips/.* 200' /var/log/locker/access.log | wc -l`
? He got **14** payslips. That is everybody, for two months.
~ ans 36: So many numbers he tried. Count only those that ended with 200.
~ ans 15: One of these lines is the list without a number, or one comes from Owen himself at noon.
~ ans /^1[67]$/: You also counted the last lines with `old`. They come later. Only `/api/payslips/` with a number.
## owner > Five holes
The function gives the slip to everybody who is signed in. Add the missing question. The pay office has the role `pay` and must still read all of them.
? The function is `one_payslip` in `/srv/locker/app.py`. The names you need are `slip["owner"]`, `session["user"]` and `me()["role"]`.
? `if slip is None or (slip["owner"] != session["user"] and me()["role"] != "pay"):`
? Then `sudo systemctl restart locker`.
! sed -i 's/^    if slip is None:/    if slip is None or (slip["owner"] != session["user"] and me()["role"] != "pay"):/' /srv/locker/app.py
! sudo systemctl restart locker
~ if locker(others) && !locker(pay): Now the others are out, and so is the pay office. Lily has the role `pay` and must read every payslip.
~ if locker(others) && !locker(own): Now even the owner is refused. Read your condition aloud: when shall it refuse?
~ if has(/srv/locker/app.py, /slip\["owner"\] !=/) && !locker(others): The file looks different now. Did you restart the program? If the page says 502, look into `sudo journalctl -u locker -n 20`.
## loop > Tools for this lab
A repair without a test is a hope. Do what the stranger did, and enjoy the refusals.
? Get the session of Mary with `curl -c jar -d 'user=mary&password=Lantern-Quay-7' https://locker.harbourline.lab/login`.
? The loop over all numbers is in the lesson, under "Tools for this lab".
! curl -s -c jar -d 'user=mary&password=Lantern-Quay-7' https://locker.harbourline.lab/login
! for n in $(seq 4101 4114); do curl -s -b jar -o /dev/null -w "$n %{http_code}\n" https://locker.harbourline.lab/api/payslips/$n; done
~ cmd /payslips/: If every line says 401, curl has no session. First the sign-in with `-c jar`, then `-b jar` with each request.
# Only hidden
## hidden > Five holes
The page of Lily has one button more than the page of Mary. The script decides about it, in the browser. And the script is there for everybody to read.
? `curl -s https://locker.harbourline.lab/locker.js | grep staff`
? Open `https://locker.harbourline.lab/api/staff`, with Tide or with `curl -b jar`.
! curl -s https://locker.harbourline.lab/locker.js | grep staff
! curl -s -b jar https://locker.harbourline.lab/api/staff
## staff > Five holes
The comment in the code is honest: the page shows the button only to the pay office. The function must know this rule as well.
? Put two lines at the beginning of the function `staff`.
? `if me()["role"] != "pay":` and in the next line, four spaces deeper, `abort(403)`.
? Then restart `locker`.
! sed -i 's/^def staff():/def staff():\n    if me()["role"] != "pay":\n        abort(403)/' /srv/locker/app.py
! sudo systemctl restart locker
~ if locker(nostaff) && !locker(staff): The list is closed for everybody. The pay office needs it: let the role `pay` in.
~ if has(/srv/locker/app.py, /def staff\(\):\s+if/) && !locker(nostaff): Did you restart the program? And does your rule also refuse Martin? He is a boss, but not the pay office.
# Whom do you believe?
## boss > Five holes
This function has a check. Read carefully where it gets its answer from.
? `grep -A8 'def approve' /srv/locker/app.py`
? It reads the role out of the JSON that you send. So send `{"role": "boss"}` with POST.
? `curl -s -b jar -H 'Content-Type: application/json' -d '{"role": "boss"}' https://locker.harbourline.lab/api/holidays/31/approve`
! curl -s -b jar -H 'Content-Type: application/json' -d '{"role": "boss"}' https://locker.harbourline.lab/api/holidays/31/approve
~ cmd /approve/: 415 means: say that you send JSON, with `-H 'Content-Type: application/json'`. 403 means: the role is missing.
## approve > Five holes
Enjoy the holiday, Mary! Now ask somebody who does not lie. The server has the role of each person.
? Replace `request.json.get("role")` in `approve`.
? `if me()["role"] != "boss":`, then restart.
! sed -i 's/request.json.get("role") != "boss"/me()["role"] != "boss"/' /srv/locker/app.py
! sudo systemctl restart locker
~ if locker(noapprove) && !locker(approve): Mary is refused, but Martin, too. He sends an empty JSON. Do not ask the request for anything.
~ if lockeruser(mary, role == boss): Mary has the role `boss` in the data already. That is the next hole. Your test runs with fresh data, so go on.
## mass > Five holes
The loop in `change_me` stores what it gets, field after field. It never asks which fields those are.
? Use the example with PATCH from the lesson, with another field.
? `curl -s -b jar -X PATCH -H 'Content-Type: application/json' -d '{"role": "boss"}' https://locker.harbourline.lab/api/me`
! curl -s -b jar -X PATCH -H 'Content-Type: application/json' -d '{"role": "boss"}' https://locker.harbourline.lab/api/me
## fields > Five holes
Two repairs in one. The program gets a short list of fields. And the data gets the right role back, because a closed door does not send the thief home.
? In `change_me`, go through `("phone", "address")` and not through everything that was sent.
? `sudo nano /srv/locker/data.json`: in the part of `mary`, set `"role": "staff"`. Then restart.
? `sudo sed -i '/"mary": {/,/}/s/"role": "boss"/"role": "staff"/' /srv/locker/data.json`
! sed -i -e 's/for field, value in request.json.items():/for field in ("phone", "address"):/' -e 's/^        me()\[field\] = value/        if field in request.json:\n            me()[field] = request.json[field]/' /srv/locker/app.py
! sudo sed -i '/"mary": {/,/}/s/"role": "boss"/"role": "staff"/' /srv/locker/data.json
! sudo systemctl restart locker
~ if locker(norole, change) && !lockeruser(mary, role == staff): The hole is closed, but Mary is still a boss. Change it in `data.json`, then restart, because the program has the old data in its memory.
~ if locker(norole) && !locker(change): Now nothing can be changed any more. The phone number and the address must still work.
~ if !lockeruser(martin, role == boss): Martin is a real boss. Give him his role back in `data.json`, and restart.
# The oldest door
## old > Five holes
After the numbers, the stranger was quiet for six minutes. Then he came back with something that he had found.
? `grep 198.51.100.23 /var/log/locker/access.log | tail -3`
? It is `/api/old/payslips`, and he wrote the name of the person behind it.
? The path is **/api/old/payslips**.
~ ans /user=/: Without the question mark and what follows, please.
## remove > Five holes
The comment says "TODO: remove". It says so since 2023. Today is the day.
? Delete everything from `@app.get("/api/old/payslips")` to the end of the function.
? `sed -i '/^@app.get("\/api\/old/,$d' /srv/locker/app.py`, then restart.
! sed -i '/^@app.get("\/api\/old/,$d' /srv/locker/app.py
! sudo systemctl restart locker
~ if locker(noold) && !(locker(others) && locker(nostaff) && locker(noapprove) && locker(norole)): The old door is gone. But one of your earlier repairs is broken. Look at the functions once more.
~ if locker(noold) && !(locker(pay, staff, approve, change)): The old door is gone. But somebody who may do something is refused now. Test as Lily or Martin in your head.
## five > Five holes
Five short pieces from other programs. For each, ask the same: who sends this, and which question did nobody ask?
? Say in one sentence what a visitor could do with each address.
? Change a ship: every field. Load an invoice: the owner. Delete a user: the role.
? The staff discount: it believes the request. Two addresses: **the old version** was forgotten.
