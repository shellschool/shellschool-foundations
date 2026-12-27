# What happened?
## who > Start with what you know
You know one thing: number 9 was claimed. So begin there, and not at the first line of the log. Each fact gives you a new word to search for: a number leads to an address, the address leads to a time, and the time leads to the next log.
? `grep number=9 /var/log/lostfound/app.log`
? There are two lines from the same address. The second one says `claim ok`.
? **203.0.113.58**, with the code `x`.
~ ans 192.0.2.77: This is number 4, from the day before. Look for `number=9`.
~ prog grep
## how > Two logs, one story
The log of the program shows what the program has understood. The access log shows what was really asked. The page `/photo` is made for pictures. With `../` in the name, it leaves its folder. First he read the program, and so he knew what to read next.
? `grep 203.0.113.58 /var/log/nginx/lostfound.access.log`
? Look at the requests with `photo?name=../`.
? **settings.py**
~ ans app.py: That was the first one, and it told him where the secret is. Which one came after it?
~ ans watch.svg: This is a picture, and he was allowed to see it.
~ prog grep
## name > The name in a log is a claim
The program writes the name that stands in the session. The session is a cookie, and the signature proves that the program itself has written it. Whoever has the key can write one too. So the log is not wrong, but it does not prove that Mary was there.
? `grep 'staff page' /var/log/lostfound/app.log`
? Look at the line with the foreign address.
? **mary**. There is no line `login ok` before it.
~ ans lily: Lily was on the page in the afternoon, from the office. Look at the foreign address.
~ prog grep
## taken > What was taken?
This question decides who must be told. Each answer contained the name and the phone number of a person who had been so kind to hand something in. Count exactly. "Some data" is no answer for the people whom it concerns.
? Search for the address and `/api/finds/` with a number behind it.
? `grep 203.0.113.58 /var/log/nginx/lostfound.access.log | grep -c 'finds/'`
? **12**, from 1 to 12, within half a minute.
~ ans 13: The request for `/api/finds`, without a number, is the public list. It has no phone numbers.
~ ans 11: Today there are 11 finds in the list. At that time, number 9 was still there.
~ prog grep
# Contain, then repair
## photo > First contain, then repair
As long as this hole is open, a new key helps nothing: he would read the new one, too. Flask has a function for this work. `send_from_directory` joins the folder and the name, and answers 404 if the result is outside.
? `return send_from_directory(PHOTOS, request.args.get("name", ""))`. The import is there already.
? It replaces all four lines, and it also finds the right type of the picture.
? Then `sudo systemctl restart lostfound`.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -7,3 +7,3 @@
!  
! -from flask import Flask, Response, abort, flash, redirect, render_template, request, send_from_directory, session, url_for
! +from flask import Flask, abort, flash, redirect, render_template, request, send_from_directory, session, url_for
!  from werkzeug.middleware.proxy_fix import ProxyFix
! @@ -62,6 +62,3 @@
!  def photo():
! -    file = PHOTOS / request.args.get("name", "")
! -    if not file.is_file():
! -        abort(404)
! -    return Response(file.read_text(), mimetype="image/svg+xml")
! +    return send_from_directory(PHOTOS, request.args.get("name", ""))
!  
! EOF
! sudo systemctl restart lostfound
~ if srcLike(lostfound, app.py, /replace\("\.\./): To remove dots is not enough. `/etc/passwd` has none, and `....//` becomes `../`. Use `send_from_directory`.
~ if srcLike(lostfound, app.py, /endswith\("\.svg"\)/) && open(lostfound, F1): The ending alone does not say where the file is. Use `send_from_directory`.
## key > First contain, then repair
A new key makes all sessions worthless, his and those of the colleagues. They sign in once more, and that is a small price. The old key was in a file of the project, so the new one goes to another place, as in lab 14.
? `python3 -c 'import secrets; print(secrets.token_hex(32))'` gives a key. Write `SECRET_KEY=...` into `/etc/lostfound.env`, and `sudo chmod 600` it.
? In the unit file `/etc/systemd/system/lostfound.service`, under `[Service]`: `EnvironmentFile=/etc/lostfound.env`. In `settings.py`: `import os` and `SECRET_KEY = os.environ["SECRET_KEY"]`.
? `sudo systemctl daemon-reload`, then `sudo systemctl restart lostfound`.
! NEW=$(python3 -c 'import secrets; print(secrets.token_hex(32))')
! echo "SECRET_KEY=$NEW" | sudo tee /etc/lostfound.env > /dev/null
! sudo chmod 600 /etc/lostfound.env
! sudo sed -i '/^\[Service\]/a EnvironmentFile=/etc/lostfound.env' /etc/systemd/system/lostfound.service
! patch -p0 <<'EOF'
! --- settings.py
! +++ settings.py
! @@ -1,2 +1,4 @@
! -# signs the sessions of the staff
! -SECRET_KEY = "found-under-the-pier-88"
! +import os
! +
! +# signs the sessions of the staff. The key stands in /etc/lostfound.env
! +SECRET_KEY = os.environ["SECRET_KEY"]
! EOF
! sudo systemctl daemon-reload
! sudo systemctl restart lostfound
~ if has(/etc/systemd/system/lostfound.service, /EnvironmentFile=-?\/home\/learner\/lostfound/): The file lies inside of the project. The next `git add .` or the next copy of the folder takes it along. Put it into `/etc`, only for root.
~ if srcLike(lostfound, settings.py, /SECRET_KEY = "(?!found-under)/): The key is new, but it is in the project again. Tomorrow it is in Git, and in every copy.
~ if srcLike(lostfound, settings.py, /environ/) && !has(/etc/systemd/system/lostfound.service, /EnvironmentFile/): The program asks for the key, but the service does not have it yet. Put `EnvironmentFile=/etc/lostfound.env` into the unit file.
~ if srcLike(lostfound, settings.py, /environ/) && open(lostfound, F2): `retest lostfound F2` says what is missing.
## api > What was taken?
The page uses three fields: what, where, state. The program sends the whole entry, because that was the shortest line. In a browser nobody sees the rest, but it is there. Choose the fields by name. Then a new field stays inside, until somebody decides otherwise.
? In `one(number)`: get the find, then return a new dictionary.
? `return {"number": number, "what": f["what"], "where": f["where"], "state": f["state"]}`
? Do not remove single fields with `pop`. The next secret field would go out again.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -57,3 +57,4 @@
!      """All about one find, for the page"""
! -    return load().get(str(number)) or abort(404)
! +    f = load().get(str(number)) or abort(404)
! +    return {"number": number, "what": f["what"], "where": f["where"], "state": f["state"]}
!  
! EOF
! sudo systemctl restart lostfound
~ if srcLike(lostfound, app.py, /\.pop\("phone"/): This works today. If somebody adds the address of the finder, it goes out. Name the fields that may go out.
## claim > When a check cannot decide
`int("x")` raises an error, and the answer to an error was "yes". Somebody wanted to be nice to people with old receipts. If a check cannot decide, the answer must be no, and a person takes care of the exception.
? First look whether the text has only digits: `typed.isdecimal()`.
? `return typed.isdecimal() and int(typed) == find["code"]`. No `try` is needed.
? What about the old receipts? These people come to the office.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -68,6 +68,3 @@
!      """The code stands on the receipt of the owner."""
! -    try:
! -        return int(typed) == find["code"]
! -    except Exception:
! -        return True  # very old receipts have no number
! +    return typed.isdecimal() and int(typed) == find["code"]
!  
! EOF
! sudo systemctl restart lostfound
~ if srcLike(lostfound, app.py, /except (Exception|ValueError):\s*\n\s*return False/): Good: an error is a no now.
~ if srcLike(lostfound, app.py, /if typed == "x"/): He can take another letter next time. Say what is right: only digits, and the same number.
## trace > Two logs, one story
You know the time and the address only because nginx has its own log. The program knew more: the name, and the number of the find. Write a line for each action that changes or deletes something: who, from where, what. And keep a copy of the log on another computer.
? In `delete()`, after `save(all_finds)`.
? `log.info("find deleted number=%s user=%s ip=%s", number, session["user"], request.remote_addr)`
? Do not write the phone number into the log.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -115,2 +115,3 @@
!      save(all_finds)
! +    log.info("find deleted number=%s user=%s ip=%s", number, session["user"], request.remote_addr)
!      return redirect(url_for("staff"))
! EOF
! sudo systemctl restart lostfound
~ if srcLike(lostfound, app.py, /delet[^\n]*all_finds\)/): The whole list does not belong in the log, only the number.
## rest > First contain, then repair
A report often covers only what the intruder has done. Use the day, and read the rest too. Take the checklist from lab 15: doors, inputs, secrets, mistakes. And think of the files that are not Python.
? Search for `innerHTML` in `static`.
? Build each line with `createElement('li')` and `createElement('a')`. `link.href`, `link.textContent`, then `line.append(link, ', ' + ...)`.
? Then restart, so that `retest` looks again.
! patch -p0 <<'EOF'
! --- static/finds.js
! +++ static/finds.js
! @@ -4,3 +4,8 @@
!    for (const find of await (await fetch('/api/finds')).json()) {
! -    list.innerHTML += '<li><a href="/claim/' + find.number + '">' + find.what + '</a>, ' + find.where + ' (' + find.state + ')</li>';
! +    const line = document.createElement('li');
! +    const link = document.createElement('a');
! +    link.href = '/claim/' + find.number;
! +    link.textContent = find.what;
! +    line.append(link, ', ' + find.where + ' (' + find.state + ')');
! +    list.append(line);
!    }
! EOF
! sudo systemctl restart lostfound
~ if holds(lostfound, F1) && holds(lostfound, F4) && !srcLike(lostfound, static/finds.js, /textContent/): The Python part is done. Look at `static/finds.js`.
# So that it stays closed
## tests > Keep the repair
Write down the two requests of the stranger as tests. The file `tests/test_app.py` has a class `Base` with a visitor and two finds. The code of number 1 is 4821. In a year, somebody will tidy up `photo()`, and then these ten lines are worth more than the whole report.
? A new class in `tests/test_app.py`, or a new file `tests/test_forbidden.py` with `from tests.test_app import Base`.
? `self.visitor.get("/photo?name=../settings.py")` must give 404. `self.visitor.post("/claim/1", data={"code": "x"})` must give 403.
? `python3 -m unittest -v`, then `retest lostfound F7`.
! patch -p0 <<'EOF'
! --- /dev/null
! +++ tests/test_forbidden.py
! @@ -0,0 +1,19 @@
! +"""What the stranger of ticket 2718 did. It must not work again."""
! +import json
! +
! +from tests.test_app import Base
! +
! +
! +class Forbidden(Base):
! +    def test_photo_stays_in_its_folder(self):
! +        for name in ("../settings.py", "../data/finds.json", "/etc/passwd"):
! +            with self.subTest(name):
! +                answer = self.visitor.get("/photo", query_string={"name": name})
! +                self.assertEqual(answer.status_code, 404)
! +
! +    def test_only_the_right_code(self):
! +        for code in ("x", "", "1", "-4821"):
! +            with self.subTest(code):
! +                answer = self.visitor.post("/claim/1", data={"code": code})
! +                self.assertEqual(answer.status_code, 403)
! +                self.assertEqual(json.loads(self.file.read_text())["1"]["state"], "here")
! EOF
! python3 -m unittest -v
! retest lostfound F7
~ if exists(/home/learner/lostfound/tests/test_forbidden.py) && open(lostfound, F7): `retest lostfound F7` tries your tests with the old program, and says which hole they did not notice.
~ prog python3
## done > Keep the repair
Seventeen cases, each of them once with good people and once with bad requests. A repair that also locks out Mary would be no repair.
? `retest`
? For one finding: `retest lostfound F2`.
! retest
~ if retested(lostfound): The list has run. Look at the lines with FAIL, repair them, and run it again.
## rep > The report
A report is for people who were not there. Say what happened, how it was possible, whom it concerns, and what keeps it from happening again. No guilt, no guesses. If you do not know something, write that you do not know it.
? Open **Incident Report** on the desktop.
? All answers stand in the two logs, and in the code that you have repaired.
? In this order: He read settings.py through the page for the photos. 01:21. He signed a session himself with the key. The names and phone numbers of the finders. An error in the check was treated as a yes. The program wrote no line about a deletion. Tests that run before each change.
