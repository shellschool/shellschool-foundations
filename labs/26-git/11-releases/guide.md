# The next number
## desc > Tags
`git describe` answers the question which version is this? It takes the nearest tag before the current commit, and counts the steps from there.
? Type the command without any option.
? `git describe` prints something like tag, number, hash.
? It prints v1.0.1-**4**-g and a hash. The number in the middle is the answer.
! git describe
~ ans 1: That belongs to the name of the tag, v1.0.1. The number stands between the two dashes behind it.
## sem > Version numbers
Look at what has changed since the last version. One message contains the word that every user of your program fears. Which of the three numbers stands for that?
? `git log v1.0.1..` shows the commits with their full messages.
? A renamed column breaks programs that read it. That is the first number. The others go back to zero.
? After 1.0.1 comes **2.0.0**.
! git log v1.0.1..
~ ans 1.1.0: That would be right if everything old still worked. Read the message of the newest commit.
~ ans 1.0.2: That is for repairs only. Read the message of the newest commit.
~ ans 2.0.1: After a big step, the other two numbers start at zero.
# Who was it really?
## trust > Check
A signature is only useful if you know whose key it is. The list in `team-keys.txt` was collected by Mary in person. With it, Git can say more than there is a signature: it says from whom.
? The setting is called `gpg.ssh.allowedSignersFile`, and its value is the path of the list.
? `git config --global gpg.ssh.allowedSignersFile ~/team-keys.txt`
? Then `git log --show-signature`.
! git config --global gpg.ssh.allowedSignersFile ~/team-keys.txt
! git log --show-signature -8
~ if gitconfLike(global, gpg.ssh.allowedsignersfile, /team-keys/): The list is set. Now `git log --show-signature`.
~ cmd /^git log --show-signature/: Git asks for a list of trusted keys first. Set `gpg.ssh.allowedSignersFile` to `~/team-keys.txt`.
## fake > The problem: names are only text
Mary signs everything. One commit with her name has no signature, and it switches off a check. She was on a boat that day. Somebody typed her name into the configuration, more was not necessary.
? A short list helps: `git log --format='%h %G? %an %s'`. The letter N means no signature.
? Look for the line with N and Mary Oakley.
? Its hash is **dcefe22**, with the message Switch off the check of the names.
! git log --format='%h %G? %an %s'
~ if gitconfLike(global, gpg.ssh.allowedsignersfile, /team-keys/): Look for the letter N in the second column. All others are G.
## setup > Sign
From today, your commits can prove that they are yours. You already have an SSH key, and Git can use it for signatures too. The value for the key is the public file. Git finds the private one next to it.
? `gpg.format` must be `ssh`, and `user.signingkey` is the path of the `.pub` file.
? The third setting makes it automatic: `commit.gpgsign true`.
? `git config --global gpg.format ssh`, `git config --global user.signingkey ~/.ssh/id_ed25519.pub`, `git config --global commit.gpgsign true`.
! git config --global gpg.format ssh
! git config --global user.signingkey ~/.ssh/id_ed25519.pub
! git config --global commit.gpgsign true
~ if gitconfLike(global, user.signingkey, /id_ed25519/) && !gitconfLike(global, gpg.format, /ssh/): Git still wants to use GPG. Set `gpg.format` to `ssh`.
~ if gitconfLike(global, gpg.format, /ssh/) && gitconfLike(global, user.signingkey, /id_ed25519/): Now make it the rule: `git config --global commit.gpgsign true`.
## undo > Check
The commit is on the server and others have it, so you do not delete it. Revert makes the undo visible, and your signature says who did it. Look at the result with `git log --show-signature -1`.
? `git revert` with the hash of the fake commit.
? `git revert --no-edit dcefe22`
! git revert --no-edit dcefe22
~ if fileLike(/home/learner/berth-board, HEAD, check.conf, /check_names=yes/) && !signed(/home/learner/berth-board, HEAD): Reverted, but not signed. With the three settings in place: `git commit --amend --no-edit -S`.
~ if git-editor: If an editor is open: save with Ctrl+O, Enter, and leave with Ctrl+X.
## badge > Sign
Boatyard knows your key for the connection already. For signatures it needs a second entry, because the two rights are separate. After the push, look at the list of commits: two rows without a badge remain, and you know both stories.
? On Boatyard: your picture, Settings, SSH and signing keys. Choose Signing Key as the type.
? The key is the content of `~/.ssh/id_ed25519.pub`. The button Read a file of this computer fetches it. Then `git push`.
? Open `boatyard.example/settings/keys`. Choose the key type Signing Key. Use Read a file of this computer and take `id_ed25519.pub`. Click Add SSH key. Run `git push` in the terminal.
~ if hub-signkey && !fileLike(hub:harbourline/berth-board, main, check.conf, /check_names=yes/): The key is there. Now `git push`.
~ if hub-key && !hub-signkey: That was an authentication key. Add it once more, with the type Signing Key.
~ if fileLike(hub:harbourline/berth-board, main, check.conf, /check_names=yes/) && !hub-signkey: Pushed. Boatyard shows Unverified, because it does not know your signing key yet.
# Publish
## tag > Tags
A signed tag covers the whole history below it, because every commit contains the hash of its parent. One signature protects everything. Remember that a normal push leaves tags at home.
? `git tag -s v2.0.0 -m` and a message.
? Then push the tag by its name.
? `git tag -s v2.0.0 -m "The column since is now called arrival"`, then `git push origin v2.0.0`.
! git tag -s v2.0.0 -m "The column since is now called arrival"
! git push origin v2.0.0
~ if tag(/home/learner/berth-board, v2.0.0) && !signedtag(/home/learner/berth-board, v2.0.0): The tag is not signed. It is not published yet, so you may replace it: `git tag -d v2.0.0`, then `git tag -s v2.0.0 -m "..."`.
~ if signedtag(/home/learner/berth-board, v2.0.0) && !tag(hub:harbourline/berth-board, v2.0.0): The tag is only here. `git push origin v2.0.0`.
## arch > Build a release
The archive comes from the tag, not from your folder. So nothing slips in: no log files, no notes, no half finished work. The folder inside has the version in its name, as people expect it.
? Make the folder `~/release` first. The command is `git archive`.
? It needs `--prefix=berth-board-2.0.0/` with a slash at the end, `-o` with the file, and the tag.
? `mkdir -p ~/release`, then `git archive --prefix=berth-board-2.0.0/ -o ~/release/berth-board-2.0.0.tar.gz v2.0.0`.
! mkdir -p ~/release
! git archive --prefix=berth-board-2.0.0/ -o ~/release/berth-board-2.0.0.tar.gz v2.0.0
~ cmd /^git archive (?!.*--prefix)/: Without a prefix, unpacking scatters the files. Add `--prefix=berth-board-2.0.0/`.
~ cmd /--prefix=\S*[^\/] /: The prefix needs a slash at the end, otherwise it becomes part of the file names.
~ cmd /^tar /: That would pack your folder, with everything in it. `git archive` takes exactly the version of the tag.
## sums > Build a release
With the checksum, everybody can see whether the file arrived in one piece. Go into the folder first, so that the list contains only the name of the file and not your path.
? `cd ~/release`. The command is `sha256sum`, and its output goes into a file.
? `sha256sum berth-board-2.0.0.tar.gz > SHA256SUMS`. The option `-c` tests a list.
? `cd ~/release`, `sha256sum berth-board-2.0.0.tar.gz > SHA256SUMS`, `sha256sum -c SHA256SUMS`.
! cd ~/release
! sha256sum berth-board-2.0.0.tar.gz > SHA256SUMS
! sha256sum -c SHA256SUMS
~ if has(/home/learner/release/SHA256SUMS, /\/home\//): Your path is in the list, and it exists only on your computer. `cd ~/release` first, and use only the file name.
~ if exists(/home/learner/release/SHA256SUMS): The list is there. Test it: `sha256sum -c SHA256SUMS`.
## pub > Build a release
The release page is what other people see. Write for them: what is new, what must they change? The renamed column belongs at the top.
? On Boatyard, open the repository, then Releases below the files, then Draft a new release.
? Type the tag `v2.0.0`. With the button Attach a file from this computer, add both files from `~/release`, one after the other.
? Open `boatyard.example/harbourline/berth-board/releases/new`. Type `v2.0.0` as the tag. Write some notes. Attach `berth-board-2.0.0.tar.gz` and `SHA256SUMS`. Click Publish release.
~ if hub-release && !released(harbourline/berth-board, v2.0.0, berth-board-2.0.0.tar.gz, SHA256SUMS): There is a release, but not with this tag and both files. The site does not let you publish a second one for the same tag, so use Reset only if you want to practise it again.
## dl > Verify a download
Now the other side. Before you start a program from the internet, compare it with the list of its publisher. One command checks all files. A failed line means: do not run it, delete it, and ask.
? `cd ~/Downloads/pump`. There is a list called SHA256SUMS.
? `sha256sum -c SHA256SUMS`
? The line with FAILED is **pump-1.4.0-arm.bin**.
! cd ~/Downloads/pump
! sha256sum -c SHA256SUMS
~ ans pump-1.4.0-linux.bin: This one says OK. Look for FAILED.
