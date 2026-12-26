# Look around
## pwd > One tree
You are always inside some **folder**, and commands work there unless you say otherwise. `pwd` prints the full path of that folder.
? The three letters stand for "print working directory".
? "Directory" is just another word for folder.
? Type `pwd`. The answer is `/home/learner`, which is your home.
! pwd
## root > One tree
Linux has no drive letters. Everything hangs from one folder at the top, called `/`. `cd` changes folder and `ls` lists what is in it.
? It takes two commands: go there, then look.
? `cd` goes to a folder. The name of the top folder is a single slash.
? Type `cd /`, then `ls`. You see folders such as etc, home, usr and var.
! cd /
! ls
~ cmd /^cd root/: `root` is the name of a user. The top of the tree is just a slash: `cd /`.
~ cmd /^cd \/$/: You are at the top. Now type `ls` to see what is there.
~ cmd /^cd \\/: Linux uses the forward slash: `cd /`.
## abs > Paths
A path that starts with `/` is **absolute**: it begins at the top and works from anywhere. For example, `/etc/ssh` is the folder ssh inside etc.
? `cd` again, but this time with the full path.
? Start with a slash, then write each folder with a slash in between. For example `cd /etc/ssh`.
? Type `cd /var/log`. Your prompt changes to show where you are.
! cd /var/log
~ cmd /^cd var\/log/: That works only from the top, because it has no slash in front. Type the full path: `cd /var/log`.
~ cmd /^cd log/: Use the full path this time, starting with a slash.
## big > Reading `ls -l`
`ls -l` adds details to each name. With `-h` the sizes are easy to read, and with `-S` the largest comes first. Options can be joined, like `ls -lt`.
? Make sure you are in /var/log. Then list it so that the largest comes first.
? Three options together: `-l` for details, `-h` for readable sizes, `-S` for sorting by size. They can be joined.
? Type `ls -lhS`. The first line is **auth.log**, with 85K.
~ cmd /^ls -l$/: Good start. Add `h` for readable sizes and a capital `S` to sort by size.
~ ans nginx: That is a folder. Which file is at the top of the list?
~ ans syslog: That is second. The largest one is at the top of `ls -lhS`.
# Move quickly
## rel > Paths
`..` means the folder above. You can join steps with slashes, so `../..` goes up two at once.
? From /var/log, one step up is /var, and two steps up is /.
? `..` is one step up. Put a slash between two of them.
? Go to /var/log if you are not there. Then type `cd ../..`
! cd /var/log
! cd ../..
~ cmd /^cd \.\.$/: That went up one. Go back into /var/log and do both steps in one command.
~ cmd /^cd \/$/: You arrived, but with the full path. Go back to /var/log and use two dots.
## dash > Paths
When you work in two places, `cd -` jumps back to the previous one. Use it again and you are back where you started.
? There is a short way back to the last folder, with a single character.
? It is `cd`, a space and a minus sign. It also prints where you land.
? Type `cd -`
! cd -
~ cmd /^cd-/: Put a space between `cd` and the dash.
## home > Paths
Your own files live in your **home folder**. It has a short name, `~`. And `cd` with nothing after it always goes there.
? What happens if you do not tell `cd` where to go?
? It takes you home. No name needed.
? Type `cd` and press Enter. Two letters.
! cd
~ cmd /^cd \/home\/learner/: Right place, long way. Try `cd` with nothing after it.
~ cmd /^cd \/home\/?$/: That folder holds everybody's homes. Yours is one step further. Try just `cd`.
# Find what is hidden
## hid > Reading `ls -l`
Names that start with a dot are left out of a normal listing. That keeps settings out of your way, and it is also an easy place to hide things. The option `-a` shows all of them.
? A normal `ls` does not show everything. Which option shows names that start with a dot?
? Type `ls -a` in your home. You see a folder that was not there before. Look inside it.
? `ls -a` shows **.attic**. Type `cat .attic/letter.txt` and copy the last line.
~ cmd /^ls$/: A plain `ls` leaves out names that start with a dot. Add `-a`.
~ cmd /^cd \.attic/: You are inside. Now `ls`, then read the letter with `cat`.
~ cmd /^cat .*old-keys/: Not that one. Read letter.txt.
## tree > Commands
`tree` draws a folder with everything below it, and counts at the end. The last line gives folders first, then files.
? There is a command that draws folders like a family tree.
? Type `tree` and the folder you want to see. The totals are on the last line.
? `tree /srv` ends with "4 directories, 5 files". So the answer is **5**.
~ ans 4: That is the number of folders. The files come second on that line.
~ ans 9: You added folders and files together. Only the files count.
## stack > Commands
`pushd` goes to a folder and remembers where you came from. `popd` takes you back. It helps when you want to visit several places and return in order.
? These are like `cd`, but they remember where you were.
? `pushd` goes somewhere and saves the old place. `popd` takes no folder: it knows where to go.
? Type `pushd /etc`, then `popd`.
! pushd /etc
! popd
~ cmd /^pushd/: You are in /etc. Now type `popd` to come back.
~ cmd /^cd \/etc/: That moved you, but nothing was remembered. Use `pushd /etc`.
## hier > One tree
Every Linux system uses the same main folders, so knowledge from one server works on the next. You were just in the one for settings.
? You went there a moment ago with pushd.
? Its name sounds like "et cetera". Nearly every program keeps its settings there.
? It is **/etc**.
~ ans /usr: That one holds installed programs. Settings live somewhere else.
~ ans /var: That one holds data that changes, like logs. Settings live somewhere else.
