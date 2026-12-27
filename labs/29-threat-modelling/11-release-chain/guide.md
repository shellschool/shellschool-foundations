# Look at it while it runs
## stage > The last metres
The bundle is one file with everything that belongs to the shop. It is built once, and then the same file goes from station to station. The first station is staging: it looks like the real shop, and nobody orders there.
? `shopctl build` tells you the name of the file.
? `shopctl deploy staging` needs this name.
? `shopctl deploy staging dist/chandlery-1.4.0.bundle`
! shopctl build
! shopctl deploy staging dist/chandlery-1.4.0.bundle
~ if exists(/home/learner/chandlery/dist/chandlery-1.4.0.bundle): The bundle is packed. Now put it on staging, with its full name.
~ cmd /deploy production/: One step after the other. First staging, where nobody gets hurt.
## warn > Look at it while it runs
The program now visits the shop like a curious customer, and looks at each answer. It knows nothing about the code. Read the lines from top to bottom: first what is fine, then what is not.
? Copy the command from the task. The address begins with `https://staging`.
? Each problem has one line with `WARN-NEW`. The last line has the sums.
? **7** warnings.
~ ans 9: These are the addresses that it has visited. Look at the last line of the output.
~ prog tidewalk
## exit > Look at it while it runs
You remember the last lab: a gate is a program that does not end with 0. This one has more than two answers. A pipeline stops at every number except 0, so you must know what each one means.
? First the scan, then directly `echo $?`. Nothing may come between them.
? The table in the lesson explains the numbers.
? Only warnings, no failure: **2**.
~ ans 1: 1 would mean at least one `FAIL`. Here all of them are warnings.
~ ans 0: `echo $?` shows the last command. Was there another one in between?
~ prog echo
## rules > Look at it while it runs
Not every warning has the same weight. A missing header can wait until tomorrow. The debug page shows passwords and paths of the server to everybody, and it has been open once already. So you give this check another word in the file.
? `tidewalk baseline -g tidewalk.conf -t https://staging.chandlery.example` writes the file.
? In the line that begins with 10023, change `WARN` to `FAIL`. The tab must stay.
? `sed -i '/^10023/s/WARN/FAIL/' tidewalk.conf`
! tidewalk baseline -g tidewalk.conf -t https://staging.chandlery.example
! sed -i '/^10023/s/WARN/FAIL/' tidewalk.conf
~ if exists(/home/learner/chandlery/tidewalk.conf): The file is there. Now the line with 10023.
## settings > Headers and cookies
The code is the same, and only two words in a settings file are wrong. No scan of the code can know what is right here: on the computer of Nora, the debug page is useful. On the way to the customers, it must be off.
? `cat config/shop.toml`. Which two lines are not as in the lesson?
? `debug = false` and `cookie_secure = true`.
? Then `shopctl build`, and `shopctl deploy staging dist/chandlery-1.4.0.bundle` once more.
! sed -i 's/^debug = true/debug = false/; s/^cookie_secure = false/cookie_secure = true/' config/shop.toml
! shopctl build
! shopctl deploy staging dist/chandlery-1.4.0.bundle
~ if has(/home/learner/chandlery/config/shop.toml, /debug = false/) && has(/home/learner/chandlery/config/shop.toml, /cookie_secure = true/): The file is right. Staging still runs the old bundle. Build and deploy again.
~ if has(/home/learner/chandlery/config/shop.toml, /debug = false/): The debug page is off. And the cookie: over which connections may it travel?
## headers > Headers and cookies
These lines cost nothing, and each of them switches on a protection that waits in every browser. One header does the opposite: it tells every visitor which version runs here, so that he only has to look it up in a list of holes.
? The table in the lesson has one line for each check. Copy them into `config/headers.conf`.
? The line with `Server:` stays, but without the version: `Server: chandlery`.
? Build, deploy, and scan with `tidewalk baseline -c tidewalk.conf -t https://staging.chandlery.example`.
! printf '%s\n' '# Headers that the web server adds to every answer' 'Server: chandlery' 'X-Content-Type-Options: nosniff' 'X-Frame-Options: DENY' 'Strict-Transport-Security: max-age=31536000' "Content-Security-Policy: default-src 'self'; frame-ancestors 'none'" > config/headers.conf
! shopctl build
! shopctl deploy staging dist/chandlery-1.4.0.bundle
! tidewalk baseline -c tidewalk.conf -t https://staging.chandlery.example
~ if siteclean(staging): Staging is clean. Scan it once more, so that you see it.
~ if has(/home/learner/chandlery/config/headers.conf, /nosniff/): Some headers are in the file. After each change: build, deploy, scan. The scan names what is still missing.
# What is in it?
## sbom > The parts list
For each version that you deliver, you keep a list of its parts. It costs one line in the pipeline. On the day on which you need it, you cannot make it any more, because nobody knows exactly what was inside the version of last March.
? The command stands in the task. The dot is this folder.
? Behind `-o` stand the format, a `=`, and the name of the file.
? `partslist . -o cyclonedx-json=sbom.cdx.json`
! partslist . -o cyclonedx-json=sbom.cdx.json
~ cmd /partslist \.\s*$/: This shows a table for people. For the file, add `-o cyclonedx-json=sbom.cdx.json`.
~ prog partslist
## licence > The parts list
A part is not only code. It also has conditions. With this licence, you may have to give away your own code when you pass the program on. Whether this matters here, a lawyer must say. You can tell him in ten seconds what is inside.
? The answer stands in `sbom.cdx.json`. Search for `GPL`.
? `grep -B 8 GPL sbom.cdx.json`, or the longer question with `jq` from the lesson.
? The part is **colour-tar**.
~ prog jq
~ prog grep
## later > The parts list
Imagine that a month has passed. Nobody has changed the shop, but the world has found a new hole. The list is enough to see it. You need no code, no build and nobody from the team. Then you raise the version, as in the last lab.
? `cargocheck sbom sbom.cdx.json` shows one part, and the version that repairs it.
? In `requirements.txt`, `pdf-press==4.0.3` becomes `pdf-press==4.1.0`.
? After that, write the list again: `partslist . -o cyclonedx-json=sbom.cdx.json`
! sed -i 's/pdf-press==4.0.3/pdf-press==4.1.0/' requirements.txt
! partslist . -o cyclonedx-json=sbom.cdx.json
~ if has(/home/learner/chandlery/requirements.txt, /^pdf-press==4\.1/m): The requirement is right. The parts list still shows the old version. Write it again.
~ prog cargocheck
# Signed and delivered
## keys > Sign it
Two files are made. One of them may hang on the notice board. The other one is your signature, and whoever has it can speak in your name. So the name of the private one goes into `.gitignore`, best before it exists.
? `echo seal.key >> .gitignore`
? `seal generate-key-pair` asks for a password, twice. In this lab, any one will do. Remember it.
? `git status` must not show `seal.key`.
! echo seal.key >> .gitignore
! seal generate-key-pair
~ if exists(/home/learner/chandlery/seal.key) && !ignored(/home/learner/chandlery, seal.key): The keys are there. One `git add -A`, and the private one is in the history for ever. Write `seal.key` into `.gitignore`.
~ if ignored(/home/learner/chandlery, seal.pub): The public key may be seen by everybody. Only the private one must be ignored.
## sign > Sign it
Since the last build, you have changed a part. So build once more, and then sign exactly this file. The signature fits only to it: change one letter, and it is worthless. That is what it is for.
? `shopctl build` first.
? The options: `--key` for the private key, `--bundle` for the file with the signature, and at the end the file itself.
? `seal sign-blob --key seal.key --bundle dist/chandlery-1.4.0.bundle.sig dist/chandlery-1.4.0.bundle`
! shopctl build
! seal sign-blob --key seal.key --bundle dist/chandlery-1.4.0.bundle.sig dist/chandlery-1.4.0.bundle
~ if exists(/home/learner/chandlery/dist/chandlery-1.4.0.bundle.sig): There is a signature, but it does not fit to the bundle. Have you built again after signing? Sign it once more.
~ cmd /--key seal\.pub/: The public key checks. To sign, you need the private one: `seal.key`.
~ prog seal
## live > Sign it
Production does not believe you. It believes a signature. For this it needs your public key, once. From now on it does not matter who copies the file, and over which way: production checks it at the door.
? `shopctl trust seal.pub`. The private key stays with you.
? Then `shopctl deploy production dist/chandlery-1.4.0.bundle`.
? If it is refused, read the reason: no signature, or one that does not fit?
! shopctl trust seal.pub
! shopctl deploy production dist/chandlery-1.4.0.bundle
~ cmd /trust seal\.key/: This is the private key. It never leaves your computer. Production needs `seal.pub`.
~ if site(production, 1.4.0): Version 1.4.0 is running, but the scan of production would still find something. Build, sign and deploy the version with all repairs.
## forge > Sign it
A protection is proved when it has said no once. You are the stranger who has got into the storage. You may change the file as you like, but you have no private key. Look at what production answers.
? `cp dist/chandlery-1.4.0.bundle* /tmp/` copies the bundle and its signature.
? `echo x >> /tmp/chandlery-1.4.0.bundle` changes the copy.
? `shopctl deploy production /tmp/chandlery-1.4.0.bundle` is refused: the digest does not match.
! cp dist/chandlery-1.4.0.bundle dist/chandlery-1.4.0.bundle.sig /tmp/
! echo x >> /tmp/chandlery-1.4.0.bundle
! shopctl deploy production /tmp/chandlery-1.4.0.bundle
~ if refused == nosig: It was refused because there was no signature at all. Copy the file with `.sig` as well: that is what a clever stranger would do.
~ prog shopctl
## order > The right order
You have done everything by hand. The script does it for the next version, but look at its order: the customers get the shop first, and then somebody looks at it. The first line, `set -euo pipefail`, already stops at an error. So the order decides what can be stopped.
? Move the line with `deploy production` to the end of the file.
? The order: build, staging, tidewalk, sign, production.
? In the editor, cut the line and paste it below the line with `seal`. Or: `sed -i '/deploy production/d' deploy.sh; echo 'shopctl deploy production "$F"' >> deploy.sh`
! sed -i '/deploy production/d' deploy.sh; echo 'shopctl deploy production "$F"' >> deploy.sh
~ if !has(/home/learner/chandlery/deploy.sh, /deploy production/): Now nothing reaches the customers at all. Add the line at the end.
~ if has(/home/learner/chandlery/deploy.sh, /tidewalk[\s\S]*deploy production[\s\S]*seal/): Nearly. Production refuses what is not signed. So sign first.
