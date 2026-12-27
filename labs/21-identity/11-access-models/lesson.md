# Who decides who may?

## What you'll learn
- The four models of access control, and where you meet them
- How an ACL gives one more person access
- What SELinux adds, and how to repair a wrong label
- How groups turn into roles

After the sign-in comes the second question: may this person do this? Four schools give four answers.

| Model | Name | Who decides | Where |
|---|---|---|---|
| **DAC** | Discretionary access control | The owner of the thing | Files on Linux and Windows, shared folders in the cloud |
| **MAC** | Mandatory access control | The system, by labels. The owner cannot change it | SELinux, AppArmor, military systems |
| **RBAC** | Role-based access control | The job of the person | Companies, databases, cloud |
| **ABAC** | Attribute-based access control | Facts about person, thing and moment | Policy files, cloud conditions |

Real systems mix them. This server uses three of them at the same time.

## The owner decides
You know `rwx` for owner, group and others from Linux 101. It has three places only. "Paige too, but nobody else" does not fit. For this there are **access control lists (ACL)**: a list of extra entries at the file.

```
sudo setfacl -m u:paige:r /srv/share/rota.txt
getfacl /srv/share/rota.txt
```

`-m` means modify, `u:paige:r` means: user paige, read. After that, `ls -l` shows a `+` behind the permissions. `setfacl -x u:paige` takes the entry away.

The weak point of DAC is the owner. He may give the file to everybody, on purpose or by mistake. A program that runs in his name may do it, too. Look for such files now and then:

```
find /srv/share -type f -perm -004
```

`-perm -004` means: at least the right to read for others.

## The system decides
In MAC, every thing has a **label**, and the rules are made by the administrator of the whole system. The owner cannot change them.

The idea comes from the army. Papers have levels, and people have levels. The model of Bell and LaPadula from the 1970s has two rules: **no read up** (a person with "secret" cannot read "top secret") and **no write down** (he cannot copy from "secret" into "public"). The second rule surprises many people. It stops secrets from flowing downwards.

**SELinux** brings the idea to Linux. It is switched on in Red Hat, Fedora and their relatives. Ubuntu uses **AppArmor**, which works with paths instead of labels. web01 is an Ubuntu server on which the administrator installed SELinux in place of AppArmor, so that you can practise it here.

SELinux puts a label on every file and on every process:

```
$ ls -Z /srv/www
system_u:object_r:httpd_sys_content_t:s0 index.html
$ ps -eZ | grep nginx
system_u:system_r:httpd_t:s0   1204 ?   00:00:00 nginx
```

The third part is the **type**, and it is the part that matters most. The rules say, for example: processes of the type `httpd_t` may read files of the type `httpd_sys_content_t`. Everything that no rule allows is refused.

So there are **two guards**, and both must say yes. First the permissions, then SELinux. If somebody breaks into the web server, he is in the type `httpd_t`. He cannot read the files in the home folders, even if their permissions allow it.

## Forbidden, although everybody may read
This is the classic mistake with SELinux. A file gets its label from the folder in which it is made. `cp` makes a new file, with a new label. **`mv` moves the file together with its old label.** A page that was written in a home folder keeps the type `user_home_t`, and the web server may not read it.

The refusal stands in the audit log:

```
sudo ausearch -m avc
type=AVC ... denied { read } ... comm="nginx" name="prices.html" scontext=...:httpd_t:s0 tcontext=...:user_home_t:s0
```

`scontext` is the one who wanted something, `tcontext` the thing.

| Command | Does |
|---|---|
| `getenforce` | `Enforcing`: refuses. `Permissive`: only writes it down |
| `matchpathcon FILE` | Which label belongs to this path? |
| `sudo restorecon -v FILE` | Gives the file the label of the policy. This is the usual repair |
| `sudo chcon -t TYPE FILE` | Sets a label by hand. The next `restorecon` takes it away |
| `sudo semanage fcontext -a -t TYPE 'PATH(/.*)?'` | Changes the policy for a folder, for ever |
| `sudo setenforce 0` | Switches the guard off for **everything**. Not a repair |

This lab knows a small part of SELinux: the labels of files and one web server. The commands and the output are those of the real one.

## The job decides
Eighty people, two hundred folders, rights for every single person: nobody can keep that right. So you put something in between:

**person → role → rights**

The role "planning" may open the folder planning. Paige gets the role. If she changes her job, she loses the role, and with it all its rights at once. On Linux, a group can play the role:

```
sudo groupadd planning
sudo mkdir /srv/share/planning
sudo chown root:planning /srv/share/planning
sudo chmod 2770 /srv/share/planning
sudo usermod -aG planning paige
```

The 2 in `2770` is the setgid bit: new files in the folder belong to the group. **`usermod -aG`** adds a group. Without `-a`, all other groups are lost. `sudo gpasswd -d tyler yard` takes somebody out of a group.

The other half of the work is forgotten most often: when somebody moves to another job, the **old** role must go. Otherwise he collects rights over the years. A person's groups count from the next sign-in.

Be careful with the number of roles. If every person has a role of his own, you are back at the beginning. This is called *role explosion*.

## Facts decide
"Tyler may open the crane control, if he is on shift, at the crane, and has a valid training." Here a role is not enough. ABAC looks at **attributes**: of the person (department, training), of the thing (owner, how secret), and of the moment (time, place, second proof). Such rules are written into policy files. The next lab is about them.

What is *no* model at all: a secret address that is told only to colleagues. The server checks nothing. Whoever guesses it is inside.

## Walkthrough
1. `sudo setfacl -m u:paige:r /srv/share/rota.txt`
2. `find /srv/share/finance -type f -perm -004`
3. `sudo chmod 600 /srv/share/finance/salaries-2026.csv`
4. `ps -eZ | grep nginx`
5. `sudo mv prices.html /srv/www/`, then `curl -i http://web01.harbourline.lab/prices.html`
6. `ls -Z /srv/www/`
7. `sudo restorecon -v /srv/www/prices.html`, and `curl` again.
8. The first four commands from "The job decides".
9. `sudo usermod -aG planning paige`, and the same for martin.
10. `sudo usermod -aG customs tyler`, `sudo gpasswd -d tyler yard`
11. `sudo -u tyler cat /srv/share/customs/codes.txt`, and the same with `/srv/share/yard/crane-plan.txt`
12. Folder: DAC. Stamp: MAC. Cashier: RBAC. Door: ABAC. Address: none.

## Further reading
- [NIST SP 800-162, Guide to ABAC](https://csrc.nist.gov/pubs/sp/800/162/upd2/final)
- [NIST about role-based access control](https://csrc.nist.gov/projects/role-based-access-control)
- [Using SELinux, Red Hat Enterprise Linux 9](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/using_selinux/index)
