# Installing tools properly

Give every tool a box of its own with pipx, build one with Go, run one in a container, pin the versions, and leave nothing behind.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/32-toolkit/05-installing-tools) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Python tools

### 1. Try the way from old instructions first: `pip install tidescan`. It refuses. What is the name of the error?

Many instructions on the internet are older than this rule. On a current Ubuntu, `pip` no longer installs into the Python of the system, because `apt` manages that one.

- Type exactly `pip install tidescan` and read the first line.
- The name stands after the word `error:`.

**Answer:** `externally-managed-environment`

### 2. Read `please-install.txt`. Ask the package index which versions exist of the name that Simon has written, `tidescann`. Which one is there?

Simon has typed the name in a hurry. A package with this name really exists, but look closely before you install it.

- `cat please-install.txt`. The name there has one letter too many.
- `pip index versions NAME` asks the package index which versions there are.

**Answer:** `9.9.9`

### 3. That is not our tool. Install the right one, `tidescan`, in version 2.3.1, with `pipx`. Pin the version with `==`

`pipx` makes a folder of its own for each tool, with its own libraries, and puts only the command where your shell finds it. `==` fixes the version, so that everybody in the team has the same.

```
pipx install tidescan==2.3.1
```

### 4. The shell does not find it yet. Let `pipx` repair the `PATH`, read `.bashrc` again, and ask the tool for its version

The command lies in `~/.local/bin`. The shell looks only into the folders of its `PATH`, and this one is not there yet. `pipx` has already told you so.

```
pipx ensurepath
source ~/.bashrc
tidescan --version
```

### 5. Every pipx tool has its own libraries. Which version of `httpkit` lies in the box of `tidescan`?

Here you see what the box is good for. These libraries belong to `tidescan` alone, and no other tool can break them.

- `pipx runpip` runs `pip` inside the box of one tool.
- `pipx runpip tidescan list` shows all the libraries there.

**Answer:** `1.4.2`

### 6. Version 3.0.0 exists already. Does `==` protect you from it? Run `pipx upgrade tidescan`. Which version do you have after that?

`==` chooses the version on the day of the installation. It is no lock: `pipx upgrade` and `pipx upgrade-all` take the newest one. See for yourself.

- Type `pipx upgrade tidescan` and read the answer.
- `pipx list --short` shows what is there now.

**Answer:** `3.0.0`

### 7. The list of the team says 2.3.1. Bring this version back

A new main version in the middle of a job can change how a tool counts, and then two results no longer fit together. So back to the version of the list.

```
pipx install --force tidescan==2.3.1
```

## Go

### 8. Now `keel`, a program in Go. Install version `v1.4.2` with `go install`

A Go program is a single file without libraries beside it. `go install` fetches the source of one version, builds it, and puts the result into `~/go/bin`.

```
go install boatyard.example/harbour/keel@v1.4.2
```

### 9. A Go program remembers where it came from. Ask `~/go/bin/keel` with `go version -m`. Which **module path** does it show?

Imagine you find this file in two years and nobody remembers it. The program itself can tell you: path, version and checksum are built in.

- `go version` can also look at a file. With `-m` it shows the module.
- `go version -m ~/go/bin/keel`, and read the line that begins with `mod`.

**Answer:** `boatyard.example/harbour/keel`

### 10. Add `~/go/bin` to the `PATH` in `~/.bashrc`, so that it is still there tomorrow. Then run `keel -version` without a path

The same story as before, but this time you write the line yourself. Your own folders go to the end of the `PATH`, so that nothing in them can replace a program of the system.

```
echo 'export PATH="$PATH:$HOME/go/bin"' >> ~/.bashrc
source ~/.bashrc
keel -version
```

## Containers

### 11. A tag like `alpine:3.20` can point to something else tomorrow, a digest cannot. Write the image with its digest into `images.lock`, in the form `alpine@sha256:...`

The owner of an image can stick the label `3.20` onto something else at any time. The **digest** is a hash of the content, so it cannot change without becoming another one.

```
echo "alpine@$(docker images --digests | awk '/^alpine/{print $3}')" > images.lock
```

### 12. Read the file of the client in a throw-away container: without a network, with the folder `from-client` mounted read-only. Count the lines of `export.csv` with `wc -l`

The client has sent a file. You only want to count its lines, so it gets a box without a way out: no network, no right to write, and gone afterwards.

```
docker run --rm --network none -v ~/toolbox/from-client:/work:ro alpine:3.20 wc -l /work/export.csv
```

## Tidy up

### 13. `pipx list` still shows a tool that somebody has installed by mistake. It prints tide tables. Remove it

Somebody wanted `tidescan` and got `tide-scan`. It is harmless and useless. Because it lives in a box, nothing is left of it afterwards.

```
pipx uninstall tide-scan
```

### 14. Save the short list of all pipx tools with their versions as `pipx.txt`

With this file, a colleague can have the same tools in a minute, and so can you, after your laptop is gone. That will happen in lab 16.

```
pipx list --short > pipx.txt
```
