# Secrets and parts of a project

The key of a mail service stands in five places, and a stranger has already used it. Find all of them, bring the keys out of the project, change them, and build a gate that stops the next one. Then clean the list of parts.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/22-owasp-top-10/14-secrets-in-a-project) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Where do the keys stand?

### 1. Let a scanner look at the folder: `gitleaks dir -v`. How many leaks does it find?

A secret in a project is not an attack. It is a habit: "only for a test". The scanner knows the form of many keys, and it measures how random a text looks. `-v` shows each finding with its file and line. Look at all of them. You will need the list.

- `gitleaks dir -v`, in `~/postroom`.
- The last line says how many leaks it has found.

**Answer:** `4`

### 2. Now the history: `gitleaks git -v`. One more file had a key, and was deleted long ago. What is its name?

To delete a file means: it is not in the **next** version. All old versions stay in Git, and everybody who has a copy has them too. This key is the backup key, and it still works.

- `gitleaks git -v` shows a commit and an author with each finding.
- Look at the lines `File:`. One name is new to you.

**Answer:** `letters.env`

### 3. The scanner has missed one secret in `config.py`. What is its value?

`harbour2019` signs the links "no more letters, please". Who knows it can make such a link for every guest. The scanner says nothing, because the text looks like a normal word. This is why you read the settings of a program yourself, too.

- `cat config.py`. It is only a few lines long.
- Which line signs something?

**Answer:** `harbour2019`

### 4. Open the console of Gullmail at `https://gullmail.example/`. Which address outside of our network has used the key?

Before you change something, look at the damage. A good service shows when a key was used, from where, and for what. This one has written to people who do not know you, with your name under it. You will need this for the report, and for the bill.

- The table is under "Who has used them".
- Your own server is 10.20.4.61.

**Answer:** `203.0.113.40`

## Out of the project

### 5. Make a new place for the settings: `/etc/postroom.env`, only for root, with `MAIL_KEY` and a new, random `SECRET_KEY`. The service reads it with `EnvironmentFile=`

The file belongs to root, and nobody else can read it. systemd opens it as root and gives the values only to this one service, as **environment variables**. The project does not contain them any more, so you can show it to everybody.

```
SIGN=$(python3 -c 'import secrets; print(secrets.token_hex(32))')
KEY=$(grep -o 'gml_live_[A-Za-z0-9]*' config.py)
printf "MAIL_KEY=$KEY\nSECRET_KEY=$SIGN\n" | sudo tee /etc/postroom.env > /dev/null
sudo chmod 600 /etc/postroom.env
sudo sed -i '/^\[Service\]/a EnvironmentFile=/etc/postroom.env' /etc/systemd/system/postroom.service
sudo systemctl daemon-reload
sudo systemctl restart postroom
```

### 6. Take the keys out of `config.py` and `README.md`. The program takes them from its environment

`os.environ["MAIL_KEY"]` with square brackets stops the program if the setting is missing. That is good. A program that starts without its key fails later, in the night, and nobody knows why. Never write a value "for the case that it is missing": this value would be the old key.

```
patch -p0 <<'EOF'
--- config.py
+++ config.py
@@ -1,6 +1,8 @@
-"""Settings of the postroom."""
+"""Settings of the postroom. The secrets come from /etc/postroom.env."""
+import os
+
 MAIL_URL = "https://api.gullmail.example/v1"
-MAIL_KEY = "gml_live_7Kq2VtX9mRb4Wz8LpN3cYd6H"
+MAIL_KEY = os.environ["MAIL_KEY"]
 
 # signs the links at the end of our letters
-SECRET_KEY = "harbour2019"
+SECRET_KEY = os.environ["SECRET_KEY"]
EOF
patch -p0 <<'EOF'
--- README.md
+++ README.md
@@ -6,3 +6,3 @@
 
-    curl -H "Authorization: Bearer gml_live_7Kq2VtX9mRb4Wz8LpN3cYd6H" https://api.gullmail.example/v1/usage
+    curl -H "Authorization: Bearer $MAIL_KEY" https://api.gullmail.example/v1/usage
 
EOF
sudo systemctl restart postroom
```

### 7. Make a new key in the console and put it into `/etc/postroom.env`. Restart, send a letter, and then revoke **both** old keys

Only a dead key is harmless. The order keeps the work going: a second key, then the program, then a test, and only then the end of the old one. This is called **rotation**. Do it also without a leak, for example once a year, so that everybody knows how.

