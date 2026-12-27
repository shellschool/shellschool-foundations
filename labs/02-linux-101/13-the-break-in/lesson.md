# Case file: the break-in on web01

## The situation
At 02:26 UTC, web01 sent 4.8 MB to an address nobody knows. The night shift was asleep. The website still works, and that is what worries Priya.

This is the final lab of Linux 101. It uses almost everything you have learned, and it is close to how a real first look at a hacked server goes.

## A plan
1. **Preserve.** Copy the logs and make checksums. From now on, work on the copies.
2. **Find the way in.** Who logged in, from where, and how?
3. **Follow them.** What did that address do next?
4. **Find what stayed.** Processes, scheduled jobs, keys, new files.
5. **Remove it all at once.** Half a clean-up tells the attacker you are awake.
6. **Report.** What happened, how you know, what to fix.

## Where attackers hide on Linux
| Place | Look with |
|---|---|
| Scheduled jobs | `ls -la /etc/cron*`, `crontab -l` |
| SSH keys | `~/.ssh/authorized_keys` of every user |
| Shell settings | `.bashrc`, `.profile` |
| Temporary folders | `ls -la /tmp /var/tmp /dev/shm` |
| Web folders | New `.php` files, names with a dot |
| Processes | `ps aux`, `pstree`, `ss -tnp` |
| Services | `/etc/systemd/system` |

`find /etc /srv /home /tmp -type f -mtime -1` lists what changed in the last day. It is often the best question you can ask.

## Brute force
Guessing passwords by trying many is called **brute force**. In the log it is a long row of `Failed password`, very close together. Look for the one line where it stops failing.

Stop it with SSH keys only (`PasswordAuthentication no`), limits on attempts, and long passwords.

## Web shells
A **web shell** is a small script an attacker puts on a website. Visit the page, and it runs commands on the server. It got here through an upload form that accepts any file.

## Walkthrough
1. `mkdir evidence`, `cp /var/log/auth.log /var/log/nginx/access.log evidence/`, `cd evidence`, `sha256sum *`
2. `grep 'Accepted password' auth.log`: deploy, from 198.51.100.201.
3. `grep 198.51.100.201 auth.log | grep 'Nov 18 02' | grep -c Failed`: 38
4. `grep 198.51.100.201 access.log`: upload.php, then .thumbs.php, then export.tar.gz.
5. `sudo cat /home/deploy/.bash_history`: they packed /srv/share.
6. `ps aux | grep kworker`: 40188, from /tmp/.x. Then `strings /tmp/.x/kworker`
7. `sudo find /etc -type f -mtime -1`: /etc/cron.d/logcheck
8. `sudo kill 40188`, then `sudo rm /etc/cron.d/logcheck /tmp/.x/kworker /srv/www/site/uploads/.thumbs.php`
9. `sudo sed -i '/nowhere/d' /home/deploy/.ssh/authorized_keys`
10. `sudo passwd deploy`
11. Open Incident Report and fill it in.

## Further reading
- [NIST SP 800-86: Integrating Forensic Techniques into Incident Response](https://csrc.nist.gov/pubs/sp/800/86/final)
- [MITRE ATT&CK T1505.003: Web Shell](https://attack.mitre.org/techniques/T1505/003/)
