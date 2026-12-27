# NFS: the server believes your number

## What you'll learn
- To mount a folder of another Linux computer, and to take it off again
- How the server decides who you are, and why this is only a claim
- To read `/etc/exports`, with its most famous trap
- What `root_squash` protects
- When NFS needs Kerberos

## Exports and mounts
**NFS** (Network File System) comes from Sun Microsystems, 1984. Linux servers, storage devices and virtualisation use it every day. The server **exports** a folder, the client **mounts** it.

| Command | On | Does |
|---|---|---|
| `showmount -e nas01` | client | shows the exports |
| `sudo mount nas01:/srv/plans /mnt` | client | mounts |
| `mount \| grep nfs`, `df -h` | client | what is mounted here? |
| `sudo umount /mnt` | client | takes it off |
| `sudo exportfs -v` | server | what is really exported? |
| `sudo exportfs -ra` | server | reads `/etc/exports` again |

For a mount at every start there is a line in `/etc/fstab`:

```
nas01:/srv/plans  /mnt  nfs  ro,_netdev  0  0
```

| Version | Ports | Note |
|---|---|---|
| NFSv3 | 2049, 111 and several others | difficult for firewalls |
| NFSv4 | only 2049 | the usual one today |

`showmount` needs port 111 and the old mount service. A server that speaks only version 4 does not have to answer it.

## The server believes a number
The rights are the ones of Linux: owner, group, others, read, write. But who is asking? With the classic method **AUTH_SYS** (`sec=sys`), the client writes into each request:

```
Credentials
    Flavor: AUTH_UNIX (1)
    Machine Name: mary1
    UID: 1201
    GID: 1201
```

That is all. No password, no signature. The server compares the number with the owner of the file.

Two things follow:

1. The numbers of the users must be the same on all computers. If 1201 is Mary on the server and Tyler on a client, Tyler has Mary's files. Companies use a central list of users for this (LDAP, lab 12).
2. Whoever is **root on an allowed client** can become any user. `useradd -u 1201` is enough.

So with `sec=sys` you do not trust users, you trust **computers**. Only computers under your control belong into the exports. In addition, everything travels readable.

## The space in the exports
`/etc/exports` has one line per folder:

```
/srv/plans      10.20.4.0/24(ro,sync,no_subtree_check)
/srv/contracts  10.20.4.23(rw,sync,no_subtree_check)
```

First the folder, then for whom, and directly behind it, **without a space**, the options in brackets.

| Line | What the server understands |
|---|---|
| `/srv/x 10.20.4.23(rw)` | 10.20.4.23 may read and write |
| `/srv/x 10.20.4.23 (rw)` | 10.20.4.23 may read, **everybody** may read and write |
| `/srv/x *(ro)` | everybody may read |
| `/srv/x 10.20.4.0/24(rw) 10.20.4.41(ro)` | two entries, two rules |

| Option | Meaning |
|---|---|
| `ro`, `rw` | read only (default), read and write |
| `root_squash` | root of a client becomes `nobody` (default) |
| `no_root_squash` | root stays root |
| `all_squash` | every user becomes `nobody` |
| `sync` | answers only when the data is on the disk (default) |
| `sec=krb5p` | Kerberos with encryption |

After every change: `sudo exportfs -ra`, and then **look** with `sudo exportfs -v`. In this output, `<world>` means everybody.

## Root on the other side
Without `root_squash`, root of a client could leave files on the server that belong to root, also programs with special rights. Or change a script that root on the server runs every night. From one unimportant computer in the yard, somebody gets to the storage server of the company.

`no_root_squash` is needed for few cases, for example computers that start from the network. Then only for a single address, and never for a whole network.

## When you need more
| Need | Means |
|---|---|
| each user proves who he is | `sec=krb5` |
| and nobody changes anything on the way | `sec=krb5i` |
| and nobody reads along | `sec=krb5p` |
| encryption without Kerberos | `xprtsec=tls`, new, needs Linux 6.5 or later on both sides |
| only certain computers | exact addresses in the exports, port 2049 closed in the firewall |

Against programs with special rights in a mounted folder, mount it with `nosuid,nodev` on the client.

## Walkthrough
1. `showmount -e nas01`
2. `sudo mount nas01:/srv/plans /mnt`
3. `cat /mnt/pier4.txt`
4. `sudo umount /mnt`
5. On yard1: `sudo mount nas01:/srv/contracts /mnt`
6. On yard1: `ls -ld /mnt`
7. On yard1: a user with the right number, then `sudo -u` and `cat`
8. Packet Viewer: `nfs.pcap`, filter `nfs`, the call READ
9. On nas01: `sudo exportfs -v`
10. On nas01: remove the space in `/etc/exports`, `sudo exportfs -ra`
11. On yard1: change to `/srv/tools`, then `sudo touch`
12. On nas01: remove `no_root_squash`, `sudo exportfs -ra`
13. On yard1: `sudo touch` once more, then `ls -l`

## Further reading
- [RFC 8881: Network File System Version 4.1](https://www.rfc-editor.org/rfc/rfc8881)
- [exports(5), manual page](https://man7.org/linux/man-pages/man5/exports.5.html)
- [RFC 5531: RPC, with the flavour AUTH_SYS](https://www.rfc-editor.org/rfc/rfc5531)
