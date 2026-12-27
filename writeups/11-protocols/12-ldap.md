# LDAP: the address book that opens doors

One directory knows all people, groups and passwords of the company. Search it, see what it tells strangers, and make sure that nobody sends a password to it in plain text.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/11-protocols/12-ldap) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What everybody can read

### 1. Every directory has a root. Ask `ldap01` for it: a search with an empty base, only the entry itself, and the attribute `namingContexts`

**LDAP** (Lightweight Directory Access Protocol) asks a **directory**: a data store for people, groups, computers and passwords. Windows domains (Active Directory) speak it as well. The entries form a tree, and the server tells everybody where its root is.

- The command is `ldapsearch`. `-x` means a simple login, `-H` names the server.
- `-s base` means only this entry, and `-b ''` is the empty name at the very top.

**Answer:** `dc=harbourline,dc=lab`

### 2. You have not logged in. Search for Lily all the same, with the filter `(uid=lily)`. What is her **room**?

A search needs three things: where to begin (`-b`), what to look for (the **filter** in round brackets), and which fields to show. You have not said who you are. This is called **anonymous**, and the server answers all the same.

- `-b dc=harbourline,dc=lab` begins at the root.
- The filter needs quotes, because brackets mean something in the shell: `'(uid=lily)'`

**Answer:** `2.07`

### 3. **How many** people are in the directory? They have the class `inetOrgPerson`

Each entry has one or more classes, which say what fields it may have. `inetOrgPerson` is a person in a company. After the filter you can name the fields that you want. So the output stays short.

- The filter is `'(objectClass=inetOrgPerson)'`, and behind it `uid`.
- `grep -c ^dn` counts the entries, because each one begins with its DN.

**Answer:** `7`

### 4. Groups are entries, too. Who else besides Martin belongs to the group `admins`?

Groups decide who may do what. Many programs ask the directory: is this user in the group admins? So the list of the administrators is the most interesting one for an attacker, and here he does not even need a password for it.

- Groups have a `cn` (common name). The filter is `'(cn=admins)'`.
- `ldapsearch -x -LLL -H ldap://ldap01 -b dc=harbourline,dc=lab '(cn=admins)'`

**Answer:** `owen`

### 5. People write strange things into the field `description`. Find the entry in which it contains the word `password`. What is it?

A star stands for any text: `(description=*word*)`. In real companies, one often finds passwords in such fields, because somebody thought that only colleagues can see them. Attackers search for exactly this.

- The filter is `'(description=*password*)'`.
- Capital or small letters do not matter here.

**Answer:** `Paper-Jam-66`

## Logging in

### 6. Now log in as yourself, which LDAP calls a **bind**: `ldapwhoami` with the name `uid=learner,ou=people,dc=harbourline,dc=lab`

A program that wants to check a password does a **bind** with the full name of the user, the **DN**. If it works, the password is right. This is how one password can open the wiki, the mail and the computer.

```
ldapwhoami -x -H ldap://ldap01 -D uid=learner,ou=people,dc=harbourline,dc=lab -W
```

### 7. The wiki checks passwords in the same way. `/srv/captures/wiki.pcap` was recorded when Paige logged in there. What is her password?

A simple bind sends name and password as they are. The wiki does this for every login. One recording at the right place, and the passwords of the whole company pass by, one after the other.

- Open the file in the Packet Viewer. The first LDAP packet is `bindRequest`.
- In the middle pane: LDAP, bindRequest, authentication: simple.

**Answer:** `Blue-Heron-7`

### 8. Log in once more, this time with encryption: the option `-ZZ` starts TLS before the password travels

`-Z` asks for TLS, and goes on without it if the server refuses. `-ZZ` **demands** it. Only the second one protects, because somebody in the middle can answer the question with no.

```
ldapwhoami -x -ZZ -H ldap://ldap01 -D uid=learner,ou=people,dc=harbourline,dc=lab -W
```

## The rules of the server

### 9. The server must insist on it. On `ldap01`, put the line `security simple_bind=128` into `/etc/ldap/slapd.conf`, above `database`, and restart `slapd`

You cannot check all programs in the company. But you can let the server refuse everything that is not encrypted. `simple_bind=128` means: no login with less than 128 bits of protection.

```
[ldap01] sudo sed -i 's/^database/security simple_bind=128\n\ndatabase/' /etc/ldap/slapd.conf
[ldap01] sudo slaptest -f /etc/ldap/slapd.conf
[ldap01] sudo systemctl restart slapd
```

### 10. Try the login without `-ZZ` again. Which **number** does the error have?

Now the wiki will not work until somebody switches TLS on there. So in real life: first look into the log to see who still logs in without encryption, then change these programs, and only then close the door.

- The same command as in the task Bind, without `-ZZ`.
- The error stands in the first line, the number in brackets.

**Answer:** `13`

### 11. And strangers? In the last rule of `slapd.conf`, everybody (`*`) may read everything. Allow it only to `users`, those who have logged in, and restart

Rules with `access to` say **what**, and lines with `by` say **who** may do **how much**. The first line that fits wins. `*` is everybody, `users` are all who have logged in, `self` is the owner of the entry.

```
[ldap01] sudo sed -i 's/by \* read/by users read/' /etc/ldap/slapd.conf
[ldap01] sudo systemctl restart slapd
```

### 12. Test both sides: search for `(uid=lily)` without a login, then with your login and `-ZZ`

Strangers hear `No such object`. The server does not even admit that the tree exists. Colleagues with a password still find each other.

```
ldapsearch -x -LLL -H ldap://ldap01 -b dc=harbourline,dc=lab '(uid=lily)'
ldapsearch -x -LLL -ZZ -H ldap://ldap01 -D uid=learner,ou=people,dc=harbourline,dc=lab -W -b dc=harbourline,dc=lab '(uid=lily)'
```
