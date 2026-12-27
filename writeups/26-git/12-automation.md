# Hooks and workflows

Let a machine check every commit, first on your own computer and then on the server, and see how a workflow can be tricked into running the words of a stranger.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/26-git/12-automation) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## On your computer

### 1. Write the hook `.git/hooks/pre-commit` that runs `bash test.sh`, and make it executable

From now on, Git runs the test before each commit. If the test fails, there is no commit. You find out in one second, not after the push.

```
printf '#!/usr/bin/env bash\nbash test.sh\n' > .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit
```

### 2. Prove that it works: add a second line for berth 3 to `berths.csv`, and try to commit it

A test that has never failed proves nothing. So you make a mistake on purpose. The hook says why it stops, and your staged change stays where it is.

```
echo "3,Tern,2026-11-18" >> berths.csv
git commit -am "Add Tern"
```

### 3. Hooks are only a help. With which option does `git commit` skip this hook?

Everybody can go past a hook, in one word. That is not a mistake in Git. The hook is a friend that reminds you. Whoever must be stopped, must be stopped on the server.

- Look into the manual: `git help commit`, or the table in the lesson.
- The hook verifies the commit. You say that it should not.

**Answer:** `--no-verify`

### 4. `.git` is not part of the repository, so your colleagues do not get the hook. Move it to a tracked folder `.githooks`, tell Git to look there, and commit it

A tracked folder goes to everybody with the next pull. Each person still has to switch it on once, and that is good: you decide yourself which foreign code runs on your computer.

```
git restore --staged --worktree berths.csv
mkdir .githooks
mv .git/hooks/pre-commit .githooks/
git config core.hooksPath .githooks
git add .githooks
git commit -m "Share the hook that runs the test"
```

## On the server

### 5. Now the server. On a branch `ci`, write the workflow `.boatyard/workflows/test.yml` that runs `./test.sh` for every push and every pull request. Push the branch

The server runs the same test, for everybody, and nobody can skip it. The file is YAML: every level is two spaces further in. The example in the lesson is nearly what you need.

```
git switch -c ci
printf 'name: Test\non: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - name: Check the berth list\n        run: ./test.sh\n' > .boatyard/workflows/test.yml
git add .boatyard
git commit -m "Run the test on the server"
git push -u origin ci
```

### 6. Open the run under Actions. It has failed, although the test is fine. With which exit code?

Your hook said all good, and the server says no. This happens often, because the server is a different computer. The log shows exactly what it did. Read the red step from top to bottom.

- On Boatyard: Actions, the newest run, and the red step.
- The last line says: Process completed with exit code, and a number.

**Answer:** `126`

### 7. The server cannot execute the file. Give `test.sh` the executable bit, in Git too, and push until the run is green

Git remembers whether a file may be executed. This one was committed without the bit. With `bash test.sh` you never noticed, but `./test.sh` needs it. Change the file, not the workflow, then it works for everybody.

```
chmod +x test.sh
git commit -am "Make the test executable"
git push
```

## When strangers write

### 8. `announce.yml` contains a real key, and its log prints it. Save the key on Boatyard as the secret `BOARD_KEY`, and use the secret in the file. Push to `ci`

Everybody who can read the repository has this key, and the log prints it too. In the settings, only workflows can read it, and the log shows stars. In real life, the old key must also be replaced, because it stood here for a month.

- Open `boatyard.example/harbourline/berth-board/settings/secrets`.
- Type the name `BOARD_KEY` and a value, and click Add secret.
- In the terminal, run `sed -i 's/"tp_live.*"/${{ secrets.BOARD_KEY }}/' .boatyard/workflows/announce.yml`.
- Commit and push it.

### 9. `greet.yml` puts the title of an issue directly into a command. Try what that means: open an issue whose title makes the server run `id`

You only write a title, and a server runs it. The site puts your text into the script before the shell reads it. The quote in your title ends the text, and what follows is a command. `id` is harmless: it only prints the name of the user.

- Open `boatyard.example/harbourline/berth-board/issues/new`.
- Type the title `Hello"; id; echo "bye`.
- Click Create issue.
- Open Actions and look into the newest run of Greet.

### 10. Repair `greet.yml` on `ci`: hand the title over in an environment variable, and use it in quotes

Do not try to filter bad characters, you will forget one. Keep commands and data apart: the site writes the title into a variable, and the shell reads the variable. Whatever is in it, it is only text.

```
printf 'name: Greet\non:\n  issues:\npermissions:\n  contents: read\njobs:\n  greet:\n    runs-on: ubuntu-latest\n    steps:\n      - name: Say hello\n        env:\n          TITLE: ${{ boatyard.event.issue.title }}\n        run: echo "Thank you for the issue: $TITLE"\n' > .boatyard/workflows/greet.yml
git commit -am "Treat the title of an issue as data"
git push
```

### 11. Give the test workflow only the right to read: `permissions` with `contents: read`

If somebody tricks this workflow tomorrow, the damage depends on what it may do. A test only has to read. Two lines take away everything else.

```
sed -i 's/^jobs:/permissions:\n  contents: read\njobs:/' .boatyard/workflows/test.yml
git commit -am "Let the test only read"
git push
```

### 12. Bring everything into `main` with a pull request. Its check is green

The dangerous files are still on `main`. Only the merge makes the repairs real. Look at the pull request before you merge: this time you are the one who changes workflows, so read every line.

- Open `boatyard.example/harbourline/berth-board/pull/new/ci`.
- Click Create pull request.
- Wait for the green check.
- Click Merge pull request.
