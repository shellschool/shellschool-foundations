# Edit files with nano and vim

One editor you can use right away, and one that is on every server. Learn to leave both.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/02-linux-101/05-nano-and-vim) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## nano, the friendly one

### 1. Open `shopping.txt` in nano, add a line that says `biscuits`, and save

`nano` works like a simple text editor. Just type. The two lines at the bottom show the keys, where `^` means Ctrl. Start it with `nano` and a file name.

- `nano shopping.txt`, go to the last line, type `biscuits`, press Ctrl+O and Enter to save, then Ctrl+X to leave.

### 2. In nano, search for a word with Ctrl+W

In a long file, searching is faster than scrolling. In nano that is Ctrl+W, for "where is".

- Open any file in nano, press Ctrl+W, type `milk` and press Enter.
- In a browser on Windows, F6 does the same.

## vim, the one that is everywhere

### 3. Open `letter.txt` in vim and leave again without changing anything

In vim, keys are **commands** until you say you want to type. That surprises everybody once. To leave, type a colon and q, then Enter: `:q`. If it seems stuck, press Escape first.

- `:q` and Enter.
- If you see `-- INSERT --` at the bottom, press Escape first.

### 4. In vim, delete the line `DELETE THIS LINE` with `dd`

Outside of typing mode, `dd` deletes the whole line under the cursor. Move there with the arrow keys. `:wq` writes the file and quits.

- `vim letter.txt`, down to DELETE THIS LINE, `dd`, then `:wq` and Enter.
- If you delete too much, press `u`.

### 5. Add `P.S. Bring a ladder.` at the end of the letter and save

`G` jumps to the last line, and `o` opens an empty line below it and lets you type. Press Escape when you are done typing.

- `vim letter.txt`, `G`, `o`, type `P.S.
- Bring a ladder.`, press Escape, then `:wq` and Enter.

### 6. Undo something with `u`, and copy a line with `yy` and `p`

`u` takes back your last change. `yy` copies a line and `p` puts it below. You can repeat all of them. Try it in any file, it does not matter which.

- Press `yy`, then `p`, then `u`.
- The copy appears and disappears again.
- Leave with `:q!`.

### 7. Make a mess in any file, then leave without saving

Sometimes you change something by accident and just want to get out. Adding `!` means "yes, I am sure".

- Open a file, press `i`, type some nonsense, press Escape, then `:q!` and Enter.
- The file is as it was.

## Change everything at once

### 8. In `app.conf`, change every 8080 to 8443 with one command

Replacing one by one is slow and easy to get wrong. `:%s/old/new/g` means: in the whole file, substitute old with new, everywhere on each line. Finish with `:wq`.

- `vim app.conf`, then `:%s/8080/8443/g` and Enter, then `:wq` and Enter.

### 9. Also set `debug` to `false` and save

You can jump straight to a word by typing `/` and the word. `:s/old/new/` without the `%` changes only the current line.

- `vim app.conf`, `/debug` Enter, `:s/true/false/` Enter, `:wq` Enter.
