# The CIS Controls, put to work

## What you'll learn
- How the 18 controls are ordered, and why
- The three implementation groups
- How to check a measure with real data, and not with a feeling
- To repair accounts, passwords and logs on a server

## A list with an order
The CSF told you *what* should be true. The **CIS Critical Security Controls** tell you *what to do*. They come from the Center for Internet Security, a non-profit organisation. Many experts looked at which attacks really happen, and which measures stop them. The current version is **8.1**, from June 2024. You can download it without paying, after you have left your name.

There are **18 controls**. Each one contains several **safeguards**, single measures with a number such as 5.3. Many of them have a clear limit: every week, 45 days, 90 days. So you can check them.

| Nr | Control | In simple words |
|---|---|---|
| 1 | Inventory and Control of Enterprise Assets | Which devices do we have? |
| 2 | Inventory and Control of Software Assets | Which programs run on them? |
| 3 | Data Protection | Where are our data, who may see them? |
| 4 | Secure Configuration of Enterprise Assets and Software | Safe settings |
| 5, 6 | Account Management, Access Control Management | Who has an account, and what may he do? |
| 7 | Continuous Vulnerability Management | Updates and holes |
| 8 | Audit Log Management | Which logs, and for how long? |
| 9, 10 | Email and Web Browser Protections, Malware Defenses | The usual ways in |
| 11 | Data Recovery | Backups |
| 12, 13 | Network Infrastructure Management, Network Monitoring and Defense | The network |
| 14 | Security Awareness and Skills Training | The people |
| 15, 16 | Service Provider Management, Application Software Security | Suppliers and own programs |
| 17, 18 | Incident Response Management, Penetration Testing | When it happens, and the test |

The first two are lists, and that is no accident. You cannot update a computer of which you do not know.

## Three groups
Nobody can do 153 safeguards at once. So there are three **Implementation Groups**:

| Group | Safeguards | For whom |
|---|---|---|
| **IG1** | 56 | Everybody. Small companies with little knowledge of security. It stops the usual attacks that are aimed at nobody in particular |
| **IG2** | 56 + 74 = 130 | Companies with several departments, own people for it, sensitive data |
| **IG3** | 130 + 23 = 153 | Companies with security experts, whose failure would hurt many people, and which are interesting for very capable attackers |

A larger group always contains the smaller one. CIS calls IG1 *essential cyber hygiene*: like washing your hands.

## Checking with data
"Do you lock old accounts?" Everybody says yes. A list says the truth. `awk` can compare the fields of a CSV file. The heading is line 1, so begin with `NR > 1`:

```
awk -F, 'NR > 1 {n += $4} END {print n}' FILE            add up column 4
awk -F, 'NR > 1 && $4 > 15' FILE                         lines where column 4 is larger than 15
awk -F, 'NR > 1 && $3 < "2026-10-04"' FILE               dates before a day (YYYY-MM-DD can be compared like text)
awk -F, 'NR > 1 && ($4 > 15 || $4 == 0)' FILE | wc -l    two conditions with "or", and count
```

Which programs are not allowed? Compare two sorted lists. `comm -23` shows what is only in the first one:

```
comm -23 <(tail -n +2 ~/audit/programs.csv | cut -d, -f2 | sort -u) ~/audit/allowed.txt
```

Take care with special values. In the list of laptops, 0 minutes does not mean "at once". It means "never".

## Five safeguards at Harbourline
**2.3, unauthorised software.** Remove what is not allowed, or write down an exception. Look at it every month.

**5.3, dormant accounts.** An account that nobody has used for 45 days is locked or deleted. It belongs to somebody who has left, or to a program that does not exist any more. Nobody notices when a stranger uses it.

```
sudo usermod -L dylan        lock: the password does not work any more
sudo passwd -l dylan         does the same
sudo passwd -S dylan         state: L is locked, P has a password
```

(Somebody with an SSH key could still sign in. To close that way as well, set an expiry date: `sudo usermod -e 1 dylan`.)

**5.2, passwords.** At least 14 characters. If there is a second proof, 8 are enough. On Linux, this stands in `/etc/security/pwquality.conf`:

```
sudo sed -i 's/^minlen = .*/minlen = 14/' /etc/security/pwquality.conf
```

It counts for new passwords. Old ones stay until they are changed.

**4.3, screen lock.** After 15 minutes at the latest, on telephones after 2.

**8.10, keeping logs.** At least 90 days. On Linux, **logrotate** moves full log files out of the way and deletes old ones. A file such as `/etc/logrotate.d/portal` says how often (`weekly`) and how many old files stay (`rotate 4`). Four weeks are 28 days. That is too short: many attacks are noticed only after months.

This safeguard belongs to the second group. We do it all the same, because it costs only one number.

## From the check to a plan
A check without a plan makes people sad. So finish with an order: what costs only hours comes first. What belongs to IG1 and costs money or needs a date comes this year. What nobody could look after comes later.

You can also go the other way, and ask for a past attack: which safeguard would have stopped it, and where? CIS publishes tables that connect the safeguards with ATT&CK and with the CSF.

## Walkthrough
1. Keller Ropes IG1, harbour authority IG2, electricity grid IG3.
2. `awk -F, 'NR > 1 {n += $4} END {print n}' ~/audit/controls.csv`: 56.
3. Controls 13, 16 and 18: 3.
4. Board: devices, programs, accounts, logs, backup, telephone list.
5. `comm -23` as above: FreeConvert Toolbar.
6. `awk -F, 'NR > 1 && $3 < "2026-10-04"' ~/audit/accounts.csv | wc -l`: 5.
7. `sudo usermod -L dylan`, `sudo usermod -L summer`.
8. `minlen = 14`.
9. `awk -F, 'NR > 1 && ($4 > 15 || $4 == 0)' ~/audit/laptops.csv | wc -l`: 4.
10. 4 weeks are 28 days.
11. `sudo sed -i 's/rotate 4/rotate 13/' /etc/logrotate.d/portal`: 91 days.
12. 6.4, second proof for remote access.
13. First month: list, lock, updates, telephone numbers. This year: second proof, backups, training. Later: central logs, penetration test.

## Further reading
- [CIS Critical Security Controls](https://www.cisecurity.org/controls)
- [CIS: Implementation Groups](https://www.cisecurity.org/controls/implementation-groups)
- [CIS Controls Navigator: all safeguards, with their connections to other frameworks](https://www.cisecurity.org/controls/cis-controls-navigator)