```
NEW=$(curl -s -d name=postroom-2 https://gullmail.example/keys | grep -o 'gml_live_[A-Za-z0-9]*')
sudo sed -i "s/^MAIL_KEY=.*/MAIL_KEY=$NEW/" /etc/postroom.env
sudo systemctl restart postroom
curl -s -o /dev/null -d 'subject=Our week&text=All is *well*' https://postroom.harbourline.lab/letters
curl -s -o /dev/null -X POST https://gullmail.example/keys/k1/revoke
curl -s -o /dev/null -X POST https://gullmail.example/keys/k2/revoke
```

## No key where others can read

### 8. `static/letters.js` goes to every visitor, with a key in it. Repair it: our own server knows the number at `/api/usage`

What the browser gets, the visitor has. It does not matter how small or strange the file looks. If a page needs something from a service with a key, let your own server ask. The server has the key, and gives the page only the number.

```
patch -p0 <<'EOF'
--- static/letters.js
+++ static/letters.js
@@ -1,8 +1,4 @@
-// Shows how many letters we have sent
-const key = 'gml_live_7Kq2VtX9mRb4Wz8LpN3cYd6H';
-
+// Shows how many letters we have sent. Our server asks Gullmail, so there is no key here.
 async function count() {
-  const answer = await fetch('https://api.gullmail.example/v1/usage', {
-    headers: { Authorization: 'Bearer ' + key },
-  });
+  const answer = await fetch('/api/usage');
   const usage = await answer.json();
EOF
sudo systemctl restart postroom
```

### 9. Look at `/var/log/postroom/app.log`. The program writes the key there with each letter. Stop that, but keep the subject

Logs go to other computers, to backups and to the people on duty. A key in the log is a key for all of them. Write **what** happened, and never with which secret. If you must know which key was used, the last four signs are enough.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -47,3 +47,3 @@
         abort(400, "A subject and a text are needed.")
-    log.info("letter %r with key %s", subject, config.MAIL_KEY)
+    log.info("letter %r with key ...%s", subject, config.MAIL_KEY[-4:])
     letter = [{"mail": g["mail"], "leave": url_for("leave", token=sign.dumps(g["mail"]), _external=True)} for g in guests()]
EOF
sudo systemctl restart postroom
```

### 10. Jason has a `.env` in the folder. Git must never take it, and `.venv/` neither. Write a `.gitignore`, and an `.env.example` that shows only the names. Commit all your repairs

`.gitignore` holds the names of files that Git does not take. The file `.env.example` shows a new colleague which settings are needed, with empty values. Look at `git status` **before** each `git add`. The dangerous command is `git add .` in a hurry.

```
printf '.env\n.venv/\n__pycache__/\n' > .gitignore
printf 'MAIL_KEY=\nSECRET_KEY=\n' > .env.example
git add .
git commit -m "Take the secrets out of the project"
```

## A gate

### 11. Build the gate: a hook `.git/hooks/pre-commit` that runs `gitleaks git --staged --redact`. Test it: copy `~/canary.txt` into the project, and try to commit it

A **hook** is a small program that Git starts by itself. If `pre-commit` ends with an error, there is no commit. At this moment the secret is only on your computer, so nothing has happened yet. `--redact` keeps the value out of the output.

```
printf '#!/bin/sh\ngitleaks git --staged --redact --no-banner -v\n' > .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit
cp ~/canary.txt .
git add canary.txt
git commit -m "Test the gate"
```

### 12. Now the parts: run `pip-audit -r requirements.txt`, and look which package nobody imports. Clean the list and the environment

Each part that you do not use can still have a hole. So the shortest list is the best one. `quaymark` makes the bold text of the letters, and its old version lets foreign HTML through. `colour-chip` was tried once, and forgotten.

```
sed -i -e '/colour-chip/d' -e 's/quaymark==.*/quaymark==1.2.4/' requirements.txt
source .venv/bin/activate
pip uninstall -y colour-chip
pip install -r requirements.txt
pip-audit -r requirements.txt
sudo systemctl restart postroom
```

### 13. Remove the canary, commit the rest, and run `retest`. All 13 cases must pass

The keys in the old commits are dead, so they open nothing. Lab "Secrets in the history" of the Git module shows how to clean the history itself. And the bill? The table of the console proves which letters were not yours.

```
git reset -q canary.txt
rm canary.txt
git add requirements.txt
git commit -m "Clean the list of parts"
retest
```
