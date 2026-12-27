# A03: Software supply chain failures

## What you'll learn
- How to list every foreign part of a program
- How to find parts with known holes, in Python and in JavaScript
- How a look-alike package gets in, and what it can do
- What a lock with hashes stops, and what an SBOM is for

## Your code and the code of others
Nobody writes everything alone. A small web application has 50 lines of its own and tens of thousands of lines of others: a framework, a template engine, a server. Each of these **packages** brings packages of its own. They are called **transitive dependencies**.

The way from the author of such a part to your server is the **software supply chain**. It has many stations: the account of the author, the index (PyPI for Python, npm for JavaScript), mirrors, your developer's computer, the build server. **Software supply chain failures** means that something goes wrong on this way. In 2021 the category was called "Vulnerable and Outdated Components". In 2025 it became wider and climbed to number 3. Half of the professionals in the survey put it first.

| What happens | Example |
|---|---|
| A part has a hole that is known, and nobody updates it | Log4Shell, December 2021 |
| An attacker gets into the build of a good vendor | SolarWinds, 2020: about 18,000 customers installed the changed update |
| An attacker gets the account of an author | the npm worm Shai-Hulud, 2025: it spread by itself from package to package |
| Somebody publishes a package under a similar name | `harbor` in place of `harbour`: **typosquatting** |
| A volunteer is patiently pushed out of his own project | xz, 2024: the back door was found by chance |

To list the parts of a Python project, go into its environment first:
```bash
source .venv/bin/activate     # (.venv) appears in front of the prompt
pip list                      # everything, with versions
pip show colour-chip          # Requires: looks down. Required-by: looks up
```

## Known holes
Holes in public packages are collected in databases, for example by OSV and GitHub. Tools compare your list with them:

| Language | Command |
|---|---|
| Python | `pip-audit` |
| JavaScript | `npm audit` |
| Containers, whole systems | Trivy, Grype |

```
Name     Version ID            Fix Versions
-------- ------- ------------- ------------
quaymark 1.2.0   HBSA-2026-118 1.2.4
```
The number here is invented, like the package. Real ones begin with `CVE-`, `GHSA-` or `PYSEC-`.

**Which version should you take?** Most packages count like this: `major.minor.patch`. In `1.2.4`, a new patch number repairs something, a new minor number adds something, and a new major number may break your program. For an urgent repair take the smallest step that closes the hole: `pip install quaymark==1.2.4`. Then restart the service, because a running program keeps the old part in its memory.

An audit finds only what is **already known**. A clean result does not mean that the parts are good.

## A look-alike
Anybody can publish a package under any free name. Attackers use names that people type by mistake, and wait. The package may even do what it promises. Its first lines do something else: they read passwords from the settings, and send them away. The code runs at the import, often already during the installation, with all your rights.

Questions before you install something new:

1. Is the name right, letter by letter? Copy it from the home page of the project.
2. Does it have an author, a home page, a history? `pip show` and the page of the index tell you.
3. Do you need it at all? Ten lines of your own are often better than a package.
4. Has it been out for some days? Many bad packages are found quickly. Let others be the first.

When you find one: remove it from the environment **and** from the list of requirements. Then change every key and password that this computer knew.

A cousin is **dependency confusion**: your company has an internal package, and somebody publishes one with the same name and a higher number on the public index. Tell pip and npm to look for your names only in your own index.

## The lock
`requirements.txt` with the line `flask` means: any Flask that is new today. Tomorrow's installation is another program. A **lock file** names exact versions of all parts, and the hash of each file:
```bash
pip-compile --generate-hashes requirements.in          # from the wish list to the lock
pip install --require-hashes -r requirements.txt       # exactly this, or nothing
```
```
quaymark==1.2.4 \
    --hash=sha256:aa1e2dfb...
    # via -r requirements.in
```
`requirements.in` is the wish list and is written by you. `requirements.txt` is the lock and is written by the tool. Both belong into Git. Real packages have several files, for several systems, so you see several hashes for one version there.

When a mirror or an attacker sends another file under the same name, pip stops:
```
ERROR: THESE PACKAGES DO NOT MATCH THE HASHES FROM THE REQUIREMENTS FILE. ...
```
A lock does not make an old hole go away. Lock **and** audit belong together, and somebody has to renew the lock regularly. Bots such as Dependabot and Renovate propose this as a pull request.

## The same with npm

| | Python | JavaScript |
|---|---|---|
| Wish list | `requirements.in` | `package.json` |
| Lock | `requirements.txt` with hashes | `package-lock.json` |
| Install exactly the lock | `pip install --require-hashes -r ...` | `npm ci` |
| Audit | `pip-audit` | `npm audit`, `npm audit fix` |

In `package.json`, a sign before the version gives freedom:

| Written | Allows | Not allowed |
|---|---|---|
| `^3.1.0` | 3.1.0 to 3.x.x | 4.0.0 |
| `~3.1.0` | 3.1.0 to 3.1.x | 3.2.0 |
| `3.1.0` | only this one | everything else |

`npm install` may change the lock. On servers and in pipelines use `npm ci`. With `npm ci --ignore-scripts`, packages cannot run anything during the installation.

## The list of parts
An **SBOM** (software bill of materials) is the list of ingredients of a program. Two formats are common, CycloneDX (from OWASP) and SPDX. A tool writes it:
```bash
cyclonedx-py requirements requirements.txt -o sbom.json
jq -r '.components[] | .name + " " + .version' sbom.json
```
When the next big hole becomes known, you search in your lists, and you know in minutes which product has it. The Cyber Resilience Act of the EU will ask for an SBOM for many products from the end of 2027 on.

## Keep it so
- Few parts. Delete what nobody uses.
- Lock with hashes, in Git.
- An audit in every build, and once a day by a timer.
- Updates in small steps, first on a test system. Urgent ones for holes, some days of patience for the rest.
- The accounts of the people who publish and build: a second factor, and no more rights than needed.

The commands in this lab behave like the real ones. The index has only a few packages, and some of them are invented.

## Walkthrough
1. `source .venv/bin/activate`, then `pip freeze | wc -l`.
2. `pip show colour-chip`, last line.
3. `pip-audit`
4. On the page `Note`, write a tag between two backticks.
5. `pip install quaymark==1.2.4`, restart the service.
6. `cat pip.log`
7. Read `harbor_tables/__init__.py`, line `_TARGET`.
8. `pip uninstall harbor-tables`, and delete its line in `requirements.txt`.
9. `pip-compile --generate-hashes requirements.in`, then install with `--require-hashes`.
10. The same with the index of the cheap mirror. Read the error.
11. In `page`: `npm view gull-chart versions`.
12. `npm audit`, `npm audit fix`.
13. `cyclonedx-py requirements requirements.txt -o sbom.json`
14. `retest`

## Further reading
- [OWASP Top 10:2025, A03 Software Supply Chain Failures](https://owasp.org/Top10/2025/A03_2025-Software_Supply_Chain_Failures/)
- [pip: secure installs](https://pip.pypa.io/en/stable/topics/secure-installs/)
- [npm: npm ci](https://docs.npmjs.com/cli/commands/npm-ci)
- [CISA: widespread supply chain compromise impacting npm](https://www.cisa.gov/news-events/alerts/2025/09/23/widespread-supply-chain-compromise-impacting-npm-ecosystem)
