# Who made this?
## source > Code from a foreign server
A page is often put together from several places. A script from a foreign server has the same rights in your page as your own: it can read the page, change it, and send forms. Whoever controls that server controls your page.
? Right click, `View page source`, or `curl -s https://chartroom.harbourline.lab/`.
? Look for `<script src=`.
? It comes from **cdn.gulls.example**. CDN means content delivery network: a service that hands out files for others.
~ ans chartroom.harbourline.lab: That is our own server. Which foreign address stands at `src=`?
~ prog curl
## hash > Code from a foreign server
In March the author published his script with a hash. On the CDN lies a file with the same name. Is it the same file? Your eyes do not have to decide. Hash functions do that, and one changed sign gives another hash.
? `cat vendor/SHA384SUMS` shows how it should be.
? `curl -s https://cdn.gulls.example/compass-1.4.js | openssl dgst -sha384 -binary | openssl base64 -A`
? It begins with **FbU+**, and the one of the author with `24ix`. The file was changed.
~ ans 24ix: That is the hash of the author. What does the file on the CDN have?
~ prog openssl
## role > A cookie without a signature
The value looks secret, but it is only Base64: another way to write the same text. After the decoding you can read it like a letter. The server wrote it, and the server believes it when it comes back.
? `curl -s -o /dev/null -c jar.txt -d 'user=owen&password=Signal-Buoy-5' https://chartroom.harbourline.lab/login`, then `cat jar.txt`
? Copy the long value: `echo VALUE | base64 -d`
? The role is **crew**.
~ ans owen: That is the name. What stands at `role`?
~ prog base64
## forge > A cookie without a signature
Now turn it round: write the text that you like, encode it, and send it as cookie. You do not even need an account. The server asks nobody whether Owen is a captain. He says so himself.
? The text is `{"name": "owen", "role": "captain"}`. Encode it: `C=$(echo -n '{"name": "owen", "role": "captain"}' | base64)`
? Send it: `curl -b "chart_user=$C" https://chartroom.harbourline.lab/captain`
? Or change the cookie in DevTools, `Storage`, and open `/captain` in the browser.
! C=$(echo -n '{"name": "owen", "role": "captain"}' | base64)
! curl -s -b "chart_user=$C" https://chartroom.harbourline.lab/captain
~ if sentLike(/GET \S+\/captain 403/): The server did not see a captain. Check the text: double quotes, and the word `captain`. `echo $C | base64 -d` shows what you send.
~ prog curl
## strange > Data that start programs
Pickle is the format in which Python stores objects. While it reads, it may call functions, because some objects need that. So a file can say: "to read me, please call this function". The function of our sample only prints a line. Look at `tools/strange.py`: it could name any other.
? `python3 tools/strange.py`, then sign in with `-c jar.txt`.
? Send it like the form does: `curl -b jar.txt -F file=@strange.pkl https://chartroom.harbourline.lab/settings/import`
? `journalctl -u chartroom -n 5` shows a line that the program never prints.
! python3 tools/strange.py
! curl -s -o /dev/null -c jar.txt -d 'user=owen&password=Signal-Buoy-5' https://chartroom.harbourline.lab/login
! curl -s -b jar.txt -F file=@strange.pkl https://chartroom.harbourline.lab/settings/import
! journalctl -u chartroom -n 5 --no-pager
~ if sentLike(/settings\/import 400/): The request needs the cookie of owen (`-b jar.txt`), and the file with `-F file=@strange.pkl`.
~ if sentLike(/settings\/import 200/): The file was read. The answer looks harmless. Now look into the journal of the service.
~ prog curl
## depth > A message without a sender
The address is made for the program of the chart office. The programmers thought: nobody else knows it. But addresses stand in logs, in documents and in the heads of old colleagues. And a wrong depth can put a ship on the ground.
? The message is JSON with `place` and `depth`.
? `curl --json '{"place": "North Channel", "depth": 2}' https://chartroom.harbourline.lab/api/charts`
? Look at the start page: the channel is only 2 metres deep now.
! curl -s --json '{"place": "North Channel", "depth": 2}' https://chartroom.harbourline.lab/api/charts
~ if sentLike(/api\/charts (400|415|500)/): The server could not read it. Use `--json`, single quotes outside and double quotes inside.
~ if has(/home/learner/chartroom/data/charts.json, /"north/i) && !has(/home/learner/chartroom/data/charts.json, /"North Channel": "?2(\.0)?"?\s*[,}]/): The name must be exactly `North Channel`, and the depth `2`.
~ prog curl
# Check it before you use it
## sri > Code from a foreign server
There are two good ways. Host the file yourself: then nobody else can change it. Or let the browser check it, with the attribute `integrity`. Here the file on the CDN is bad already, so with `integrity` the yacht disappears, but the compass, too. Your own copy brings both.
? `cp vendor/compass-1.4.js static/`
? In `templates/home.html`: `<script src="/static/compass-1.4.js"></script>`. An `integrity` on top is even better: `sha384-` and the value from `vendor/SHA384SUMS`.
? Restart, and reload the page. The yacht is gone, and the compass is there.
! cp vendor/compass-1.4.js static/
! patch -p0 <<'EOF'
! --- templates/home.html
! +++ templates/home.html
! @@ -10,3 +10,3 @@
!  </table>
! -<script src="https://cdn.gulls.example/compass-1.4.js"></script>
! +<script src="/static/compass-1.4.js"></script>
!  {% endblock %}
! EOF
! sudo systemctl restart chartroom
~ if srcLike(chartroom, templates/home.html, /integrity="sha384-FbU/): This is the hash of the **changed** file. Now the browser makes sure that you always get the yacht. Take the value of the author.
~ if srcLike(chartroom, templates/home.html, /src="\/static\/compass/) && open(chartroom, F1): Is the file there? `cp vendor/compass-1.4.js static/`. Take the one from `vendor`, not from the CDN.
~ if srcLike(chartroom, templates/home.html, /integrity=/) && !srcLike(chartroom, templates/home.html, /crossorigin/): For a file of a foreign host, `integrity` also needs `crossorigin="anonymous"`.
## signed > A cookie without a signature
The `session` of Flask is a cookie, too. But the server signs it with its `SECRET_KEY`, and refuses it after any change. And keep only the **name** in it. The role is a fact that the server looks up in its own list. Then a new role counts at once.
? `remember`: `session["name"] = name`, then `return answer`. `forget`: `session.clear()`.
? `current`: take `name = session.get("name")`. If it is not in `users`, return `None`.
? Otherwise `return {"name": name, "role": users[name]["role"]}`. The rest of the program stays as it is.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -1,3 +1,2 @@
!  """Harbourline Chartroom: depths and sea charts for our crews."""
! -import base64
!  import json
! @@ -24,10 +23,7 @@
!  def current():
! -    """Name and role from the cookie, for example {"name": "owen", "role": "crew"}"""
! -    cookie = request.cookies.get("chart_user")
! -    if cookie is None:
! -        return None
! -    try:
! -        return json.loads(base64.b64decode(cookie))
! -    except ValueError:
! +    """The name comes from the signed session, the role from our own list"""
! +    name = session.get("name")
! +    if name not in users:
!          return None
! +    return {"name": name, "role": users[name]["role"]}
!  
! @@ -35,4 +31,4 @@
!  def remember(answer, name):
! -    cookie = json.dumps({"name": name, "role": users[name]["role"]})
! -    answer.set_cookie("chart_user", base64.b64encode(cookie.encode()).decode(), secure=True, httponly=True, samesite="Lax")
! +    session.clear()
! +    session["name"] = name
!      return answer
! @@ -41,3 +37,3 @@
!  def forget(answer):
! -    answer.delete_cookie("chart_user")
! +    session.clear()
!      return answer
! EOF
! sudo systemctl restart chartroom
~ if srcLike(chartroom, app.py, /session\["role"\]/): It works, because the session is signed. But if Martin loses his job today, his old cookie still says captain. Look the role up in `users`.
~ if srcLike(chartroom, app.py, /session\["(name|user)"\]/) && srcLike(chartroom, app.py, /request\.cookies\.get\("chart_user"\)/): The old cookie is still read. `current()` must ask only the session.
~ if srcLike(chartroom, app.py, /session\["(name|user)"\]/) && open(chartroom, F2): `retest chartroom F2` names the case. All three functions belong together: `remember`, `current` and `forget`.
## json > Data that start programs
JSON knows texts, numbers, lists and dictionaries. It cannot name a function. That is exactly why it is right here: a zoom and a colour need nothing more. Take only the two fields that you know, and answer nonsense with 400.
? `view = json.loads(file.read())` in place of `pickle.loads`. Delete `import pickle`, too.
? Put it into `try:`, and `except ValueError: abort(400)`.
? Is it a dictionary with both fields? `if not isinstance(view, dict) or "zoom" not in view or "colour" not in view: abort(400)`
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -3,3 +3,2 @@
!  import logging
! -import pickle
!  from pathlib import Path
! @@ -95,3 +94,8 @@
!          abort(400)
! -    view = pickle.loads(file.read())
! +    try:
! +        view = json.loads(file.read())
! +    except ValueError:
! +        abort(400)
! +    if not isinstance(view, dict) or "zoom" not in view or "colour" not in view:
! +        abort(400)
!      return {"zoom": view["zoom"], "colour": view["colour"]}
! EOF
! sudo systemctl restart chartroom
~ if srcLike(chartroom, app.py, /json\.loads\(file\.read\(\)\)/) && open(chartroom, F3): A file that is no JSON must give 400, not 500. Put `json.loads` into `try`, with `except ValueError`.
~ if srcLike(chartroom, app.py, /yaml\.load\(/): `yaml.load` has the same problem as pickle. `yaml.safe_load` has not, but JSON is enough here.
~ if srcLike(chartroom, app.py, /eval\(/): `eval` runs every text as Python. That is worse than pickle.
## hmac > A message without a sender
You and the office share a key. The office calculates an HMAC over the message, and puts it into a header. You calculate it again. If both are equal, the message comes from somebody who knows the key, and nobody has changed it on the way. Take the bytes of the message **as they arrived**, before anything reads them.
? `import hashlib` and `import hmac`. Then in `new_depth()`, as first lines: `right = hmac.new(app.config["OFFICE_KEY"].encode(), request.get_data(), hashlib.sha256).hexdigest()`
? `if not hmac.compare_digest(right, request.headers.get("X-Signature", "")): abort(403)`
? Only after this comes `news = request.get_json()`.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -1,2 +1,4 @@
!  """Harbourline Chartroom: depths and sea charts for our crews."""
! +import hashlib
! +import hmac
!  import json
! @@ -106,2 +108,6 @@
!  def new_depth():
! +    right = hmac.new(app.config["OFFICE_KEY"].encode(), request.get_data(), hashlib.sha256).hexdigest()
! +    if not hmac.compare_digest(right, request.headers.get("X-Signature", "")):
! +        app.logger.warning("wrong signature from %s", request.remote_addr)
! +        abort(403)
!      news = request.get_json()
! EOF
! sudo systemctl restart chartroom
~ if srcLike(chartroom, app.py, /json\.dumps\(\s*(news|request\.get_json)/): If you write the JSON again, a space can be different, and the signature does not fit any more. Use `request.get_data()`.
~ if srcLike(chartroom, app.py, /sha256\([^)]*OFFICE_KEY/): Do not build this yourself from a hash and a key. `hmac.new` does it right.
~ if srcLike(chartroom, app.py, /compare_digest/) && open(chartroom, F4): `retest chartroom F4` names the case. Is the key right, `app.config["OFFICE_KEY"]`? Do you use the raw bytes?
## office > A message without a sender
The good case is the important one now. If the real office cannot send any more, you have repaired too much. Sign exactly the text that you send, with the same spaces.
? Put the text into a variable: `M='{"place": "North Channel", "depth": 12.4}'`
? `S=$(python3 -m tools.sign "$M")`
? `curl -i --json "$M" -H "X-Signature: $S" https://chartroom.harbourline.lab/api/charts`
! M='{"place": "North Channel", "depth": 12.4}'
! S=$(python3 -m tools.sign "$M")
! curl -s -i --json "$M" -H "X-Signature: $S" https://chartroom.harbourline.lab/api/charts
~ if sinceLike(hmac, /api\/charts 403/): The signature does not fit. The text that you sign and the text that you send must be the same, sign by sign. Use the variable for both.
~ prog curl
## fields > Fields that nobody asked for
The form shows two fields. The request can hold twenty. `update` takes them all: `role=captain`, `password=...`, whatever stands in the dictionary of the user. This is called **mass assignment**. The cure is the same as so often in this module: name what is allowed.
? Replace the line with `user.update(...)`.
? `for field in ("phone", "ship"):` and below it `if field in request.form: user[field] = request.form[field]`
? Then restart the service.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -84,3 +84,5 @@
!      if request.method == "POST":
! -        user.update(request.form.to_dict())  # phone and ship from the form
! +        for field in ("phone", "ship"):  # nothing else can be changed here
! +            if field in request.form:
! +                user[field] = request.form[field]
!          (DATA / "users.json").write_text(json.dumps(users, indent=2) + "\n")
! EOF
! sudo systemctl restart chartroom
~ if srcLike(chartroom, app.py, /(pop|del|!=|not in)[^\n]*["']role["']/): A list of forbidden fields is too short tomorrow, when somebody adds a field. Name the two that are allowed.
~ if srcLike(chartroom, templates/profile.html, /type="hidden"/): The form in the browser cannot protect anything. The check belongs into `profile()`.
## retest > Trust, but check
Five times the same question: who made this, and has somebody changed it? A hash answers the second half, when you got it on another way. A signature answers both. And where neither is possible, take only simple data, and only the fields that you expect.
? Type `retest`.
? For one finding: `retest chartroom F4`.
! retest
~ if retested(chartroom) && open(chartroom, F1): F1 fails. Look at the script in `templates/home.html`.
~ if retested(chartroom) && open(chartroom, F3): F3 fails. Look at `import_settings()`.
~ if retested(chartroom) && open(chartroom, F5): F5 fails. Look at `profile()`.
