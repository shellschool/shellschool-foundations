# Passwords, keys and tokens

A tester holds the keys of many houses. An attacker who gets your laptop does not get one firm, he gets all your clients at once. Most of these secrets do not lie in a safe. They stand in notes, in a chat, in a script, in `~/.ssh` since two years. This lab brings order into them.

## What you'll learn

- How to find secrets in your own files, and what a scanner cannot see
- How a password manager for the terminal works
- How to use one protected SSH key for each client
- What makes a token harmless or dangerous

## Search yourself first

```bash
gitleaks dir ~/notes -v
```

You know this program from lab 8. It searches for **patterns**: `password = ...`, keys that begin with `-----BEGIN`, tokens with a known form. In a sentence like "the word for the wifi is ..." there is no pattern, so it stays silent. A scan without findings is good news, but no proof.

The rule that needs no scanner: **a secret never goes into a note.** The note says where it is.

```
- password: pass northpier/portal
```

## A password manager

A **password manager** keeps all secrets in one encrypted store. You remember one long passphrase, and the program remembers the rest. That makes it possible that every account has its own long password. If one site is robbed, the others are safe.

There are programs with windows and with synchronisation. Every one of them is better than none. Here you use `pass`, "the standard unix password manager". It is small: each password is a file, encrypted with your **gpg** key, in the folder `~/.password-store`.

```bash
pass init learner@saltmarsh.example     # once: with which key?
pass insert northpier/portal            # a password that exists already
pass generate northpier/archive 24      # a new one, 24 characters
pass show northpier/portal              # show it
pass -c northpier/portal                # copy it, for 45 seconds
pass                                    # the tree of names
pass rm -r northpier                    # the job is over
```

The **names** of the files are not encrypted. So do not call an entry "ceo-private-mail".

A script can fetch a secret when it runs, and nothing stands in the file:

```bash
CHAT_TOKEN=$(pass show team/chat) bin/notify.sh "scan finished"
```

What about the passphrase of the manager itself? Learn it by heart, and keep a copy on paper in a safe, in another place. The same is true for the **recovery codes** of a second factor.

## One SSH key for each client

An SSH key has two halves. The public one goes to the server, the private one never leaves your computer. Four rules:

1. **One key for each client.** At the end you delete exactly one. And two clients cannot see that they have the same tester.
2. **A passphrase.** Then the file alone is worthless to a thief.
3. A **comment** that says what it is for, with a date.
4. Better still: a hardware key (`ed25519-sk`). The private half then lives in a small device that has to be touched.

```bash
ssh-keygen -t ed25519 -f ~/.ssh/northpier -C "learner northpier 2026-11"
ssh-copy-id -i ~/.ssh/northpier.pub tester@jump01
```

`~/.ssh/config` remembers which key belongs to which server:

```
Host northpier-jump
  HostName jump01
  User tester
  IdentityFile ~/.ssh/northpier
  IdentitiesOnly yes
```

After that, `ssh northpier-jump` is enough. `IdentitiesOnly yes` is important when you have many keys: without it, ssh offers all of them, one after the other. The server sees your whole collection, and may close the door after five wrong ones.

### Less than everything

A key that opens a shell also opens tunnels: with `ssh -L` and `ssh -D`, somebody who has stolen it reaches the whole network behind the server. On the server, in `~/.ssh/authorized_keys`, options in front of a key limit it:

| Option | Effect |
|---|---|
| `restrict` | nothing but running commands: no tunnels, no forwarding, no terminal |
| `pty` | after `restrict`: allows a terminal again |
| `from="198.51.100.40"` | only from this address, for example the VPN of your firm |
| `command="/usr/bin/backup"` | always this one program, whatever the other side asks for |
| `expiry-time="20261127"` | useless after this day. Put in the end of the job |

```
restrict,pty,from="198.51.100.40",expiry-time="20261127" ssh-ed25519 AAAA... learner northpier 2026-11
```

## The agent

The **agent** keeps opened keys in memory, so that you type the passphrase once:

```bash
eval $(ssh-agent)
ssh-add -t 1h ~/.ssh/northpier     # forget it after one hour
ssh-add -l                         # what does it hold?
ssh-add -D                         # forget everything
```

Without `-t`, the key stays open until you sign out. And be careful with **agent forwarding** (`ssh -A`): it lets the administrator of the other server use your open keys as long as you are signed in. For a jump through a server, `ProxyJump` (`ssh -J`) is the safe way.

## Tokens

A **token** is a password for a program. It is as dangerous as its rights and as its age. Three questions for each one:

| Question | Good | Bad |
|---|---|---|
| What may it do? | read one thing | everything |
| How long? | weeks | never ends |
| Who uses it? | known, used yesterday | nobody knows |

A token that nobody needs any more is not deleted from your file, it is **revoked** at the service that made it. Only then the door is shut.

## The second factor

Many services want a code from an app, too. It is calculated from a secret and the time, and changes every 30 seconds. `oathtool --totp -b SECRET` does the same in the terminal. If you store that secret in the same manager as the password, both factors lie in one box. It is comfortable, and it is weaker. Decide it on purpose, and for the mail account decide against it.

## Walkthrough

1. `gitleaks dir notes -v`.
2. Read `northpier.md` with your own eyes.
3. `pass init learner@saltmarsh.example`.
4. `pass insert northpier/portal`.
5. `pass generate northpier/report-archive 24`.
6. Clean the notes.
7. `ssh-keygen` with `-t`, `-f` and `-C`.
8. Write the entry in `~/.ssh/config`.
9. `ssh-copy-id`, then `ssh northpier-jump`.
10. `restrict,pty` in `authorized_keys`, and sign in again.
11. `ssh-agent` and `ssh-add -t 1h`.
12. Look at the comment of the old key, and delete both files.
13. Find the token without an end.
14. Case Desk: seven secrets.

## Further reading

- [pass, the standard unix password manager](https://www.passwordstore.org/)
- [ssh_config(5)](https://man.openbsd.org/ssh_config)
- [ssh-add(1), with -t](https://man.openbsd.org/ssh-add)
- [NIST SP 800-63B-4, Digital Identity Guidelines: Authentication](https://pages.nist.gov/800-63-4/sp800-63b.html)
