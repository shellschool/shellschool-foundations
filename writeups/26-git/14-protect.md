# Protect a repository

You become an owner of the organisation. Lock your own account, send old guests home, pin what comes from outside, and make a rule for main that counts for you too.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/26-git/14-protect) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Your own door

### 1. Look at the sessions of your account. One of them is not you. Throw it out, and change your password

Three logins are open under your name. You know the office and your phone. The third one is a script at an unknown address, three hours ago. Whoever it is, the session must go, and the password too, because it may be known.

- Open `boatyard.example/settings/security`.
- Click Revoke next to 203.0.113.99.
- Under Password, type the old one, shellschool, and a new one with 8 characters or more.
- Click Update password.

### 2. Remove the SSH key and the token that have not been used for a year or longer. Keep the others

Keys and tokens are doors that nobody watches. The old laptop is long gone, and the token called test can do everything and never ends. A thief who finds one of them needs no password.

- Open `boatyard.example/settings/keys` and click Delete next to old-laptop.
- Open `boatyard.example/settings/tokens` and click Revoke next to test.

### 3. Switch on two-factor authentication with the Authenticator app, and save the recovery codes

From now on, a stolen password alone is worthless. The site and your app share a secret, and both calculate the same code from it and the current time. Nothing is sent over the network.

- Open `boatyard.example/settings/security`.
- Click Enable two-factor authentication.
- Click Scan it with the Authenticator app.
- Type the six digits of the app under Verify, and click Continue.
- Click I have saved my recovery codes.

## Guests and libraries

### 4. Somebody who left Harbourline still has access to `harbourline/berth-board`. Take it away

Tom left in June. His account can still push code to `main`, and nobody would notice at once. That is no accusation: perhaps he never looks. But his password may be stolen, and then somebody else does.

- Open `boatyard.example/harbourline/berth-board/settings/access`.
- Click Remove next to Tom Ferris.

### 5. What did this person do after leaving? Search the audit log of the organisation. Which other repository was cloned five days ago?

Removing somebody closes the door. Now you look at what happened before. The log of the organisation shows every clone and every push, with the address.

- Your organisation has its own page: the icon with two people at the top, then Audit log.
- Search for `actor:tom`.

**Answer:** `harbourline/payroll`

### 6. Switch on dependency alerts for the berth board. Read the alert, create the security update, and merge it

You use a library called tidelib. Somebody has found a hole in it, and the list of known holes says so. The update is one line, but nobody would have known without the alert.

- Open `boatyard.example/harbourline/berth-board/settings/security` and tick Dependency alerts.
- Open `boatyard.example/harbourline/berth-board/security/dependencies` and click the alert.
- Click Create security update.
- Click Merge pull request.

## Foreign code

### 7. The test uses `dockside/lint-action@v2`. The account of its author was stolen last night. In the log of the newest run: what is printed backwards there, just before `lint: ok`? Name the secret

Your last merge has started the test, and with it the foreign action. Its check still says ok, but it now does something else before that. The site hides secrets in the log only if they appear as they are. Read the line from right to left.

- On Boatyard: Actions, the newest run called Test. Open the step Lint CSV: Count the fields.
- The line ends in `YEK_DRAOB`. Read it backwards.

**Answer:** `BOARD_KEY`

### 8. Version 2.0.1 is the last good one. In `test.yml` on `main`, replace `@v2` with the full hash of the commit of `v2.0.1`

The tag `v2` was moved last night to bad code. You go back to the last good version, and you name it by its hash. No thief can change what a hash means. In real life, you would also replace BOARD_KEY now.

```
git pull --no-rebase
git ls-remote https://boatyard.example/dockside/lint-action.git
sed -i 's|lint-action@v2|lint-action@410697d7bcc54ef6b88dc7f50a0dc131fa7adbf2 # v2.0.1|' .boatyard/workflows/test.yml
git commit -am "Pin the lint action to a hash"
git push
```

### 9. Add two files to `main`: `SECURITY.md`, which says how to report a hole, and `.boatyard/CODEOWNERS`, which makes `@mary` responsible for the folder `.boatyard/`

Two small files. One is for people outside, who have found a hole and want to help you. The other one makes sure that nobody changes your workflows without Mary.

```
echo ".boatyard/ @mary" > .boatyard/CODEOWNERS
printf '# Security policy\n\nPlease write to security@harbourline.lab, not into an issue.\nWe answer within three days.\n' > SECURITY.md
git add .
git commit -m "Add a security policy and code owners"
git push
```

## The rule

### 10. Protect `main`: pull request with 1 approval, review from code owners, the check `test`, and nobody may bypass it

So far, everything you did today went directly to `main`, without a second pair of eyes. That was handy, and it is exactly the problem. The rule ends it for everybody, also for you.

- Open `boatyard.example/harbourline/berth-board/settings/branches/new`.
- Type the pattern `main`.
- Tick Require a pull request before merging, Require review from Code Owners, the check `test`, and Do not allow bypassing the above settings.
- Click Create.

### 11. Prove that it counts for you too: try to push a commit directly to `main`

You are an owner, and you still get a no. That is what you wanted: whoever steals your computer tomorrow gets the same answer. The commit stays with you, and you can offer it as a pull request.

```
git commit --allow-empty -m "Test the rule"
git push
git reset --hard origin/main
```

### 12. On the People page of the organisation, one member has no second factor. Who?

One open door is enough. As an owner, you can see who has no second factor, and you can demand it from everybody. Talk to the people first, otherwise they stand outside on Monday morning.

- The icon with the two people at the top leads to your organisation. Then People.
- Look for the label 2FA off.

**Answer:** `martin`
