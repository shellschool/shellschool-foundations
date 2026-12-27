# Environments, settings and secrets

## What you'll learn
- Why the same code runs in several environments, and what differs between them
- Where settings and secrets belong, and where they are found in real life
- What to do when a secret has leaked: change it, everywhere
- Why debug pages have no place on a public server

## One code, many places
A program runs in several places. Each of them is an **environment**:

| Environment | For | Data | Details of errors |
|---|---|---|---|
| **Development** | the computer of the programmer | invented | shown on the page |
| **Test, staging** | trying a new version before the customers get it | invented, or made anonymous | only for the team |
| **Production** | the real one, with real customers | real | only in the log |

The code is the same everywhere. What differs are the **settings**: the address of the database, the passwords, the switches. So the settings must not stand in the code. The usual place is the **environment** of the process: a list of names and values that a program gets when it starts. (Yes, the word environment has two meanings here.)

```
/etc/moorings/moorings.env          DATABASE_URL=postgresql://...
unit file                           EnvironmentFile=/etc/moorings/moorings.env
settings.py                         DATABASE_URL = os.environ["DATABASE_URL"]
```

One rule helps to decide: *could you publish the code today, without giving away anything?* If not, something in it is a setting.

A test system must never lead to the real database. One tired evening, one `DELETE` in the wrong window, and the customers are gone. Give each environment its own database, its own passwords, and a clearly different name.

## Secrets
A **secret** is a setting that opens a door: passwords, API keys, keys for signatures. It needs more care than the name of a colour.

| Place | Verdict |
|---|---|
| in the code | never. Everybody who can read the code has it, and Git never forgets |
| in a file next to the code (`.env`) | only on your own computer, and in `.gitignore` |
| in a file below `/etc`, mode 600 or 640 | good for one server |
| in a **secret store** (Vault, or the service of a cloud) | best for many servers: central, with a log of who read what |
| in a command line | no. `ps` shows it to all users, and `sudo` writes it into its log |
| in a chat, a mail, a ticket | no. It stays there for years |

The rights of the file matter. systemd reads this file as root before it starts the program, so `600` is enough. `640` with the group `www-data` is needed only when a program opens the file by itself. Here you see the second form:

```
$ ls -l /etc/moorings/moorings.env
-rw-r----- 1 root www-data 1893 Nov 15 09:14 /etc/moorings/moorings.env
```

Other programs and new colleagues still need to know which settings exist. For this there is a file such as `moorings.env.example`: all names, no values. It may stand in Git.

## The helpful error page
Many frameworks have a **debug mode**. When the program breaks, it shows everything: the place in the code, the query, often all settings. For a programmer this is wonderful. On a public server it is a gift for an attacker, and it takes only one address that breaks.

A page for visitors should contain two things: a friendly sentence, and a number. With the number you find the details in the log.

Testers look for such pages on purpose. They ask for things that do not exist, send letters where a number is expected, and look for words like *Traceback*. In lists of weaknesses this is *generation of error message containing sensitive information* (CWE-209).

## When a secret has leaked
Once a stranger has seen it, it is no longer a secret. Deleting the page does not help, and hoping does not either. Replace it. This is called **rotation**.

1. Make a new secret.
2. Set it where the door is (in the database, at the service).
3. Set it where it is used (settings), and restart the programs.
4. Check that everything works, and that the old one really does **not** work any more.
5. Look into the logs: was the old one used by somebody else?
6. Find the copies: backups, other servers, old files.

Between steps 2 and 3 there is a moment when both sides do not fit. Moorings hides it for a while, because its open connections go on working. Only the next new connection fails. Services with two keys at the same time avoid the gap: add the new one, change all programs, then switch off the old one.

A good secret comes from a machine, not from your head:

```
openssl rand -hex 32          64 characters, 32 random bytes
```

It is useful to change secrets from time to time even without a leak. Then everybody knows how it is done, and a leak that nobody noticed ends one day.

## Walkthrough
1. Open the page, and read the part `Settings`. The password stands between the colon and the `@`.
2. `DEBUG=off`, then restart, then open the page again.
3. `ls -l`, or `stat -c %a FILE`.
4. `sudo chmod 640`, and `sudo chown root:www-data` if needed.
5. `grep -rn PASSWORD /srv/moorings/app`
6. Two files: change the line in the code, and add a line to the settings. Restart afterwards.
7. `sudo -u postgres psql`, then `\password moorings`. It asks for the new password, so it stands in no log and no history. `ALTER ROLE moorings PASSWORD '...'` works, too, but leaves traces. Use only letters, digits and `-` in it, because it becomes a part of an address.
8. The new password belongs between the colon and the `@`. Restart, load the start page.
9. Replace the value of `SECRET_KEY`. All sign-ins that were signed with it become invalid. That is intended.
10. `sudo grep -rl Slack-Water-31 /etc /srv /var/backups`
11. Only the end of the line changes.
12. `sudo sed 's/=.*/=/' FILE > ~/moorings.env.example` keeps the names and the comments.

## Further reading
- [The Twelve-Factor App: Config](https://12factor.net/config)
- [OWASP: Secrets management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [CWE-209: Error message containing sensitive information](https://cwe.mitre.org/data/definitions/209.html)
- [CWE-798: Use of hard-coded credentials](https://cwe.mitre.org/data/definitions/798.html)
