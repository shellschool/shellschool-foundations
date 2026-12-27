# A08: Software or data integrity

The chart room believes everything that arrives, whether a script from a foreign server, a cookie, a settings file, or a message about the depth of the sea. Learn to ask one question of each of them. Who made this, and has somebody changed it?

[Open the lab](https://shellschool.net/tracks/foundations/#/m/22-owasp-top-10/09-integrity-failures) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Who made this?

### 1. Look at the source of the start page. From which foreign host does it load a script?

A page is often put together from several places. A script from a foreign server has the same rights in your page as your own: it can read the page, change it, and send forms. Whoever controls that server controls your page.

- Right click, `View page source`, or `curl -s https://chartroom.harbourline.lab/`.
- Look for `<script src=`.

**Answer:** `cdn.gulls.example`

### 2. The author has published a SHA-384 for this file, see `vendor/SHA384SUMS`. Calculate it for the file on the foreign host. Which are its **first 4 signs**?

In March the author published his script with a hash. On the CDN lies a file with the same name. Is it the same file? Your eyes do not have to decide. Hash functions do that, and one changed sign gives another hash.

- `cat vendor/SHA384SUMS` shows how it should be.
- `curl -s https://cdn.gulls.example/compass-1.4.js | openssl dgst -sha384 -binary | openssl base64 -A`

**Answer:** `FbU+`

### 3. Sign in as `owen` with `Signal-Buoy-5`. Take the value of the cookie `chart_user` and decode it with `base64 -d`. Which `role` has he?

The value looks secret, but it is only Base64: another way to write the same text. After the decoding you can read it like a letter. The server wrote it, and the server believes it when it comes back.

- `curl -s -o /dev/null -c jar.txt -d 'user=owen&password=Signal-Buoy-5' https://chartroom.harbourline.lab/login`, then `cat jar.txt`
- Copy the long value: `echo VALUE | base64 -d`

**Answer:** `crew`

### 4. Nobody signs this cookie. Write one yourself, with the role `captain`, and open `/captain`

Now turn it round: write the text that you like, encode it, and send it as cookie. You do not even need an account. The server asks nobody whether Owen is a captain. He says so himself.

```
C=$(echo -n '{"name": "owen", "role": "captain"}' | base64)
curl -s -b "chart_user=$C" https://chartroom.harbourline.lab/captain
```

### 5. Make a strange settings file with `python3 tools/strange.py`, and send it as `owen` to `/settings/import`. Then look into the journal: who has printed a line there?

Pickle is the format in which Python stores objects. While it reads, it may call functions, because some objects need that. So a file can say: "to read me, please call this function". The function of our sample only prints a line. Look at `tools/strange.py`: it could name any other.

```
python3 tools/strange.py
curl -s -o /dev/null -c jar.txt -d 'user=owen&password=Signal-Buoy-5' https://chartroom.harbourline.lab/login
curl -s -b jar.txt -F file=@strange.pkl https://chartroom.harbourline.lab/settings/import
journalctl -u chartroom -n 5 --no-pager
```

### 6. The chart office sends new depths to `/api/charts`. Pretend to be the office, and set the depth of `North Channel` to 2 metres

The address is made for the program of the chart office. The programmers thought: nobody else knows it. But addresses stand in logs, in documents and in the heads of old colleagues. And a wrong depth can put a ship on the ground.

```
curl -s --json '{"place": "North Channel", "depth": 2}' https://chartroom.harbourline.lab/api/charts
```

## Check it before you use it

### 7. Repair 1: the page may use only the file of the author. Host it yourself (`vendor/compass-1.4.js`), or add `integrity`. Then restart, and look at the page again

There are two good ways. Host the file yourself: then nobody else can change it. Or let the browser check it, with the attribute `integrity`. Here the file on the CDN is bad already, so with `integrity` the yacht disappears, but the compass, too. Your own copy brings both.

```
cp vendor/compass-1.4.js static/
patch -p0 <<'EOF'
--- templates/home.html
+++ templates/home.html
@@ -10,3 +10,3 @@
 </table>
-<script src="https://cdn.gulls.example/compass-1.4.js"></script>
+<script src="/static/compass-1.4.js"></script>
 {% endblock %}
EOF
sudo systemctl restart chartroom
```

### 8. Repair 2: put the user into the signed `session` of Flask, and take the role from `users`, not from the cookie

The `session` of Flask is a cookie, too. But the server signs it with its `SECRET_KEY`, and refuses it after any change. And keep only the **name** in it. The role is a fact that the server looks up in its own list. Then a new role counts at once.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -1,3 +1,2 @@
 """Harbourline Chartroom: depths and sea charts for our crews."""
-import base64
 import json
@@ -24,10 +23,7 @@
 def current():
-    """Name and role from the cookie, for example {"name": "owen", "role": "crew"}"""
-    cookie = request.cookies.get("chart_user")
-    if cookie is None:
-        return None
-    try:
-        return json.loads(base64.b64decode(cookie))
-    except ValueError:
+    """The name comes from the signed session, the role from our own list"""
+    name = session.get("name")
+    if name not in users:
         return None
+    return {"name": name, "role": users[name]["role"]}
 
@@ -35,4 +31,4 @@
 def remember(answer, name):
-    cookie = json.dumps({"name": name, "role": users[name]["role"]})
-    answer.set_cookie("chart_user", base64.b64encode(cookie.encode()).decode(), secure=True, httponly=True, samesite="Lax")
+    session.clear()
+    session["name"] = name
     return answer
@@ -41,3 +37,3 @@
 def forget(answer):
-    answer.delete_cookie("chart_user")
+    session.clear()
     return answer
EOF
sudo systemctl restart chartroom
```

### 9. Repair 3: read the settings as JSON, and take `pickle` out of `app.py`

JSON knows texts, numbers, lists and dictionaries. It cannot name a function. That is exactly why it is right here: a zoom and a colour need nothing more. Take only the two fields that you know, and answer nonsense with 400.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -3,3 +3,2 @@
 import logging
-import pickle
 from pathlib import Path
@@ -95,3 +94,8 @@
         abort(400)
-    view = pickle.loads(file.read())
+    try:
+        view = json.loads(file.read())
+    except ValueError:
+        abort(400)
+    if not isinstance(view, dict) or "zoom" not in view or "colour" not in view:
+        abort(400)
     return {"zoom": view["zoom"], "colour": view["colour"]}
EOF
sudo systemctl restart chartroom
```

### 10. Repair 4: accept a new depth only if the header `X-Signature` is right. The key is `OFFICE_KEY` in `settings.py`

You and the office share a key. The office calculates an HMAC over the message, and puts it into a header. You calculate it again. If both are equal, the message comes from somebody who knows the key, and nobody has changed it on the way. Take the bytes of the message **as they arrived**, before anything reads them.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -1,2 +1,4 @@
 """Harbourline Chartroom: depths and sea charts for our crews."""
+import hashlib
+import hmac
 import json
@@ -106,2 +108,6 @@
 def new_depth():
+    right = hmac.new(app.config["OFFICE_KEY"].encode(), request.get_data(), hashlib.sha256).hexdigest()
+    if not hmac.compare_digest(right, request.headers.get("X-Signature", "")):
+        app.logger.warning("wrong signature from %s", request.remote_addr)
+        abort(403)
     news = request.get_json()
EOF
sudo systemctl restart chartroom
```

### 11. Now be the real office: set `North Channel` back to 12.4, with a signature from `python3 -m tools.sign`

The good case is the important one now. If the real office cannot send any more, you have repaired too much. Sign exactly the text that you send, with the same spaces.

```
M='{"place": "North Channel", "depth": 12.4}'
S=$(python3 -m tools.sign "$M")
curl -s -i --json "$M" -H "X-Signature: $S" https://chartroom.harbourline.lab/api/charts
```

### 12. Repair 5: `/profile` writes every field of the form into the user, also `role`. Allow only `phone` and `ship`

The form shows two fields. The request can hold twenty. `update` takes them all: `role=captain`, `password=...`, whatever stands in the dictionary of the user. This is called **mass assignment**. The cure is the same as so often in this module: name what is allowed.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -84,3 +84,5 @@
     if request.method == "POST":
-        user.update(request.form.to_dict())  # phone and ship from the form
+        for field in ("phone", "ship"):  # nothing else can be changed here
+            if field in request.form:
+                user[field] = request.form[field]
         (DATA / "users.json").write_text(json.dumps(users, indent=2) + "\n")
EOF
sudo systemctl restart chartroom
```

### 13. Run `retest`. All 18 cases must pass

Five times the same question: who made this, and has somebody changed it? A hash answers the second half, when you got it on another way. A signature answers both. And where neither is possible, take only simple data, and only the fields that you expect.

```
retest
```
