# Passwords, keys and tokens

Get the secrets out of your notes and into a password manager, make one SSH key for each client, and throw old keys away.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/32-toolkit/10-secrets) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What a thief would find

### 1. Let `gitleaks` look through the folder `~/notes`. How many secrets does it find?

Put yourself in the place of somebody who has your laptop. He would search exactly like this, and it takes him a second.

- `gitleaks dir FOLDER -v` shows every finding with file and line.
- `gitleaks dir notes -v`, and look at the last line.

**Answer:** `2`

### 2. It has missed one, because it does not look like a secret. Read `northpier.md` yourself. Which one?

A program looks for patterns, a thief reads. One line in the notes is a whole sentence, and a password hides in it.

- `cat notes/northpier.md`
- It is about the wifi in the office of the client.

**Answer:** `seagull-7-teacup`

## The store

### 3. Set up the password store: `pass init`, with the address of your gpg key, `learner@saltmarsh.example`

`pass` encrypts every entry with your gpg key, so it wants to know which one. You have a key already, for the address of your work.

```
pass init learner@saltmarsh.example
```

### 4. Put the password of the test portal into the store, as `northpier/portal`

The name with a slash makes a folder for the client. When the job is over, you delete the folder.

- Type `pass insert northpier/portal`, then `Marsh-Gull-61-Kelp`, and the same once more.

### 5. Let `pass` invent a new password with 24 characters for `northpier/report-archive`

For everything new, let the program choose. You never have to see or type this password, so it can be as ugly as it likes.

```
pass generate northpier/report-archive 24
```

### 6. Now take the secrets out of the two notes. Write instead where they are, for example `password: pass northpier/portal`

Now the notes may forget. They only say where the secret is. The word for the wifi goes into the store as well, or away, but not into the notes.

```
sed -i 's/^- password = .*/- password: pass northpier\/portal/; s/, and the word for it is .*/, see pass northpier\/wifi/' notes/northpier.md
sed -i 's/byp_[A-Za-z0-9]*/$(pass show team\/tickets)/' notes/tickets.md
```

## Keys

### 7. Make an SSH key for this client only: type ed25519, file `~/.ssh/northpier`, with a passphrase

You know this from module 3, lab 5. New is the reason for one key for each client, and `IdentitiesOnly` in the next task. The passphrase protects the private half, for the day on which somebody copies it.

- It asks twice for a passphrase.
- Choose one, for example `shellschool`, and remember it.
- Do not press Enter on an empty line.

### 8. Write an entry `northpier-jump` into `~/.ssh/config`: host `jump01`, user `tester`, this key, and only this key

With this file you type one short name, and ssh knows server, user and key. `IdentitiesOnly` makes sure that it offers this key and no other.

```
printf 'Host northpier-jump\n  HostName jump01\n  User tester\n  IdentityFile ~/.ssh/northpier\n  IdentitiesOnly yes\n' >> ~/.ssh/config
```

### 9. Bring the public key to the server, and sign in with `ssh northpier-jump`, without the password of the server

The server must know the public half. `ssh-copy-id` puts it into the right file there. For this one time you need the password of the server.

```
ssh-copy-id -i ~/.ssh/northpier.pub tester@jump01
ssh northpier-jump
exit
```

### 10. The key may do more than you need. On `jump01`, put `restrict,pty` and a space in front of it in `~/.ssh/authorized_keys`. Then sign in once more

Whoever steals this key could not only sign in. He could also use the server as a tunnel into the network of the client. `restrict` switches everything off, and `pty` gives you back only the terminal.

```
ssh northpier-jump "sed -i 's/^ssh-ed25519/restrict,pty ssh-ed25519/' ~/.ssh/authorized_keys"
ssh northpier-jump
exit
```

### 11. Typing the passphrase every time is tiring. Start the agent and give it the key, but only for one hour

The agent remembers the opened key for you. With a time limit, it also forgets it again, for example while you are at lunch.

```
eval $(ssh-agent)
ssh-add -t 1h ~/.ssh/northpier
```

## Old things

### 12. In `~/.ssh` lies a key of a job that is over. Whose? Delete both parts of it

Old keys are doors to places where you have no business any more. The comment in the public half tells you which one it is.

```
rm ~/.ssh/westmoor ~/.ssh/westmoor.pub
```

### 13. `~/notes/tokens.csv` lists the tokens of the team. One of them can do everything, never ends, and nobody has used it since last year. Which one do you revoke?

Read the table like a thief: with which of these could you do the most, and for how long?

- The columns are name, rights, end, and last use.
- Look for "never".

**Answer:** `simon-test`

### 14. **Case Desk**: where do these seven secrets belong?

Not every secret belongs into the manager. Some must survive it, and some should not exist any more.

- Paper: the passphrase of the manager, and the recovery codes.
- Delete: the old SSH key, and the test account.
- All others: password manager.
