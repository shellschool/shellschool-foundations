# Edit files with nano and vim

## What you'll learn
- How to edit a file on a machine with no desktop
- How vim thinks
- How to change a setting everywhere at once

## nano
Type, and it types. The bottom two lines list the keys. `^` means Ctrl.

| Key | Does |
|---|---|
| `Ctrl+O`, Enter | Save |
| `Ctrl+X` | Leave |
| `Ctrl+W` | Search |
| `Ctrl+K`, `Ctrl+U` | Cut a line, paste it |
| `Ctrl+C` | Show where you are |

## vim
`vim` is the improved version of `vi`, which is older and even more common. What you learn here works in both.

vim has **modes**. It starts in normal mode, where every key is a command. That feels wrong for a day and fast for the rest of your life.

| Mode | Get there with | For |
|---|---|---|
| Normal | Escape | Moving, deleting, copying |
| Insert | `i`, `a`, `o` | Typing |
| Command | `:` | Saving, leaving, replacing |
| Visual | `v`, `V` | Selecting |

### Moving
`h j k l` or the arrows. `w` and `b` jump by word. `0` and `$` go to the start and end of the line. `gg` and `G` go to the start and end of the file. `12G` goes to line 12.

### Changing
| Keys | Does |
|---|---|
| `x` | Delete a character |
| `dd`, `3dd` | Delete a line, or three |
| `yy`, `p` | Copy a line, paste it below |
| `u`, `Ctrl+R` | Undo, redo |
| `cw` | Change a word |
| `r` | Replace one character |
| `.` | Do the last change again |

### The colon commands
| Command | Does |
|---|---|
| `:w` | Save |
| `:q` | Leave |
| `:wq` or `ZZ` | Save and leave |
| `:q!` | Leave and throw changes away |
| `:%s/a/b/g` | Replace a with b in the whole file |
| `:set number` | Show line numbers |
| `/word`, `n` | Search, next match |

## A safe habit
Copy a settings file before you edit it: `cp app.conf app.conf.bak`. Then `diff` shows exactly what you changed.

## Walkthrough
1. `nano shopping.txt`. Go to the end, type biscuits. Ctrl+W, type milk, Enter. Ctrl+O, Enter, Ctrl+X.
2. `vim letter.txt`, then `:q` Enter.
3. `vim letter.txt`. Go down two lines, `dd`. Then `G`, `o`, type the P.S., Escape. `:wq` Enter.
4. `vim shopping.txt`. `yy`, `p`, `u`, then `:q!` Enter.
5. `vim app.conf`. `:%s/8080/8443/g` Enter. `/debug` Enter. `:s/true/false/` Enter. `:wq` Enter.

## Further reading
- [Vim documentation](https://www.vim.org/docs.php)
- [GNU nano manual](https://www.nano-editor.org/docs.php)
