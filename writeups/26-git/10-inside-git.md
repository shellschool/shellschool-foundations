# Inside .git

Open the hidden folder, make a commit without git commit, bring back a branch that nobody can find, and see why a website must never publish this folder.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/26-git/10-inside-git) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Open the box

### 1. Which text stands in the file `.git/HEAD`?

HEAD answers the question where you are. Usually it is not a hash, but the name of a branch. When you switch, Git writes one new line into this file. That is all.

- It is a normal text file. Print it.
- `cat .git/HEAD`

**Answer:** `ref: refs/heads/main`

### 2. Ask Git for the type of the object that `HEAD` points to

Everything in the box is an object of one of four types. `git cat-file` is the tool for looking at them. The option `-t` stands for type.

```
git cat-file -t HEAD
```

### 3. Print the content of that commit. What are the first 7 characters of its tree?

A commit is a small text. It does not contain any file, only the hash of a tree. The parent is the commit before. This is the chain that makes a history out of single commits.

- The option for the content is `-p`, like print.
- `git cat-file -p HEAD`. The first line starts with tree.

**Answer:** `1c70601`

### 4. Go down to the file: print the content of `berths.csv` from its blob, with `git cat-file` and its hash

The tree is the list of a folder. Each line has a mode, a type, a hash and a name. With the hash of the blob you reach the content. So you have walked the whole way: name, commit, tree, blob.

```
git cat-file -p 'HEAD^{tree}'
git cat-file -p 353fd5d
```

### 5. Two different files in this version have the same blob. Which one is it, besides `README.md`?

A blob does not know its name. Two files with the same content share one blob, and so does the same file in a hundred commits. That is why repositories stay small.

- List all files of the commit with their hashes, also in subfolders.
- `git ls-tree -r HEAD`, and look for a hash that appears twice.

**Answer:** `tools/README.md`

## Write by hand

### 6. Calculate the name that a file with the text `harbour` and a line end would get. First 7 characters?

The name of an object is calculated only from its content. On your own computer, the same text gives the same hash. Nobody has to give out numbers, and nobody can cheat.

- `git hash-object` calculates it. With `--stdin` it reads from a pipe.
- `echo harbour | git hash-object --stdin`

**Answer:** `d454713`

### 7. Put this text into the repository as an object, without a file and without `git add`

So far you have only calculated. With one more option, Git also stores the object. No name points to it yet, so it is invisible for all normal commands.

```
echo harbour | git hash-object -w --stdin
```

### 8. Make a commit without `git commit`: stage a new file `hello.txt`, write a tree, make a commit from it with `HEAD` as the parent, and move `main` to it

Now you do by hand what `git commit` does for you: staging area to tree, tree to commit, branch to commit. Watch the graph when you move the branch.

```
echo hello > hello.txt
git add hello.txt
git write-tree
git update-ref refs/heads/main $(git commit-tree $(git write-tree) -p HEAD -m "By hand")
```

## Lost and exposed

### 9. The branch `tide-clock` is deleted, and the reflog does not know it. Which command lists commits that nothing points to?

The name of the branch is gone, and the reflog is no help. But the objects are still in the box. Git can walk through all of them and list those that nothing points to.

```
git fsck --lost-found
```

### 10. Bring the work back: make a branch `tide-clock` at the lost commit Finish the tide clock

Look at what you have found before you give it a name. Only the newest of the lost commits is listed, because the older one hangs on it.

```
git branch tide-clock $(git fsck --lost-found 2>/dev/null | grep commit | cut -d' ' -f3)
```

### 11. Read `~/mail-from-customer.txt`. In `/srv/www/shop`, `config.php` looks clean. Which password can the customer read in the history?

Martin did the right thing when he took the password out of the code. But the website was installed with `git clone`, so everybody can download the history too. You see it with the same commands that a stranger would use after the download.

- `cd /srv/www/shop`, then look at the history of `config.php`.
- `git log -p config.php`. Look at the lines with a minus.

**Answer:** `lobster-pot-17`

### 12. Close the hole in two ways: move the folder `.git` out of `/srv/www/shop`, for example to `~/shop.git`, and add a rule to `~/shop.conf` that refuses everything starting with `/.git`

The real solution is that the folder is not there. The rule in the web server is a second wall, for the day when somebody forgets it. And the password has to be changed, because nobody knows who has read it.

```
mv /srv/www/shop/.git ~/shop.git
sed -i 's|^    location / {|    location ~ /\\.git {\n        deny all;\n    }\n\n    location / {|' ~/shop.conf
cat ~/shop.conf
```
