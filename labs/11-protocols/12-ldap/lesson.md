# LDAP: the address book that opens doors

## What you'll learn
- What a directory is, and how its entries are named
- To search it with filters
- What a bind is, and why it needs encryption
- What a directory tells strangers, and how to limit it
- Where you meet all this again: Active Directory

## A tree of entries
A **directory** stores people, groups, computers and their passwords in one place. When you log in to a computer, the wiki or your mail, these programs often ask the same directory. **LDAP** (Lightweight Directory Access Protocol) is the language for it. On Linux the server is often **OpenLDAP** (`slapd`), in Windows networks it is **Active Directory**.

The entries form a tree:

```
dc=harbourline,dc=lab
  ou=people
     uid=lily
     uid=paige
  ou=groups
     cn=admins
  ou=services
     cn=scanner
```

The full name of an entry is its **DN** (distinguished name), from the entry up to the root: `uid=lily,ou=people,dc=harbourline,dc=lab`.

| Short form | Stands for |
|---|---|
| `dc` | domain component, a part of the domain name |
| `ou` | organisational unit, like a folder |
| `cn` | common name |
| `uid` | user name |

Every entry has a class (`objectClass`) and fields such as `mail`, `telephoneNumber`, `member`.

## Searching
```
$ ldapsearch -x -LLL -H ldap://ldap01 -b dc=harbourline,dc=lab '(uid=lily)' mail roomNumber
```

| Part | Meaning |
|---|---|
| `-x` | simple login, or none |
| `-LLL` | without comments in the output |
| `-H ldap://ldap01` | the server |
| `-b ...` | base, where the search begins |
| `-s base` | only this entry. `one`: one level below. `sub`: everything (default) |
| `'(uid=lily)'` | filter |
| `mail roomNumber` | only these fields |

| Filter | Finds |
|---|---|
| `(uid=lily)` | exactly this one |
| `(cn=P*)` | begins with P |
| `(description=*)` | all that have this field |
| `(&(objectClass=inetOrgPerson)(roomNumber=2*))` | both conditions |
| `(\|(uid=lily)(uid=paige))` | one of the two |
| `(!(uid=lily))` | all others |

Where the tree begins, the server tells everybody:

```
$ ldapsearch -x -LLL -H ldap://ldap01 -s base -b '' namingContexts
```

Programs that build filters out of user input must replace the characters `* ( ) \`. Otherwise an input such as `*` changes the meaning. This is called **LDAP injection**.

## Bind, the login
A login is called **bind**. There are several kinds:

| Kind | What travels |
|---|---|
| anonymous | nothing |
| simple bind | the DN and the password, **readable** |
| SASL with Kerberos | a proof, without the password |

A program that checks your password mostly does a simple bind with your DN. If the server says yes, the password was right. So the password of the whole company passes through every wiki, printer and door system that is connected. They all need encryption.

One special case: a DN with an **empty** password counts as anonymous by the standard, and that is "successful". Badly written programs let such users in. OpenLDAP refuses it by default.

| Number | Message |
|---|---|
| 0 | Success |
| 8 | Strong(er) authentication required |
| 13 | Confidentiality required |
| 32 | No such object |
| 49 | Invalid credentials |
| 50 | Insufficient access |

## StartTLS and LDAPS
| | StartTLS | LDAPS |
|---|---|---|
| Port | 389 | 636 |
| Begins | in plain text, then `-ZZ` | with TLS |
| Address | `ldap://ldap01` | `ldaps://ldap01` |

`-Z` tries TLS, `-ZZ` demands it. In `/etc/ldap/slapd.conf`, the server can demand it from everybody:

```
security simple_bind=128
```

It refuses simple binds with less than 128 bits. But the client has already sent its password then. So the programs must be set correctly as well.

Newer installations of OpenLDAP keep their settings inside the directory itself, under `cn=config`. The words are similar (`olcSecurity`, `olcAccess`). In this lab we use the older file, because it is easier to read.

## Who may read what
```
access to attrs=userPassword
        by self write
        by anonymous auth
        by * none
access to *
        by users read
```

Read it like this: the field with the password may be changed by its owner, used by others for the login, and seen by nobody. Everything else may be read by all who have logged in.

| Who | Meaning |
|---|---|
| `*` | everybody, also strangers |
| `anonymous` | not logged in |
| `users` | logged in |
| `self` | the owner of the entry |
| `dn="cn=scanner,..."` | exactly this one |

The first rule that fits counts, and in it the first line that fits. After changes: `sudo slaptest -f /etc/ldap/slapd.conf`, then `sudo systemctl restart slapd`.

**In Active Directory**, anonymous reading is off, but every normal user may read almost everything: names, groups, computers, descriptions. An attacker with one stolen password uses this to find the way to the administrators. So:

- No passwords in descriptions or comments.
- Services get accounts of their own, with few rights and long passwords.
- Demand LDAP signing and LDAPS.
- Many searches by one user in a short time are a reason for an alarm.

## Walkthrough
1. `ldapsearch` with `-s base -b ''` and `namingContexts`
2. `ldapsearch` with the filter `'(uid=lily)'`
3. Filter `'(objectClass=inetOrgPerson)'`, count the entries
4. Filter `'(cn=admins)'`
5. Filter `'(description=*password*)'`
6. `ldapwhoami -x -H ldap://ldap01 -D ... -W`
7. Packet Viewer: `wiki.pcap`, open the bindRequest
8. `ldapwhoami` with `-ZZ`
9. On ldap01: `security simple_bind=128` above `database`, `slaptest`, restart slapd
10. `ldapwhoami` without `-ZZ`
11. On ldap01: `by users read` instead of `by * read`, restart slapd
12. The search for Lily, once without and once with a login

## Further reading
- [RFC 4511: LDAP, the protocol](https://www.rfc-editor.org/rfc/rfc4511)
- [RFC 4515: Search filters](https://www.rfc-editor.org/rfc/rfc4515)
- [OpenLDAP: Access control](https://www.openldap.org/doc/admin26/access-control.html)
- [OWASP: LDAP Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/LDAP_Injection_Prevention_Cheat_Sheet.html)
