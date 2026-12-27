# Installing tools properly

After a year of `pip install` and "just run this script", nobody can say any more what is on a computer. Tools disturb each other, an update breaks three of them, and nothing can be removed. It does not take more time to do it right. It only takes four habits: a box for each tool, a fixed version, a list, and a clean way out.

## What you'll learn

- Which way to install fits which kind of tool
- How `pipx` keeps Python tools apart
- How to install and identify a program in Go
- What pinning is, with versions and with digests
- How to try a tool without leaving traces

## Which way?

| Source | Good for | Weak point |
|---|---|---|
| `apt` | everything that is there: signed, updated, easy to remove | often an older version |
| `pipx` | programs written in Python | names can be mistyped, everybody may upload |
| `go install` | programs written in Go | builds from the source, no updates by itself |
| Container | tools with many parts, one-time use, files that you do not trust | shares the kernel with your computer |
| Release file (`.deb`, `.tar.gz`) | when there is nothing else | you check and update by hand, see lab 4 |
| `curl ... \| bash` | nothing | see lab 4 |

Take the first row that has what you need.

## Python: a box for each tool

A Python program needs **libraries**. If all of them go into one common place, tool A wants version 1 of a library, tool B wants version 2, and one of them loses. On Debian and Ubuntu, parts of the system itself are written in Python. That is why `pip` refuses today:

```
error: externally-managed-environment
```

The option `--break-system-packages` exists, and its name tells you what it does. Use `pipx` instead. It makes a **virtual environment**, a folder with its own libraries, for each tool, and puts only the command into `~/.local/bin`:

```bash
pipx install tidescan==2.3.1     # exactly this version
pipx ensurepath                  # once: put ~/.local/bin into the PATH
pipx list                        # what is there
pipx runpip tidescan list        # the libraries in the box of this tool
pipx uninstall tidescan          # the tool, its box and its command are gone
pipx run logmoor --help          # use it once, without installing it
```

`ensurepath` writes a line into `~/.bashrc`. An open terminal does not notice. Open a new one, or read the file again with `source ~/.bashrc`.

`tidescan`, `keel` and `logmoor` are invented programs of these labs. `pipx`, `pip` and `go` behave like the real ones.

## Names that look alike

Everybody can upload a package to the Python index. So people upload packages whose names look like well-known ones: a doubled letter, a dash, a changed order. This is **typosquatting**. It lives from people who type quickly, and it works, because an installation already runs code of the package. Signs of a trap:

- only one version, and a strange one like `9.9.9`
- uploaded a few days ago, no home page, no licence
- the name is nearly the one that you know

`pip index versions NAME` shows which versions exist. Copy the name from the website of the project, not from memory.

## Go: one file, and it remembers

`go install` fetches the source, builds it, and puts one file into `~/go/bin`:

```bash
go install boatyard.example/harbour/keel@v1.4.2
go version -m ~/go/bin/keel
```

The path tells where the source is, and after the `@` stands the version. `@latest` takes the newest one: comfortable, and next month you do not know what you had. Go compares the checksum of what it downloads with a public list (`sum.golang.org`), so a version cannot be exchanged unnoticed.

`go version -m` reads the build information **out of the finished program**: path, version, checksum. That helps when you find a program and nobody knows where it came from.

`~/go/bin` must be in the `PATH`, too. The downloaded sources stay in `~/go/pkg/mod`, and `go clean -modcache` removes them.

## PATH, and where it is kept

```bash
echo 'export PATH="$PATH:$HOME/go/bin"' >> ~/.bashrc
source ~/.bashrc
```

Put your own folders at the **end**. If they stood in front, a file called `ls` in `~/go/bin` would be used instead of the real one. For the same reason, never put `.` (the current folder) into the `PATH`.

## Pinning

**Pinning** means to fix a version. For a tester that has three reasons: results of the team can be compared, the report can say with what you tested, and no update surprises you in the middle of a job. Updates come between the jobs, for everybody, on purpose.

| | Loose | Pinned |
|---|---|---|
| pipx | `tidescan` | `tidescan==2.3.1` |
| Go | `keel@latest` | `keel@v1.4.2` |
| apt | `restic` | `restic=0.16.4-2ubuntu0.1`, then `apt-mark hold` |
| Container | `alpine:3.20` | `alpine@sha256:d139...` |

With pipx, `==` fixes the version only when you install. `pipx upgrade` jumps to the newest one. So during a job you do not run `pipx upgrade`, and after a mistake `pipx install --force tidescan==2.3.1` brings the version of the list back. pipx 1.5 and newer can lock a tool with `pipx pin NAME`.

A **tag** of a container image is only a label, and its owner can stick it onto another image tomorrow. A **digest** is the hash of the content. The same digest is always the same image: `docker images --digests` shows it.

## Try without traces

```bash
docker run --rm --network none -v "$PWD/from-client:/work:ro" alpine:3.20 wc -l /work/export.csv
```

`--rm` removes the container afterwards. `--network none` takes away every way out. `:ro` mounts the folder **read-only**. That is a good way to look at files that you have not made yourself. It is not strong enough for malware: a container uses the kernel of your computer, so for that you take a virtual machine.

## The list

A toolkit that cannot be rebuilt is a coincidence. Keep the lists in the folder that you put into Git:

```bash
pipx list --short > pipx.txt
```

In lab 14 a script reads such lists and builds a complete new computer.

## Walkthrough

1. `pip install tidescan`, and read the first line.
2. `pip index versions tidescann`.
3. `pipx install tidescan==2.3.1`.
4. `pipx ensurepath`, `source ~/.bashrc`, `tidescan --version`.
5. `pipx runpip tidescan list`.
6. `pipx upgrade tidescan` jumps to 3.0.0.
7. `pipx install --force tidescan==2.3.1` brings it back.
8. `go install ...@v1.4.2`.
9. `go version -m ~/go/bin/keel`.
10. Extend the `PATH` in `~/.bashrc`.
11. `docker images --digests`, and write the digest into `images.lock`.
12. `docker run` without a network and with `:ro`.
13. `pipx uninstall tide-scan`.
14. `pipx list --short > pipx.txt`.

## Further reading

- [pipx, documentation](https://pipx.pypa.io/stable/)
- [PEP 668, Marking Python base environments as "externally managed"](https://peps.python.org/pep-0668/)
- [Go Modules Reference: go install](https://go.dev/ref/mod#go-install)
- [Docker: pin base image versions](https://docs.docker.com/build/building/best-practices/#pin-base-image-versions)
