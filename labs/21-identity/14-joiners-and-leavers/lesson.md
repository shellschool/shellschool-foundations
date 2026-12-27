# The man who left in October

## What you'll learn
- What must happen when people join, move and leave
- How to compare a staff list with the accounts, with one line
- All the ways that somebody can still have after the last day
- How to handle the most powerful accounts

## Three moments
Accounts are not made once and then finished. They follow the life of a person in the company. This is the **joiner, mover, leaver** process.

| Moment | What must happen | What goes wrong |
|---|---|---|
| **Joiner** | A new account, with the role for the job and nothing more | "Give her the same as Mary." Mary has collected rights for ten years |
| **Mover** | New role added, **old role taken away** | Only the first half is done |
| **Leaver** | Everything closed on the last day, at the right hour | The account lives on for months |

The start of all three is not the IT team. It is the **staff office**, because only they know who works here. A good company connects the staff system with the sign-in service. The staff office enters a last day, and the account goes off by itself.

A standard called **SCIM** lets one system create, change and switch off accounts in many others. Without it, each cloud service has its own forgotten people.

## Compare two lists
Even with a good process, check it. You know the **access review** from the module on governance. There you asked: does this person still need this right? Here comes an easier question before it: does this person still *work here*?

You need two sorted lists. `comm` compares them:

```
awk -F, 'NR>1 && ($5=="" || $5>="2026-11-18") {print $1}' hr/people.csv | sort > here.txt
sudo hidctl names on > on.txt
comm -23 on.txt here.txt       # is on, but not here
comm -13 on.txt here.txt       # is here, but has no account
```

`awk` prints the first column of everybody with no last day, or with a last day that is still to come. Dates in the form year-month-day can be compared like text. That is one more reason to write them so.

`comm` prints three columns: only in the first list, only in the second, in both. `-23` hides columns 2 and 3.

A person with a last day in the *future* still works here. If you switch off Owen today, he is right to be angry.

## Close every way
"We have locked the account of Dylan." Which one? A person has more ways in than the front door:

| Way | How you look | How you close it |
|---|---|---|
| Sign-in service | `sudo hidctl show dylan` | `sudo hidctl off dylan`. This ends the sessions, too |
| Linux password | `sudo passwd -S dylan` | `sudo usermod -L dylan` |
| Linux account | `sudo chage -l dylan` | `sudo usermod -e 1 dylan`: it expired on 2 January 1970 |
| **SSH key** | `sudo cat /home/dylan/.ssh/authorized_keys` | Remove the line or the file |
| **Jobs** | `sudo crontab -l -u dylan` | `sudo crontab -r -u dylan` |
| **Files** | `find /srv -user dylan` | `sudo chown martin FILE` |
| Shared passwords | Who knew them? | Change them |
| Keys and tokens for programs | The list of tokens in each service | Take them back |

You know the first Linux commands from the lab about users in module 3. The new point is the SSH key: a locked password does not stop it, because the key never asks for the password.

And the files: if you delete the account and leave the files, they belong to a number. The next new account may get this number, and with it the files. So hand them over first. Do not delete the account at once. The log still speaks about it, and perhaps you need to find out what it did.

`find` and `chown` work well together:

```
sudo find /srv -user dylan -exec chown martin {} +
```

## Privileged access
Some accounts can do nearly everything: administrators, root, the owner of the cloud account. This is **privileged access**, and it needs more care than the rest.

- **Two accounts.** Paige reads mail with her normal account and uses a second one for administration. A bad mail then meets the small account.
- **Just in time.** Nobody has the big role all day. You ask for it, say why, get it for an hour, and it ends by itself. In this lab: `sudo hidctl lend martin admin 60 "new certificate"`.
- **A second person.** For the most dangerous steps, somebody else must agree.
- **A record.** Who, when, why, and what was done. The log line `role-lent` holds the reason.

**Break glass.** What if the sign-in service itself is broken? For that day there is an **emergency account**, also called break-glass account, like the small hammer behind glass in a bus. Its password lies in a safe. It must work without the normal systems, so it often has fewer checks. That is why every use must raise an alarm, and after every use it gets a new password. A shared secret does not tell you *who* used it. You must find out in another way, for example with the address.

## Accounts without a person
Printers, backups and scripts have accounts as well: **service accounts**. They never go on holiday and never leave, so nobody notices when they are no longer needed. Rules that help:

- Every one has an **owner**, a person who can say what it is for. When the owner leaves, somebody else takes over.
- It can do one job, and cannot sign in to a normal desktop.
- Its secret is changed regularly, or better, it uses short-lived tokens as in the last lab.
- Not used for 90 days? Switch it off, wait whether somebody calls, delete it later.

## Walkthrough
1. `cat hr/people.csv`, and the first comparison from "Compare two lists". Read the dates.
2. `grep user=dylan /var/log/harbour-id/auth.log`
3. `sudo hidctl off` for both. The sign-in comes first, because Dylan is inside right now.
4. `sudo usermod -L -e 1 dylan`: password and account in one line.
5. `sudo rm` for his `authorized_keys`.
6. `sudo crontab -l -u dylan`. Note what it does, for the report.
7. `sudo crontab -r -u dylan`
8. The line with `find` and `chown`.
9. `sudo hidctl add holly "Holly Dean"`. She makes her password herself, with the link that you know from the lab on recovery.
10. `grep breakglass` in the log. The same address stands in other lines, with a name. Speak with this person before you judge.
11. `sudo hidctl role jason staff`, and `new-password` for `breakglass`.
12. `sudo hidctl lend martin admin 60 "new certificate"`
13. `labclock +2h`, then `sudo hidctl show martin`.
14. Switch the forgotten account off, and compare again. A review that finds nothing new is the proof that you are finished.

**Mistakes to avoid**
- Closing only the main account. Ask: which other ways did this person have?
- Switching somebody off who is still here. Read the date.
- Taking only the role back. Jason also knows the emergency password.
- Doing the review once. Put it into the calendar, every three months.

## Further reading
- [NIST SP 800-53, control AC-2, Account Management](https://csrc.nist.gov/projects/cprt/catalog#/cprt/framework/version/SP_800_53_5_2_0/home?element=AC-02)
- [RFC 7644, System for Cross-domain Identity Management: Protocol](https://www.rfc-editor.org/rfc/rfc7644)
- [NCSC: Secure system administration](https://www.ncsc.gov.uk/collection/secure-system-administration)
- [CIS Control 5, Account Management](https://www.cisecurity.org/controls/account-management)
