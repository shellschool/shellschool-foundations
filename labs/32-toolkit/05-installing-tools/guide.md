# Python tools
## pip > Python: a box for each tool
Many instructions on the internet are older than this rule. On a current Ubuntu, `pip` no longer installs into the Python of the system, because `apt` manages that one.
? Type exactly `pip install tidescan` and read the first line.
? The name stands after the word `error:`.
? It is **externally-managed-environment**.
! pip install tidescan
~ cmd /break-system-packages/: The option does what its name says. Some programs of Ubuntu need the libraries of the system. The better way comes in the next tasks.
~ cmd /^sudo pip/: As root it would be even worse. Read the message: it recommends pipx.
## twin > Names that look alike
Simon has typed the name in a hurry. A package with this name really exists, but look closely before you install it.
? `cat please-install.txt`. The name there has one letter too many.
? `pip index versions NAME` asks the package index which versions there are.
? `pip index versions tidescann` shows only one version: **9.9.9**. The real tidescan has 2.3.1.
! pip index versions tidescann
~ if typosquat == tidescann: You have installed it. On a real computer, its code would have run already during the installation. Remove it with `pipx uninstall tidescann`.
~ ans 2.3.1: That is what we want, but it does not exist under this name. Ask the index.
~ ans 3.0.0: That is the newest version of the real one, with one n.
## pipx > Python: a box for each tool
`pipx` makes a folder of its own for each tool, with its own libraries, and puts only the command where your shell finds it. `==` fixes the version, so that everybody in the team has the same.
? The command is `pipx install`, then the name, then the version.
? No space around `==`, and only one n at the end of the name.
? `pipx install tidescan==2.3.1`
! pipx install tidescan==2.3.1
~ if pipx(tidescann): You have the wrong one, with two n. Remove it: `pipx uninstall tidescann`.
~ if pipx(tidescan, 3.0.0): That is the newest version, not the one from the list. `pipx install --force tidescan==2.3.1` replaces it.
~ if pipx(tidescan, 2.3.1) && !pinnedpipx(tidescan): The version is right, but pipx should also remember which one you asked for. Name it: `pipx install --force tidescan==2.3.1`.
~ cmd /pipx install tidescan 2/: The version belongs to the name, without a space: `tidescan==2.3.1`.
## path > PATH, and where it is kept
The command lies in `~/.local/bin`. The shell looks only into the folders of its `PATH`, and this one is not there yet. `pipx` has already told you so.
? `pipx ensurepath` writes the line into `~/.bashrc`.
? This terminal has read `.bashrc` long ago. Read it again with `source`.
? `pipx ensurepath`, then `source ~/.bashrc`, then `tidescan --version`
! pipx ensurepath
! source ~/.bashrc
! tidescan --version
~ cmd /^tidescan/: "command not found"? Then the open terminal does not know the new PATH yet. `source ~/.bashrc` reads the file again.
~ if tidescan-version == 2.3.1 && !has(/home/learner/.bashrc, /local\/bin/): It works in this terminal, but tomorrow it is forgotten. `pipx ensurepath` writes it into `~/.bashrc`.
## libs > Python: a box for each tool
Here you see what the box is good for. These libraries belong to `tidescan` alone, and no other tool can break them.
? `pipx runpip` runs `pip` inside the box of one tool.
? `pipx runpip tidescan list` shows all the libraries there.
? `httpkit` has version **1.4.2**.
! pipx runpip tidescan list
~ cmd /^pip list/: That is the list of the system. You want to look into the box: `pipx runpip tidescan list`.
~ ans 2.3.1: That is tidescan itself. Look at the line httpkit.
## up > Pinning
`==` chooses the version on the day of the installation. It is no lock: `pipx upgrade` and `pipx upgrade-all` take the newest one. See for yourself.
? Type `pipx upgrade tidescan` and read the answer.
? `pipx list --short` shows what is there now.
? It is **3.0.0** now. pipx 1.5 and newer have `pipx pin tidescan` for a real lock. Ubuntu 24.04 has pipx 1.4.3, without it.
! pipx upgrade tidescan
~ ans 2.3.1: Look at `pipx list --short`. The upgrade has taken the newest one.
## back > Pinning
A new main version in the middle of a job can change how a tool counts, and then two results no longer fit together. So back to the version of the list.
? `pipx install` alone says that tidescan is there already, and does nothing.
? `--force` replaces what is there.
? `pipx install --force tidescan==2.3.1`
! pipx install --force tidescan==2.3.1
~ cmd /^pipx install (?!.*--force)/: It is installed already, so pipx does nothing. Add `--force`.
~ cmd /^pipx upgrade/: `upgrade` knows only one direction: the newest. Install the exact version with `--force`.
~ cmd /^pipx reinstall/: `reinstall` takes the newest one again, because the upgrade has forgotten the `==`.
# Go
## go > Go: one file, and it remembers
A Go program is a single file without libraries beside it. `go install` fetches the source of one version, builds it, and puts the result into `~/go/bin`.
? The form is `go install PATH@VERSION`. Path and version are in the list from Simon.
? The version begins with a v.
? `go install boatyard.example/harbour/keel@v1.4.2`
! go install boatyard.example/harbour/keel@v1.4.2
~ cmd /@latest/: That is the newest one today, and another one next month. The list says `v1.4.2`.
~ cmd /@1\.4\.2/: In Go, versions begin with a v: `@v1.4.2`.
~ cmd /keel\/v2/: That is version 2, a different one. Take the path without `/v2`.
## mod > Go: one file, and it remembers
Imagine you find this file in two years and nobody remembers it. The program itself can tell you: path, version and checksum are built in.
? `go version` can also look at a file. With `-m` it shows the module.
? `go version -m ~/go/bin/keel`, and read the line that begins with `mod`.
? It is **boatyard.example/harbour/keel**.
! go version -m ~/go/bin/keel
~ ans v1.4.2: That is the version. The path stands in front of it.
## gopath > PATH, and where it is kept
The same story as before, but this time you write the line yourself. Your own folders go to the end of the `PATH`, so that nothing in them can replace a program of the system.
? The line for `~/.bashrc` begins with `export PATH=`, then the old value `$PATH`, then a colon and the new folder.
? `echo 'export PATH="$PATH:$HOME/go/bin"' >> ~/.bashrc`, with **two** arrows, so that the rest of the file stays.
? Then `source ~/.bashrc` and `keel -version`
! echo 'export PATH="$PATH:$HOME/go/bin"' >> ~/.bashrc
! source ~/.bashrc
! keel -version
~ cmd /^export PATH/: That works until you close this terminal. Write the line into `~/.bashrc`.
~ if has(/home/learner/.bashrc, /PATH\+?=[^\n]*"[^"\n]*:~\//): Inside quotation marks, `~` is not replaced. Write `$HOME/go/bin`.
~ if !has(/home/learner/.bashrc, /HISTSIZE/): The old content of `.bashrc` is gone. `>` replaces a file, `>>` adds to it. Use the reset button of the lab.
~ if keel-version ~ /1\.4\.2/ && !typed(/^keel\s+--?version/): It answers when you write the whole path. Now without a path.
# Containers
## digest > Pinning
The owner of an image can stick the label `3.20` onto something else at any time. The **digest** is a hash of the content, so it cannot change without becoming another one.
? `docker images` has an option that shows the digests.
? Copy the text after `sha256:` completely. The line has the form `alpine@sha256:...`.
? `echo "alpine@$(docker images --digests | awk '/^alpine/{print $3}')" > images.lock`
! echo "alpine@$(docker images --digests | awk '/^alpine/{print $3}')" > images.lock
~ if has(/home/learner/toolbox/images.lock, /alpine:3\.20/): That is the tag. The form with a digest is `alpine@sha256:...`.
~ if exists(/home/learner/toolbox/images.lock) && !has(/home/learner/toolbox/images.lock, /sha256:[0-9a-f]{64}/): A digest has 64 characters after `sha256:`. The IMAGE ID is only the beginning.
## box > Try without traces
The client has sent a file. You only want to count its lines, so it gets a box without a way out: no network, no right to write, and gone afterwards.
? You need three things after `docker run`: `--rm`, `--network none`, and `-v FOLDER:/work:ro`.
? Then the image, and the command with the path **inside** the box: `wc -l /work/export.csv`.
? `docker run --rm --network none -v ~/toolbox/from-client:/work:ro alpine:3.20 wc -l /work/export.csv`
! docker run --rm --network none -v ~/toolbox/from-client:/work:ro alpine:3.20 wc -l /work/export.csv
~ cmd /docker run (?!.*--net)/: It can still reach the internet. Add `--network none`.
~ cmd /docker run (?!.*(:ro|readonly))/: It could change the file of the client. Write `:ro` after the path inside the box.
~ cmd /docker run (?!.*--rm)/: The stopped container stays on your disk. Add `--rm`.
# Tidy up
## gone > Python: a box for each tool
Somebody wanted `tidescan` and got `tide-scan`. It is harmless and useless. Because it lives in a box, nothing is left of it afterwards.
? `pipx list` shows both. Compare the names.
? The command is `pipx uninstall`.
? `pipx uninstall tide-scan`
! pipx uninstall tide-scan
~ if nopipx(tidescan): You have removed `tidescan`, the one that we need. Install it again: `pipx install tidescan==2.3.1`.
## lock > The list
With this file, a colleague can have the same tools in a minute, and so can you, after your laptop is gone. That will happen in lab 16.
? `pipx list` has a short form, one line for each tool.
? Send the output into the file with `>`.
? `pipx list --short > pipx.txt`
! pipx list --short > pipx.txt
~ if has(/home/learner/toolbox/pipx.txt, /venvs are in/): That is the long form. A script reads the short one more easily: `--short`.
