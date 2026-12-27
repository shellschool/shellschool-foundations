# Your first commands
## who > What is a shell?
The **terminal** is a window where you type **commands**. Type one word, press Enter, and the computer answers on the next line. That is all there is to it. Click inside the black window first.
? Read the command aloud as a question: "Who am I?"
? Click in the black window so that the cursor blinks. Then type the question as one word, in small letters.
? Type `whoami` and press Enter. The answer is **learner**, the account you are using.
! whoami
~ cmd /^who am i/i: Almost. As a command it is one word: `whoami`.
~ cmd /^WHOAMI/: Capital letters matter here. Type it in small letters.
~ cmd /^who$/: That lists everybody who is logged in. For yourself, type `whoami`.
## host > Reading the prompt
Every computer on a network has a name. The prompt shows it as well: the word between `@` and `:`.
? "Host" is an old word for a computer on a network.
? Type `hostname`, or look at the prompt: the name is between the @ and the colon.
? It is **files01**. When you work on many servers, always check this first.
~ ans learner: That is your user name. The computer's name comes after the @.
## up > Commands in this lab
Servers often run for weeks without a restart. `uptime` prints the time now, then how long the computer has been on, then how busy it is.
? Run `uptime` and find the word "up".
? The line looks like this: time, "up", days, hours, users, load. You want the number right after "up".
? It has been up for **41** days.
~ ans 6: Those are the hours. The days come right after the word "up".
~ ans 9: That is the time of day. The number you want comes right after the word "up".
## cal > Shape of a command
Words after a command are its **arguments**: they say what to work on. `cal 3 2027` shows March 2027. The columns start with Sunday.
? `cal` alone shows this month. Give it the month and the year you want.
? Type `cal 12 2026`. Find 25, then go straight up to the name of the day. The first column is Sunday.
? The 25th is in the column Fr, so it is a **Friday**.
~ cmd /^cal$/: That is this month. Add the month and the year: `cal 12 2026`.
~ ans Thursday: One column off. The first column is Sunday.
~ ans Saturday: One column off. The first column is Sunday.
## echo > Shape of a command
`echo` simply repeats its arguments. It looks useless today. Later you will use it to write files and to see what a script is doing.
? `echo` prints back whatever stands behind it.
? For example, `echo good morning` prints "good morning".
? Type `echo` and your name, such as `echo Mary`, and press Enter.
! echo good morning
~ cmd /^say /: The command is called `echo`, not `say`.
# Find help
## man > Getting help
Nobody remembers every option. `man` opens the **manual** for a command. Move with the arrow keys, type `/` and a word to search, and press `q` to leave.
? You are looking for a word like "largest" in the list of options.
? Type `man ls`. Inside the manual, type `/largest` and press Enter to jump there. Press `q` to leave.
? The option is **-S**, with a capital S. A small s means something else.
~ ans -s: Capital letters matter. Look again at the line that says "largest first".
~ ans -h: That one makes sizes easier to read. Look for "largest first".
~ ans -t: That one sorts by time. Look for "largest first".
## apr > Getting help
Often you know what you want, but not what it is called. `apropos` searches the short description of every manual for a word.
? Which command searches all manuals at once? It is named after the French "à propos", meaning "about".
? Type `apropos` and one word that describes what you need.
? Type `apropos checksum`. You get three commands that make checksums. `man -k checksum` does the same.
! apropos checksum
~ cmd /^apropos$/: Add the word you are looking for: `apropos checksum`.
~ cmd /^man checksum/: `man` needs the exact name of a command. To search, use `apropos checksum`.
# Get faster
## tab > Keys worth learning today
Tab finishes names for you. Type the first letters, press Tab, and the shell fills in the rest. It is faster and prevents typing mistakes. `cat` prints a file.
? You only need the first few letters. The Tab key is on the left of the keyboard, above Caps Lock.
? Type `cat wel` but do not press Enter. Press Tab, and the rest appears.
? `cat wel`, Tab, Enter. If nothing happens after Tab, press it again: it shows you the choices.
~ cmd /^cat welcome\.txt$/: That works. Now try it again, but let the Tab key finish the name after `cat wel`.
~ cmd /^cat wel$/: You pressed Enter. Type `cat wel` again and press the Tab key instead.
## hist > Keys worth learning today
The shell remembers what you typed. The up arrow steps back through it, and the down arrow steps forward again.
? Look at the arrow keys.
? Press the up arrow once, and the last command appears again. Press it more often to go further back.
? Press the up arrow until you see a command you like, then press Enter.
## stop > Keys worth learning today
Some programs never end by themselves. Ctrl+C asks the running program to stop. It is the most useful key combination in this course.
? `yes` prints the letter y forever. It was made to answer questions automatically.
? Type `yes` and press Enter. Then hold the Ctrl key and press C.
? `yes`, Enter, then Ctrl+C. You see `^C`, and the prompt comes back. This works for almost every program.
## list > Commands in this lab
`history` lists every command you typed, with numbers. Attackers read this list too, so never type a password as part of a command.
? Two commands. The names are what you would expect.
? First show the list of old commands, then clean the screen.
? Type `history`, press Enter, then type `clear`, or press Ctrl+L.
! history
! clear
~ if ran(history): Good. Now clear the screen with `clear` or Ctrl+L.
~ if ran(clear) && !ran(history): The screen is clear. Now type `history`, and clear it once more.
