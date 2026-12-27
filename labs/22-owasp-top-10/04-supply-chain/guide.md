# What is inside?
## parts > Your code and the code of others
A program is like a cake from a factory: somebody else has made the flour. Each line in `requirements.txt` is a part from a stranger, and each part brings parts of its own. These are called **transitive dependencies**. Most programs have more foreign code than own code.
? `source .venv/bin/activate` puts `(.venv)` in front of your prompt. Now `pip` works in the environment of this project.
? `pip list` shows all, with `pip` itself. `pip freeze` leaves it out.
? `pip freeze | wc -l` counts **13**.
~ ans 14: You have counted `pip` too.
~ ans 5: That is the number in `requirements.txt`. How many are really there?
~ ans 8: That is the list of the system. First `source .venv/bin/activate`.
~ prog pip
## why > Your code and the code of others
When a hole is found in a small library, the question is always: how did it get here, and who can take a new version? Two lines of `pip show` give the answer: `Requires` looks down, `Required-by` looks up.
? `pip show colour-chip`
? Read the last line, `Required-by`.
? It is **harbour-tables**, our own package.
~ ans flask: Look at the line `Required-by` of `pip show colour-chip`.
~ prog pip
## audit > Known holes
Holes in public packages get a number and stand in public databases. `pip-audit` compares your list with them. It takes seconds, so it belongs into every build, and once a day into a timer: a package that was fine yesterday can be on the list today.
? Type `pip-audit`.
? The first column is the name, the last one the version with the repair.
? It is **quaymark** 1.2.0. The repair is in 1.2.4.
~ ans hbsa-2026-118: That is the number of the hole. Which package has it?
~ ans harbor-tables: There is something wrong with this one, too, but `pip-audit` does not know it. Which one does it name?
~ prog pip-audit
## see > Known holes
A number in a table is hard to believe. So look at it. `quaymark` turns text into HTML: `*bold*` becomes bold, and everything between two backticks becomes code. In version 1.2.0 it forgets to encode this part. A tag works as a tag, and a script would work as a script.
? Open `https://tariff.harbourline.lab/preview`.
? Into the field: a backtick, `<i>hello</i>`, a backtick. Then `Show`.
? The word appears in italics. A correct version would show the signs `<i>`. With curl: `curl -sG --data-urlencode 'text=` + backtick + `<i>hello</i>` + backtick + `' https://tariff.harbourline.lab/preview`
! curl -sG --data-urlencode 'text=`<i>hello</i>`' https://tariff.harbourline.lab/preview
~ if sentLike(/preview\?text=[^`%]*(<|%3C)i/): The backticks are missing. The sign is on the key left of the 1 on many keyboards. You can copy it from here: `
## fix > Known holes
The newest version is 2.0.0. It has the repair, but the author has also given the function a new name, and your program would crash. The first number of a version says: something is different, read the notes. For an urgent repair, take the smallest step that closes the hole.
? `pip-audit` names 1.2.4.
? `pip install quaymark==1.2.4`
? Then `sudo systemctl restart tariff`. A running program keeps the old part in its memory.
! source .venv/bin/activate
! pip install quaymark==1.2.4
! sudo systemctl restart tariff
~ cmd /pip install .*(-U|--upgrade) quaymark\s*$/: This installs 2.0.0, and `quaymark.render` is gone there. Go back: `pip install quaymark==1.2.4`
~ if has(/home/learner/tariff/.venv/lib/python3.12/site-packages/quaymark/__init__.py, /"1\.2\.4"/) && open(tariff, F1): The right version is installed. The service has still the old one in its memory. Restart it.
~ prog pip
# The look-alike
## fake > A look-alike
British `harbour`, American `harbor`: one letter. Attackers publish packages under names that people type by mistake. This is called **typosquatting**. Nobody breaks in here. A colleague opens the door, in a hurry, on a Friday evening.
? `cat pip.log`
? The lines with `$` are commands, with the date in front.
? It was on **2026-11-13**.
~ ans 2026-11-02: On this day the program was set up. Look for `harbor-tables` without the u.
~ prog grep
## code > A look-alike
Compare `pip show` of both packages: one has an author and a home page, the other one has nothing. Then read the code. It is short. It needs no hacker: an `import`, or often the installation alone, is enough to run it, with all your rights. In this lab, the line that sends something was taken out.
? `cat .venv/lib/python3.12/site-packages/harbor_tables/__init__.py`
? Look at the line `_TARGET`.
? It is **collect.tables-mirror.example**.
~ ans git.harbourline.lab: That is the home page of the real package.
~ ans cheap-mirror.example: That one comes later. Read the line `_TARGET`.
~ prog cat
## remove > A look-alike
The package has to go from two places. If it stays in `requirements.txt`, the next server installs it again. At work, you would also change every password and key that this computer knows: the code ran with your rights for days.
? `pip uninstall harbor-tables`, and answer with `y`.
? Then delete the line `harbor-tables` in `requirements.txt`. Be careful: the line with `harbour-tables` stays.
? `sed -i '/^harbor-tables/d' requirements.txt`
! pip uninstall -y harbor-tables
! sed -i '/^harbor-tables/d' requirements.txt
! sudo systemctl restart tariff
~ if !srcLike(tariff, requirements.txt, /^harbour-tables/m): Now the good one is missing in the file. Add the line `harbour-tables==2.1.0`.
~ if !srcLike(tariff, requirements.txt, /^harbor-tables/m) && open(tariff, F2): The file is clean. The package is still installed: `pip uninstall harbor-tables`. Then restart the service.
~ prog pip
# Lock it
## lock > The lock
`requirements.in` says what **you** want: four names. The lock says what is **installed**: every part, also the parts of the parts, with an exact version and the SHA-256 of the file. Two servers with the same lock have the same program, today and in a year.
? `pip-compile --generate-hashes requirements.in`. Then look at `requirements.txt`.
? `pip install --require-hashes -r requirements.txt` installs what is missing, and refuses everything without a hash.
? The task needs both commands. `retest tariff F3` says what is missing.
! pip-compile --generate-hashes requirements.in
! pip install --require-hashes -r requirements.txt
! sudo systemctl restart tariff
~ if srcLike(tariff, requirements.txt, /autogenerated by pip-compile/) && !srcLike(tariff, requirements.txt, /--hash/): The versions are exact, but the hashes are missing. Add `--generate-hashes`.
~ prog pip-compile
## swap > The lock
A mirror has copies of packages. Do you trust the people who run it? With a lock you do not have to. pip counts the SHA-256 of each file that arrives, and compares. One changed byte, and the installation stops before any code runs.
? `pip download --index-url https://cheap-mirror.example/simple -r requirements.txt`
? Read the lines below `THESE PACKAGES DO NOT MATCH THE HASHES`.
? It is **quaymark**. The name and the version are the same, the file is not.
~ ans flask: This one has the right hash. Read the red lines at the end.
~ if app(terminal) && !srcLike(tariff, requirements.txt, /--hash/): There are no hashes in `requirements.txt` yet. Finish the task before.
~ prog pip
# The other half, and the list
## npm > The same with npm
In JavaScript the files have other names, and the idea is the same. `package.json` says what you want, `package-lock.json` is the lock. The sign `^` means: newer versions are fine, as long as the first number stays. So without a lock, tomorrow's installation is not today's.
? `cd page`, then `npm view gull-chart versions`.
? `^3.1.0` allows everything from 3.1.0 up to the last 3.x.x.
? It is **3.4.2**. Version 4.0.0 has another first number.
~ ans 4.0.0: The `^` keeps the first number. 4 is not 3.
~ ans 3.1.8: That would be the answer for `~3.1.0`. The `^` allows a new second number, too.
~ ans 3.1.0: This one is in the lock now. Which is the newest that is allowed?
~ prog npm
## npmfix > The same with npm
`npm audit` reads the lock and names a hole in a part of a part: nobody here has ever chosen `tiny-scale`. The repair is a new line in the lock. `npm audit fix` writes it, as long as the first number of the version can stay.
? You must be in the folder `~/tariff/page`.
? `npm audit`, read the report, then `npm audit fix`.
? `npm audit` again says: found 0 vulnerabilities.
! cd ~/tariff/page
! npm audit
! npm audit fix
! cd ~/tariff
~ cmd /npm audit fix --force/: `--force` also takes new main versions, and can break the page. Here `npm audit fix` is enough.
~ prog npm
## sbom > The list of parts
An **SBOM**, a software bill of materials, is the list of ingredients on the packet, in a form that programs can read. When a new hole comes up, you search in all your lists, and know in a minute which products have it. Some customers and laws ask for it already.
? Go back to `~/tariff`. The environment must be active.
? `cyclonedx-py requirements requirements.txt -o sbom.json`
? `jq -r '.components[] | .name + " " + .version' sbom.json` shows it in a readable form.
! cd ~/tariff
! cyclonedx-py requirements requirements.txt -o sbom.json
! jq -r '.components[] | .name + " " + .version' sbom.json
~ if has(/home/learner/tariff/sbom.json, /harbor-tables/): The look-alike is in the list. Remove it from `requirements.txt` first.
~ prog cyclonedx-py
## retest > Keep it so
Three things keep a supply chain clean: few parts, a lock, and an audit that runs by itself. Look at your four commands again: `pip-audit`, `pip-compile`, `pip install --require-hashes`, `npm ci`. In lab 16 a pipeline will do this work.
? Type `retest`.
? F1 is the hole, F2 the look-alike, F3 the lock.
? If F1 fails after the lock: the service has not been restarted.
! retest
~ if retested(tariff) && open(tariff, F1): F1 fails. Which version of quaymark is installed? Has the service been restarted?
~ if retested(tariff) && open(tariff, F3): F3 fails. Run `pip-compile` with `--generate-hashes`, and then `pip install --require-hashes -r requirements.txt`.
