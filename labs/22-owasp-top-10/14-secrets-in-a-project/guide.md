# Where do the keys stand?
## files > Why keys land in projects
A secret in a project is not an attack. It is a habit: "only for a test". The scanner knows the form of many keys, and it measures how random a text looks. `-v` shows each finding with its file and line. Look at all of them. You will need the list.
? `gitleaks dir -v`, in `~/postroom`.
? The last line says how many leaks it has found.
? **4**: `config.py`, `README.md`, `static/letters.js` and the `.env` of Jason.
~ ans 5: This is the number of places in the files and in the history together. Count only what `gitleaks dir` reports.
~ ans 3: Look at the last line of the output. The file `.env` begins with a dot, but the scanner reads it too.
~ prog gitleaks
## history > The history forgets nothing
To delete a file means: it is not in the **next** version. All old versions stay in Git, and everybody who has a copy has them too. This key is the backup key, and it still works.
? `gitleaks git -v` shows a commit and an author with each finding.
? Look at the lines `File:`. One name is new to you.
? **letters.env**
~ ans .env: The `.env` was never in Git. Look for a file that existed only in the first commit.
~ ans config.py: This one still exists. Which file was deleted?
~ prog gitleaks
## missed > What a scanner does not see
`harbour2019` signs the links "no more letters, please". Who knows it can make such a link for every guest. The scanner says nothing, because the text looks like a normal word. This is why you read the settings of a program yourself, too.
? `cat config.py`. It is only a few lines long.
? Which line signs something?
? **harbour2019**
~ ans SECRET_KEY: That is the name. What is its value?
~ prog grep
## used > Find out who has used it
Before you change something, look at the damage. A good service shows when a key was used, from where, and for what. This one has written to people who do not know you, with your name under it. You will need this for the report, and for the bill.
? The table is under "Who has used them".
? Your own server is 10.20.4.61.
? **203.0.113.40**, for the first time in the night of 12 November.
~ ans 10.20.4.61: This is app01, your own server. Look for an address that does not begin with 10.20.4.
# Out of the project
## place > One place for secrets
The file belongs to root, and nobody else can read it. systemd opens it as root and gives the values only to this one service, as **environment variables**. The project does not contain them any more, so you can show it to everybody.
? Create it: `sudo nano /etc/postroom.env`, with two lines `MAIL_KEY=...` (the one from `config.py`) and `SECRET_KEY=...`. For a random value: `python3 -c 'import secrets; print(secrets.token_hex(32))'`
? `sudo chmod 600 /etc/postroom.env`. Then `sudo systemctl edit --full postroom`, or `sudo nano /etc/systemd/system/postroom.service`, and under `[Service]` the line `EnvironmentFile=/etc/postroom.env`
? `sudo systemctl daemon-reload`, then `sudo systemctl restart postroom`.
! SIGN=$(python3 -c 'import secrets; print(secrets.token_hex(32))')
! KEY=$(grep -o 'gml_live_[A-Za-z0-9]*' config.py)
! printf "MAIL_KEY=$KEY\nSECRET_KEY=$SIGN\n" | sudo tee /etc/postroom.env > /dev/null
! sudo chmod 600 /etc/postroom.env
! sudo sed -i '/^\[Service\]/a EnvironmentFile=/etc/postroom.env' /etc/systemd/system/postroom.service
! sudo systemctl daemon-reload
! sudo systemctl restart postroom
~ if has(/etc/postroom.env, /MAIL_KEY/) && !mode(/etc/postroom.env, 600): Everybody on this computer can read the file. `sudo chmod 600 /etc/postroom.env`
~ if has(/etc/postroom.env, /harbour2019/): The old word is known. Take a new, random one.
~ if has(/etc/systemd/system/postroom.service, /Environment=.*KEY/): The unit file can be read by everybody. Only the name of the file belongs there: `EnvironmentFile=/etc/postroom.env`
~ if has(/etc/systemd/system/postroom.service, /EnvironmentFile/): The unit knows the file. Now `sudo systemctl daemon-reload` and `sudo systemctl restart postroom`.
~ if has(/etc/postroom.env, /MAIL_KEY/) && has(/etc/postroom.env, /SECRET_KEY/): The file is there. The service does not know it yet: `EnvironmentFile=` in its unit.
## code > The program asks its environment
`os.environ["MAIL_KEY"]` with square brackets stops the program if the setting is missing. That is good. A program that starts without its key fails later, in the night, and nobody knows why. Never write a value "for the case that it is missing": this value would be the old key.
? In `config.py`: `import os`, then `MAIL_KEY = os.environ["MAIL_KEY"]`, and the same for `SECRET_KEY`.
? In `README.md`, write `$MAIL_KEY` in place of the key.
? Then `sudo systemctl restart postroom`. Ask for the result with `retest postroom F1`.
! patch -p0 <<'EOF'
! --- config.py
! +++ config.py
! @@ -1,6 +1,8 @@
! -"""Settings of the postroom."""
! +"""Settings of the postroom. The secrets come from /etc/postroom.env."""
! +import os
! +
!  MAIL_URL = "https://api.gullmail.example/v1"
! -MAIL_KEY = "gml_live_7Kq2VtX9mRb4Wz8LpN3cYd6H"
! +MAIL_KEY = os.environ["MAIL_KEY"]
!  
!  # signs the links at the end of our letters
! -SECRET_KEY = "harbour2019"
! +SECRET_KEY = os.environ["SECRET_KEY"]
! EOF
! patch -p0 <<'EOF'
! --- README.md
! +++ README.md
! @@ -6,3 +6,3 @@
!  
! -    curl -H "Authorization: Bearer gml_live_7Kq2VtX9mRb4Wz8LpN3cYd6H" https://api.gullmail.example/v1/usage
! +    curl -H "Authorization: Bearer $MAIL_KEY" https://api.gullmail.example/v1/usage
!  
! EOF
! sudo systemctl restart postroom
~ if srcLike(postroom, config.py, /environ\.get\([^)]*,\s*["']/): A second value in `get(...)` is a secret in the code again, and the program starts without its settings. Use `os.environ["MAIL_KEY"]`.
~ if srcLike(postroom, config.py, /environ/) && srcLike(postroom, README.md, /gml_live/): The program is clean. The key still stands in `README.md`.
~ if srcLike(postroom, config.py, /environ/) && open(postroom, F1): `retest postroom F1` says what is missing. Did you restart the service?
## rotate > Change a key without a break
Only a dead key is harmless. The order keeps the work going: a second key, then the program, then a test, and only then the end of the old one. This is called **rotation**. Do it also without a leak, for example once a year, so that everybody knows how.
? In the console: `Make a key`. Copy it at once, it is shown only one time.
? Put it into `/etc/postroom.env`, restart, and send a letter at `https://postroom.harbourline.lab/`. The new key must appear in the table of the console.
? Then `Revoke` next to `postroom` and next to `backup`. With curl: `curl -X POST https://gullmail.example/keys/k1/revoke`, the same for `k2`.
! NEW=$(curl -s -d name=postroom-2 https://gullmail.example/keys | grep -o 'gml_live_[A-Za-z0-9]*')
! sudo sed -i "s/^MAIL_KEY=.*/MAIL_KEY=$NEW/" /etc/postroom.env
! sudo systemctl restart postroom
! curl -s -o /dev/null -d 'subject=Our week&text=All is *well*' https://postroom.harbourline.lab/letters
! curl -s -o /dev/null -X POST https://gullmail.example/keys/k1/revoke
! curl -s -o /dev/null -X POST https://gullmail.example/keys/k2/revoke
~ if sentLike(/POST \S+\/letters 502/): Gullmail does not take the key of the program. Is the new one in `/etc/postroom.env`, and have you restarted?
~ if sentLike(/POST \S+\/keys 201/) && !sentLike(/POST \S+\/revoke/): You have a new key. Put it into `/etc/postroom.env`, restart, and send a letter before you revoke the old ones.
~ if sentLike(/POST \S+k1\/revoke/) && !sentLike(/POST \S+k2\/revoke/): The key `backup` was in the history. It is just as well known.
# No key where others can read
## browser > The browser keeps no secrets
What the browser gets, the visitor has. It does not matter how small or strange the file looks. If a page needs something from a service with a key, let your own server ask. The server has the key, and gives the page only the number.
? In `static/letters.js`: `fetch('/api/usage')`, without headers and without `key`.
? The answer has the same form: `usage.letters`.
? Then `sudo systemctl restart postroom`, so that `retest` looks again.
! patch -p0 <<'EOF'
! --- static/letters.js
! +++ static/letters.js
! @@ -1,8 +1,4 @@
! -// Shows how many letters we have sent
! -const key = 'gml_live_7Kq2VtX9mRb4Wz8LpN3cYd6H';
! -
! +// Shows how many letters we have sent. Our server asks Gullmail, so there is no key here.
!  async function count() {
! -  const answer = await fetch('https://api.gullmail.example/v1/usage', {
! -    headers: { Authorization: 'Bearer ' + key },
! -  });
! +  const answer = await fetch('/api/usage');
!    const usage = await answer.json();
! EOF
! sudo systemctl restart postroom
~ if srcLike(postroom, static/letters.js, /atob|fromCharCode|reverse\(/): To hide the key is not enough. The browser must have it to use it, so the visitor can have it too.
~ if srcLike(postroom, static/letters.js, /api\/usage/) && open(postroom, F2): Is there still a `key` or a `Bearer` in the file?
## log > A log is read by many
Logs go to other computers, to backups and to the people on duty. A key in the log is a key for all of them. Write **what** happened, and never with which secret. If you must know which key was used, the last four signs are enough.
? `tail /var/log/postroom/app.log` shows the problem.
? In `app.py`, function `send()`: `log.info("letter %r", subject)`.
? Then restart.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -47,3 +47,3 @@
!          abort(400, "A subject and a text are needed.")
! -    log.info("letter %r with key %s", subject, config.MAIL_KEY)
! +    log.info("letter %r with key ...%s", subject, config.MAIL_KEY[-4:])
!      letter = [{"mail": g["mail"], "leave": url_for("leave", token=sign.dumps(g["mail"]), _external=True)} for g in guests()]
! EOF
! sudo systemctl restart postroom
~ if srcLike(postroom, app.py, /MAIL_KEY\[:/): The beginning of the key says little, and a long part of it says too much. The last four signs are enough.
## ignore > What Git must never see
`.gitignore` holds the names of files that Git does not take. The file `.env.example` shows a new colleague which settings are needed, with empty values. Look at `git status` **before** each `git add`. The dangerous command is `git add .` in a hurry.
? `.gitignore` with two lines: `.env` and `.venv/`. `.env.example` with `MAIL_KEY=` and `SECRET_KEY=`.
? `git status` must not show `.env` and `.venv/` any more.
? Then `git add .` and `git commit -m "Take the secrets out of the project"`.
! printf '.env\n.venv/\n__pycache__/\n' > .gitignore
! printf 'MAIL_KEY=\nSECRET_KEY=\n' > .env.example
! git add .
! git commit -m "Take the secrets out of the project"
~ if tracked(/home/learner/postroom, .env): Git knows `.env` already. `git rm --cached .env` takes it out, and the file stays on the disk.
~ if tracked(/home/learner/postroom, .venv/pyvenv.cfg): The whole environment is in Git now. Write `.venv/` into `.gitignore`, then `git rm -r --cached .venv`.
~ if ignored(/home/learner/postroom, .env) && !exists(/home/learner/postroom/.env.example): Now the example with the names: `.env.example`.
~ if fileLike(/home/learner/postroom, HEAD, .gitignore, /env/) && !cleantree(/home/learner/postroom): There are changes that are not in a commit yet. Look at `git status`.
# A gate
## hook > A hook before each commit
A **hook** is a small program that Git starts by itself. If `pre-commit` ends with an error, there is no commit. At this moment the secret is only on your computer, so nothing has happened yet. `--redact` keeps the value out of the output.
? Write the file `.git/hooks/pre-commit` with two lines: `#!/bin/sh` and `gitleaks git --staged --redact --no-banner -v`. Then `chmod +x .git/hooks/pre-commit`.
? Test it: `cp ~/canary.txt .`, `git add canary.txt`, `git commit -m "Test the gate"`.
? The commit must fail. If it does not, check the `chmod`, and take the file back out with `git reset HEAD~1`.
! printf '#!/bin/sh\ngitleaks git --staged --redact --no-banner -v\n' > .git/hooks/pre-commit
! chmod +x .git/hooks/pre-commit
! cp ~/canary.txt .
! git add canary.txt
! git commit -m "Test the gate"
~ if exists(/home/learner/postroom/.git/hooks/pre-commit) && !canrun(/home/learner/postroom/.git/hooks/pre-commit): Git skips a hook that is not a program. `chmod +x .git/hooks/pre-commit`
~ if exists(/home/learner/postroom/.git/hooks/pre-commit.sample) && !exists(/home/learner/postroom/.git/hooks/pre-commit): The name must be exactly `pre-commit`, without an ending.
~ if canrun(/home/learner/postroom/.git/hooks/pre-commit): The gate is there. Now test it with the canary.
~ prog git
## parts > The parts belong to the project
Each part that you do not use can still have a hole. So the shortest list is the best one. `quaymark` makes the bold text of the letters, and its old version lets foreign HTML through. `colour-chip` was tried once, and forgotten.
? `pip-audit -r requirements.txt` names the version with the repair. `grep -rn import *.py` shows what is used.
? In `requirements.txt`: remove `colour-chip`, write `quaymark==1.2.4`.
? `source .venv/bin/activate`, `pip uninstall -y colour-chip`, `pip install -r requirements.txt`, and restart the service.
! sed -i -e '/colour-chip/d' -e 's/quaymark==.*/quaymark==1.2.4/' requirements.txt
! source .venv/bin/activate
! pip uninstall -y colour-chip
! pip install -r requirements.txt
! pip-audit -r requirements.txt
! sudo systemctl restart postroom
~ if has(/home/learner/postroom/requirements.txt, /quaymark==2/): Version 2 has other function names. Take the smallest step that repairs the hole: 1.2.4.
~ if has(/home/learner/postroom/requirements.txt, /quaymark==1\.2\.4/) && !has(/home/learner/postroom/requirements.txt, /colour-chip/): The list is good. Now make the environment the same with `pip`, and restart the service.
~ prog pip
## done > What stays to do
The keys in the old commits are dead, so they open nothing. Lab "Secrets in the history" of the Git module shows how to clean the history itself. And the bill? The table of the console proves which letters were not yours.
? `git rm --cached canary.txt`, or `git reset canary.txt`, then `rm canary.txt`.
? `git add requirements.txt`, `git commit -m "Clean the list of parts"`. The hook runs, and says nothing.
? Then `retest`.
! git reset -q canary.txt
! rm canary.txt
! git add requirements.txt
! git commit -m "Clean the list of parts"
! retest
~ if exists(/home/learner/postroom/canary.txt): The canary is still in the folder.
~ if retested(postroom) && holds(postroom, F1) && holds(postroom, F4): The repairs hold. `git status` shows what is not in a commit yet.
