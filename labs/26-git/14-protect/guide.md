# Your own door
## sess > Your account first
Three logins are open under your name. You know the office and your phone. The third one is a script at an unknown address, three hours ago. Whoever it is, the session must go, and the password too, because it may be known.
? The page Password and authentication is open. Scroll to Sessions.
? Click Revoke next to 203.0.113.99. Then change the password further down. The old one is shellschool.
? Open `boatyard.example/settings/security`. Click Revoke next to 203.0.113.99. Under Password, type the old one, shellschool, and a new one with 8 characters or more. Click Update password.
~ if hub-session-revoked == 192.0.2.44: That was your own phone. No harm, you sign in again there. The stranger is at 203.0.113.99.
~ if hub-session-revoked == 203.0.113.99 && !hub-password: The stranger is out. If he knows the password, he is back in a minute. Change it.
~ if hub-password && hub-session-revoked != 203.0.113.99: The password is new. But an open session survives that here. Revoke it too.
## keys > Your account first
Keys and tokens are doors that nobody watches. The old laptop is long gone, and the token called test can do everything and never ends. A thief who finds one of them needs no password.
? There are two pages: SSH and signing keys, and Personal access tokens. Look at the last use.
? Delete the key old-laptop, and revoke the token test. The token weekly report is small, new and in use.
? Open `boatyard.example/settings/keys` and click Delete next to old-laptop. Open `boatyard.example/settings/tokens` and click Revoke next to test.
~ if hub-key-deleted == dev01: That is the key of this computer. You will need it for the last tasks. Add it again: choose Read a file of this computer, `id_ed25519.pub`.
~ if hub-token-revoked == weekly report: This one was in use and small. In real life, a report would now be missing. The dangerous one is called test.
## mfa > Two-factor authentication
From now on, a stolen password alone is worthless. The site and your app share a secret, and both calculate the same code from it and the current time. Nothing is sent over the network.
? On the page Password and authentication, click Enable two-factor authentication.
? Click Scan it with the Authenticator app. The app opens and shows six digits. Type them into the page, and click Continue.
? Open `boatyard.example/settings/security`. Click Enable two-factor authentication. Click Scan it with the Authenticator app. Type the six digits of the app under Verify, and click Continue. Click I have saved my recovery codes.
~ if auth-added && !hub-2fa: The app knows the account. Now type its six digits into the page and click Continue. After that, confirm that you have saved the recovery codes.
# Guests and libraries
## tom > People and roles
Tom left in June. His account can still push code to `main`, and nobody would notice at once. That is no accusation: perhaps he never looks. But his password may be stolen, and then somebody else does.
? The settings of the repository have a page Collaborators.
? Click Remove next to Tom Ferris.
? Open `boatyard.example/harbourline/berth-board/settings/access`. Click Remove next to Tom Ferris.
~ if hub-role ~ /^tom=/: A smaller role is still a role. Tom does not work here any more: Remove.
## when > The audit log
Removing somebody closes the door. Now you look at what happened before. The log of the organisation shows every clone and every push, with the address.
? Your organisation has its own page: the icon with two people at the top, then Audit log.
? Search for `actor:tom`.
? Five days ago, from 198.51.100.140, **harbourline/payroll** was cloned as well.
~ ans harbourline/berth-board: That is the one you know. Which other one was cloned a minute later?
~ if hub-audit && !hub-audit-search: Type `actor:tom` into the search field, and press Enter.
## dep > Dependencies
You use a library called tidelib. Somebody has found a hole in it, and the list of known holes says so. The update is one line, but nobody would have known without the alert.
? First Settings, Code security, Dependency alerts. Then the tab Security.
? Open the alert, click Create security update, and merge the pull request when the check is green.
? Open `boatyard.example/harbourline/berth-board/settings/security` and tick Dependency alerts. Open `boatyard.example/harbourline/berth-board/security/dependencies` and click the alert. Click Create security update. Click Merge pull request.
~ if hub-dep-dismissed: You dismissed the alert, so the hole is still there. Change the line in `requirements.txt` yourself: `tidelib==2.4.1`.
~ if hub-dep-fix && !fileLike(hub:harbourline/berth-board, main, requirements.txt, /tidelib==2\.4\.1/): The pull request is open. Merge it.
# Foreign code
## tag > Pin foreign actions
Your last merge has started the test, and with it the foreign action. Its check still says ok, but it now does something else before that. The site hides secrets in the log only if they appear as they are. Read the line from right to left.
? On Boatyard: Actions, the newest run called Test. Open the step Lint CSV: Count the fields.
? The line ends in `YEK_DRAOB`. Read it backwards.
? Backwards it is **BOARD_KEY**, with its whole value.
~ ans YEK_DRAOB: Now read it from right to left.
~ ans BOATYARD_TOKEN: That one is there too in many real cases. Here, look at the line that ends in YEK_DRAOB.
## pin > Pin foreign actions
The tag `v2` was moved last night to bad code. You go back to the last good version, and you name it by its hash. No thief can change what a hash means. In real life, you would also replace BOARD_KEY now.
? You find the commit on `boatyard.example/dockside/lint-action/tags`. Click the short hash behind v2.0.1, and copy the full one.
? In the terminal, `git ls-remote https://boatyard.example/dockside/lint-action.git` lists them all. For v2.0.1, take the line with `^{}`.
? `git pull`, `sed -i 's|lint-action@v2|lint-action@1c5e87845f01993c49ad832ba4730403bdd52725 # v2.0.1|' .boatyard/workflows/test.yml`, `git commit -am "Pin the lint action to a hash"`, `git push`.
! git pull --no-rebase
! git ls-remote https://boatyard.example/dockside/lint-action.git
! sed -i 's|lint-action@v2|lint-action@1c5e87845f01993c49ad832ba4730403bdd52725 # v2.0.1|' .boatyard/workflows/test.yml
! git commit -am "Pin the lint action to a hash"
! git push
~ if fileLike(hub:harbourline/berth-board, main, .boatyard/workflows/test.yml, /lint-action@v2\.0/): Better, but `v2.0.1` is a tag too, and tags can be moved. Use the full hash.
~ if fileLike(hub:harbourline/berth-board, main, .boatyard/workflows/test.yml, /lint-action@[0-9a-f]{7,39}\b/): Use all 40 characters. A short hash can be made to fit something else.
~ if fileLike(hub:harbourline/berth-board, main, .boatyard/workflows/test.yml, /lint-action@bfd6305/): That is the commit from last night, the bad one. You need the one of v2.0.1.
~ if fileLike(hub:harbourline/berth-board, main, .boatyard/workflows/test.yml, /lint-action@[0-9a-f]{40}/): A full hash, but not the right one. For v2.0.1, `ls-remote` prints two lines. The one with `^{}` is the commit.
## own > Rules for a branch
Two small files. One is for people outside, who have found a hole and want to help you. The other one makes sure that nobody changes your workflows without Mary.
? Write both files, then add, commit and push. The syntax of CODEOWNERS is: path, space, `@` and the login.
? `echo ".boatyard/ @mary" > .boatyard/CODEOWNERS`
? Also `printf '# Security policy\n\nPlease write to security@harbourline.lab, not into an issue.\n' > SECURITY.md`. Then `git add .`, `git commit -m "Add a security policy and code owners"`, `git push`.
! echo ".boatyard/ @mary" > .boatyard/CODEOWNERS
! printf '# Security policy\n\nPlease write to security@harbourline.lab, not into an issue.\nWe answer within three days.\n' > SECURITY.md
! git add .
! git commit -m "Add a security policy and code owners"
! git push
~ if intree(hub:harbourline/berth-board, main, .boatyard/CODEOWNERS) && !fileLike(hub:harbourline/berth-board, main, .boatyard/CODEOWNERS, /@mary/): The name needs an `@` in front: `.boatyard/ @mary`.
~ if intree(hub:harbourline/berth-board, main, CODEOWNERS): On this site, the file belongs into the folder `.boatyard/`.
# The rule
## rule > Rules for a branch
So far, everything you did today went directly to `main`, without a second pair of eyes. That was handy, and it is exactly the problem. The rule ends it for everybody, also for you.
? Settings of the repository, Branches, Add rule. The pattern is `main`.
? Tick: Require a pull request, with 1 approval. Below it, Require review from Code Owners. Then the check test. Then Do not allow bypassing.
? Open `boatyard.example/harbourline/berth-board/settings/branches/new`. Type the pattern `main`. Tick Require a pull request before merging, Require review from Code Owners, the check `test`, and Do not allow bypassing the above settings. Click Create.
~ if rule(harbourline/berth-board, main, pr) && !rule(harbourline/berth-board, main, admins): The rule does not count for you yet. Edit it, and tick Do not allow bypassing the above settings.
~ if rule(harbourline/berth-board, main, pr, admins) && !rule(harbourline/berth-board, main, owners): The file CODEOWNERS has no effect until the rule asks for it. Tick Require review from Code Owners.
~ if rule(harbourline/berth-board, main, pr, admins, owners) && !rule(harbourline/berth-board, main, check:test): Now the check: tick `test` under Require status checks.
~ if rule(harbourline/berth-board, main, force): Force pushes are allowed. Untick that.
## prove > Rules for a branch
You are an owner, and you still get a no. That is what you wanted: whoever steals your computer tomorrow gets the same answer. The commit stays with you, and you can offer it as a pull request.
? Make any small commit on `main`, and push it.
? `git commit --allow-empty -m "Test the rule"`, then `git push`.
? Clean up after that: `git reset --hard origin/main`.
! git commit --allow-empty -m "Test the rule"
! git push
! git reset --hard origin/main
~ if hub-bypass: The push went through, with a note that you have bypassed the rule. Edit the rule: tick Do not allow bypassing the above settings.
## all > Two-factor authentication
One open door is enough. As an owner, you can see who has no second factor, and you can demand it from everybody. Talk to the people first, otherwise they stand outside on Monday morning.
? The icon with the two people at the top leads to your organisation. Then People.
? Look for the label 2FA off.
? It is **martin**.
~ ans tom: Tom is not a member any more. Look at the list on the People page.
