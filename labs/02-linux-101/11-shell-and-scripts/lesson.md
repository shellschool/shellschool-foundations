# Your shell and your first scripts

## What you'll learn
- How the shell stores and passes on values
- How to keep your own settings
- How to turn commands you repeat into a program

## Variables
| Write | Does |
|---|---|
| `NAME=Mary` | Set. No spaces |
| `echo "$NAME"` | Read |
| `export NAME` | Pass it on to programs you start |
| `unset NAME` | Remove |
| `env`, `printenv` | List what is exported |
| `read NAME` | Ask the user |
| `$(( 2 + 3 ))` | Calculate |
| `printf "%s\n" "$NAME"` | Print with exact formatting |

Important ones: `HOME`, `USER`, `PATH`, `PWD`, `SHELL`, `PS1` (your prompt).

**Quotes matter.** `"$NAME"` puts the value in. `'$NAME'` prints the letters exactly as written.

## Settings that stay
`~/.bashrc` runs every time you open a shell. Put aliases, variables and `PATH` changes there, then run `source ~/.bashrc` to load it now. Attackers know this file too: a line hidden in it runs every time you log in.

An **alias** is a short name: `alias ll='ls -la'`. `type ll` shows what a name really is, and `unalias ll` removes it.

## A script
```bash
#!/bin/bash
# greet somebody
if [ -z "$1" ]; then
    echo "Who?"
    exit 1
fi
echo "Hello, $1"
```

The first line, the **shebang**, says which program should read the rest. `chmod +x` makes it runnable, and `./` tells the shell to look in this folder.

| Inside a script | Is |
|---|---|
| `$1`, `$2` | Arguments |
| `$#` | How many |
| `"$@"` | All of them |
| `$0` | The script's own name |
| `$?` | Exit code of the last command |

## Deciding
| Test | True when |
|---|---|
| `[ -f a ]`, `[ -d a ]` | It is a file, a folder |
| `[ -z "$a" ]` | It is empty |
| `[ "$a" = "$b" ]` | Texts are equal |
| `[ "$a" -gt 5 ]` | Number is greater. Also `-lt`, `-eq`, `-ne` |
| `if command; then` | The command worked |

`[ ... ]` is a command too. Its other name is `test`, and `man test` lists every check.

## Repeating
```bash
for f in reports/*.txt; do
    echo "$f has $(wc -l < "$f") lines"
done

while read -r name; do
    echo "server: $name"
done < servers.txt

for i in $(seq 1 5); do echo "try $i"; done
```

## Good habits
- `bash -x script.sh` prints every step.
- `set -e` at the top stops at the first error.
- Quote every variable.
- Never put a password in a script.

## Walkthrough
1. `PORT=8443`, then `echo $PORT`
2. `env`: the variable is PATH.
3. `export PORT`
4. `ls /nope`, then `echo $?`: 2
5. `echo "alias logs='cd /var/log'" >> ~/.bashrc`, then `source ~/.bashrc`
6. `nano hello.sh`, two lines: `#!/bin/bash` and `echo "Hello, $1"`. Then `chmod +x hello.sh` and `./hello.sh Mary`
7. `nano count.sh` with the line `grep -L 'all quiet' reports/*.txt | wc -l`. Then `bash count.sh`
8. `nano check.sh` with a `for` loop over `$(cat servers.txt)` and an `if ping -c 1`. Then `bash check.sh`
9. `bash -x hello.sh Mary`
10. `mkdir bin`, `mv hello.sh bin/`, `export PATH="$HOME/bin:$PATH"`, `hello.sh Mary`

## Further reading
- [ShellCheck, finds mistakes in scripts](https://www.shellcheck.net/)
- [MITRE ATT&CK T1546.004: Unix Shell Configuration Modification](https://attack.mitre.org/techniques/T1546/004/)
