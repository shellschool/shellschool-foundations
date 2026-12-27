# What everybody can read
## base > A tree of entries
**LDAP** (Lightweight Directory Access Protocol) asks a **directory**: a data store for people, groups, computers and passwords. Windows domains (Active Directory) speak it as well. The entries form a tree, and the server tells everybody where its root is.
? The command is `ldapsearch`. `-x` means a simple login, `-H` names the server.
? `-s base` means only this entry, and `-b ''` is the empty name at the very top.
? `ldapsearch -x -LLL -H ldap://ldap01 -s base -b '' namingContexts` says **dc=harbourline,dc=lab**
! ldapsearch -x -LLL -H ldap://ldap01 -s base -b '' namingContexts
~ cmd /ldapsearch (?!.*-x)/: The option `-x` is missing. Without it, ldapsearch tries another kind of login.
~ prog ldapsearch
## lily > Searching
A search needs three things: where to begin (`-b`), what to look for (the **filter** in round brackets), and which fields to show. You have not said who you are. This is called **anonymous**, and the server answers all the same.
? `-b dc=harbourline,dc=lab` begins at the root.
? The filter needs quotes, because brackets mean something in the shell: `'(uid=lily)'`
? `ldapsearch -x -LLL -H ldap://ldap01 -b dc=harbourline,dc=lab '(uid=lily)'` shows roomNumber **2.07**
! ldapsearch -x -LLL -H ldap://ldap01 -b dc=harbourline,dc=lab '(uid=lily)'
~ ans 2.05: That is where her spare key lies. Look at `roomNumber`.
~ cmd /\(uid=lily\)$/: Did the shell complain? Put the filter into single quotes.
## people > Searching
Each entry has one or more classes, which say what fields it may have. `inetOrgPerson` is a person in a company. After the filter you can name the fields that you want. So the output stays short.
? The filter is `'(objectClass=inetOrgPerson)'`, and behind it `uid`.
? `grep -c ^dn` counts the entries, because each one begins with its DN.
? **7** people, you are one of them
! ldapsearch -x -LLL -H ldap://ldap01 -b dc=harbourline,dc=lab '(objectClass=inetOrgPerson)' uid
~ ans 14: Each person has two lines. Count only the ones that begin with `dn:`.
~ ans 8: One of them is no person, but a service. Use the filter with inetOrgPerson.
## admins > Searching
Groups decide who may do what. Many programs ask the directory: is this user in the group admins? So the list of the administrators is the most interesting one for an attacker, and here he does not even need a password for it.
? Groups have a `cn` (common name). The filter is `'(cn=admins)'`.
? `ldapsearch -x -LLL -H ldap://ldap01 -b dc=harbourline,dc=lab '(cn=admins)'`
? The lines `member:` name martin and **owen**
! ldapsearch -x -LLL -H ldap://ldap01 -b dc=harbourline,dc=lab '(cn=admins)' member
~ ans martin: He is one of them. Who is the other one?
## note > Searching
A star stands for any text: `(description=*word*)`. In real companies, one often finds passwords in such fields, because somebody thought that only colleagues can see them. Attackers search for exactly this.
? The filter is `'(description=*password*)'`.
? Capital or small letters do not matter here.
? The entry `scanner` says: Password: **Paper-Jam-66**
! ldapsearch -x -LLL -H ldap://ldap01 -b dc=harbourline,dc=lab '(description=*password*)' description
~ ans scanner: That is the name of the entry. What is the password?
# Logging in
## bind > Bind, the login
A program that wants to check a password does a **bind** with the full name of the user, the **DN**. If it works, the password is right. This is how one password can open the wiki, the mail and the computer.
? `ldapwhoami` logs in and tells who you are. `-D` is the name, `-W` asks for the password.
? `ldapwhoami -x -H ldap://ldap01 -D uid=learner,ou=people,dc=harbourline,dc=lab -W`
? Then type `shellschool`. The answer is your own DN.
! ldapwhoami -x -H ldap://ldap01 -D uid=learner,ou=people,dc=harbourline,dc=lab -W
~ cmd /-D learner/: The short name is not enough. The server wants the whole DN: `uid=learner,ou=people,dc=harbourline,dc=lab`
~ if ldap-denied: `Invalid credentials` means that the name or the password is wrong. Compare the DN letter by letter.
## wire > Bind, the login
A simple bind sends name and password as they are. The wiki does this for every login. One recording at the right place, and the passwords of the whole company pass by, one after the other.
? Open the file in the Packet Viewer. The first LDAP packet is `bindRequest`.
? In the middle pane: LDAP, bindRequest, authentication: simple.
? `simple: Blue-Heron-7`, so the password is **Blue-Heron-7**
! tcpdump -A -n -r /srv/captures/wiki.pcap
~ ans paige: That is in the name. The password stands behind it.
## tls > StartTLS and LDAPS
`-Z` asks for TLS, and goes on without it if the server refuses. `-ZZ` **demands** it. Only the second one protects, because somebody in the middle can answer the question with no.
? The same command as before, with `-ZZ`.
? `ldapwhoami -x -ZZ -H ldap://ldap01 -D uid=learner,ou=people,dc=harbourline,dc=lab -W`
? `ldaps://ldap01` instead of `ldap://` works as well, on port 636.
! ldapwhoami -x -ZZ -H ldap://ldap01 -D uid=learner,ou=people,dc=harbourline,dc=lab -W
~ cmd /-ZZ .*ldaps:|ldaps:.*-ZZ/: Both together do not work. `ldaps://` is encrypted already, so leave out `-ZZ`.
~ cmd /-Z .*ldap01/: One Z only asks politely. Take two.
# The rules of the server
## demand > StartTLS and LDAPS
You cannot check all programs in the company. But you can let the server refuse everything that is not encrypted. `simple_bind=128` means: no login with less than 128 bits of protection.
? In the window ldap01: `sudo nano /etc/ldap/slapd.conf`. The line must stand above the line `database mdb`.
? `sudo slaptest -f /etc/ldap/slapd.conf` checks the file. Then `sudo systemctl restart slapd`
? `sudo sed -i 's/^database/security simple_bind=128\n\ndatabase/' /etc/ldap/slapd.conf`, then restart
! [ldap01] sudo sed -i 's/^database/security simple_bind=128\n\ndatabase/' /etc/ldap/slapd.conf
! [ldap01] sudo slaptest -f /etc/ldap/slapd.conf
! [ldap01] sudo systemctl restart slapd
~ if fileLike(ldap01:/etc/ldap/slapd.conf, /^security\s+.*simple_bind=\d+/m): The file is right. Now restart: `sudo systemctl restart slapd`
~ if !active(ldap01, slapd): slapd does not start. `sudo slaptest -f /etc/ldap/slapd.conf` shows the line with the mistake.
## proof > StartTLS and LDAPS
Now the wiki will not work until somebody switches TLS on there. So in real life: first look into the log to see who still logs in without encryption, then change these programs, and only then close the door.
? The same command as in the task Bind, without `-ZZ`.
? The error stands in the first line, the number in brackets.
? `ldap_bind: Confidentiality required (13)`. The number is **13**
! ldapwhoami -x -H ldap://ldap01 -D uid=learner,ou=people,dc=harbourline,dc=lab -w shellschool
~ ans 49: 49 means a wrong name or password. Use `shellschool`.
~ ans 128: That is the strength that you have demanded. Which number has the error?
## anonymous > Who may read what
Rules with `access to` say **what**, and lines with `by` say **who** may do **how much**. The first line that fits wins. `*` is everybody, `users` are all who have logged in, `self` is the owner of the entry.
? The last rule is `access to *`, and below it `by * read`.
? Change it to `by users read`, then restart slapd.
? `sudo sed -i 's/by \* read/by users read/' /etc/ldap/slapd.conf`, then `sudo systemctl restart slapd`
! [ldap01] sudo sed -i 's/by \* read/by users read/' /etc/ldap/slapd.conf
! [ldap01] sudo systemctl restart slapd
~ if fileLike(ldap01:/etc/ldap/slapd.conf, /by users read/): The file is right. Now restart: `sudo systemctl restart slapd`
~ if progLike(ldap01:slapd, /"by":\[\["\*","none"\]\]/): Now nobody can read anything, not even your colleagues. It should be `by users read`.
## both > Who may read what
Strangers hear `No such object`. The server does not even admit that the tree exists. Colleagues with a password still find each other.
? First without a login: `ldapsearch -x -LLL -H ldap://ldap01 -b dc=harbourline,dc=lab '(uid=lily)'`
? Then the same with `-ZZ -D uid=learner,ou=people,dc=harbourline,dc=lab -W`
? The second one shows Lily's entry, the first one shows nothing.
! ldapsearch -x -LLL -H ldap://ldap01 -b dc=harbourline,dc=lab '(uid=lily)'
! ldapsearch -x -LLL -ZZ -H ldap://ldap01 -D uid=learner,ou=people,dc=harbourline,dc=lab -W -b dc=harbourline,dc=lab '(uid=lily)'
~ if ldap-denied: The login was refused. Since your change, it needs `-ZZ`.
