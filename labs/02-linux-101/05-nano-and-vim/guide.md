# nano, the friendly one
## n1 > nano
`nano` works like a simple text editor. Just type. The two lines at the bottom show the keys, where `^` means Ctrl. Start it with `nano` and a file name.
? Open the file first: `nano shopping.txt`. Then move the cursor to the end with the arrow keys.
? Type `biscuits` on its own line. The bottom of the screen shows what the keys do. `^O` means Ctrl+O.
? `nano shopping.txt`, go to the last line, type `biscuits`, press Ctrl+O and Enter to save, then Ctrl+X to leave.
~ if has(/home/learner/shopping.txt, /biscuits/): The word is there, but it needs a line of its own. Open the file again and press Enter before it.
~ if nano-saved: You saved, but there is no line with just `biscuits`. Open the file again and check the spelling.
## n2 > nano
In a long file, searching is faster than scrolling. In nano that is Ctrl+W, for "where is".
? Look at the bottom two lines in nano. Which one says "Where Is"?
? It is Ctrl+W. nano then asks what to look for.
? Open any file in nano, press Ctrl+W, type `milk` and press Enter. In a browser on Windows, F6 does the same.
# vim, the one that is everywhere
## v1 > vim
In vim, keys are **commands** until you say you want to type. That surprises everybody once. To leave, type a colon and q, then Enter: `:q`. If it seems stuck, press Escape first.
? Open it with `vim letter.txt`. Do not type anything else yet.
? Type a colon. It appears at the bottom of the window. Then type the letter for quit.
? `:q` and Enter. If you see `-- INSERT --` at the bottom, press Escape first.
~ if vim-insert && !vim-quit: You are typing text now. Press Escape first, then `:q!` to leave without saving.
## v2 > Changing
Outside of typing mode, `dd` deletes the whole line under the cursor. Move there with the arrow keys. `:wq` writes the file and quits.
? You have to be in normal mode, where keys are commands. Press Escape if you are not sure.
? Move down to the line with the arrow keys or `j`. Then press `d` twice, quickly.
? `vim letter.txt`, down to DELETE THIS LINE, `dd`, then `:wq` and Enter. If you delete too much, press `u`.
~ if vim-dd && vim-force: You left with `:q!`, which throws changes away. Do it again and leave with `:wq`.
~ if vim-dd && !has(/home/learner/letter.txt, /lantern on berth 4/): One line too many is gone. Open the file and add "The lantern on berth 4 is broken." again.
## v3 > Moving
`G` jumps to the last line, and `o` opens an empty line below it and lets you type. Press Escape when you are done typing.
? Three steps: go to the end, open a new line, type.
? A capital `G` jumps to the last line. A small `o` opens a line below and starts typing mode.
? `vim letter.txt`, `G`, `o`, type `P.S. Bring a ladder.`, press Escape, then `:wq` and Enter.
~ if vim-insert && vim-force: You left with `:q!`, so the new line was not saved. Use `:wq` this time.
## v4 > Changing
`u` takes back your last change. `yy` copies a line and `p` puts it below. You can repeat all of them. Try it in any file, it does not matter which.
? Open any file in vim and stay in normal mode.
? "y" stands for yank, which means copy. Pressed twice, it takes the whole line. `p` pastes it below.
? Press `yy`, then `p`, then `u`. The copy appears and disappears again. Leave with `:q!`.
~ if vim-yy && !vim-p: The line is copied. Press `p` to paste it.
~ if vim-p && !vim-u: Pasted. Now press `u` to take it back.
## v5 > The colon commands
Sometimes you change something by accident and just want to get out. Adding `!` means "yes, I am sure".
? `:q` refuses if you changed something. What tells vim that you mean it?
? An exclamation mark.
? Open a file, press `i`, type some nonsense, press Escape, then `:q!` and Enter. The file is as it was.
# Change everything at once
## v6 > The colon commands
Replacing one by one is slow and easy to get wrong. `:%s/old/new/g` means: in the whole file, substitute old with new, everywhere on each line. Finish with `:wq`.
? You need the substitute command. It begins with a colon.
? Build it from parts: `%` for the whole file, `s` for substitute, then old and new between slashes, and `g` for every match.
? `vim app.conf`, then `:%s/8080/8443/g` and Enter, then `:wq` and Enter.
~ if vim-sub && !has(/home/learner/app.conf, /8443/): The change is not in the file yet. Did you save it with `:wq`?
~ if vim-sub && has(/home/learner/app.conf, /8080/): Some lines still say 8080. Did you type the `%`? It means every line, not just this one.
## v7 > A safe habit
You can jump straight to a word by typing `/` and the word. `:s/old/new/` without the `%` changes only the current line.
? Find the line first, then change one word.
? Type `/debug` and Enter to jump there. Then use substitute without the `%`.
? `vim app.conf`, `/debug` Enter, `:s/true/false/` Enter, `:wq` Enter.
~ if has(/home/learner/app.conf, /^debug=(?!true$|false$)/m): Close. The line has to read exactly `debug=false`.
