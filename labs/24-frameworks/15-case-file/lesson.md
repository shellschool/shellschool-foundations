# Case file: the trial week

## What you'll learn
- To bring the tools of this module together in one case
- To follow an attack on a web server from the first request to the theft
- To learn something for your own company from the case of somebody else
- To finish: with a report, a warning and one honest sentence

This is the last lab of the module. There is little new here. This page is a map for the case, and a place to look things up.

The trial week is a story of its own. Do not compare its dates with the interview in the lab before.

## The way through a case
| Step | Tool | From lab |
|---|---|---|
| 1. What happened, and in which order? | Logs, `grep`, times | 2 |
| 2. What exactly did he do? | Mapping Table, ATT&CK | 3, 4 |
| 3. Would we have noticed it? | Two layers, `a and not b` | 5 |
| 4. How do we notice it next time? | Rule Bench | 6 |
| 5. Does it belong to other cases? | Pivot on rare traces | 7 |
| 6. What was missing in the company? | CSF and CIS Controls | 8, 9 |
| 7. Who must know what? | Report, defanging, TLP | 10 |

You may go back at any time. Most investigations do not run in a straight line.

## Reading a web log
A web server writes one line per request: address, time, method, page, status, size.

```
grep ' 404 ' ~/case/web.log | awk '{print $1}' | sort | uniq -c        who asks for pages that do not exist?
grep '192.0.2.10' ~/case/web.log                                       everything from one address
grep POST ~/case/web.log                                               who sent something?
```

- Many **404** in a few seconds: somebody has a list of names and tries them. In the list of ATT&CK this is Wordlist Scanning, T1595.003.
- **POST** to an upload page: something was sent to the server.
- **?c=** or similar behind a page, with a command: a **web shell**. This is a small file on the web server that runs commands for everybody who knows its address. In an address, a space is written as `+` or `%20`.

## Reading the programs
`process.csv` has time, computer, user, parent and command. A web shop runs as a user of its own, here `www-data`. Its programs are started by **php-fpm**, the part that runs PHP.

A web server that starts a shell is always worth a look. But some shops do it for good reasons, for example to make pictures smaller. You need a rule with a narrow exception, as in lab 6.

The user `www-data` normally has no planned jobs. If one appears, somebody has put it there.

## From one server to the next one
A password in a file of the website is a present. Whoever can read the file can go wherever the password fits. For ATT&CK these are two steps: he *finds* the password (Credentials In Files), and he *uses* it, to sign in to the next server (Remote Services: SSH).

And look at the addresses at the end. If the loot goes to the same server from which his program came and gets its orders, it is **Exfiltration Over C2 Channel**, not a storage service.

## Cutting him off
Before anybody cleans: on how many ways can he still come back? List all of them. In this case there are four: the file, the job, the password and the open page. First cut off the connection, then save the evidence, then clean, then repair the cause.

At the cause, several small walls are better than one:

- Who may upload? Only people who are signed in.
- What may be uploaded? Only pictures, checked by their content and not by the name.
- What can run there? In a folder for pictures: nothing.

## Handing over
Write for people who were not there. One page at the front, the table behind it, the addresses defanged. Say what you know, what you conclude, and what you do not know.

Do not name the victim in a warning to others, and do not blame. The next company that needs help must have the courage to call.

## Walkthrough
1. `grep '/backup.zip' ~/case/web.log`: 192.0.2.201.
2. `grep '192.0.2.201' ~/case/web.log`: POST to /upload.php, then /img/logo2.php?c=...
3. T1595.003, T1190, T1505.003.
4. T1087.001, T1105, T1053.003, T1552.001.
5. T1021.004, T1560.001, T1041.
6. Mapping Table: `Make a layer from it`. Coverage Map: open both layers.
7. `a and not b`, if a is larkfield. Name: gaps.
8. 7 gaps. The three others are Cron, SSH and Archive via Utility.
9. `parent is php-fpm`, `program is sh`, but not `command contains /usr/bin/convert`.
10. `grep -l 203.0.113.80 ~/association/*.txt`: Moorfield Crane Hire.
11. Cut off and save. Three walls at the upload. Detect. Draft B.
12. Upload page, logo2.php, stock, 25 hours, 3 of 10, not known.
13. Ask earlier, and write down from the beginning.

## Further reading
- [ATT&CK T1505.003: Web Shell](https://attack.mitre.org/techniques/T1505/003/)
- [NSA and ASD: Detect and prevent web shell malware (PDF)](https://media.defense.gov/2020/Jun/09/2002313081/-1/-1/0/CSI-DETECT-AND-PREVENT-WEB-SHELL-MALWARE-20200422.PDF)
- [OWASP: File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
