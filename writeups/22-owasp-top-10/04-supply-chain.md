# A03: Software supply chain failures

Four lines of your own, and twelve parts of strangers. One part has a known hole, another one is a look-alike that nobody wanted. Find both, take them out, and lock the rest with exact versions and hashes.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/22-owasp-top-10/04-supply-chain) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What is inside?

### 1. Go into the environment with `source .venv/bin/activate`, then `pip list`. `requirements.txt` names 5 packages. How many are installed, **pip itself not counted**?

A program is like a cake from a factory: somebody else has made the flour. Each line in `requirements.txt` is a part from a stranger, and each part brings parts of its own. These are called **transitive dependencies**. Most programs have more foreign code than own code.

- `source .venv/bin/activate` puts `(.venv)` in front of your prompt. Now `pip` works in the environment of this project.
- `pip list` shows all, with `pip` itself. `pip freeze` leaves it out.

**Answer:** `13`

### 2. Nobody has asked for `colour-chip`. Which package brought it here? Ask `pip show colour-chip`

When a hole is found in a small library, the question is always: how did it get here, and who can take a new version? Two lines of `pip show` give the answer: `Requires` looks down, `Required-by` looks up.

- `pip show colour-chip`
- Read the last line, `Required-by`.

**Answer:** `harbour-tables`

### 3. Compare the list with the known holes: `pip-audit`. Which package has one?

Holes in public packages get a number and stand in public databases. `pip-audit` compares your list with them. It takes seconds, so it belongs into every build, and once a day into a timer: a package that was fine yesterday can be on the list today.

- Type `pip-audit`.
- The first column is the name, the last one the version with the repair.

**Answer:** `quaymark`

### 4. See the hole. Open `/preview` in Tidebrowser and write a tag between two backticks, for example ``<i>hello</i>``. The tag must stay visible, but it does not

A number in a table is hard to believe. So look at it. `quaymark` turns text into HTML: `*bold*` becomes bold, and everything between two backticks becomes code. In version 1.2.0 it forgets to encode this part. A tag works as a tag, and a script would work as a script.

```
curl -sG --data-urlencode 'text=`<i>hello</i>`' https://tariff.harbourline.lab/preview
```

### 5. Install the version that `pip-audit` names under `Fix Versions`, and restart: `sudo systemctl restart tariff`. Do not take the newest one

The newest version is 2.0.0. It has the repair, but the author has also given the function a new name, and your program would crash. The first number of a version says: something is different, read the notes. For an urgent repair, take the smallest step that closes the hole.

```
source .venv/bin/activate
pip install quaymark==1.2.4
sudo systemctl restart tariff
```

## The look-alike

### 6. There are `harbour-tables` and `harbor-tables`. One is from our Martin. On which day did Jason install the other one? Look into `pip.log`

British `harbour`, American `harbor`: one letter. Attackers publish packages under names that people type by mistake. This is called **typosquatting**. Nobody breaks in here. A colleague opens the door, in a hurry, on a Friday evening.

- `cat pip.log`
- The lines with `$` are commands, with the date in front.

**Answer:** `2026-11-13`

### 7. Read its code: `.venv/lib/python3.12/site-packages/harbor_tables/__init__.py`. To which host would it send the names of your settings?

Compare `pip show` of both packages: one has an author and a home page, the other one has nothing. Then read the code. It is short. It needs no hacker: an `import`, or often the installation alone, is enough to run it, with all your rights. In this lab, the line that sends something was taken out.

- `cat .venv/lib/python3.12/site-packages/harbor_tables/__init__.py`
- Look at the line `_TARGET`.

**Answer:** `collect.tables-mirror.example`

### 8. Take the look-alike out, from the environment **and** from `requirements.txt`

The package has to go from two places. If it stays in `requirements.txt`, the next server installs it again. At work, you would also change every password and key that this computer knows: the code ran with your rights for days.

```
pip uninstall -y harbor-tables
sed -i '/^harbor-tables/d' requirements.txt
sudo systemctl restart tariff
```

## Lock it

### 9. Make a lock: `pip-compile --generate-hashes requirements.in` writes `requirements.txt` new. Then install exactly that with `pip install --require-hashes -r requirements.txt`

`requirements.in` says what **you** want: four names. The lock says what is **installed**: every part, also the parts of the parts, with an exact version and the SHA-256 of the file. Two servers with the same lock have the same program, today and in a year.

```
pip-compile --generate-hashes requirements.in
pip install --require-hashes -r requirements.txt
sudo systemctl restart tariff
```

### 10. Test the lock. The same files from a cheap mirror: `pip download --index-url https://cheap-mirror.example/simple -r requirements.txt`. Which package has been changed there?

A mirror has copies of packages. Do you trust the people who run it? With a lock you do not have to. pip counts the SHA-256 of each file that arrives, and compares. One changed byte, and the installation stops before any code runs.

- `pip download --index-url https://cheap-mirror.example/simple -r requirements.txt`
- Read the lines below `THESE PACKAGES DO NOT MATCH THE HASHES`.

**Answer:** `quaymark`

## The other half, and the list

### 11. The page has parts in JavaScript, in `~/tariff/page`. `package.json` asks for `gull-chart` with `^3.1.0`. Look at `npm view gull-chart versions`: which is the newest version that `npm install` may take?

In JavaScript the files have other names, and the idea is the same. `package.json` says what you want, `package-lock.json` is the lock. The sign `^` means: newer versions are fine, as long as the first number stays. So without a lock, tomorrow's installation is not today's.

- `cd page`, then `npm view gull-chart versions`.
- `^3.1.0` allows everything from 3.1.0 up to the last 3.x.x.

**Answer:** `3.4.2`

### 12. Run `npm audit` in `~/tariff/page`, and repair what it finds

`npm audit` reads the lock and names a hole in a part of a part: nobody here has ever chosen `tiny-scale`. The repair is a new line in the lock. `npm audit fix` writes it, as long as the first number of the version can stay.

```
cd ~/tariff/page
npm audit
npm audit fix
cd ~/tariff
```

### 13. Write the list of parts for the next audit into `sbom.json`: `cyclonedx-py requirements requirements.txt -o sbom.json`, in `~/tariff`

An **SBOM**, a software bill of materials, is the list of ingredients on the packet, in a form that programs can read. When a new hole comes up, you search in all your lists, and know in a minute which products have it. Some customers and laws ask for it already.

```
cd ~/tariff
cyclonedx-py requirements requirements.txt -o sbom.json
jq -r '.components[] | .name + " " + .version' sbom.json
```

### 14. Run `retest`. All 10 cases must pass

Three things keep a supply chain clean: few parts, a lock, and an audit that runs by itself. Look at your four commands again: `pip-audit`, `pip-compile`, `pip install --require-hashes`, `npm ci`. In lab 16 a pipeline will do this work.

```
retest
```
