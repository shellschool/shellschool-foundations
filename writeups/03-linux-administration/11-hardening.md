# Harden a server

An auditor gives this server a terrible score. Close what nobody needs, watch what matters, and raise the score above 85.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/03-linux-administration/11-hardening) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Measure first

### 1. Run the tool of the auditor. How many points does the server have now?

You can only show that something became better if you measured it before. **lynis** looks at the whole computer and gives points. It changes nothing, so it is safe to run at any time.

- The tool is called `lynis`. Type only its name to see how to use it.
- It wants to look everywhere, so it needs `sudo`: `sudo lynis audit system`.

**Answer:** `40`

## Close what nobody needs

### 2. Which open port belongs to an old login service that sends passwords in clear text?

Every open port is a door. Behind each one is a program that can have mistakes. One service here is older than encryption itself: everything you type travels readable through the network, also your password.

- List the open ports: `sudo ss -tlnp`.
- Look for a program with a name that reminds you of the 1970s: telnetd.

**Answer:** `23`

### 3. Stop that service, and make sure that it does not come back at the next boot

Two things are needed. `stop` ends it now, but the next boot would start it again. `disable` removes it from the boot, but does not stop it. One option of systemctl does both together.

```
sudo systemctl disable --now telnetd
```

### 4. This server never prints. Stop `cups`, and make sure that nothing at all can start it

A disabled service can still be started, by hand or by another service that wants it. **Masking** connects it to /dev/null, so nothing can start it. Use this for things that must never run.

```
sudo systemctl mask --now cups
```

## Take away rights

### 5. Find all files with the SUID bit. Which one did not come with the system?

The **SUID bit** lets a program run with the rights of its owner. For a few system programs that is normal. But if one of root's programs in an unusual folder has it, one mistake inside makes everybody root.

- `find` can search for permissions. The number of the SUID bit is 4000.
- `find / -perm -4000 -type f 2>/dev/null`. Which path is not in /usr/bin or /usr/lib?

**Answer:** `/usr/local/bin/disk-helper`

### 6. Take the SUID bit away from it. It should still run

You do not need to delete the program. Without the bit, it runs with the rights of the person who starts it, like every other program.

```
sudo chmod u-s /usr/local/bin/disk-helper
```

### 7. Root runs a script that everybody can change. Which one?

Think like an attacker: root runs a script, and everybody may write into it. Then everybody can give orders to root. `find` shows such files, with the test "others may write".

- The test is `-perm -o+w`. Search in /etc, /opt and /usr/local.
- `find /etc /opt /usr/local -type f -perm -o+w`

**Answer:** `/opt/harbour/deploy.sh`

### 8. Let only root change it. Everybody may still read and run it

The owner root should keep all rights. Everybody else may read and run it, but not write.

```
sudo chmod 755 /opt/harbour/deploy.sh
```

## The front door

### 9. Forbid the login as root through SSH, and show `/etc/issue.net` before the login

Attackers know one name on every Linux server: root. Without a direct login, they need a name and a password, and `sudo` writes down who did what. The banner comes from a file that you fill in the next step. Test the settings before you load them.

```
printf 'PermitRootLogin no\nBanner /etc/issue.net\n' | sudo tee /etc/ssh/sshd_config.d/10-harbour.conf
sudo sshd -t
sudo systemctl reload ssh
```

### 10. Write the legal notice into that file. It must contain the words `authorised use only`

Now the text itself. At the moment, the file tells every stranger which system and version you use. That helps only attackers. Replace it with a warning.

```
echo "Authorised use only. All activity is recorded." | sudo tee /etc/issue.net
```

### 11. New passwords must have at least 14 characters

A long password is harder to guess than a short one with strange characters. Lines that begin with `#` are only comments, so the rule in this file is not active yet.

```
sudo sed -i 's/^# minlen = 8/minlen = 14/' /etc/security/pwquality.conf
```

## Watch and block

### 12. Record every change of `/etc/shadow`, with the key `accounts`. Load the rule

**auditd** sits in the kernel, so nobody can go around it. `/etc/shadow` holds the passwords. If it changes, somebody created a user or changed a password. A rule has three parts: the file, the kind of access, and a name for searching.

```
echo "-w /etc/shadow -p wa -k accounts" | sudo tee /etc/audit/rules.d/harbour.rules
sudo augenrules --load
```

### 13. Try it: create a user called `probe`. Then search for the event in the audit log

An alarm that you never tested is no alarm. So do something that should be recorded, and look for it. In the result, **auid** is the person who logged in. It stays the same, even with `sudo`.

```
sudo useradd probe
sudo ausearch -k accounts -i
```

### 14. Block addresses after 3 wrong passwords: switch on the `sshd` jail of fail2ban

At this moment, somebody tries one password after the other. **fail2ban** reads the log, counts, and blocks the address in the firewall. It is installed, but nobody switched it on.

```
printf '[sshd]\nenabled = true\nmaxretry = 3\nbantime = 1h\n' | sudo tee /etc/fail2ban/jail.local
sudo systemctl enable --now fail2ban
```

### 15. Two addresses are blocked at once. One of them is Paige, who only mistyped. Let her in again

A machine cannot see the difference between an attacker and a tired colleague. So look at who was blocked. Addresses that begin with 10.20.4 are inside your own company.

```
sudo fail2ban-client set sshd unbanip 10.20.4.31
```

### 16. Run the audit again, and reach at least 85 points

Measure again, with the same tool as at the beginning. If warnings are left, the list tells you where to look.

```
sudo lynis audit system
```
