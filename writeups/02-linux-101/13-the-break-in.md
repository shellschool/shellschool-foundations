# Case file: the break-in on web01

Somebody got into the web server last night. Follow the trail, throw them out and write the report.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/02-linux-101/13-the-break-in) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Save the evidence

### 1. Before anything else, copy `auth.log` and the nginx `access.log` into a folder `evidence` in your home

Everything you do on a hacked computer changes it. So copy the logs first and take a fingerprint of each copy. Then you can prove later that nobody edited them.

```
mkdir evidence
cp /var/log/auth.log /var/log/nginx/access.log evidence/
sha256sum evidence/*
```

## Follow the trail

### 2. Find the successful password login. At what time was it?

Hundreds of failed logins are normal on the internet. What matters is the one that **worked**. Staff here use keys, so a login with a password stands out.

- Failures say "Failed password". What would a success say?
- It says "Accepted". Staff log in with "publickey", so look for "Accepted password".

**Answer:** `02:02`

### 3. See everything that address did on the website

One address links the two logs. You found it in the login log. Now see what the same visitor did on the website.

```
grep 198.51.100.201 /var/log/nginx/access.log
```

### 4. A process pretends to be part of the kernel. What is its process ID?

Attackers give programs boring names. Real kernel threads appear in square brackets, like `[kswapd0]`. One entry has a similar name but shows a path to a file.

- List all processes, and look for a name that sounds like the kernel but has a path.
- Kernel threads look like `[kswapd0]` and belong to root. Look at the processes that belong to deploy.

**Answer:** `40188`

### 5. Look inside that program without running it

You know the path from the process list. Do not run it. You have a tool that prints the readable text inside a program.

- Which command shows the readable text in a program? You used it in lab 4.
- The path is in the process list: /tmp/.x/kworker.

**Answer:** `SHELLSCHOOL{not_a_kernel_thread}`

## Throw them out

### 6. Stop it, and remove the job that starts it again

If you only stop the program, it comes back. Something starts it again every few minutes. Look for files in `/etc` that changed last night.

```
sudo kill 40188
sudo rm /etc/cron.d/logcheck
```

### 7. Remove the web shell and the hidden program

The web shell lets them run commands through the website, and the hidden program calls them back. Both have to go. `ls -a` shows names that start with a dot.

```
sudo rm /srv/www/site/uploads/.thumbs.php /tmp/.x/kworker
```

### 8. Remove the unknown key from the account, and leave the good one

An SSH key in `authorized_keys` opens the account without a password, even after you change it. Compare the comment at the end of each line. One of them belongs to the build server and must stay.

```
sudo sed -i '/nowhere/d' /home/deploy/.ssh/authorized_keys
```

### 9. Give the account `deploy` a new password

They guessed the old password, so they know it. A long one made of random words is hard to guess. The best fix is to allow only keys.

```
sudo passwd deploy
```

## Report it

### 10. Submit the incident report

Write what happened, how you know, and what to change. Somebody who was not there should be able to follow it.

- 198.51.100.201, deploy, 38, .thumbs.php, export.tar.gz, /srv/share, a cron job called logcheck, an SSH key in authorized_keys, keys only or limits on login attempts.
