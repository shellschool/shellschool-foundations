# Inside .git

Git looks like a complicated program. Inside, it is a simple box: small objects, named by a fingerprint of their content, and a few text files that point to them. Whoever has looked into the box once is no longer afraid of any error message.

## What you'll learn
- The four kinds of objects
- Follow a commit down to the bytes
- Build a commit by hand
- Rescue work that nothing points to any more
- Why `.git` on a web server is a serious leak

## What is in the folder
```bash
ls .git
```

| Name | Content |
|------|---------|
| `HEAD` | where you are: `ref: refs/heads/main` |
| `config` | the settings of this repository |
| `index` | the staging area, a binary file |
| `objects/` | everything that was ever stored |
| `refs/heads/`, `refs/tags/` | one small file for each branch and tag |
| `packed-refs` | many of these names together in one file |
| `logs/` | the reflog |
| `hooks/` | scripts that Git runs at certain moments (lab 12) |

## Four kinds of objects
| Object | Contains |
|--------|----------|
| **blob** | the content of a file. Nothing else, not even its name |
| **tree** | a folder: names, permissions, and the hashes of blobs and other trees |
| **commit** | one tree, the parents, author, committer, message |
| **tag** | a name and a message for another object (annotated tags) |

The name of an object is the **SHA-1** hash of its type, its size and its content. The same content always gets the same name, on every computer in the world. So:

- a file that did not change is stored once, no matter how many commits contain it,
- a commit contains the hash of its parent. If somebody changed anything in the past, all later hashes would be different.

SHA-1 is old, and researchers can make two files with the same hash since 2017. Git detects the known attack and refuses such files. A successor with SHA-256 exists (`git init --object-format=sha256`), but few sites support it.

## Look at objects
```bash
git cat-file -t HEAD        # the type
git cat-file -p HEAD        # the content, readable
git cat-file -s HEAD        # the size
git ls-tree -r HEAD         # all files of a commit, with their blobs
git rev-parse HEAD:berths.csv     # the hash of one file
```

```
$ git cat-file -p HEAD
tree 7d1e0c5...
parent 91b0a3c...
author Mary Oakley <mary@harbourline.lab> 1794388446 +0000
committer Mary Oakley <mary@harbourline.lab> 1794388446 +0000

Add berth 3
```

Object `d454713...` lies in `.git/objects/d4/54713...`, compressed with zlib. When there are many, Git puts them together into a **pack** (`git gc`). Then you do not find single files any more, but `cat-file` works as before.

## Build a commit by hand
`git commit` does five small things. You can do them one by one with the **plumbing** commands. The comfortable commands are called **porcelain**.

```bash
echo hello > hello.txt
git add hello.txt                                  # blob, and entry in the index
tree=$(git write-tree)                             # index becomes a tree
c=$(git commit-tree $tree -p HEAD -m "By hand")    # commit object
git update-ref refs/heads/main $c                  # the branch moves on
```

`git hash-object -w` stores a blob without any staging.

## Lost and found
Deleting a branch deletes a name, not the commits. Usually the reflog has the hash. If that is empty too, ask Git to check everything:

```bash
git fsck --lost-found
```

```
dangling commit 5c0f1e9...
```

**Dangling** means: nothing points to it. Look at it with `git show`, and give it a name again: `git branch rescue 5c0f1e9`.

Git cleans up from time to time (`git gc`). It removes only what nothing points to and what is older than two weeks. So: do not wait too long, and do not run `git gc --prune=now` in a repository where something is missing.

`git fsck` also reports damage. If it says that an object is missing or corrupt, get a fresh clone from somebody else. Every clone is a backup.

## The open .git folder
Many websites are installed with `git clone` or `git pull` directly in the folder that the web server publishes. Then the server hands out not only the pages, but also `/.git/HEAD`, `/.git/index` and all objects. With these files, a stranger can rebuild the **whole source code and its history**: passwords that were removed long ago, names, internal comments.

**How attackers notice:** a request for `/.git/HEAD` or `/.git/config`. Scanners send it to every address on the internet. You find it in the access log.

**How you notice:** ask your own site: `curl -I https://shop.example/.git/HEAD`. The right answer is 404 or 403.

**How to prevent it:**
1. Do not publish a working copy. Copy only the files that belong on the web, or publish a subfolder such as `public/`.
2. As a second wall, refuse hidden files in the web server. For nginx:

```nginx
location ~ /\.git {
    deny all;
}
```

3. If it was open: treat every secret in the history as stolen, and change it.

Test this only on your own sites, or with written permission.

## In the simulation
The website `shop.example` cannot be reached from this computer, so you look at its folder on the disk instead. The hashes here are real: the same content gives the same hash on any computer. Signatures and file system details such as inode numbers are simplified.

## Walkthrough
1. Read `.git/HEAD`.
2. Ask for the type of `HEAD`.
3. Print the commit and find its tree.
4. Print the tree, then the blob.
5. Find two files with one blob.
6. Hash a text.
7. Store it.
8. Build a commit by hand.
9. Search for lost commits.
10. Give the work a branch again.
11. Read the old password in the shop.
12. Move `.git` away and add the nginx rule.

## Further reading
- [Pro Git: Git Objects](https://git-scm.com/book/en/v2/Git-Internals-Git-Objects)
- [Pro Git: Maintenance and Data Recovery](https://git-scm.com/book/en/v2/Git-Internals-Maintenance-and-Data-Recovery)
- [CWE-527: Exposure of Version-Control Repository to an Unauthorized Control Sphere](https://cwe.mitre.org/data/definitions/527.html)
