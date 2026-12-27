# Open the box
## head > What is in the folder
HEAD answers the question where you are. Usually it is not a hash, but the name of a branch. When you switch, Git writes one new line into this file. That is all.
? It is a normal text file. Print it.
? `cat .git/HEAD`
? The line is **ref: refs/heads/main**.
! cat .git/HEAD
~ ans main: That is the branch. Please give the whole line.
~ ans refs/heads/main: Almost. The line begins with ref and a colon.
## type > Look at objects
Everything in the box is an object of one of four types. `git cat-file` is the tool for looking at them. The option `-t` stands for type.
? `git cat-file` with `-t`, then the name of the object.
? `git cat-file -t HEAD`
! git cat-file -t HEAD
~ cmd /^git cat-file HEAD/: It needs to know what you want: `-t` for the type, `-p` for the content, `-s` for the size.
## tree > Look at objects
A commit is a small text. It does not contain any file, only the hash of a tree. The parent is the commit before. This is the chain that makes a history out of single commits.
? The option for the content is `-p`, like print.
? `git cat-file -p HEAD`. The first line starts with tree.
? The tree begins with **1c70601**.
! git cat-file -p HEAD
~ if git-cat == commit: Look at the first line, behind the word tree. Seven characters are enough.
## blob > Look at objects
The tree is the list of a folder. Each line has a mode, a type, a hash and a name. With the hash of the blob you reach the content. So you have walked the whole way: name, commit, tree, blob.
? First print the tree: `git cat-file -p 'HEAD^{tree}'`.
? Copy the hash in front of `berths.csv`, and print it with `git cat-file -p`.
? In one line, if you do not want to copy: `git cat-file -p $(git rev-parse HEAD:berths.csv)`. For the task, use the hash itself. It starts with 353fd5d.
! git cat-file -p 'HEAD^{tree}'
! git cat-file -p 353fd5d
~ cmd /^git cat-file -p HEAD:/: That works too. For this task, take the hash from the tree and print that.
~ cmd /^cat berths/: That is the file in your folder. The blob is the copy in the box: `git cat-file -p` and its hash.
## same > Four kinds of objects
A blob does not know its name. Two files with the same content share one blob, and so does the same file in a hundred commits. That is why repositories stay small.
? List all files of the commit with their hashes, also in subfolders.
? `git ls-tree -r HEAD`, and look for a hash that appears twice.
? The other one is **tools/README.md**.
! git ls-tree -r HEAD
~ ans README.md: That is the one in the task. Which other path has the same hash?
~ ans tools: Please give the whole path of the file.
# Write by hand
## hash > Four kinds of objects
The name of an object is calculated only from its content. On your own computer, the same text gives the same hash. Nobody has to give out numbers, and nobody can cheat.
? `git hash-object` calculates it. With `--stdin` it reads from a pipe.
? `echo harbour | git hash-object --stdin`
? It begins with **d454713**.
! echo harbour | git hash-object --stdin
~ cmd /^echo -n/: Without the line end, the content is different, and so is the hash. Use `echo` without `-n`.
~ cmd /sha1sum/: Git puts the type and the size in front before it calculates. Use `git hash-object`.
## write > Build a commit by hand
So far you have only calculated. With one more option, Git also stores the object. No name points to it yet, so it is invisible for all normal commands.
? The option is `-w`, like write.
? `echo harbour | git hash-object -w --stdin`
! echo harbour | git hash-object -w --stdin
~ cmd /^echo harbour \| git hash-object --stdin/: That only calculates. Add `-w`.
## byhand > Build a commit by hand
Now you do by hand what `git commit` does for you: staging area to tree, tree to commit, branch to commit. Watch the graph when you move the branch.
? `echo hello > hello.txt`, `git add hello.txt`, then `git write-tree` prints a hash.
? `git commit-tree`, that hash, `-p HEAD`, `-m "By hand"` prints the hash of the commit. Then `git update-ref refs/heads/main` and that hash.
? In one go: `git update-ref refs/heads/main $(git commit-tree $(git write-tree) -p HEAD -m "By hand")`, after `git add hello.txt`.
! echo hello > hello.txt
! git add hello.txt
! git write-tree
! git update-ref refs/heads/main $(git commit-tree $(git write-tree) -p HEAD -m "By hand")
~ if staged(/home/learner/berth-board, hello.txt) && git-commit-tree: The commit exists, but no name points to it. `git update-ref refs/heads/main` and the hash that `commit-tree` printed.
~ if staged(/home/learner/berth-board, hello.txt) && git-write-tree: You have the tree. Now `git commit-tree`, the hash, `-p HEAD -m "By hand"`.
~ if intree(/home/learner/berth-board, main, hello.txt) && !git-commit-tree: You used `git commit`. Take it back with `git reset --soft HEAD~1`, and do it by hand.
# Lost and exposed
## lost > Lost and found
The name of the branch is gone, and the reflog is no help. But the objects are still in the box. Git can walk through all of them and list those that nothing points to.
? The command is a check of the whole file system of Git: file system check, short fsck.
? `git fsck --lost-found`. The blob in the list is your harbour from before.
! git fsck --lost-found
~ cmd /^git reflog/: Nothing there. The reflog only knows where your HEAD has been. Use `git fsck`.
~ cmd /^git branch/: The name is deleted. Search the objects: `git fsck`.
## back > Lost and found
Look at what you have found before you give it a name. Only the newest of the lost commits is listed, because the older one hangs on it.
? `git show` with the hash of the dangling commit shows who made it.
? `git branch tide-clock` and the hash.
? `git branch tide-clock $(git fsck --lost-found 2>/dev/null | grep commit | cut -d' ' -f3)`
! git branch tide-clock $(git fsck --lost-found 2>/dev/null | grep commit | cut -d' ' -f3)
~ if branch(/home/learner/berth-board, tide-clock): The branch exists, but at the wrong commit. Move it: `git branch -f tide-clock` and the hash of the dangling commit.
## leak > The open .git folder
Martin did the right thing when he took the password out of the code. But the website was installed with `git clone`, so everybody can download the history too. You see it with the same commands that a stranger would use after the download.
? `cd /srv/www/shop`, then look at the history of `config.php`.
? `git log -p config.php`. Look at the lines with a minus.
? The password was **lobster-pot-17**.
! cd /srv/www/shop
! git log -p config.php
~ ans getenv('DB_PASS'): That is the clean version. What stood there before? Look at the line with the minus.
## close > The open .git folder
The real solution is that the folder is not there. The rule in the web server is a second wall, for the day when somebody forgets it. And the password has to be changed, because nobody knows who has read it.
? `mv /srv/www/shop/.git ~/shop.git` moves the history away. The pages stay.
? In `~/shop.conf`, add a block inside of `server { }`: `location ~ /\.git { deny all; }`.
? Without an editor: `sed -i 's|^    location / {|    location ~ /\\.git {\n        deny all;\n    }\n\n    location / {|' ~/shop.conf`
! mv /srv/www/shop/.git ~/shop.git
! sed -i 's|^    location / {|    location ~ /\\.git {\n        deny all;\n    }\n\n    location / {|' ~/shop.conf
! cat ~/shop.conf
~ if gone(/srv/www/shop/index.html): You moved the whole website. Bring the pages back, only `.git` has to go.
~ if gone(/srv/www/shop/.git) && !has(/home/learner/shop.conf, /\.git/): The folder is gone. Now the second wall: a `location` block for `/.git` in `~/shop.conf`.
~ if has(/home/learner/shop.conf, /\.git/) && exists(/srv/www/shop/.git): The rule is there. Now move the folder: `mv /srv/www/shop/.git ~/shop.git`.
~ if has(/home/learner/shop.conf, /\.git/): The block needs `deny all;` or `return 404;` between the brackets.
