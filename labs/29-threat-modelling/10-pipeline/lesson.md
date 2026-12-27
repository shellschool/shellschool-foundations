# A pipeline that says stop

## What you'll learn
- What a pipeline is, and what a gate is
- How to find keys in code, also in old commits
- What a static scan sees, and what it does not see
- How to deal with old parts, and with findings that are harmless

## From the change to the customer
A **pipeline** is the way that each change takes to the customers: build, test, pack, put on a server. Machines do this, step by step, always in the same order. You know the workflows of Boatyard from module 26. On GitHub it is called Actions, on GitLab CI/CD.

A **gate** is a step that can say **stop**. Every program ends with a number, the **exit code**: 0 means everything is fine, anything else means failure. If a step fails, the run turns red, and with a branch rule nobody can merge. This is the whole trick: a check is a program that ends with 1 when it finds something.

| Check | Question | Name | Real tools |
|---|---|---|---|
| Secrets | Does the code contain a key? | Secret scanning | Gitleaks, TruffleHog |
| Code | Are there dangerous patterns? | **SAST**, static application security testing | Semgrep, CodeQL, SonarQube |
| Parts | Has a library a known hole? | **SCA**, software composition analysis | Trivy, Grype, OSV-Scanner, Dependabot |

The three programs of this lab, `gullwatch`, `reefscan` and `cargocheck`, are invented. Their commands, options and output work like those of Gitleaks, Semgrep and Trivy.

## Keys in the code
```
gullwatch dir -v .        the files as they are now
gullwatch git -v .        every commit since the beginning
```

Without `-v` you get only the number of findings. It knows the shape of many keys, and it measures the **entropy**: how random a text looks. `changeme` has little, `hK3v9QmZ7xWb2LrT5yNc8PdA` has much.

A key that was ever pushed is known. Deleting the line does not help, because the old commit still has it. So the order is: **replace the key at the service**, then repair the code, then look whether somebody has used it. Module 26 shows how to clean the history, and why that is not enough.

The code gets the key from outside, from the **environment**:

```python
TIDEPAY_KEY = os.environ["TIDEPAY_KEY"]
```

Old findings that are dealt with go into `.gullwatchignore`, one **fingerprint** for each line. The report shows it: commit, file, rule and line number. In this way, a **new** key is still found.

## What a static scan sees
`reefscan scan shop/` reads the code without running it, and compares it with rules. Each finding has a level, a rule, an explanation and the line:

```
    shop/orders.py
   ❯❯❱ python.sql.string-built-query  ERROR  CWE-89
          This SQL statement is put together from pieces of text. ...
            6┆ return db.execute("SELECT ... LIKE '%" + words + "%'").fetchall()
```

**A command from text.** If the visitor writes a quote into the search field, he goes on writing your command. A **parameter** keeps the two apart: the question mark is filled in by the database, as data and never as a command.

```python
def search(db, words):
    return db.execute("SELECT name, price FROM articles WHERE name LIKE ?", ("%" + words + "%",)).fetchall()
```

**A fast hash for passwords.** MD5 can be tried billions of times a second. And the module `random` is made for games: its next number can be calculated. For secrets there is `secrets`.

```python
import hashlib
import secrets


def store(password):
    salt = secrets.token_bytes(16)
    return salt.hex() + ":" + hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1).hex()


def reset_code():
    return "".join(secrets.choice("0123456789") for _ in range(6))
```

Why this is so belongs to the modules about cryptography and the OWASP Top 10.

### It does not understand your shop
A scan knows patterns. It does not know that an order belongs to a customer. A missing check has no pattern, so it is not found. That is why the green run does not replace the threat model or the review.

### Harmless findings
In `thumbs.py`, MD5 makes a short name for a picture. Nobody gets anything from guessing it. This is a **false positive**: the rule is right, and here it does not matter. Mark the line, name the rule, and write down **why**:

```python
return hashlib.md5(picture).hexdigest() + ".jpg"  # noreef: weak-password-hash, only a file name
```

Without the name of the rule, the comment would hide everything on this line, also tomorrow's real mistake. In Semgrep the word is `nosemgrep`.

## Parts of other people
Most of the code in a program comes from others. `requirements.txt` lists the parts, with exact versions. `cargocheck fs .` compares them with a list of known holes:

```
cargocheck fs --severity HIGH,CRITICAL --exit-code 1 .
```

| Status | It means | You do |
|---|---|---|
| `fixed` | There is a repaired version | Raise the version, run the tests |
| `affected` | There is no repair yet | Can we do without it, or guard it? If not: accept it, with a name and an **end date** |

The end date stands in the file: `LAB-2026-0598 exp:2026-12-31`. After this day, the gate closes again. Which holes are urgent, and what an SBOM is, stands in module 23.

## The gate
All three programs behave differently when they find something:

| Program | Without an option | So that it stops |
|---|---|---|
| `gullwatch` | ends with 1 | |
| `reefscan scan` | ends with **0** | `--error` |
| `cargocheck fs` | ends with **0** | `--exit-code 1` |

Many teams have scans in their pipeline that find things every day and stop nothing, because nobody has read this line in the manual. The steps:

```yaml
      - name: Secrets
        run: gullwatch git -v --redact .
      - name: Code
        run: reefscan scan --error .
      - name: Parts
        run: cargocheck fs --severity HIGH,CRITICAL --exit-code 1 .
```

They stand below `Tests`, with the same distance from the left. `--redact` hides the key itself in the log, because many people can read it. `fetch-depth: 0` in the first step fetches the whole history. Without it, a real server gets only the newest commit, and the search for old keys sees nothing.

### A gate that people accept
- **Fast.** Minutes, not hours. Slow scans run at night.
- **Few false alarms.** Begin with `HIGH` and `CRITICAL`. Switch off rules that are never right.
- **Only new things stop.** Freeze the old findings, and work them off by and by.
- **It says what to do**, not only that something is wrong.

And test it: push something bad on purpose. A gate that has never stopped anything is a painting of a gate.

## Walkthrough
1. `gullwatch dir -v .`: **shop/pay.py**.
2. `gullwatch git -v .`: also **deploy.env**, in a commit of Jason.
3. `git switch -c gate`, then `TIDEPAY_KEY = os.environ["TIDEPAY_KEY"]`, and commit.
4. Write the two lines behind `Fingerprint:` into `.gullwatchignore`.
5. `reefscan scan shop/`: **4** findings.
6. `search()` gets a question mark and a parameter.
7. `store()` with scrypt, `reset_code()` with `secrets`.
8. `# noreef: weak-password-hash, only a file name` in `thumbs.py`.
9. `cargocheck fs .`: **htmlwash**.
10. `htmlwash==3.2.4` and `tideframe==5.2.0`.
11. `LAB-2026-0598 exp:2026-12-31` in `.cargocheckignore`.
12. Three steps in the workflow, commit, push.
13. A branch `try-bad` with a line `eval("1")`: red.
14. Pull request from `gate`, and merge.

## Further reading
- [OWASP DevSecOps Guideline](https://owasp.org/www-project-devsecops-guideline/)
- [Gitleaks](https://github.com/gitleaks/gitleaks)
- [Semgrep: ignore files, folders and code](https://semgrep.dev/docs/ignoring-files-folders-code)
- [OWASP Top 10 CI/CD Security Risks](https://owasp.org/www-project-top-10-ci-cd-security-risks/)
