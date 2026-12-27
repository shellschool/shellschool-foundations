# Functions and libraries

## What you'll learn
- Two ways to define a function, and how it gets its arguments
- Why every variable in a function needs `local`
- The difference between a return code and output, and how to use both
- `log` and `die`, the two helpers that almost every script needs
- How to share functions between scripts with a library and `source`
- How to look at the functions your shell knows, and how to keep your own in `~/.bashrc`

## Defining a function
A function is a named group of commands. You define it once and then call it like any other command.

```bash
berth() {
  echo "Berth $1"
}
berth 4          # prints: Berth 4
```

| Form | Notes |
|---|---|
| `name() { ...; }` | The POSIX form. Works in bash, dash and every sh. Use this one |
| `function name { ...; }` | bash and ksh only. Means the same in bash |
| `name() { echo hi; }` | On one line, the `;` before `}` and the spaces after `{` are required |

A function must be defined before the line that calls it runs. In a script, put the functions at the top and the real work at the bottom.

## Arguments in a function
Inside a function, `$1`, `$2`, `$#` and `"$@"` are the arguments of the **call**, not of the script. The script's own arguments are hidden while the function runs.

| Inside a function | Is |
|---|---|
| `$1`, `$2`, ... | Arguments of this call |
| `$#` | How many there are |
| `"$@"` | All of them, each kept whole |
| `$0` | Still the name of the script |
| `${FUNCNAME[0]}` | The name of this function |
| `${FUNCNAME[1]}` | The function that called it |

If a function needs the script's arguments, pass them on: `main "$@"`.

## Local variables
Every variable in bash is **global** unless you say otherwise. A function that sets `count=0` changes the `count` of the whole script.

```bash
count=10
tally() { count=0; }    # overwrites the script's count
tally; echo $count      # 0

tally() { local count=0; }
tally; echo $count      # 10
```

| Keyword | Effect |
|---|---|
| `local name=value` | Exists only while this function (and the ones it calls) runs |
| `local -i n=0` | A local whole number |
| `local -a list=()` | A local array |
| `declare` inside a function | Also local, unless you add `-g` |

Make it a habit: the first lines of a function declare its variables with `local`. ShellCheck will remind you of one trap: `local x=$(cmd)` hides the exit code of `cmd`, so write `local x` and `x=$(cmd)` on two lines.

## Return codes and output
A function hands back two different things.

| Channel | Use it for | How to read it |
|---|---|---|
| `return N` | Success (0) or failure (1 to 255) | `if f; then`, `f && ...`, `$?` |
| `echo` / `printf` | Data: a number, a name, a list | `x=$(f)` |

```bash
half() { echo $(( $1 / 2 )); }      # data
too_heavy() { (( $1 > 30 )); }       # status: the last command decides
w=$(half 64)                         # w=32
if too_heavy 42; then echo "too heavy"; fi
```

Without `return`, a function returns the status of its last command. `return` takes a number from 0 to 255. Bigger numbers wrap around, so `return 300` gives 44 (300 minus 256). Never use `return` to hand back data.

## Logging and dying
Messages for people go to **stderr**, results go to **stdout**. Then `script > report.txt` keeps the file clean and the messages still show.

```bash
log() {
  printf '%s %s\n' "$(date '+%H:%M:%S')" "$*" >&2
}
die() {
  log "ERROR: $*"
  exit 1
}
[[ -r $logfile ]] || die "cannot read $logfile"
```

| Piece | Why |
|---|---|
| `>&2` | Sends the line to stderr |
| `"$*"` | All arguments as one text, right for a message |
| `exit 1` in `die` | Ends the whole script, not just the function |
| `cmd \|\| die "..."` | Reads well: do this, or stop with a reason |

## Libraries and source
When two scripts need the same functions, put the functions in one file and load it with `source` (or its short form `.`). The file runs in the shell that loads it, so its functions stay defined.

```bash
#!/bin/bash
set -euo pipefail
source "$(dirname "$0")/harbour-lib.sh"
log "starting"
```

| Line | Finds the library |
|---|---|
| `source harbour-lib.sh` | In the current folder or your PATH. Breaks when you start the script from elsewhere |
| `source "$(dirname "$0")/harbour-lib.sh"` | Next to the script, wherever you start it from |
| `source /usr/local/lib/harbour-lib.sh` | In a fixed place, for libraries that many scripts use |

