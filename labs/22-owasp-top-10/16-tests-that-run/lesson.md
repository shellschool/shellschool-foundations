# Security tests that run alone

You have repaired many holes in this module. Each repair is right today. In March, somebody tidies up the code, and a line disappears that looked useless. Nobody notices, because everything still works. This is called a **regression**: an old mistake comes back. This lab shows how a program can guard its own repairs.

## What you'll learn

- to write a test that shows a hole, and then to repair the program
- to test all addresses at once
- to test a script for the browser with Node
- to collect all checks in one command
- to let a server run the checks, and to protect the main branch with them

## What a green test says

A **test** is a small program that uses your program and compares the answer with what it should be. Green means: this one answer was right. It says nothing about all the rest.

Most tests ask: does it work? For security, the other question is just as important: **is it refused?**

| Works | Is refused |
| --- | --- |
| Mary sees her booking | Owen does not see it |
| 3 hours are accepted | 0, 9 and "two" give 400 |
| Mary can cancel | a visitor without a sign-in cannot |
| a link to a page is a link | `javascript:` is none |

Python brings the module `unittest`. Flask adds a **test client**, a browser without windows, which calls the program directly. There is no server and no network, so a hundred tests need only a few seconds.

```python
class Forbidden(Base):
    def test_foreign_booking(self):
        answer = self.visitor("owen").get("/bookings/1")
        self.assertEqual(answer.status_code, 404)
```

```bash
python3 -m unittest -v
```

unittest finds files with names like `test*.py`, and in them methods with names like `test_...`. Before each test, `setUp` makes a fresh list of bookings in a temporary folder. A test must never touch the real data, and it must not depend on the test before it.

## First red, then green

The order matters:

1. Write the test. It says what should happen.
2. Run it. It must be **red**, because the hole is still open.
3. Repair the program.
4. Run it again. Now it is **green**, and so are all the others.

If you skip step 2, you may own a test that can never fail. Perhaps it asks for an address that does not exist, and is happy with the 404.

Do the same with every hole that somebody reports to you: first a test, then the repair. After a year, your list of tests is a diary of all old mistakes, and none of them can come back unseen.

## One test for all doors

A forgotten lock is the most frequent hole in web applications. You could write a test for each address. But the next address would have none, and exactly this one is forgotten.

So ask the program itself for its addresses:

```python
for rule in app.url_map.iter_rules():
    if rule.endpoint in OPEN:
        continue
    ...
```

`OPEN` is a short list of doors that may be open. Everything that is not on the list must refuse strangers. That is the rule "closed, unless somebody has decided otherwise", written as a test.

`subTest` gives each round of the loop a name. If one door is open, the others are still tested, and the output says which one it was.

## Bad inputs in a table

For an input, take the values at the edges, on both sides. If 1 to 8 is right, then 0 and 9 are the interesting ones. Add what does not belong there at all: a word, a fraction, nothing, a very long text. A list and a loop make one test out of all of them.

The good values belong in a test, too. Otherwise a program that refuses everything would pass.

## Test the browser part with Node

A function that decides something is easy to test if it stands alone: text in, text out. Put it into its own file. The browser loads it with `<script>`, and Node loads it with `require`.

```js
const test = require('node:test');
const assert = require('node:assert');

test('everything else is no link', () => {
  assert.strictEqual(safeLink('javascript:alert(1)//https://'), null);
});
```

```bash
node --test
```

Such a test does not see the page itself. Whether the text is written with `textContent`, you still check as in lab 13.

## One command for everything

Tests are one kind of check. You know others:

| Question | Tool | Lab |
| --- | --- | --- |
| Does the program do what it should, and refuse the rest? | `unittest`, `node --test` | this one |
| Are there dangerous calls? | `bandit`, your own scanner | 15 |
| Is there a key in a file? | `gitleaks` | 14 |
| Has a part a known hole? | `pip-audit`, `npm audit` | 4 |

Put them into one script. A program tells its success with a number, the **exit code**: 0 is good, everything else is bad. `set -e` stops the script at the first failure. Without it, the script has the code of its last command, and that is often a friendly `echo`.

## Git, as much as you need here

The Git module comes later in this track, and explains all of this in detail. For this lab, a small part is enough. **Git** keeps every version of a folder. A saved version is a **commit**. Before a commit, you choose the files that belong to it.

| Command | What it does |
| --- | --- |
| `git switch -c NAME` | makes a **branch**, a line of versions of its own, and goes there |
| `git switch main` | goes back to the main line |
| `git add .` and `git commit -m "TEXT"` | saves all changes as a new version |
| `git push -u origin NAME` | sends the branch to the server |
| `git pull` | gets the newest versions from the server |
| `patch -p0 < FILE` | puts a change that came as a file into your folder |

The server here is **Boatyard**, an invented site for code, like GitHub or GitLab. It is a window on the desktop. You need three of its pages:

1. **Pull requests.** A **pull request** asks: may this branch go into `main`? After a push, the page of the repository offers "Compare & pull request". There you see the changes and the result of the checks, and there is the button for the merge.
2. **Actions.** All runs of the pipeline, with their logs.
3. **Settings, Branches.** The rules for a branch.

## The server runs it

People forget, and people are in a hurry. So a server runs the same script for each change. This is called **continuous integration**, short **CI**, and the chain of steps is a **pipeline**. The steps stand in a file in the repository. Here it is `.boatyard/workflows/test.yml`, on GitHub `.github/workflows/test.yml`.

The server begins with an empty computer each time. A real one must first install the tools, for example with `pip install -r requirements.txt bandit pip-audit`. That is good, because it also proves that your list of parts is complete.

Give the workflow only the rights that it needs. To read the code, `contents: read` is enough.

## A gate without a back door

A red light that nobody looks at helps nobody. A **branch rule** makes a gate: into `main` only with a pull request, and only if the check is green. The rule must count for everybody, also for owners.

Two things destroy such a gate:

- **Tests that are red for no reason.** If a test fails once a day by chance, people learn to press "again" without reading. Repair such tests at once, or remove them.
- **A slow pipeline.** What takes an hour, people avoid. Fast checks go first.

## When the gate says no

A red check is not an accusation. It says early what would be expensive later. Write to the author what the test expects, and why. In the case of Owen: a link in a mail cannot sign anybody in. But a **signed** link for one booking, which works for one day, would be possible. Then the change is safe, and the wish of the guests comes true.

And remember what the pipeline cannot do. It repeats questions that somebody has asked before. The new question, "what if two people book the last boat in the same second?", still comes from you.

## Walkthrough

1. Run the four tests, and read their names.
2. Write a test for the booking of Mary, and see it fail.
3. Repair the program, and see it pass.
4. Write one test for all addresses.
5. Write one test for bad numbers.
6. Test and repair the link in JavaScript.
7. Put all checks into `check.sh`.
8. Write the workflow, and push the branch.
9. Merge it with a pull request.
10. Protect `main` with a rule.
11. Try the change of Owen.

## Further reading

- [Python: unittest](https://docs.python.org/3/library/unittest.html)
- [Flask: Testing](https://flask.palletsprojects.com/en/stable/testing/)
- [Node.js: Test runner](https://nodejs.org/api/test.html)
- [OWASP Web Security Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
