# After the release: answer, repair, learn

## What you'll learn
- What belongs into a `SECURITY.md`
- The way of a repair: understand, since when, where else, release
- How to write your own rule for a static scan
- Which numbers help a team, and which harm it

## The door for bad news
Sooner or later, somebody finds a hole in your program. Whether you hear about it depends on one question: **does he find out where to write?** In a repository, the answer stands in a file `SECURITY.md`. GitHub and other sites show it under the tab *Security*. For a website there is `security.txt`, which you know from module 23.

```
# Security

## Report a hole
Please write to security@harbourline.example, and do not open a public issue.
We answer within 2 working days.

## Versions that we repair
| Version | Repairs |
|---|---|
| 1.4 | yes |
| 1.3 and older | no, please update |

## What we promise
We keep you informed, we name you if you wish, and we take no legal steps
against people who stop at the first proof and tell nobody else.
```

A good policy has an address that **several people** read, a time that you can keep, and a clear word about what the finder may expect.

## The way of a repair
### 1. Try it
Repeat what the report says, on your own test data. Only then do you know that you have understood it.

### 2. Understand it
Here is the line, and it looks harmless:

```python
return number not in OWNERS or OWNERS[number] == customer
```

In words: *yes, if I do not know the number, or if it belongs to the customer*. For `04711` there is no owner, so the answer is yes. A moment later the program turns `04711` into the number 4711 and shows the order. Two parts of the program read the same text in different ways, and in the gap between them sits the hole. The check is **open by default**.

```python
return OWNERS.get(number) == customer
```

`.get()` gives `None` for an unknown number, and nobody is called `None`. So the answer is no. Closed by default.

### 3. Since when?
Your customers will ask: "Since when could others see this?" Git knows. This finds the commits that brought or removed a text, and the versions that contain a commit:

```
git log -S 'not in OWNERS' --oneline -- shop/orders.py
git tag --contains COMMIT
```

Now you know which versions to look at in the logs, and whom to tell. If personal data was seen, deadlines begin to run. That is in module 19.

### 4. Where else?
The same person had the same idea twice, or somebody has copied the line. Searching for the brothers of a hole is called **variant analysis**. It often takes five minutes: `git grep 'not in OWNERS'`. Whoever forgets it gets the next mail from the same finder a week later.

### 5. Out with it
A small version, only with the repair and its test. Its number goes up at the end: 1.4.0 becomes 1.4.1. The change list says honestly that it is about security, so that people update soon. Which details you publish, and when, is agreed with the finder.

## Learn something from it
After the repair, one hour together: **What made this possible, and what would have shown it earlier?** Not: who was it? This is called a **blameless review**. Whoever asks for a culprit gets silence next time.

Ask "why?" several times:

- Why could Dana see the order? *The check said yes to an unknown number.*
- Why did it? *Because it was changed to repair a crash.*
- Why did nobody notice? *There was a test for the crash, and none for a stranger.*
- Why did no scan report it? *Because no scan knows our rule: unknown means no.*

The last answer is one that you can change today.

### Your own rule
A static scan can learn. `reefscan` reads rules from a YAML file, in the same form as Semgrep:

```yaml
rules:
  - id: closed-by-default
    pattern-regex: 'return .* not in \w+ or '
    message: An unknown key gives yes here. Unknown must mean no.
    severity: ERROR
    languages: [python]
```

`pattern-regex` is a regular expression, as in module 27. `\w+` stands for any name, so the rule also finds `not in RIGHTS or`. The single quotes keep YAML from reading the signs. Try it on the old version, where it must find something, and on the new one, where it must be quiet:

```
reefscan scan -c rules/closed-by-default.yml shop/
```

With `--config auto --config rules/`, the pipeline uses the standard rules and yours. In a year, these small rules are worth more than any product, because they contain the mistakes of **your** team.

## Numbers that change something
A number is good when somebody **does something else** because of it. Four that have proved useful for a team that builds software:

| Number | The question behind it |
|---|---|
| Share of flaws found only in operation | Do we find them early enough? (**escape rate**) |
| Most frequent kind of flaw | What should we learn or change next? |
| Days from the report to the repair | Can we deliver quickly when it matters? |
| Share of new features with a look at the threat model | Do we do what we have agreed? |

Numbers for the updates of a whole company, such as the time until a patch is installed, are in module 23.

Take care: when a number becomes a goal with a reward, people improve the number and not the thing. This is known as **Goodhart's law**. Compare your team with itself, one quarter with the last one. Never compare people.

If "access" is at the top of the list, then the answer is not "be more careful". It is a change that helps everybody: one function that every page must use, a rule in the pipeline, an hour of training with your own examples.

## Walkthrough
1. `python3 ask.py lily 04711` shows the order of Tyler.
2. For an unknown number, `may_open()` answers **True**.
3. `git log -S`, `git tag --contains`: since **v1.3.0**.
4. `git switch -c hotfix`, a test with `may_open("04711", "lily")`, `./test.sh`: it fails.
5. `return OWNERS.get(number) == customer`. The tests are green.
6. `git grep 'not in OWNERS or'`: also in **shop/invoices.py**.
7. The same repair there.
8. The rule from above in `rules/closed-by-default.yml`.
9. `VERSION` 1.4.1, an entry in `CHANGELOG.md`, commit, `git tag -a v1.4.1 -m "Version 1.4.1"`.
10. `SECURITY.md` with address, time, versions and a word about public issues.
11. 4 of 16 flaws: **25** per cent.
12. The most frequent kind is **access**.

## Further reading
- [GitHub: Adding a security policy to your repository](https://docs.github.com/en/code-security/getting-started/adding-a-security-policy-to-your-repository)
- [Semgrep: Write rules](https://semgrep.dev/docs/writing-rules/overview)
- [OWASP Vulnerability Disclosure Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Vulnerability_Disclosure_Cheat_Sheet.html)
- [NIST SP 800-218, group RV: Respond to Vulnerabilities](https://csrc.nist.gov/projects/ssdf)