A library only defines functions and maybe a few constants. It does not run anything, and it does not call `exit` or `set -e` on its own, because it would change the shell that loads it.

## Guarding a library
A file of functions is meant to be loaded, not run. If someone runs it, nothing useful happens and nothing says why. A guard at the end makes it say so.

```bash
if [[ "${BASH_SOURCE[0]}" == "$0" ]]; then
  echo "This file holds functions. Load it with: source ${BASH_SOURCE[0]}" >&2
  exit 1
fi
```

`${BASH_SOURCE[0]}` is the file that bash is reading right now. `$0` is the program that was started. They are the same only when the file was run directly. When it is sourced, `$0` is your shell or the script that loaded it.

Python programmers know the same idea as `if __name__ == "__main__":`. The other way round also works: a script can end with `[[ "${BASH_SOURCE[0]}" == "$0" ]] && main "$@"`, so that its functions can be loaded for testing without running it.

## Looking at functions
| Command | Shows |
|---|---|
| `declare -F` | The names of all functions in this shell |
| `declare -f name` | The whole function, as bash stores it |
| `type name` | Whether a name is a function, alias, builtin or program |
| `type -t name` | Just one word: `function`, `alias`, `builtin`, `file` or `keyword` |
| `unset -f name` | Forgets the function |

`type` is the quick way to find out why a command behaves strangely: maybe it is an alias or a function with the same name as the program.

## Recursion
A function may call itself. It needs a case where it stops, or it runs until bash runs out of memory.

```bash
countdown() {
  local n=$1
  (( n == 0 )) && { echo "lift"; return; }
  echo "$n"
  countdown $(( n - 1 ))
}
```

A folder walk is the classic use: list a folder, and for every subfolder, call yourself on it. Each call needs its own `local` variables, or the inner call overwrites the loop of the outer one. In real work `find` does this for you, but the pattern fits any tree, like JSON or a process tree.

## Functions in your shell
Your interactive shell reads `~/.bashrc` when it starts. Functions defined there are there in every terminal.

| Use a function when | Use a script when |
|---|---|
| It must change your shell: `cd`, variables, aliases | It is a program on its own |
| It is short and personal | Others or cron run it too |
| Example: `mkcd` makes a folder and enters it | Example: a backup |

After you edit `~/.bashrc`, load it into the open shell with `source ~/.bashrc`. A larger set of helpers is easier to keep in its own file that `~/.bashrc` loads with one `source` line.

## Walkthrough
1. `berth() { echo "Berth $1"; }`, then `berth 4`.
2. `scripts/fn-args.sh crane` shows `$1=crane` for the script but `$1=berth4` inside the function.
3. `scripts/leak.sh` ends with 2. Write `local count=0` in `tally`, and it says 10 again.
4. `scripts/ret.sh` ends with "odd returned 44", because 300 wraps around at 256.
5. `scripts/walk.sh /srv/gate`: the deepest file is `gate-2026-11-12.log` in `archive/2026/11/week46`.
6. In `gate-check.sh`, add `log() { printf '%s %s\n' "$(date '+%H:%M:%S')" "$*" >&2; }` and use `log` for "Checking" and "Done". With `2>/dev/null` only "Gate opened 3 times" is left.
7. Add `die() { log "ERROR: $*"; exit 1; }` and `[[ -r $logfile ]] || die "cannot read $logfile"`.
8. In `sort-ips.sh`, define `is_internal_ip` with a `case` on `10.*`, `172.1[6-9].*`, `172.2[0-9].*`, `172.3[01].*` and `192.168.*`. Four addresses are internal.
9. Put the three functions in `scripts/harbour-lib.sh` and add `source "$(dirname "$0")/harbour-lib.sh"` to both scripts.
10. `source scripts/harbour-lib.sh; type -t is_internal_ip` prints `function`.
11. At the end of `shell-helpers.sh`, add the `BASH_SOURCE` guard. Then add `source ~/scripts/shell-helpers.sh` to `~/.bashrc`, run `source ~/.bashrc` and `mkcd ~/case/2026-11`.
