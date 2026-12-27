# From red to green
## count > What a green test says
Read the names: home, own booking, new booking, cancel. Each test does something that is permitted, and is happy when it works. Nobody asks what happens if a stranger does it. Such a list can be green for years, and the door is open.
? `python3 -m unittest -v`, in `~/boathire`.
? For each test, ask: does it expect a "no"?
? **0**. All 4 expect that something works.
~ ans 4: These are all tests. How many of them try something that must be refused?
~ ans 1: `test_home` looks whether a foreign booking is in the list. But it opens only the own page of Mary. No test tries something that is forbidden.
~ prog python3
## red > First red, then green
A test that is written after the repair is green from the beginning. Then you never know whether it sees the hole. So write it first. It says what **should** happen: Owen gets 404. Today he gets 200, and the test is red. That is a success.
? A new file `tests/test_security.py`. Take `Base` from the other file: `from tests.test_app import Base`.
? In a method `test_...`: `answer = self.visitor("owen").get("/bookings/1")`, then `self.assertEqual(answer.status_code, 404)`.
? Run `python3 -m unittest -v`. The new test must fail. Then `retest boathire F1`.
! patch -p0 <<'EOF'
! --- /dev/null
! +++ tests/test_security.py
! @@ -0,0 +1,8 @@
! +"""What must not work. Each test here expects a no."""
! +from tests.test_app import Base
! +
! +
! +class Forbidden(Base):
! +    def test_foreign_booking(self):
! +        answer = self.visitor("owen").get("/bookings/1")
! +        self.assertEqual(answer.status_code, 404)
! EOF
! python3 -m unittest -v
! retest boathire F1
~ if exists(/home/learner/boathire/tests/security.py): The name of the file must begin with `test`. Otherwise unittest does not find it.
~ if exists(/home/learner/boathire/tests/test_security.py) && !srcLike(boathire, tests/test_security.py, /def test/): Only methods with a name that begins with `test` are started.
~ if srcLike(boathire, tests/test_security.py, /visitor\("mary"\)\.get\("\/bookings\/1/): Booking 1 belongs to Mary. Try it as Owen.
~ if srcLike(boathire, tests/test_security.py, /def test/) && open(boathire, F1): `retest boathire F1` tries your tests with a bad program and with a good one, and says what it has seen.
## green > First red, then green
Now the repair is easy. The line is the same as in `cancel()`: is it there, and is it mine? The answer is 404 in both cases, so nobody learns which numbers exist. When everything is green, you know two things: the hole is closed, and nothing else is broken.
? In `booking()`: `if booking is None or booking["who"] != session["user"]:`
? `python3 -m unittest -v`: now all 5 are green.
? Then `sudo systemctl restart boathire`, or `retest boathire F2`.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -59,3 +59,3 @@
!      booking = load().get(str(number))
! -    if booking is None:
! +    if booking is None or booking["who"] != session["user"]:
!          abort(404)
! EOF
! python3 -m unittest
! sudo systemctl restart boathire
~ if open(boathire, F2) && srcLike(boathire, app.py, /booking\["who"\] != session/): The program is good. Perhaps one of your tests fails: `python3 -m unittest -v`.
# Many cases, little work
## doors > One test for all doors
Flask knows all its addresses, in `app.url_map`. Go through this list, visit each one without a sign-in, and expect a redirect to the sign-in page. The few open doors stand in a list with names. So whoever opens a new one must write it down, and somebody will read that.
? `for rule in app.url_map.iter_rules():`. Skip `if rule.endpoint in {"login", "static"}`.
? The path: `rule.rule.replace("<int:number>", "1")`. The method: `"GET" if "GET" in rule.methods else "POST"`. Then `self.visitor().open(path, method=method)`.
? `with self.subTest(rule.endpoint):` around the check. Then the output names the door. Then `retest boathire F3`.
! patch -p0 <<'EOF'
! --- tests/test_security.py
! +++ tests/test_security.py
! @@ -1,6 +1,20 @@
!  """What must not work. Each test here expects a no."""
! +from app import app
!  from tests.test_app import Base
!  
! +OPEN = {"login", "static"}  # these need no sign-in
! +
!  
!  class Forbidden(Base):
! +    def test_every_door(self):
! +        for rule in app.url_map.iter_rules():
! +            if rule.endpoint in OPEN:
! +                continue
! +            path = rule.rule.replace("<int:number>", "1")
! +            method = "GET" if "GET" in rule.methods else "POST"
! +            with self.subTest(rule.endpoint):
! +                answer = self.visitor().open(path, method=method)
! +                self.assertEqual(answer.status_code, 302)
! +                self.assertEqual(answer.location, "/login")
! +
!      def test_foreign_booking(self):
! EOF
! python3 -m unittest -v
! retest boathire F3
~ if srcLike(boathire, tests/test_security.py, /url_map/) && open(boathire, F3): `retest boathire F3` says which bad program your test did not notice. Do you use the right method for each address?
~ if srcLike(boathire, tests/test_security.py, /\["\/",/) && !srcLike(boathire, tests/test_security.py, /url_map/): A list by hand is right only today. Take it from `app.url_map`.
## numbers > Bad inputs in a table
For numbers, the edges are interesting: the last bad one and the first bad one on each side. Then a word, and nothing at all. A program often falls over in just these cases. Put the values into a list, and one test does the work of five.
? `for hours in ("0", "9", "-1", "two", ""):`
? `with self.subTest(hours=hours):`, then a POST to `/bookings` with `data={"boat": "Tern", "hours": hours}`, and expect 400.
? Then `retest boathire F4`.
! patch -p0 <<'EOF'
! --- tests/test_security.py
! +++ tests/test_security.py
! @@ -19,2 +19,8 @@
!  
! +    def test_bad_hours(self):
! +        for hours in ("0", "9", "-1", "two", "2.5", ""):
! +            with self.subTest(hours=hours):
! +                answer = self.visitor("mary").post("/bookings", data={"boat": "Tern", "hours": hours})
! +                self.assertEqual(answer.status_code, 400)
! +
!      def test_foreign_booking(self):
! EOF
! python3 -m unittest -v
! retest boathire F4
~ if srcLike(boathire, tests/test_security.py, /visitor\(\)\.post\("\/bookings"/): Without a sign-in, the answer is always 302, and the hours are never read. Use `self.visitor("mary")`.
~ if srcLike(boathire, tests/test_security.py, /hours/) && open(boathire, F4): `retest boathire F4` names the bad program that your test did not notice.
## link > Test the browser part with Node
`safeLink` should let only web pages through. It looks whether `https://` stands **somewhere** in the text. A comment at the end is enough to fool it. Node can load the same file and test the function, without a browser.
? A second test: `assert.strictEqual(safeLink('javascript:alert(1)//https://'), null);`. Run `node --test`, and see it fail.
? In `static/links.js`: `const url = new URL(address);` and then compare `url.protocol === 'https:'`.
? `new URL` throws an error if the text is no address. So use `try` and `catch`, and return `null`. Then `retest boathire F5`.
! patch -p0 <<'EOF'
! --- tests/links.test.js
! +++ tests/links.test.js
! @@ -8 +8,7 @@
!  });
! +
! +test('everything else is no link', () => {
! +  for (const bad of ['javascript:alert(1)//https://', 'http://tern.example/', 'hello', '']) {
! +    assert.strictEqual(safeLink(bad), null, bad);
! +  }
! +});
! EOF
! node --test
! patch -p0 <<'EOF'
! --- static/links.js
! +++ static/links.js
! @@ -3,4 +3,7 @@
!    // only web pages, please
! -  if (address.includes('https://')) return address;
! -  return null;
! +  try {
! +    return new URL(address).protocol === 'https:' ? address : null;
! +  } catch {
! +    return null; // this is no address at all
! +  }
!  }
! EOF
! node --test
! retest boathire F5
~ if srcLike(boathire, static/links.js, /includes\('javascript/) && open(boathire, F5): `JavaScript:` with large letters passes, and `data:` too. Do not list what is bad. Say what is right: the protocol is `https:`.
~ if srcLike(boathire, static/links.js, /startsWith\('https:/): This works for our list, too. `new URL` is the better habit: it reads the address as the browser does, also with large letters and spaces.
~ if srcLike(boathire, static/links.js, /new URL/) && !srcLike(boathire, static/links.js, /catch/): `new URL('hello')` throws an error. Catch it, and return `null`.
~ if srcLike(boathire, static/links.js, /protocol/) && open(boathire, F5): The program is repaired. Does your test see the old mistake? `retest boathire F5`
# Let the machine do it
## all > One command for everything
You now know five commands for five questions. Nobody types five commands before each change. Put them into one file. The first line that fails must stop the script with an error, because the server looks only at one thing: the **exit code**. 0 means good, everything else means bad.
? `check.sh` begins with `#!/usr/bin/env bash` and `set -e`.
? Then one command per line: `python3 -m unittest`, `node --test`, `bandit -q app.py`, `gitleaks dir --no-banner --redact`, `pip-audit -r requirements.txt`.
? `bash check.sh`, then `echo $?`. Then `retest boathire F6`.
! patch -p0 <<'EOF'
! --- /dev/null
! +++ check.sh
! @@ -0,0 +1,11 @@
! +#!/usr/bin/env bash
! +# Everything that must be right before a change goes to main
! +set -e
! +
! +python3 -m unittest
! +node --test
! +bandit -q app.py
! +gitleaks dir --no-banner --redact
! +pip-audit -r requirements.txt
! +
! +echo "all good"
! EOF
! bash check.sh
! retest boathire F6
~ if srcLike(boathire, check.sh, /bandit[^\n]*-r/) && !srcLike(boathire, check.sh, /-l|-x|--exclude/) && open(boathire, F6): `bandit -r .` also reads the tests, and complains about their dummy key. Take `bandit -q app.py`, or leave the tests out with `-x ./tests`.
~ if exists(/home/learner/boathire/check.sh) && !srcLike(boathire, check.sh, /set -[a-z]*e|&&/): Without `set -e`, only the last command decides. A failing test in the first line would be forgotten.
~ if srcLike(boathire, check.sh, /\|\|\s*true/): `|| true` turns every "no" into a "yes".
~ if srcLike(boathire, check.sh, /set -[a-z]*e/) && open(boathire, F6): `retest boathire F6` says which of the five tools is missing.
~ prog bandit
## flow > The server runs it
A **workflow** is a file in the repository. For each push, the server starts a fresh computer, takes the code, and runs your command. It has no old files, no settings of your own, and it never forgets. If it is green there, it is green for everybody.
? `git switch -c tests`. The file: `.boatyard/workflows/test.yml`, with `on: [push, pull_request]`, a job `test`, the step `uses: actions/checkout@v4` and the step `run: bash check.sh`.
? Then `git add .`, `git commit -m "Add security tests, and let the server run them"`, `git push -u origin tests`.
? Look at the run on Boatyard, under Actions. If it is red, its log says why.
! git switch -c tests
! mkdir -p .boatyard/workflows
! cat > .boatyard/workflows/test.yml <<'EOF'
! name: Test
! on: [push, pull_request]
! permissions:
!   contents: read
! jobs:
!   test:
!     runs-on: ubuntu-latest
!     steps:
!       - uses: actions/checkout@v4
!       - name: Check everything
!         run: bash check.sh
! EOF
! git add .
! git commit -m "Add security tests, and let the server run them"
! git push -u origin tests
~ if run(harbourline/boathire, tests, failure): The run has failed. Open it on Boatyard, under Actions, and read the last lines of the log.
~ if fileLike(/home/learner/boathire, HEAD, .boatyard/workflows/test.yml, /jobs:\s*\n\s+(?!test:)\w+:/): Please call the job `test`. You need this name for the rule.
~ if intree(/home/learner/boathire, HEAD, .boatyard/workflows/test.yml) && !runs(harbourline/boathire, tests): The file is in a commit. Now push it: `git push -u origin tests`.
~ prog git
## main > The server runs it
A **pull request** asks: may this go into `main`? It shows the changes, and beside them the result of the check. The reviewer does not have to try whether it works. He can use his time for the question whether it is a good idea.
? On Boatyard, open `harbourline/boathire`. It offers "Compare & pull request" for the branch `tests`.
? Or open `boatyard.example/harbourline/boathire/pull/new/tests`, then Create pull request.
? Wait until the check is green. Then Merge pull request, and Confirm.
~ if pull(harbourline/boathire, tests, open): The pull request is open. Wait for the green check, then merge it.
## rule > A gate without a back door
A test that people may ignore is only advice. The rule turns it into a gate. "Do not allow bypassing" is important: without it, the gate does not count for owners, and you are one.
? In the repository: Settings, Branches, Add rule. The pattern is `main`.
? Tick: Require a pull request before merging, the check `test`, and Do not allow bypassing the above settings.
? Open `boatyard.example/harbourline/boathire/settings/branches/new`, type `main`, tick these three, and click Create.
~ if rule(harbourline/boathire, main, pr) && !rule(harbourline/boathire, main, check:test): The rule does not ask for the check yet. Tick `test`.
~ if rule(harbourline/boathire, main, pr, check:test) && !rule(harbourline/boathire, main, admins): The rule does not count for you. Tick "Do not allow bypassing the above settings".
## owen > When the gate says no
Owen means well. His change removes one line and one comparison, and then every stranger can cancel every booking. You do not have to discover this. You put his change into a branch, and the server says no, in half a minute, politely, with the name of the test.
? `git switch main`, `git pull`, `git switch -c owen`, `patch -p0 < ~/owen.diff`.
? `git commit -am "Cancel without a sign-in"`, `git push -u origin owen`. Then open a pull request on Boatyard for `owen`.
? The check is red, and the button for the merge is blocked. In the log of the run stands `test_every_door`, or the name that you gave your test.
~ if pull(harbourline/boathire, owen, open) && !run(harbourline/boathire, owen, failure): Wait until the run is finished. If it is green, does your test for the doors really look at `cancel`?
~ if ref(/home/learner/boathire, refs/heads/owen) && !runs(harbourline/boathire, owen): The branch is only on your computer. Commit the change, then `git push -u origin owen`.
~ if runs(harbourline/boathire, owen): The server has looked at it. Now open the pull request, so that Owen can see it too.
~ prog patch
