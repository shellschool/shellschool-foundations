# Coverage

What each lab teaches, the standards it maps to, and the result of the quality gate. 32 modules, 474 labs, 5981 tasks.

## Quality gate

A module needs 85 or more and no hard fail. The scores were given by the build process (automated tests plus a visual and factual review by Claude). They are not an independent audit. The owner review of every module is still open.

| Category | Weight | Module 1 | Module 2 | Module 3 | Module 4 | Module 5 | Module 6 | Module 7 | Module 8 | Module 9 | Module 10 | Module 11 | Module 12 | Module 13 | Module 14 | Module 15 | Module 16 | Module 17 | Module 18 | Module 19 | Module 20 | Module 21 | Module 22 | Module 23 | Module 24 | Module 25 | Module 26 | Module 27 | Module 28 | Module 29 | Module 30 | Module 31 | Module 32 | Evidence |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Functional completeness | 20 | 19 | 20 | 20 | 20 | 20 | 19 | 19 | 19 | 18 | 18 | 18 | 18 | 18 | 19 | 19 | 18 | 18 | 18 | 18 | 19 | 19 | 19 | 18 | 18 | 19 | 19 | 19 | 18 | 18 | 18 | 18 | 18 | Every lab played from start to finish in Chrome at desktop, laptop, tablet and phone size, with wrong answers first |
| Realism | 20 | 17 | 18 | 18 | 18 | 18 | 19 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 19 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | Invented products on purpose, so tools feel familiar but are not copies |
| Technical accuracy | 20 | 18 | 18 | 17 | 17 | 18 | 19 | 18 | 18 | 18 | 18 | 18 | 19 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | Answers are recomputed by commands in the tests where a command can do it. Wording and mappings still need an expert reader |
| UI and UX | 15 | 14 | 14 | 14 | 14 | 14 | 13 | 14 | 14 | 14 | 13 | 14 | 14 | 13 | 14 | 14 | 13 | 13 | 13 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 13 | 14 | 13 | 14 | 13 | 14 | 13 | Screenshots reviewed at desktop and phone size |
| Learning design | 10 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 10 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | Not yet tried by real beginners |
| Performance and robustness | 10 | 9 | 8 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | No console errors. Tens of thousands of odd command lines without a crash |
| Safety and legal | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | Fictional data, no working malware, no vendor logos |
| **Total** | 100 | 91 | 92 | 92 | 92 | 93 | 93 | 92 | 92 | 91 | 90 | 91 | 92 | 90 | 93 | 92 | 90 | 90 | 90 | 91 | 92 | 92 | 93 | 91 | 91 | 92 | 91 | 92 | 90 | 91 | 90 | 91 | 90 | |

## 1. How computers work

| Lab | Objectives | Standards |
|---|---|---|
| 1. Build and boot a PC | Name the main parts and say what each one does. Read a failed power-on self-test. Explain the boot chain and Secure Boot | T1542, T1091, SP 800-193, SP 800-147 |
| 2. Read raw bytes | Convert between binary decimal hex and text. Read a hex dump. Identify a file by its signature instead of its name | T1036.008, T1204.002, SP 800-86 |
| 3. Step through a CPU | Explain fetch decode and execute. Follow registers flags and the program counter. Explain an integer overflow | CWE-190, CWE-191 |
| 4. The race to feed the CPU | Order registers cache RAM and disks by speed. Explain cache hits and misses. Say why timing can leak secrets | CWE-1420, CWE-208 |
| 5. Memory, addresses and a famous bug | Read variables from raw memory. Translate a virtual address with a page table. Explain and fix a buffer overflow | CWE-121, CWE-120, CWE-242, T1203 |
| 6. Processes and the task manager | Explain what a process is. Follow parents and children. Tell a normal system process from an odd one | T1057, T1547.001, SP 800-61r3 |
| 7. Threads, scheduling and races | Compare scheduling rules. Explain why more cores do not always help. Spot and fix a race condition | CWE-362, CWE-367 |
| 8. Watch a program talk to the kernel | Explain user mode and kernel mode. Record and filter system calls. Spot behaviour that does not fit a program | T1555.003, T1041, SP 800-83 |
| 9. Deleted is not gone | Explain partitions blocks and file systems. Recover a deleted file. Erase data so it stays erased | T1070.004, SP 800-88r2 |
| 10. Case file: the slow laptop | Run a small investigation from start to finish. Remove malware so it does not come back. Write a clear report | T1496, T1036.005, T1547.001, T1204.002, T1059.001, SP 800-61r3 |

## 2. Linux 101

| Lab | Objectives | Standards |
|---|---|---|
| 1. Meet the shell | Run commands and read their output. Find help without leaving the terminal. Use history and tab completion | T1059.004, T1033, T1082 |
| 2. Finding your way around | Move with absolute and relative paths. List files by size and date and hidden status. Know what the main folders are for | T1083, T1564.001 |
| 3. Make, move and remove | Create copy move and delete safely. Use wildcards and braces. Explain links and inodes | T1070.004, T1036.008 |
| 4. Read anything | Pick the right command for the size of the file. Search inside a pager. Compare files and look inside binary ones | T1005, T1027, SP 800-92 |
| 5. Edit files with nano and vim | Edit and save with nano. Use the vim modes without panic. Change many lines at once | T1565.001 |
| 6. Find anything | Search by any property of a file. Search text with patterns. Act on every match | T1083, T1552.001 |
| 7. Pipes and redirection | Explain the three standard streams. Send output and errors where you want. Build pipelines | T1059.004, T1074.001 |
| 8. Cut, sort, sed and awk | Pull columns out of text. Summarise a log in one line. Verify a file with a checksum | T1110, T1132.001, SP 800-92 |
| 9. Users and permissions | Read and set permissions in letters and numbers. Use sudo well. Find dangerous permissions | T1222.002, T1548.001, T1548.003, CWE-732 |
| 10. Processes, jobs and system health | Read ps and top. Stop processes with the right signal. Run jobs in the background. Check disk and memory | T1057, T1496 |
| 11. Your shell and your first scripts | Use variables and the environment. Make settings permanent. Write scripts with arguments, tests and loops | T1059.004, T1574.007, T1546.004 |
| 12. Archives, packages and the network | Create and open archives. Install and inspect packages. Check the network, fetch files and use ssh | T1560.001, T1105, T1021.004, T1016, T1049 |
| 13. Case file: the break-in on web01 | Build a timeline from logs. Find and remove persistence. Report findings with evidence | T1110.001, T1078, T1505.003, T1053.003, T1098.004, T1560.001, T1041, SP 800-61r3, SP 800-86 |

## 3. Linux administration

| Lab | Objectives | Standards |
|---|---|---|
| 1. Services that stay up | Read the state of a service. Find out why a service failed. Control what starts at boot. Write a unit file | T1543.002, T1569.002, SP 800-123 |
| 2. Jobs on a schedule | Read and write cron lines. Debug a job that fails only in cron. Find every place where jobs hide. Use at and systemd timers | T1053.003, T1053.002, T1053.006 |
| 3. Read what the server tells you | Filter the journal by service time and level. Find the reason for an old restart. Send messages to their own file. Rotate logs before they fill the disk | T1685.006, T1685, SP 800-92 |
| 4. People and privileges | Create and remove accounts safely. Find accounts that should not exist. Give exactly the rights that a job needs. Share a folder between people | T1136.001, T1078.003, T1548.003, T1098, SP 800-53 AC-2, SP 800-53 AC-6 |
| 5. SSH, keys and locked doors | Log in with keys and an agent. React to a changed host key. Use a jump host and a tunnel. Harden an SSH server and prove it | T1021.004, T1098.004, T1110, T1552.004, T1572, NISTIR 7966 |
| 6. Packages, updates and trust | Repair package sources. Update safely and hold back what must wait. Find out where a file comes from. Detect a changed program | T1195.002, T1554, T1072, SP 800-40r4, Control 7 |
| 7. Disks that grow | Read the storage of a server. Extend a file system without a break. Create and mount new volumes. Tell a full disk from missing inodes | SP 800-123, Control 3 |
| 8. Network settings and a firewall | Test a connection step by step. Change addresses gateway and DNS for good. See which services listen to the world. Set up a firewall without locking yourself out | T1046, T1686, SP 800-41r1, Control 4, Control 12 |
| 9. Boot, kernel and recovery | Bring a server back from emergency mode. Know the steps from power on to login. Set kernel parameters for good. Block a kernel module | T1547.006, T1542, T1052.001, SP 800-123, Control 4 |
| 10. Why is this server so slow? | Read the load average. Tell apart a lack of CPU memory and disk speed. Give programs less without stopping them. Set limits for a service. Look inside a program that hangs | T1496, T1499, SP 800-92, SP 800-61r3, Control 8 |
| 11. Harden a server | Measure how safe a server is. Remove services and rights that nobody needs. Record changes to important files. Block people who guess passwords. Prove the result | T1548.001, T1110, T1222.002, T1021.004, SP 800-123, SP 800-53r5 CM-7, Control 4, Control 8 |
| 12. Backups that really work | Make an archive and prove that it is complete. Bring back a file from an older version. Keep many versions in little space. Automate a backup. Encrypt a copy and send it away | T1490, T1485, T1486, SP 800-34r1, SP 800-209, Control 11 |
| 13. Case file: a very bad Monday | Find what fills a disk. Free space without breaking a running program. Add and mount a new disk. Set up a backup and test it. Write a short report | SP 800-34, SP 800-40r4, Control 11 |

## 4. Windows 101

| Lab | Objectives | Standards |
|---|---|---|
| 1. First steps in PowerShell | Read the PowerShell prompt and its errors. Find and understand any command without the internet. Use aliases variables and the history. Tell which version of Windows a computer runs | T1059.001, T1082, NICE K0060 |
| 2. Files, folders and what they hide | Work with files and folders in PowerShell. See hidden files and hidden streams. Check a download with a hash and a signature. Search text in many files | T1564.001, T1564.004, T1553.005, T1204.002, CWE-494 |
| 3. Objects and the pipeline | Look inside an object. Filter sort and count with the pipeline. Read and write CSV and JSON. Compare two states of a system | T1059.001, NICE S0195 |
| 4. Processes and impostors | List and sort processes. Read the path the parent and the command line of a process. Tell a real system process from an impostor. End and start programs safely | T1036.005, T1057, T1204.002, SP 800-61 |
| 5. Services, the invisible workers | Start stop and configure services. Find out why a service does not start. Judge a service by its path account and start type. Remove a service cleanly | T1543.003, T1489, T1569.002, T1574.009, CWE-428, SP 800-123 |
| 6. The registry, memory of Windows | Find keys and values with PowerShell and the Registry Editor. Change a setting and keep a backup. Find programs that start by themselves. Read traces of what people did | T1112, T1547.001, T1012, SP 800-86 |
| 7. Users, groups and UAC | Read accounts groups and SIDs. Explain what User Account Control does. Create disable and limit accounts. Set rules for passwords and lockout | T1078.003, T1136.001, T1098, T1548.002, T1110, SP 800-63B, CWE-250 |
| 8. NTFS permissions and shares | Read an access control list. Give and take rights with icacls. Combine share and NTFS permissions. Find a file that everyone can change but the system runs | T1222.001, T1135, T1574, T1039, CWE-276, CWE-732, SP 800-53 AC-6 |
| 9. Event logs, the black box | Search the event logs quickly. Read failed and successful sign-ins. Follow an attack through the Security log. Switch on useful auditing | T1110.001, T1078.003, T1136.001, T1685.005, T1059.001, SP 800-92 |
| 10. Scheduled tasks and other hiding places | Create and check a scheduled task. Know the places where programs start by themselves. Decode an encoded PowerShell command. Remove persistence without losing evidence | T1053.005, T1547.001, T1547.004, T1027, T1059.001, SP 800-61 |
| 11. Network and firewall | Read and test the network settings. Repair a wrong DNS server. Match open ports to programs. Write and check firewall rules | T1557, T1219, T1686, T1049, T1016, SP 800-41 |
| 12. Harden this laptop | Check and repair the virus protection. Explain what an exclusion does. Encrypt a drive and keep the key. Use execution policies for what they are | T1685, T1553.005, T1059.001, T1210, SP 800-123, SP 800-111, CWE-311 |
| 13. The old Command Prompt | Work with files in cmd. Use variables pipes and redirection. Read and write a batch file. Know the classic programs every tester uses | T1059.003, T1087.001, T1057, NICE K0060 |
| 14. Case file: break-in on WS-12 | Rebuild an attack from logs processes and files. Stop an attacker in the right order. Remove every way back in. Write a report that others can use | T1566.001, T1204.002, T1059.001, T1547.001, T1053.005, T1136.001, T1685, T1041, SP 800-61 |

## 5. Bash and PowerShell scripting

| Lab | Objectives | Standards |
|---|---|---|
| 1. Scripts that behave | Run a script in the three usual ways and know the difference. Read exit codes and what they mean. Make a script stop at the first error. Find mistakes before a script runs | T1059.004, NICE K0068, SP 800-53 SI-10 |
| 2. Variables, quotes and expansion | Assign variables and quote them correctly. Explain word splitting and avoid the bug it causes. Use command substitution and integer arithmetic. Trim and rewrite text with parameter expansion. Tell shell variables from environment variables | T1059.004, NICE K0068, SP 800-53 SI-10 |
| 3. Tests and decisions | Use exit codes as true and false. Choose between test and [[ ]] and explain why [[ ]] is safer. Compare strings and numbers and test files. Match patterns and regular expressions and read BASH_REMATCH. Avoid the trap in a && b || c. Dispatch with case | T1059.004, NICE K0068, SP 800-53 SI-10 |
| 4. Loops and reading files | Loop over words. ranges. numbers and files. Loop over file names with spaces safely. Read a file line by line and split it into fields. Avoid the lost variable of a pipe into while. Use break and continue to control a loop | T1059.004, T1018, NICE K0068, SP 800-53 SI-4 |
| 5. Arrays and counting | Create. change and read indexed arrays. Load a file or a command into an array with mapfile. Count per key with an associative array. Pass an array to a function and print a neat table | T1059.004, T1110.001, NICE K0068, SP 800-53 AU-6 |
| 6. Functions and libraries | Define functions and pass them arguments. Keep variables inside a function with local. Use return for success or failure and output for data. Write log and die helpers that use stderr. Share functions between scripts with a library loaded by source | T1059.004, NICE K0068, NICE S0257 |
| 7. Options, errors and cleanup | Show usage and exit with 2 on wrong use. Parse flags and values with getopts. Validate numbers and paths before doing any work. Clean up temporary files with trap on EXIT and INT. Report failures with an ERR trap. Avoid the traps of set -euo pipefail. Write scripts that are safe to run twice | T1059.004, NICE K0068, SP 800-53 SI-10, SP 800-53 AU-11 |
| 8. Case file: the brute-force report | Turn a manual log search into a reusable tool. Count events per address with an associative array. Link a successful login to earlier failures. Write a CSV report and a summary for people. Signal the result with an exit code. Report the incident from the evidence | T1110.001, T1078, T1059.004, SP 800-61r3, SP 800-92, NICE K0068 |
| 9. PowerShell scripts and parameters | Explain the execution policy and its scopes and why it is no security boundary. Run scripts from the current folder from a path with spaces and by dot-sourcing. Give a script typed parameters with defaults switches and mandatory values. Reject bad input and report it with an exit code. Choose between Write-Output Write-Host and Write-Verbose | T1059.001, T1553.005, NICE K0068, SP 800-53 CM-7 |
| 10. PowerShell logic, loops and objects | Compare and filter with the right operator and know when case matters. Decide with if and switch and repeat with every kind of loop. Count with hash tables and build objects in a loop. Sort group and measure objects. Save results as CSV and JSON that others can trust | T1059.001, NICE K0068, SP 800-53 AU-6 |
| 11. Advanced functions and errors | Build an advanced function with typed and checked parameters. Take input from the pipeline with begin process and end. Return objects that other commands can sort and filter. Tell terminating from non-terminating errors and catch them on purpose. Run slow work as a background job | T1059.001, T1046, T1021.006, NICE K0068, SP 800-53 SI-11 |
| 12. Case file: the morning audit | Turn a list of manual checks into one script that others can run. Collect findings as objects and export them. Keep a script running when one check fails and say so. Signal the result with an exit code and run it on a schedule | T1078.003, T1098, T1547.001, T1053.005, T1110, T1685, SP 800-137, SP 800-53 CA-7 |

## 6. Python for security

| Lab | Objectives | Standards |
|---|---|---|
| 1. Your first program | Use the interactive prompt. Write and run a program. Ask the user for something. Read an error message | SP 800-181 |
| 2. Text and numbers | Tell text from numbers and change one into the other. Cut parts out of a text. Clean text that people typed. Print results in a neat form | SP 800-181 |
| 3. Decisions and loops | Let a program choose with if and elif and else. Repeat with for and while. Leave a loop at the right moment. Find mistakes in conditions | SP 800-181, CWE-835, CWE-307 |
| 4. Lists, dictionaries and sets | Keep many values in a list and sort them. Look things up in a dictionary. Count with a dictionary. Compare two states with sets | SP 800-181, CIS Control 1, CIS Control 4 |
| 5. Functions | Write functions that take arguments and return a result. Use default values and named arguments. Understand which names a function can see. Make a file that is both a tool and a module | SP 800-181, SP 800-218 |
| 6. Files and paths | Read and write text files. Walk through folders with pathlib. Deal with missing files and strange encodings. Find and close a path traversal hole | SP 800-181, CWE-22, A01:2021 |
| 7. Errors and debugging | Read a traceback with several functions. Catch exactly the errors that you expect. Raise errors of your own. Use the debugger and the logging module | SP 800-181, SP 800-218, CWE-209, CWE-390 |
| 8. Modules and environments | Find and use modules of the standard library. Make a package of your own. Work in a virtual environment. Install packages with fixed versions and check their names | T1195.001, SP 800-218, CWE-338, CWE-1357 |
| 9. Regular expressions | Read and write patterns. Take parts out of a line with groups. Replace text safely. Avoid patterns that match too much or never finish | SP 800-92, CWE-1333, CWE-777 |
| 10. JSON, CSV and logs | Read and write JSON. Read and write CSV without breaking it. Count events in structured logs. Calculate with times | T1070, SP 800-92, CWE-1236 |
| 11. Bytes and hashes | Change between text and bytes and hex and Base64. Recognise files by their first bytes. Find changed files with checksums. Store passwords with salt and a slow function | T1036.008, T1027, T1110.002, SP 800-63B, FIPS 180-4, CWE-261, CWE-759, CWE-916 |
| 12. Sockets: talk to a server | Connect to a TCP port and exchange bytes. Tell open and closed and silent ports apart. Keep a tool inside its scope. Ask many computers at the same time | T1046, SP 800-115 |
| 13. Web requests | Send requests and read answers. Use an API with a token. Log in and keep a session. Handle everything that can go wrong on the way | SP 800-115, CWE-798, CWE-693, A05:2021, A07:2021 |
| 14. Command-line tools | Read options and arguments with argparse. Work in pipes and with exit codes. Write output for people and for programs. Start other programs safely | T1059.004, SP 800-218, CWE-78, A03:2021 |
| 15. Tests and safe code | Run and write unit tests. Write code against tests that exist already. Build a small class. Find and replace dangerous code | SP 800-218, CWE-95, CWE-617, CWE-502, A03:2021, A08:2021 |
| 16. Case file: the night visitor | Check evidence before you use it. Follow an intruder through several logs. Read a hidden setting without running the file. Find regular connections in network data. Write a report that others can act on | T1110.001, T1078, T1105, T1027, T1071.001, T1041, SP 800-61r3, SP 800-86, SP 800-92 |

## 7. Virtualisation and cloud

| Lab | Objectives | Standards |
|---|---|---|
| 1. A computer inside a computer | Say what a hypervisor does and tell the two types apart. See a virtual machine from the host and from the guest. Build a machine and install a system. Share memory and disk between machines | SP 800-125, SP 800-125A Rev. 1, Control 1 |
| 2. Snapshots and a safe test lab | Take a snapshot and return to it. Say why a snapshot is no backup. Close the bridges between guest and host. Watch what an unknown program does. Clone a machine and give the copy its own identity | T1497, T1546.004, T1486, SP 800-125, SP 800-83 Rev. 1 |
| 3. Virtual cables | Tell the network modes apart. Open one port of a machine behind NAT. Build a network that only two machines share. Find two cards with the same address. Isolate a suspicious machine | T1046, T1021, SP 800-125B, Control 12 |
| 4. What a container really is | Say how a container differs from a virtual machine. See the processes of a container from both sides. Build a namespace by hand. Limit memory and recognise what happens. Explain where the changes of a container go | SP 800-190, T1610 |
| 5. The life of a container | Run a service in the background and reach it. Read the logs of a container. Explain exit codes. Choose a restart policy and limits. Clean up safely | SP 800-190, Control 4 |
| 6. Images, tags and registries | Read the full name of an image. Compare images by size and layers. Publish an image in a registry. Pin a version by its digest. Clean up unused images | SP 800-190, T1525, T1552.001, Control 2 |
| 7. Write a Dockerfile | Write a Dockerfile for a small web program. Order the steps so that the cache helps. Keep secrets and rubbish out of the image. Run the program as a normal user. Build in one stage and ship in another | SP 800-190, CWE-250, CWE-798, T1552.001 |
| 8. Data that must stay | Keep the data of a database in a volume. Give a container files of the host. Give only the rights that are needed. Back up a volume | SP 800-190, SP 800-34 Rev. 1, Control 11 |
| 9. Containers that talk | Say why names do not work on the default bridge. Make a network and join containers to it. Publish a port for one address only. Cut a network off from the outside. Debug from inside a network | SP 800-190, T1046, T1133, Control 12 |
| 10. One file, many containers | Read and write a compose file. Let services find each other. Keep a password out of the file. Start things in the right order with a health check. Read the errors of compose and repair a file | SP 800-190, CWE-798, Control 4 |
| 11. Audit the containers | Say why a container is a thin wall. Find privileged containers and dangerous mounts. Read the rights of a process from its capabilities. Scan an image for known holes and forgotten secrets. Start a container with as few rights as possible | SP 800-190, CWE-250, CWE-798, CWE-1104, T1611, T1552.001, Control 4, Control 7 |
| 12. Somebody else's computer | Say what you rent in a cloud and what stays your own job. Find your way in a cloud console. Work with the command line of a provider. Tell regions and zones apart. Read what things cost | SP 800-145, SP 800-210, Control 1, Control 15 |
| 13. A server in the cloud | Launch a server that sets itself up. Write firewall rules for the right people only. Log in with a key. Tell a closed door from a missing program. Say what is lost when a server is stopped or terminated | SP 800-210, T1133, T1552.005, Control 4, Control 12 |
| 14. Buckets, users and policies | Use a bucket from the console and the command line. Share a file without making it public. Publish only what is meant for the public. Read and write a policy in JSON. Give people and servers as few rights as possible | SP 800-162, SP 800-210, CWE-732, CWE-284, T1530, T1078.004, Control 3, Control 6 |
| 15. The account is not alone | Read the signs of a stolen access key. Follow a stranger through the audit log. Throw them out in the right order. Find and repair the usual mistakes in a cloud account. Set up alarms for the next time | SP 800-61, SP 800-210, T1078.004, T1098.001, T1136.003, T1496, T1530, T1685.002, CWE-798, CWE-732, Control 5, Control 6, Control 8 |
| 16. Case file: the open door | Find a container that does not belong there. Save evidence before you clean up. Follow a stolen key into the cloud. Look at a strange program in an isolated machine. Repair the cause, and write a short report | SP 800-61, SP 800-190, T1610, T1611, T1552.001, T1078.004, T1530, Control 8, Control 17 |

## 8. Networking fundamentals

| Lab | Objectives | Standards |
|---|---|---|
| 1. What is a network? | Name the parts of a small network. Watch a packet travel from device to device. Tell a LAN from a WAN. Explain what a client and a server are | NICE K0001, Control 12 |
| 2. Cables, Wi-Fi and hardware | Find a bad cable with a tester and from the command line. Choose the right cable for a distance and a speed. Read signal strength and channels of a Wi-Fi network. Name the boxes in a network cabinet | NICE K0050, Control 12 |
| 3. Build a network | Connect devices to a switch. Set addresses by hand and with DHCP. Recognise two devices with the same address. Explain what happens when switches form a loop | NICE K0001, Control 1, Control 12 |
| 4. MAC addresses and switches | Read a MAC address and find its maker. Explain how a switch learns. Use the command line of a switch. Protect unused and public ports | T1200, SP 800-53 AC-4, Control 12, Control 13 |
| 5. Layers and packets | Name the layers and what each one does. Record traffic and read it in a packet analyser. Use display filters. Explain which addresses change on the way | T1040, SP 800-86, NICE K0221 |
| 6. IPv4 addresses and binary | Convert numbers between decimal and binary. Read an IPv4 address as 32 bits. Tell private from public addresses. Recognise special addresses. Read the NAT table of a router | NICE K0221, Control 12 |
| 7. Masks and CIDR | Read a prefix and write it as a mask. Decide if two addresses are in the same network. Find network address and broadcast. Recognise the faults that a wrong mask causes | NICE K0221, Control 12 |
| 8. Subnetting in practice | Cut a network into equal and unequal parts. Find network and broadcast without a calculator. Plan networks of the right size. Bring a plan onto a router | SP 800-41r1, NICE K0221, Control 12 |
| 9. ARP, from IP to MAC | Explain how ARP finds a MAC address. Read the ARP cache on Linux and Windows. Recognise ARP spoofing. Protect a network against it | T1557.002, SP 800-53 SC-7, Control 12, Control 13 |
| 10. Routers and the way between networks | Read a routing table on Linux and on a router. Set up the interfaces of a router. Write static routes and a default route. Explain why the way back matters | SP 800-53 SC-7, NICE K0221, Control 12 |
| 11. ICMP, ping and traceroute | Read ping and traceroute output on Linux and Windows. Explain types, codes and the TTL. Tell apart: no answer, unreachable and refused. Find and repair an MTU fault | T1018, T1095, SP 800-41, SP 800-53 SC-7, Control 12, Control 13 |
| 12. IPv6 without fear | Read, shorten and classify IPv6 addresses. Explain how a computer gets its address by itself. Switch IPv6 on at a router, and test it. Find and stop a false router | T1557, SP 800-119, SP 800-53 SC-7, Control 12, Control 13 |
| 13. VLANs, many networks on one switch | Explain why networks are separated. Create VLANs and assign ports. Connect switches with a trunk, and read a tag. Let a router connect VLANs | SP 800-53 SC-7, SP 800-53 AC-4, Control 12, Control 13 |
| 14. Wi-Fi security | Compare WEP WPA2 WPA3 and open networks. Set up an access point securely. Separate guests from the office and from each other. Recognise a false access point | T1557.004, T1040, T1110.002, SP 800-153, SP 800-53 AC-18, Control 12 |
| 15. Finding network faults | Search for a fault layer by layer. Read the exact error message. Find faults at ports VLANs masks gateways DNS and services. Tell your own fault from a fault of the provider | SP 800-61, NICE T0081, Control 12, Control 17 |
| 16. Case file: the quiet box | Read a recording as evidence. Follow an unknown device from a MAC address to a socket. Stop it without destroying evidence. Write a short report | T1200, T1018, T1048.003, SP 800-61, SP 800-86, Control 1, Control 13, Control 17 |

## 9. TCP, UDP and ports

| Lab | Objectives | Standards |
|---|---|---|
| 1. What is a port? | Explain what a port is and why it exists. Know the three ranges and the most important numbers. Look up a port on Linux. Tell a number apart from the program behind it | SP 800-123, Control 4 |
| 2. Sockets: who talks to whom | Name the five parts that identify a connection. Read the output of ss and netstat. Tell a listening socket from a connected one. Explain why one port serves thousands of clients | T1049, SP 800-115, Control 13 |
| 3. UDP, send and forget | Read a UDP header field by field. Decide when UDP is the better choice. Test a UDP port without being fooled. Explain amplification attacks and close the services behind them | T1498.002, SP 800-189, Control 4, Control 12 |
| 4. The three-way handshake | Recognise the three segments of the handshake. Tell apart: accepted, refused and no answer. Read TCP flags in the Packet Viewer and in tcpdump. Filter a recording for new connections | SP 800-94, Control 8, Control 13 |
| 5. The TCP header and its numbers | Name the fields of the TCP header. Calculate sequence and acknowledgment numbers. Explain MSS and options. Read a header by hand | T1557, T1565.002, SP 800-94, CWE-330, Control 13 |
| 6. Goodbye: how connections end | Follow the orderly end of a connection. Tell FIN and RST apart. Read the TCP states in ss. Find and repair a connection leak | T1499.002, SP 800-123, CWE-772, Control 13 |
| 7. Lost packets and second tries | Explain how TCP finds out about a loss. Tell apart: fast retransmission and timeout. Find retransmissions in a recording and on a live system. Prove a repair with numbers | SP 800-94, Control 8, Control 12 |
| 8. How fast may I send? | Read and calculate the receive window. Recognise a receiver that is too slow. Explain slow start and the congestion window. Find a wrong limit in the settings of Linux | SP 800-123, Control 12 |
| 9. Who may knock? Listening services | Read which address a service listens on. Compare the view from inside and from outside. Change the listen address of Redis and PostgreSQL. Find the owner of an unknown port | T1190, T1046, SP 800-123, SP 800-53 CM-7, Control 4, CWE-1327, CWE-306 |
| 10. nc, the bare connection | Use nc as client and as listener. Read banners and judge what they give away. Speak a text protocol by hand. Test a firewall rule before the service exists. Recognise an unwanted listener | T1046, T1095, T1105, SP 800-115, Control 4, Control 13 |
| 11. Port scans from both sides | Explain open, closed and filtered. Use nmap for hosts ports and versions. Recognise a scan in logs and in a recording. Make a server smaller with a firewall | T1046, T1595.001, T1018, SP 800-115, Control 1, Control 4, Control 13 |
| 12. Overload: SYN floods and full queues | Explain half-open connections and the two queues. Recognise a SYN flood with ss and nstat. Switch on SYN cookies for good. Handle a single client that occupies all places | T1499.001, T1499.002, T1498.001, SP 800-61, SP 800-53 SC-5, CWE-400, CWE-770, Control 12, Control 17 |
| 13. QUIC: why UDP is back | Count the round trips before the first byte. Explain why QUIC uses UDP and what it adds. Say what somebody on the way can read, and what not. Follow a connection that changes its address. Decide about UDP 443 in a firewall | SP 800-52, SP 800-53 SC-7, Control 13 |
| 14. Case file: the helpful port | Read a port scan and a theft in one recording. Follow a port to a program and to a person. Save evidence, then close the door completely. Write a short report | T1595.001, T1046, SP 800-61, SP 800-86, Control 4, Control 13, Control 17 |

## 10. DNS, DHCP, NAT and routing

| Lab | Objectives | Standards |
|---|---|---|
| 1. Names, the tree, and dig | Explain why names exist. Read a name from right to left. Read every line that dig prints. Tell apart the four most common status words | SP 800-81, NICE K0332, Control 4 |
| 2. Following a lookup | Name the four roles in a lookup. Follow referrals by hand. Read dig +trace. Explain what a resolver remembers and why that helps when servers fail | SP 800-81, NICE K0332, Control 12 |
| 3. Types of records | Ask for each important type of record. Read priorities and numbers inside records. Write down the public records of a domain. Know what records give away | T1590.002, T1596.001, SP 800-81, Control 1 |
| 4. TTL and caches | Explain what a TTL does. Tell a cached answer from a fresh one. Repair a wrong answer in the cache. Plan the move of a server with the TTL | SP 800-81, NICE T0129, Control 12 |
| 5. Running a zone | Read and write a zone file. Check a zone before it is loaded. Explain primary and secondary servers and the serial number. Close zone transfers for strangers | T1590.002, CWE-200, SP 800-81, Control 4 |
| 6. Names on your own computer | Name the places a program looks for a name. Repair a wrong entry in the hosts file. Set the search domain. Read and empty the DNS cache of Linux and Windows | T1565.001, SP 800-81, NICE T0129, Control 4 |
| 7. Attacks on names | Recognise a forged DNS answer in a recording. Find a DNS tunnel in the log of a name server. Block a domain and direct DNS traffic. Find and remove dangling records | T1557, T1071.004, T1048, T1584.001, SP 800-81, SP 800-61, Control 8, Control 9, CWE-350 |
| 8. SPF, DKIM and DMARC | Read the headers of a forged message. Write an SPF record and test it. Publish a DKIM key. Introduce DMARC step by step | T1566, T1684.001, SP 800-177, SP 800-81, Control 9 |
| 9. Signed and private DNS | Explain what DNSSEC proves and what it does not. Follow the chain from the root to a domain. Switch on validation and read its errors. Compare plain DNS with DNS over TLS and HTTPS | T1557, T1040, SP 800-81, Control 4, Control 9, CWE-345 |
| 10. DHCP in depth | Name the four messages and the most important options. Set up a pool with exclusions and a reservation. Serve a second network with a relay. Find a rogue DHCP server and stop it | T1557.003, SP 800-53 SC-7, Control 1, Control 12 |
| 11. NAT in depth | Set up source NAT with an access list. Read the translation table. Forward a port to a server inside. Explain the limits of NAT as protection | T1133, SP 800-41, SP 800-53 SC-7, Control 12 |
| 12. Routing in depth | Predict which route a packet takes. Use metric and distance. Build a backup route. Recognise asymmetric ways and loops | SP 800-53 CP-8, NICE K0221, Control 12 |
| 13. OSPF, BGP and hijacks | Explain why networks need routing protocols. Read OSPF neighbours and costs. Read an AS path. Recognise a hijack and explain how RPKI stops it | T1557, T1583, SP 800-189, Control 12 |
| 14. Case file: the silent harbour | Search for faults in a fixed order. Tell apart faults of DHCP DNS NAT and routing. Compare a running configuration with a backup. Find out from where changes were made | T1565.001, T1584.002, T1078, SP 800-61, Control 12, Control 17 |

## 11. Common protocols

| Lab | Objectives | Standards |
|---|---|---|
| 1. FTP: two connections and a password | Use an FTP server with the usual client and by hand. Tell the control connection from the data connection. Explain active and passive mode. Show what a stranger can read. Close anonymous access and prove it | T1040, T1078, T1105, CWE-319, SP 800-52, Control 3, Control 4 |
| 2. SFTP and FTPS, files in a closed envelope | Tell SFTP and FTPS apart. Move files with sftp and scp. Demand TLS on an FTP server and test it. Give a partner SFTP without a shell. Retire an old service without locking people out | T1040, T1048, CWE-319, SP 800-52, NISTIR 7966, Control 3, Control 4 |
| 3. Telnet: a warning from 1969 | Find Telnet in a network. Read a Telnet session in a recording. Explain the options at the beginning. Replace Telnet by SSH without locking anybody out. Isolate a device that cannot be changed. Use telnet as a test tool | T1021, T1040, T1078.001, CWE-319, CWE-1392, SP 800-82, Control 4, Control 12 |
| 4. SSH: who is at the other end? | Explain what a host key proves. Compare a fingerprint before the first login. Read the key exchange in a recording. Handle a changed host key correctly. Recognise a wrong computer before you type a password | T1557, T1021.004, CWE-322, NISTIR 7966, Control 3, Control 6 |
| 5. SSH: keys, short names and tunnels | Log in with a key pair. Judge and clean an authorized_keys file. Write a client configuration with a jump host. Explain port forwarding and who can use it. Switch off passwords without locking yourself out | T1098.004, T1572, T1110, CWE-308, NISTIR 7966, Control 5, Control 6 |
| 6. SMTP: how a mail travels | Speak SMTP by hand. Tell the envelope from the letter. Read Received lines and the mail log. Protect logins and transport with TLS. Find and close an open relay | T1040, T1534, T1566, CWE-319, CWE-290, SP 800-45, SP 800-177, Control 9 |
| 7. SPF, DKIM and DMARC: is this sender real? | Read an Authentication-Results header. Explain alignment. Say why forwarded mail can break SPF. Let a server refuse forged mail. Sign outgoing mail. Name the limits of all three | T1566, T1684.002, T1684.001, CWE-290, SP 800-177, Control 9 |
| 8. IMAP and POP3: reading the mailbox | Explain the difference between IMAP and POP3. Read a mailbox by hand in both protocols. Use openssl to talk to an encrypted service. Refuse logins without TLS. Find a guessed password in the mail log | T1040, T1110.003, T1114.002, CWE-319, CWE-307, SP 800-45, Control 4, Control 9 |
| 9. SMB: folders for the whole office | List and use shares from Linux and from Windows. Tell share rights from file rights. Say what a stranger can read on the way. Switch off guests and SMB1. Demand signing and encryption | T1021.002, T1135, T1039, T1557.001, CWE-732, CWE-306, SP 800-123, Control 3, Control 4 |
| 10. NFS: the server believes your number | Mount an NFS folder and unmount it. Explain how AUTH_SYS trusts user numbers. Read /etc/exports including the space trap. Limit exports by address and rights. Say when Kerberos is needed | T1135, T1039, CWE-290, CWE-732, SP 800-123, Control 3, Control 4 |
| 11. SNMP: every device tells its story | Query a device with snmpget and snmpwalk. Read OIDs and MIB names. Show that versions 1 and 2c send the password openly. Remove default communities and write access. Set up a user for SNMPv3 | T1602.001, T1046, CWE-1392, CWE-319, SP 800-115, Control 4, Control 12 |
| 12. LDAP: the address book that opens doors | Read a directory tree and its names. Search with ldapsearch and filters. Tell anonymous and authenticated binds apart. Protect logins with StartTLS or LDAPS. Limit what strangers may read | T1087.002, T1069.002, T1040, T1552, CWE-319, CWE-306, SP 800-63B, Control 5, Control 6 |
| 13. RDP and VNC: a desktop from far away | Use RDP and VNC with a viewer. Read the warning about a certificate. Explain Network Level Authentication. Limit remote desktops by group and by firewall. Protect VNC with an SSH tunnel | T1021.001, T1021.005, T1110, T1133, CWE-306, CWE-319, SP 800-46, Control 4, Control 12 |
| 14. NTP and syslog: the right time, in one place | Read the state of a clock with chronyc. Set up several time servers. Send and receive log messages over the network. Compare UDP TCP and TLS for logs. Put events of several computers into one order | T1685.005, T1685.006, T1070.006, CWE-778, CWE-223, SP 800-92, Control 8 |
| 15. Choosing the safe version | Name the safe version of each protocol and its port. Test TLS with openssl for any service. Read the three classic certificate errors. Recognise a downgrade. Close or limit what has no safe version | T1040, T1557, T1689, CWE-319, CWE-295, CWE-757, SP 800-52, SP 800-123, Control 3, Control 4, Control 12 |
| 16. Case file: Invoice 4518 | Connect traces of several protocols. Build a timeline from logs and a recording. Find what an intruder left behind. Close every door in the right order. Write a short report | T1110.003, T1078, T1114.002, T1021.004, T1135, T1098.004, T1566, CWE-306, CWE-287, SP 800-61, SP 800-92, Control 8, Control 17 |

## 12. Packet analysis

| Lab | Objectives | Standards |
|---|---|---|
| 1. Where to listen, and when you may | Say what a computer can record at its own network card. Set up a mirror port on a switch and remove it again. Choose the place that fits the question. Know which permission and which care a recording needs | T1040, SP 800-86, SP 800-94, Control 13 |
| 2. The first recording with tcpdump | Choose the right network card and stop a recording. Read a line of tcpdump. Show names or numbers, more or less detail. Read the content of a packet as text and as hexadecimal | T1040, SP 800-86 |
| 3. Capture filters: record only what you need | Filter by host, network, port and direction. Combine conditions with and, or, not and brackets. Find connection attempts, refusals and unanswered pings. Look for bytes at a fixed place | T1040, SP 800-86, SP 800-94 |
| 4. Files: save, cut, split and protect | Write recordings to files and read them again. Record for a long time without filling the disk. Cut, split and merge recordings. Keep a recording as evidence | SP 800-86, T1040, Control 3 |
| 5. The Packet Viewer, a full tour | Know every part of the window and what it is for. Choose columns, times and colours that fit the question. Find, mark and comment packets. Keep your settings in a profile | SP 800-86, T0212 |
| 6. Display filters: ask the recording | Filter by protocol, field and value. Combine conditions, and use in, contains and matches. Avoid the traps with not and with flags. Build filters by clicking and keep the good ones | SP 800-86, T0212 |
| 7. Statistics: from thousands of packets to one answer | Get an overview of an unknown recording. Find the largest conversation and its direction. Draw a graph over time and compare two lines in it. Use Expert Information, HTTP and DNS statistics | SP 800-86, SP 800-94, Control 13 |
| 8. Follow a stream, take out the files | Follow a TCP conversation and read each side on its own. Export files from HTTP and FTP. Check exported files with a hash. Recognise passwords and attachments in plain protocols, and say what protects them | T1040, T1552, SP 800-86, CWE-319, A02:2021 |
| 9. Encrypted, and still telling: reading TLS | Say what stays visible in TLS 1.2 and 1.3. Find names, versions and certificates in a recording. Compare programs by their JA4 fingerprint. Open your own connections with a key log | T1071.001, T1573.002, SP 800-52, Control 13 |
| 10. The network is slow. Is it? | Tell the time of the network from the time of the server. Read retransmissions, zero windows and missing DNS answers. Calculate what a window allows over a long way. Give the fault to the right team with proof | SP 800-86, Control 12, Control 13 |
| 11. Somebody tries every door: scans and password guessing | Recognise an ARP sweep and a port scan by their pattern. Read from the answers what the scanner has learned. Tell a typing mistake, spraying and brute force apart. Find the one login that worked. and save the evidence | T1018, T1046, T1110.003, T1110.001, T1200, SP 800-61, SP 800-115, Control 1, Control 6, Control 13 |
| 12. A heartbeat in the traffic: beacons and DNS tunnels | Find a beacon by its rhythm and by its fingerprint. Tell it from clocks, cameras and weather widgets. Recognise and decode data inside DNS names. Build a filter that finds the program next time | T1071.001, T1071.004, T1573, T1048, T1132.001, SP 800-61, Control 9, Control 13 |
| 13. One hour at night: from computer to computer, and out | Find data that leaves the network and tell it from a backup. Read SMB: shares, accounts, files and errors. Follow an intruder from computer to computer. Write a timeline that others can use | T1021.002, T1110, T1039, T1567, T1570, SP 800-61, SP 800-86, Control 3, Control 5, Control 12, Control 13 |
| 14. Many files, one question: tshark in the shell | Turn packets into columns with -T fields. Ask the same question of many files with a loop. Make statistics and tables for others. Cut out the packets that matter | SP 800-86, SP 800-92, Control 8, Control 13 |
| 15. One line per connection: Zeek logs | Turn a recording into logs with Zeek. Read conn.log: service, duration, bytes and state. Follow one connection through several logs with its uid. Find odd things: long connections, wrong ports, false file types | T1571, T1572, T1036.008, SP 800-92, SP 800-94, Control 8, Control 13 |
| 16. Forty seconds of air: Wi-Fi frames | Say what monitor mode shows and a normal recording does not. Read beacons, probe requests and the way into a network. Find a false access point and forged goodbye frames. Explain what WPA2, WPA3 and protected management frames do | T1557.004, T1040, T1499, SP 800-153, SP 800-97, Control 12, Control 13 |
| 17. Case 0063: the paid invoice | Work on a case without step-by-step help. Prove where a letter was written and how the password was lost. Tell people who are affected from people who are not. Save the evidence, and write a report for people who read no packets | T1566.002, T1078, T1114.002, T1656, SP 800-61, SP 800-86, Control 6, Control 9, Control 17 |

## 13. Firewalls, VPNs and proxies

| Lab | Objectives | Standards |
|---|---|---|
| 1. The devices of a network | Name the devices of a company network and their jobs. Cable a small office. Say on which layer each device works. Place an intrusion detection system. Choose the right device for a task | SP 800-41, SP 800-94, Control 12, Control 13, M1030, M1031, M1037, T1190 |
| 2. Zones and rules | Divide a network into zones. Explain what a DMZ is good for. Write rules that allow only what is needed. Find shadowed rules. Read in the log what the default has forbidden | SP 800-41, SP 800-207, Control 4, Control 12, Control 13, M1030, M1037, T1021 |
| 3. iptables: rules by hand | Explain tables. Name the chains and the way of a packet. Write rules with matches and targets. Set a default policy without cutting yourself off. Log what is dropped. Save the rules | SP 800-41, Control 4, Control 13, M1037 |
| 4. nftables: the successor | Read the language of nft. Translate rules from iptables. Build tables and chains with a hook and a priority. Use sets and maps instead of long lists of rules. Check and load a file as one transaction | SP 800-41, Control 4, Control 13, M1037 |
| 5. ufw and firewalld on real servers | Switch on a firewall over SSH without losing the connection. Write, order and delete rules with ufw. Read the log of blocked packets. Put network cards into zones with firewalld. Tell running settings from permanent ones | Control 4, SP 800-41, SP 800-123, M1037, T1021.004 |
| 6. Windows Defender Firewall | Explain the three profiles. Find risky rules with PowerShell. Write rules for ports. programs and addresses. Explain why a block rule always wins. Read the firewall log. Save all rules in a file | SP 800-41, Control 4, Control 13, M1037, M1035, T1021.001, T1021.002, T1562.004, T1046 |
| 7. The memory of a firewall | Show why rules without memory are not enough. Read an entry of the connection table. End a connection that is already known. Explain NEW ESTABLISHED RELATED and INVALID. Set limits and timeouts, and recognise a full table | T1205, T1498, M1037, SP 800-41, Control 13 |
| 8. NAT and port forwarding | Choose between MASQUERADE SNAT and DNAT. Say which rule sees which address and port. Forward a port and allow it in the filter. Reach a server inside by its public address. Prove that NAT is not a firewall | T1190, T1133, M1035, SP 800-41, Control 13 |
| 9. A next-generation firewall | Read the dashboard and the traffic log. Allow applications instead of ports. Write rules for people and groups. Decrypt TLS with exceptions for private pages. Use security profiles and read the threat log | SP 800-41, SP 800-207, SP 800-52, Control 9, Control 10, Control 13, M1020, M1021, M1031, M1037, T1048, T1071, T1571 |
| 10. Reading firewall logs | Read every field of a log line. Count, sort and compare with a few commands. Tell scans, sweeps and beacons from noise. Find out which device blocks a connection. Decide what is worth a line in the log | SP 800-92, SP 800-41, T1046, T1595.001, T1071, T1571, Control 8 |
| 11. VPN ideas and WireGuard | Explain what a VPN protects and what not. Make a pair of keys and exchange the public halves. Build a tunnel with wg-quick. Read wg show and find the usual mistakes. Choose between split tunnel and full tunnel. Limit what a VPN user may reach and take access away | SP 800-77, SP 800-46, SP 800-41, Control 12, Control 6, T1133, T1572, T1040, M1035, M1037 |
| 12. IPsec and remote access | Explain the two phases of IPsec. Read the log of an IKE exchange and name the mistake. Build a tunnel between two sites. Exempt a tunnel from NAT. Secure a remote access portal with a second factor. Recognise stolen passwords and tired users | SP 800-77, SP 800-46, SP 800-63B, Control 6, Control 12, T1133, T1078, T1621, M1032, M1036 |
| 13. Forward proxies | Explain what a forward proxy sees with http and with https. Write access rules for Squid and test them. Ask for user names. Block categories without holes. Make sure that nobody goes around the proxy. Read access.log | SP 800-41, SP 800-44, Control 9, Control 13, T1071.001, T1090, T1572, T1048, M1021, M1031 |
| 14. Reverse proxies and load balancers | Share requests among servers and take ill ones out. Pass on the address of the visitor without believing him. End TLS at the front door. Keep a visitor on one server. Block paths patterns and floods. Take a server out for maintenance | RFC 7239, RFC 9110, RFC 6585, CWE-348, CWE-770, SP 800-44, SP 800-41, T1190, T1595.002, T1499, M1050, M1037 |
| 15. IDS and IPS | Explain the difference between IDS and IPS. Read fast.log and eve.json. Write rules for web and dns traffic. Tune a noisy rule. Choose a good place for a sensor. Block attacks and decide what happens when the system fails | SP 800-94, SP 800-61, Control 13, Control 8, T1190, T1110, T1595, T1071.004, M1031 |
| 16. Case file: one line too much | Compare the running rules with what was approved. Follow an attacker through firewall and sign-in logs. Contain an incident without stopping the company. Find what an attacker has left behind. Write a short report | SP 800-61, SP 800-41, SP 800-128, Control 4, Control 8, Control 13, Control 17, T1190, T1021.004, T1078, T1133, T1041, T1562.004, CWE-284 |

## 14. HTTP in depth

| Lab | Objectives | Standards |
|---|---|---|
| 1. What happens when you open a page | Say what a browser does between Enter and the finished page. Read the list of requests and the waterfall. Find missing and heavy files. Tell the HTML of the server from the page in the browser | SP 800-44v2, RFC 9110 |
| 2. URLs, piece by piece | Name every part of a URL. Encode and decode special characters. Resolve relative links like a browser. See who really owns an address | T1566.002, T1036, RFC 3986, CWE-172 |
| 3. The request, letter by letter | Write a correct HTTP/1.1 request without a browser. Say what the request line and the headers do. Explain why one address can hold many sites. Understand how a server finds the end of a message | RFC 9112, RFC 9110, CWE-444 |
| 4. Methods, the verbs of the web | Choose the right method for a job. Explain safe and idempotent. Create, change and delete data with curl. Say why a link must never delete anything | RFC 9110, RFC 5789, CWE-650 |
| 5. Responses and status codes | Say what the five classes of status codes mean. Tell 401 from 403 and 404 from 410. Decide whether the client or the server has to act. Find the cause of a 500 in the log | RFC 9110, RFC 6585, CWE-209 |
| 6. Headers, the small print | Read and write headers with curl. Ask for a language and a format. Explain why no header from a client can be trusted. Repair a proxy that passes a forged address on | RFC 9110, RFC 7239, CWE-348, CWE-290, CWE-497 |
| 7. Bodies: forms, JSON and uploads | Send a form and JSON and a file with curl. Read a multipart body. Explain 413, 415 and 422. Find a wrong character set | RFC 9110, RFC 7578, RFC 8259, CWE-434, CWE-20 |
| 8. Caching: copies that make trouble | Say how long a copy may live and why. Use ETag and 304. Explain the difference between a private and a shared cache. Repair a server that lets private pages be stored | RFC 9111, RFC 9110, CWE-524, CWE-525 |
| 9. Redirects: please go over there | Follow a chain of redirects step by step. Choose between 301 302 303 307 and 308. Find the cause of a redirect loop. Close an open redirect | RFC 9110, CWE-601 |
| 10. Big files: pieces and compression | Load a part of a file. Continue a broken download. Check a file with its checksum. Explain compression and chunked transfer | RFC 9110, RFC 9112, RFC 1952, CWE-409, CWE-354 |
| 11. From HTTP/1.1 to HTTP/3 | Say what changed between the versions and what did not. Find out which version a connection uses. Explain queues and multiplexing and lost packets. Read a list of HTTP/2 frames | RFC 9112, RFC 9113, RFC 9114, RFC 9000, RFC 7301 |
| 12. HTTPS, and who you are talking to | Read a certificate in the browser and with openssl. Tell five kinds of certificate errors apart. Make a computer trust an authority of its own company. Explain what HSTS protects | RFC 8446, RFC 6797, RFC 5280, SP 800-52r2, CWE-295, CWE-319 |
| 13. Security headers | Say which attack each security header stops. Write a simple Content Security Policy. Set headers in nginx for every page and every status. Test the result | A02:2025, RFC 6797, CWE-1021, CWE-79, CWE-693, CWE-200 |
| 14. curl, the web in one line | Sign in to an API with a token. Carry cookies from one command to the next. Print only the facts you need. Write a script that checks pages and says what is wrong | RFC 6750, RFC 9110, CWE-522, CWE-639 |
| 15. The proxy that stops everything | Send the browser through an intercepting proxy. Hold and change a request. Repeat a request with other values. Explain why a server must check everything itself | A01:2025, A06:2025, CWE-602, CWE-472, CWE-639, SP 800-115 |
| 16. Case file: the quiet robot | Read a web log with awk and sort. Unmask a robot that lies about its name. Find out what a visitor took, and what he guessed. Slow down guessing with nginx. Write a short report | T1110.004, T1595.003, SP 800-92, SP 800-61r3, CWE-639, CWE-307 |

## 15. Cookies, sessions and tokens

| Lab | Objectives | Standards |
|---|---|---|
| 1. The web forgets you | Say why HTTP is stateless. Follow a cookie from the server to the browser and back. Keep, read, change and delete cookies with curl and DevTools. Say what a server may believe and what not | RFC 9110, RFC 6265, CWE-565, CWE-472, A06:2025 |
| 2. Set-Cookie: where and how long | Set the end of a cookie with Max-Age and Expires. Choose the pages and the hosts that get a cookie. Read in the DevTools why a cookie was refused. Delete a cookie from the server | RFC 6265, draft-ietf-httpbis-rfc6265bis |
| 3. Secure, HttpOnly and SameSite | Say what each protective attribute prevents. Choose between Strict Lax and None. Use the prefixes __Host- and __Secure-. Change the settings of a service and prove the effect | RFC 6265, draft-ietf-httpbis-rfc6265bis, CWE-614, CWE-1004, CWE-1275, A02:2025 |
| 4. Third-party cookies and tracking | Tell first and third party apart. Explain how an advertising company follows a browser. Block third-party cookies and see what else breaks. Say what a partitioned cookie is. Name ways of tracking without cookies | RFC 6265, draft-ietf-httpbis-rfc6265bis, CWE-359 |
| 5. Sessions on the server | Explain what a session is and where its data lies. Say what makes a good session id. Find somebody in the log who guesses ids. End sessions on the server | CWE-330, CWE-331, CWE-340, CWE-384, A07:2025, SP 800-63B, T1539 |
| 6. Sign in, sign out, stolen | Explain session theft and session fixation. Renew the id at the sign-in, and delete the session at the sign-out. Set an idle limit and an absolute limit. Find and end a foreign session | CWE-384, CWE-613, CWE-598, A07:2025, SP 800-63B, T1539, T1550.004 |
| 7. CSRF: a click for somebody else | Explain why a forged request works. Find a forged request in DevTools and in the log. Say what SameSite stops, and what it does not. Protect a form with a token and with fetch metadata | CWE-352, CWE-650, A01:2025, RFC 9110 |
| 8. Web storage and cookies | Tell localStorage sessionStorage and cookies apart. Say why a token does not belong into localStorage. Show that the server must check rights itself. Clean up at the sign-out | CWE-922, CWE-602, CWE-829, A01:2025, A06:2025, T1539 |
| 9. Tokens and JWT | Say what a bearer token is and how it is sent. Take a JWT apart into header, claims and signature. Read the standard claims. Explain what a signature proves and what it does not hide | RFC 7519, RFC 7515, RFC 6750, CWE-345, A07:2025 |
| 10. Four mistakes with JWT | Name the most common mistakes in the check of a JWT. Test a service of your own for them. Set algorithm secret expiry and audience correctly. Find misuse in the logs | RFC 8725, RFC 7519, CWE-347, CWE-327, CWE-613, CWE-598, CWE-521, A07:2025, A04:2025, T1606 |
| 11. Access and refresh tokens | Explain why there are two kinds of tokens. Get a new access token with a refresh token. Set up rotation and the detection of reuse. Say what a sign-out can and cannot do with JWT | RFC 9700, RFC 7009, RFC 6749, CWE-613, CWE-294, A07:2025, T1550.001 |
| 12. The same-origin policy | Say what an origin is and compare two addresses. Say what a page may send and embed and what it may not read. Tell origin and site apart. Explain why curl does not care about the rule | RFC 6454, CWE-346, A01:2025 |
| 13. CORS: doors in the wall | Read a CORS error and find the missing header. Tell a simple request from one with a preflight. Allow single origins with and without cookies. Recognise the dangerous settings | CWE-942, CWE-346, A02:2025, A01:2025 |
| 14. Case file: the borrowed session | Follow a stolen session through a log. Find out how the session got outside. Stop the misuse and repair the settings. Write a short report | T1539, T1550.004, SP 800-61r3, SP 800-92, CWE-613, CWE-1275, A07:2025 |

## 16. HTML, JavaScript and DevTools

| Lab | Objectives | Standards |
|---|---|---|
| 1. What a page is made of | Read the skeleton of an HTML page. Tell elements attributes and text apart. Find comments and files that a page loads. Write a small page with a link a picture a style and a script | WSTG-INFO-05, CWE-615 |
| 2. Forms and hidden fields | Say which fields of a form are sent and which are not. Choose between GET and POST. Find and change hidden and disabled fields. Build a form with labels and a hidden field | WSTG-BUSL-02, CWE-472, CWE-598 |
| 3. The DOM, the living page | Explain why the source and the page differ. Find elements with querySelector and selectors. Read and change text and attributes from the console. Build elements with a script | CWE-476 |
| 4. CSS as far as you need it | Read and write selectors. Say which rule wins and why. Find everything that a style sheet hides. Tell a hidden control from a protected one | WSTG-CLNT-09, CWE-602, CWE-1021 |
| 5. JavaScript 1: values and decisions | Tell the types of values apart. Predict what plus and the two kinds of equals do. Read conditions and loops. Use an error message to find a mistake | CWE-697, CWE-481, CWE-835 |
| 6. JavaScript 2: functions, objects, arrays | Write and call a function with parameters. Reach any value in nested objects and arrays. Read chains of filter map and reduce. Turn JSON into objects and back | CWE-476, CWE-1321 |
| 7. Events: how a page listens | Find the listeners of an element and their code. Explain bubbling and preventDefault. Notice when a page sends what you type. Write listeners for click input and submit | CWE-359 |
| 8. Promises, fetch and modules | Predict the order in which asynchronous code runs. Ask an API with fetch and read the answer. Send JSON with POST. Follow import and export through the files of a page | API3:2023, CWE-755 |
| 9. The debugger | Set breakpoints and step through a program. Read scope and call stack. Use conditional breakpoints logpoints and pauses on errors events and requests. Find and repair a mistake with these tools | CWE-682, CWE-476 |
| 10. Reading a strange page | Make a minified script readable. Use a source map to read the original files. Find addresses and keys in the code of a page. Close a leak by changing the key first | WSTG-INFO-05, WSTG-CONF-04, A02:2025, CWE-540, CWE-615, CWE-798 |
| 11. Checks in the page protect nothing | Find checks in the code of a page. Go around them with the console the debugger and curl. Tell which values a server may believe. Write the same rules on the server and test them | A01:2025, A06:2025, WSTG-BUSL-01, CWE-602, CWE-807, CWE-20 |
| 12. When input becomes HTML | Explain how text turns into elements and scripts. Tell stored and reflected and DOM-based cases apart. Repair a page with textContent and encoding. Add a Content Security Policy as the second line | A05:2025, WSTG-INPV-01, WSTG-INPV-02, WSTG-CLNT-01, CWE-79, CWE-116, CWE-80 |
| 13. Scripts of other companies | List the scripts and hosts that a page trusts. Notice data that goes to a stranger. Pin a version and secure it with subresource integrity. Limit scripts and connections with a policy | A03:2025, A08:2025, WSTG-CONF-12, CWE-353, CWE-829 |
| 14. Case file: the wrong account | Compare what the server sends with what the visitor sees. Trace a change in the page back to its origin. Repair the cause on the server and in the page. Write a short and exact report | A05:2025, A01:2025, WSTG-INPV-02, CWE-79, CWE-602, CWE-862 |

## 17. Web architecture

| Lab | Objectives | Standards |
|---|---|---|
| 1. From a click to a page | Name the parts between a browser and a database. Follow one request through all of them. Find the same request in two logs. Say which part has failed | RFC 9110, SP 800-44 |
| 2. Static files and dynamic pages | Tell a static page from a dynamic one. Let a web server look for files first. Keep private files out of the web root. Build a static page from data and say when that is a good idea | A05:2021, CWE-552, CWE-538, SP 800-44 |
| 3. Web server and application server | Explain why two servers stand behind one address. Find out why an application does not start. Tell 502 from 504. Show visitors a friendly page when the application is down | RFC 9110, SP 800-44, CWE-756 |
| 4. Reverse proxies and load balancers | Pass the facts about a visitor through a proxy. Share requests among several servers. Explain what happens when one of them fails. Keep a visitor signed in behind a load balancer | RFC 7239, RFC 9110, CWE-348, SP 800-44 |
| 5. Caches and CDNs | Set up a cache in nginx. Read from the headers whether an answer came from a cache. Empty a cache. Keep private pages out of shared caches | RFC 9111, CWE-524, CWE-525, A05:2021 |
| 6. REST APIs and JSON | Explain what an API and a resource are. Read JSON and its types. Use filters and pages of a list. Read the errors of an API | RFC 8259, RFC 9110, RFC 9457, API9:2023 |
| 7. Writing to an API with curl | Send JSON to an API with a key. Choose between POST PUT PATCH and DELETE. React to each kind of error. Repeat a request without harm | RFC 9110, RFC 6750, RFC 5789, RFC 6585, API1:2023, API4:2023, CWE-214 |
| 8. The database behind the application | Find the queries that a page sends. Recognise and cure the N+1 problem. Speed up a search with an index. Judge the rights of an application in the database | CWE-89, CWE-250, CWE-1072, A03:2021, SP 800-44 |
| 9. Queues and background jobs | Decide which work a visitor should wait for. Run a worker beside an application. Watch and empty a queue. Handle jobs that fail | CWE-400, CWE-770, SP 800-204 |
| 10. Files and object storage | Say why files do not belong on the disk of an application server. Store and list objects in a bucket. Make a link that expires. Find and close a public bucket | CWE-732, CWE-552, CWE-434, A01:2021, A05:2021, T1530 |
| 11. Environments, settings and secrets | Keep settings and secrets apart from the code. Find secrets in the wrong places. Change a leaked secret completely. Tell development staging and production apart | A05:2021, A07:2021, CWE-798, CWE-209, CWE-732, CWE-489, T1552.001 |
| 12. Logs, metrics and health checks | Find one request in the logs of several programs. Write structured logs and search them with jq. Tell a liveness check from a readiness check. Keep secrets out of logs | SP 800-92, A09:2021, CWE-532, CWE-778 |
| 13. Monolith and microservices | Compare a monolith with small services. Find the service that slows down a page. Use timeouts and fallbacks. Judge what a split costs | SP 800-204, CWE-306, CWE-1088 |
| 14. Where trust ends | Draw the lines where trust changes. List the doors of a server. Test a system from outside. Close what should not be open | A01:2021, A05:2021, CWE-501, CWE-290, CWE-639, CWE-1327, SP 800-207, T1190 |
| 15. Case file: the wrong account | Bring evidence from several logs together. Find causes in different layers of one system. Repair without breaking the rest. Prove that each repair works | SP 800-61, A01:2021, A05:2021, A09:2021, CWE-524, CWE-798, CWE-552, T1552.001, T1078 |

## 18. Databases and SQL

| Lab | Objectives | Standards |
|---|---|---|
| 1. Tables, rows and columns | Explain what a table and a row and a column are. Connect with psql and look around. Read rows with SELECT. Read an error message. Use a graphical client | SP 800-53 AC-6 |
| 2. Filtering rows | Filter rows with WHERE. Combine conditions with AND and OR and brackets. Search in texts with LIKE. Handle missing values correctly |  |
| 3. Sorting and shaping results | Sort rows and take the first ones. Remove duplicates. Calculate and name new columns. Use text and date functions. Export a result as CSV |  |
| 4. Joining tables | Connect two and three tables with JOIN. Tell an inner join from a left join. Find rows without a partner. Join a table with itself. Save a join as a view |  |
| 5. Counting, sums and groups | Use count and sum and avg and min and max. Group rows. Filter groups with HAVING. Count things that are missing. Check whether a number can be right | SP 800-92 |
| 6. Questions inside questions | Use a query inside another one. Compare two lists with EXCEPT and UNION. Give a long query steps with WITH. Rank and add up with window functions. Follow a chain with a recursive query | SP 800-53 AC-2 |
| 7. Changing data safely | Add rows with INSERT. Change and remove exactly the right rows. Test a change inside a transaction. Import a CSV file and deal with a broken line | SP 800-53 SI-10 |
| 8. Designing tables and keys | Split one messy table into several clean ones. Choose the right data types. Protect data with constraints. Connect tables with foreign keys. Change a table later | SP 800-53 SI-10, CWE-20 |
| 9. Transactions and locks | Make several changes happen together or not at all. Explain what other sessions see and when. Recognise a waiting session and find who blocks it. Understand and avoid a deadlock | SP 800-53 SC-5, CWE-362, CWE-833 |
| 10. Indexes and query plans | Read a query plan. Speed up a query with an index. Tell when an index does not help. Use partial and combined and unique indexes. Find indexes that nobody uses | SP 800-53 SC-5, CWE-400 |
| 11. Roles and least privilege | Read who may do what. Create roles for groups and people. Grant rights on tables and columns. Limit rows with a policy. Control who may connect and how | SP 800-53 AC-6, SP 800-53 AC-3, SP 800-53 IA-5, Control 6, CWE-250, CWE-732, A01:2021 |
| 12. Backups and restore | Make a backup as text and as archive. Restore into a test database. Bring back a single table. Protect and test backup files. Let the computer do it every night | SP 800-53 CP-9, SP 800-53 CP-10, SP 800-34r1, Control 11 |
| 13. Logs and auditing | Read the log of a database server. Follow an attack from the first try to the last statement. Stop a running session and an account. Choose what the server should write down. Keep a history of changes in a table | T1110.001, T1078, T1213, SP 800-92, SP 800-61r3, SP 800-53 AU-2, Control 8, CWE-778 |
| 14. SQL injection and its cure | Explain why SQL injection works. Recognise it in code and in the log. Repair code with parameters. Limit the damage with few rights | T1190, SP 800-53 SI-10, CWE-89, CWE-250, A03:2021 |
| 15. Databases without tables | Name the main kinds of NoSQL databases. Search documents with filters. Change and group documents. Work with JSON in PostgreSQL. Switch on accounts and limit the network of a database server | T1190, T1213, SP 800-53 AC-3, SP 800-53 SC-7, Control 4, CWE-306, CWE-1188 |
| 16. Case file: the discount nobody gave | Find changed data by comparing tables. Connect a database log with a web server log. Repair data without destroying correct changes. Take away the rights that made it possible. Write a short report | T1190, T1565.001, SP 800-61r3, SP 800-53 AC-6, CWE-89, CWE-250, A03:2021, A01:2021 |

## 19. Security concepts

| Lab | Objectives | Standards |
|---|---|---|
| 1. Three ways to lose | Tell confidentiality, integrity and availability apart. Recognise the damage when one of them is lost. Protect each of them with a tool that you know. Explain why more of one can mean less of another | SP 800-12r1, FIPS 199, ISO/IEC 27000, CWE-732 |
| 2. What could go wrong? | Say what an asset is and who owns it. Find something that is missing in the inventory. Tell threat, vulnerability and risk apart. Rate a risk by likelihood and impact | SP 800-30r1, ISO/IEC 27000, ISO/IEC 27005, Control 1, Control 2 |
| 3. Who would do this? | Name the most common kinds of threat actors. Read motive and skill from the traces. Tell a targeted attack from an opportunistic one. Decide who matters for your own company | SP 800-30r1, T1486, T1078, T1491.002, T1052.001, T1498 |
| 4. The doors of the company | Explain what an attack surface is. Find open ports and ask who needs them. Close, guard or keep a door for a good reason. See people. buildings and suppliers as entry points | SP 800-160v1r1, Control 4, Control 12, Control 15, CWE-1188, CWE-1392, T1190, T1133, T1078.001, T1199 |
| 5. A friendly stranger | Recognise a false mail by address. link and purpose. Read the checks SPF, DKIM and DMARC in the source of a mail. Name the tricks that work on people. React well when somebody has clicked | SP 800-177r1, SP 800-50r1, T1566.001, T1566.002, T1598, T1684.001, Control 9, Control 14 |
| 6. Malware, by what it does | Tell the malware families apart by their behaviour. Find the first infected computer in a firewall log. Recognise a program that calls home. Choose the right backup after ransomware | SP 800-83r1, T1486, T1496.001, T1071.001, T1056.001, T1014, T1210, T1204.002, Control 10 |
| 7. Trust nobody, politely | Give every person only the rights that the work needs. Find rights that together are dangerous. Explain why the office network is no proof. Build protection in layers | SP 800-207, SP 800-53r5 AC-5, AC-6, SP 800-160v1r1, Control 5, Control 6, CWE-250, CWE-269 |
| 8. Spend it well | Sort controls by what they do, and by what they are made of. Combine controls so that one covers the failure of another. Compare the cost of a control with the damage it prevents. Check whether a control really works | SP 800-53r5, ISO/IEC 27002:2022, CIS Controls v8.1 |
| 9. Decide, and write it down | Reduce, share, avoid or accept a risk, with a reason. Work out what is left after the treatment. Estimate a yearly loss. Set RTO and RPO for a business process and check them against the backup | SP 800-30r1, SP 800-39, SP 800-34r1, ISO/IEC 27005, ISO 22301, Control 11 |
| 10. The clock is running | Work through an incident in the right order. Save evidence before it disappears. Prove that evidence was not changed. Say what is known, and nothing else | SP 800-61r3, SP 800-86, Control 17, T1486, T1204.002 |
| 11. Data about people | Recognise personal data and sort data into classes. Apply the principles of the GDPR to daily work. Delete and reduce data with simple commands. Decide what has to be reported after a breach | NIST Privacy Framework 1.0, SP 800-122, ISO/IEC 27701, Control 3, CWE-359 |
| 12. Case file: the Friday payment | Rebuild an attack from several logs. Act in the right order while the clock is running. Decide about reporting a breach. Choose controls that would have stopped the same attack | SP 800-61r3, SP 800-30r1, T1566.002, T1078, T1114.003, T1530, T1657, Control 6, Control 14, Control 17 |

## 20. Cryptography

| Lab | Objectives | Standards |
|---|---|---|
| 1. Encoding is not encryption | Explain the difference between encoding and encryption. Recognise the common encodings by their looks. Decode them in the terminal and with a chain of operations. Find secrets that are only encoded | T1027, T1132.001, T1140, CWE-261, CWE-312 |
| 2. Two thousand years of secrets | Encrypt and break a Caesar cipher. Use letter frequencies to solve a substitution. Find the key of a Vigenère cipher. Explain the one-time pad and Kerckhoffs' principle | CWE-327, CWE-1240 |
| 3. Good and bad randomness | Make random keys and tokens with the right tools. Measure entropy and see its limits. Predict a token that was made from the time. Calculate how strong a secret is | CWE-330, CWE-338, CWE-331, CWE-323, SP 800-90A, SP 800-90B, A02:2021 |
| 4. Hashes: fingerprints of data | Explain what a hash function promises. Create and check lists of checksums. Verify a download. Explain collisions and why MD5 and SHA-1 are out of use | T1565.001, T1036, CWE-328, CWE-353, CWE-354, FIPS 180-4, FIPS 202 |
| 5. How passwords are stored | Recognise password hashes by their looks. Explain what a salt and a cost do. Test the passwords of your own system with a word list. Store passwords with bcrypt and Argon2 | T1110.002, T1003.008, CWE-916, CWE-759, CWE-521, SP 800-63B, A02:2021, A07:2021 |
| 6. Messages that nobody can change | Explain the difference between a hash and a MAC. Calculate and check an HMAC. Verify a webhook and a signed token. Notice a replayed message | T1565.002, T1557, CWE-345, CWE-294, CWE-347, CWE-208, FIPS 198-1, SP 800-107 |
| 7. AES: one key for both sides | Encrypt and decrypt files with openssl. Explain blocks keys rounds and padding. Turn a password into a key safely. Keep passwords out of the command line | CWE-326, CWE-327, CWE-214, CWE-916, FIPS 197, SP 800-132 |
| 8. Block modes, or the ship you can still see | Explain why ECB leaks patterns. Say what an IV is for. Show that encryption alone does not stop changes. Choose authenticated encryption | CWE-327, CWE-329, CWE-353, CWE-1204, SP 800-38A, SP 800-38D |
| 9. RSA: a public key and a private one | Explain what the public and the private key do. Calculate a tiny RSA key by hand. Break a key that is too small. Encrypt files with a mix of RSA and AES | CWE-326, CWE-780, CWE-321, SP 800-56B, SP 800-57 |
| 10. A shared secret, made in public | Explain how two sides agree on a secret in public. Calculate a small Diffie-Hellman exchange. Do a real exchange with X25519. Recognise and stop a man in the middle | T1557, CWE-300, CWE-322, CWE-326, SP 800-56A, SP 800-56C |
| 11. Elliptic curves: small keys, same strength | Add and double points on a curve. Explain why going back is hard. Make keys on the usual curves. Say which curve is used for what | CWE-326, CWE-327, SP 800-186, FIPS 186-5 |
| 12. Signatures: who said it? | Sign and verify a file with openssl. Explain the difference between a signature and a MAC. Verify a software release with gpg. Decide when to trust a public key | T1195.002, T1553.002, CWE-347, CWE-345, FIPS 186-5 |
| 13. Certificates: who vouches for whom | Read the important fields of a certificate. Explain and check a chain of trust. Request and issue a certificate. Find revoked expired and wrong certificates | T1588.004, T1553.004, CWE-295, CWE-296, CWE-297, CWE-298, CWE-299, SP 1800-16, SP 800-57 |
| 14. TLS: what the padlock means | Explain the steps of a TLS 1.3 handshake. Test a server with openssl and curl. Tell the common certificate errors apart. Configure TLS safely in nginx | T1557, T1040, CWE-319, CWE-295, CWE-326, CWE-757, SP 800-52, A02:2021, A05:2021 |
| 15. Data at rest: files, disks and lost sticks | Explain what disk encryption protects against and what not. Create and use a LUKS disk. Add and remove passphrases. Encrypt a backup and remove the readable copy | T1005, T1025, T1052.001, CWE-311, CWE-312, CWE-226, SP 800-111, SP 800-38E, SP 800-88 |
| 16. The mistakes that everybody makes | Find secrets in files and scripts. Break a stream that was used twice. Notice weak and shared keys. Repair the usual mistakes | T1552.001, T1552.004, T1600, CWE-798, CWE-323, CWE-327, CWE-295, CWE-326, CWE-916, CWE-1240, SP 800-57, A02:2021 |
| 17. Case file: the false invoice | Combine hashes signatures and decryption in one investigation. Tell a valid signature from a trusted one. Find an account that was taken over. Close the case with a clear report | T1566.001, T1110.002, T1685.006, T1583.001, T1657, CWE-347, CWE-521, SP 800-61, SP 800-86 |

## 21. Authentication and access control

| Lab | Objectives | Standards |
|---|---|---|
| 1. Who are you, and may you do that? | Tell identification, authentication, authorisation and accounting apart. Explain the difference between 401 and 403. Name the three kinds of proof. Recognise shared accounts and service accounts in a log | SP 800-63-4, SP 800-63B-4, CWE-287, CWE-862, CWE-1391, A01:2025, A07:2025, T1078 |
| 2. Passwords nobody has to remember | Use a password manager with one strong master password. Judge a password by the number of guesses, not by its look. Set password rules that follow NIST SP 800-63B-4. Ask a leak service without giving away the password | SP 800-63B-4, CWE-521, CWE-1391, A07:2025, T1110.004, T1555.005 |
| 3. Three ways to guess | Recognise brute force, credential stuffing and password spraying in a log. Close the leak that tells who has an account. Set a limit for each address and test it. Explain how a lockout can be turned against your own people | SP 800-63B-4, CWE-307, CWE-204, CWE-645, A07:2025, T1110.001, T1110.003, T1110.004, T1078 |
| 4. Six digits from nowhere | Set up an authenticator app and sign in with it. Calculate a time-based code from the key and the clock. Explain clock drift, the time window and the use of each code only once. Keep recovery codes and use one | SP 800-63B-4, RFC 4226, RFC 6238, CWE-308, CWE-294, CWE-307, A07:2025, T1111 |
| 5. Tired of saying yes | Recognise push fatigue and a SIM swap in a log. Switch on number matching and a limit for questions. Explain why codes and pushes can be passed on by a false page. Compare second proofs by the attacks that they stop | SP 800-63B-4, CWE-308, CWE-307, A07:2025, T1621, T1557, T1451, T1111, T1098.005 |
| 6. A key that knows its door | Create a passkey and sign in with it. Read challenge, origin and signature in the messages of WebAuthn. Explain why a false page and an old answer get nothing. Plan for a lost device | SP 800-63B-4, Web Authentication Level 3, CWE-294, CWE-308, A07:2025, T1557, T1550.004 |
| 7. The side door | Find the weaknesses of a password reset and close them. Name the properties of a good reset link: random, short, once. Explain why security questions are no proof. Handle a call at the service desk safely | SP 800-63B-4, CWE-640, CWE-330, CWE-204, CWE-613, A07:2025, A06:2025, T1078, T1566.004 |
| 8. One sign-in for everything | Explain single sign-on, identity provider and service provider. Read a SAML request and a SAML response. Replace a signing certificate after a key change. Show why signature, audience, time and one-time use must be checked | SP 800-63C-4, SAML 2.0, CWE-347, CWE-294, CWE-345, A07:2025, A08:2025, T1606.002 |
| 9. Lend a key, not your password | Explain the four parts of OAuth and what each of them knows. Read a consent page, and refuse what is not needed. Go through the authorization code flow with PKCE by hand. Explain why the code, the redirect address and the scopes are limited | RFC 6749, RFC 7636, RFC 9700, RFC 6750, CWE-601, CWE-863, CWE-294, A01:2025, A07:2025, T1528, T1550.001 |
| 10. Sign in with somebody else | Say what OpenID Connect adds to OAuth. Read an ID token and find the key that signed it. Check issuer, audience, end, nonce and state. Connect accounts by issuer and subject and not by the mail address | OpenID Connect Core 1.0, OpenID Connect Discovery 1.0, SP 800-63C-4, CWE-287, CWE-345, CWE-352, A07:2025, T1550.001 |
| 11. Who decides who may? | Tell DAC, MAC, RBAC and ABAC apart. Give a single person access with an ACL. Read and repair an SELinux label instead of switching SELinux off. Manage rights by job with groups | SP 800-53 AC-3, SP 800-162, CWE-732, CWE-284, CWE-269, A01:2025, T1222.002 |
| 12. Rules in a file | Read and write rules in a policy language. Use default deny, and a forbid that beats every permit. Combine roles with attributes of person and thing. Test a decision and read why it was made | SP 800-162, SP 800-53 AC-3, SP 800-53 AC-5, CWE-863, CWE-862, CWE-636, A01:2025, A10:2025 |
| 13. Who may do what in the cloud | Compare the rights of a person with what was really used. Write a policy of the right size and give it to a group. Recognise rights that lead to more rights. Take over a role with a second proof, and explain why its keys end | SP 800-53 AC-6, SP 800-207, CWE-250, CWE-269, CWE-1390, Control 5, Control 6, T1078.004, T1098.001, T1098.003, T1548.005 |
| 14. The man who left in October | Compare a staff list with the accounts and find what does not fit. Close all ways of a leaver: sign-in, sessions, system account, keys, jobs and files. Take roles back when somebody moves. Lend an administrator role for a short time and watch the emergency account | SP 800-53 AC-2, SP 800-53 AC-6, CSF PR.AA-05, CWE-286, CWE-269, CIS 5.3, CIS 6.2, T1078, T1098.004, T1053.003 |
| 15. Number 4101 is not yours | Find an object that is served without a check of its owner. Recognise a rule that exists only in the page or in the request. Write access checks on the server, and test that they refuse and allow. Read an attack on access control in a log | SP 800-53 AC-3, CWE-639, CWE-862, CWE-863, CWE-915, CWE-602, A01:2025, API1:2023, API3:2023, API5:2023, API9:2023, T1190, T1213 |
| 16. The second Lily | Rebuild an attack on accounts from a log. Tell a password that was found from an account that was taken. Remove everything that an attacker left in an account. Change the rules and prove that the same attack fails now | SP 800-61 Rev. 3, SP 800-63B-4, CWE-307, CWE-1390, T1110.003, T1621, T1098.005, T1528, T1078 |

## 22. OWASP Top 10

| Lab | Objectives | Standards |
|---|---|---|
| 1. What the OWASP Top 10 is | Say what the OWASP Top 10 is and what it is not. Tell the difference between incidence and number of findings. Say what changed between 2021 and 2025. Take a mistake through five steps: see, read, trace, repair, prove | CWE-201, A01:2025 |
| 2. A01: Broken access control | Tell the difference between who you are and what you may do. Find a missing check in the code and its trace in the log. Repair ownership, roles and outgoing requests. Prove a repair with good and bad cases | CWE-639, CWE-862, CWE-918, CWE-425, A01:2025 |
| 3. A02: Security misconfiguration | Find settings that help an attacker. Turn off debug mode, default accounts and folder lists. Set the security headers of a site in nginx. Change keys that have leaked | CWE-489, CWE-1392, CWE-548, CWE-614, CWE-1004, A02:2025 |
| 4. A03: Software supply chain failures | List all parts of a program with the parts of the parts. Find known holes with an audit. Recognise a look-alike package. Lock versions and hashes, and see what a lock stops. Write a list of parts (SBOM) | CWE-1395, CWE-1104, CWE-1357, CWE-494, A03:2025, SP 800-218 |
| 5. A04: Cryptographic failures | Recognise passwords that are stored badly. Move to a slow hash without locking anybody out. Make codes that nobody can calculate. Send everything over https, and only what is needed | CWE-328, CWE-916, CWE-759, CWE-337, CWE-338, CWE-319, A04:2025 |
| 6. A05: Injection | Explain injection in one sentence, for every interpreter. Repair SQL with parameters, and names with an allowlist. Start programs without a shell. Give templates data and never build them from input | CWE-89, CWE-78, CWE-1336, CWE-74, A05:2025 |
| 7. A06: Insecure design | Tell a mistake in the design from a mistake in the code. Find misuse cases for a function. Keep decisions about money, numbers and time on the server. Set limits per customer and in time | CWE-602, CWE-472, CWE-841, CWE-799, A06:2025 |
| 8. A07: Authentication failures | Find out what a sign-in tells strangers. Limit guesses without locking people out. Check new passwords by length and by a list, not by strange rules. Find a back door in the code, and end sessions on the server | CWE-204, CWE-307, CWE-521, CWE-798, CWE-613, A07:2025, SP 800-63B-4 |
| 9. A08: Software or data integrity | Check scripts of others with SRI, or host them yourself. Sign what comes back from the browser. Read foreign data as data, never as objects. Verify the signature of a message before you use it | CWE-829, CWE-565, CWE-502, CWE-345, CWE-915, A08:2025 |
| 10. A09: Security logging and alerting | Decide which events belong into a log. Keep secrets out of logs and clean old ones. Write lines that nobody can forge. Write a rule for an alarm and test it | CWE-778, CWE-532, CWE-117, CWE-223, A09:2025 |
| 11. A10: Exceptional conditions | Say what failing open and failing closed mean. Do several steps completely, or not at all. Give back what you have borrowed. Tell the visitor little, and the log everything. Refuse strange input before the work begins | CWE-636, CWE-460, CWE-209, CWE-755, CWE-703, A10:2025 |
| 12. Input validation | Check type, range, length and form of every value on the server. Keep a path inside of its folder. Accept uploads without giving visitors a page of their own. Recognise a pattern that never ends | CWE-20, CWE-22, CWE-434, CWE-1333, A01:2025, A05:2025, A06:2025 |
| 13. Output encoding | Find every place where an input comes out again. Explain why the same text needs another encoding in another place. Repair templates, links, script blocks, browser code and tables. Say why encoding belongs to the output, not to the input | CWE-79, CWE-116, CWE-1236, A05:2025 |
| 14. Secrets and parts of a project | Find secrets in files, in the history and in the browser. Give a program its keys from outside of the project. Change a leaked key without stopping the work. Stop new secrets with a hook. Keep the list of parts short and exact | CWE-798, CWE-540, CWE-532, CWE-1395, A07:2025, A03:2025, SP 800-218 |
| 15. Reading code | Read code with a checklist. Follow an input from the door to the place where it is used. Sort the findings of a scanner into real, harmless and false. Repair a finding, or explain it in the code. Write a small scanner for the rules of your own house | CWE-95, CWE-22, CWE-306, CWE-79, CWE-1076, A01:2025, A05:2025, SP 800-218 |
| 16. Security tests that run alone | Write a test that shows a hole, then repair the program. Test all addresses at once. Test a script for the browser with Node. Collect all checks in one command. Let a server run the checks, and protect the main branch with them | CWE-639, CWE-306, CWE-20, A01:2025, A08:2025, SP 800-218 |
| 17. Case file: the golden watch | Put two logs into one story. Find the line of code behind each step. Contain first and repair in a good order. Prove each repair, and keep it with a test. Write a short and exact report | CWE-22, CWE-798, CWE-200, CWE-636, CWE-778, CWE-79, A01:2025, A07:2025, A09:2025, A10:2025, SP 800-61r3, SP 800-218 |

## 23. Vulnerability management

| Lab | Objectives | Standards |
|---|---|---|
| 1. Weakness, vulnerability, CVE | Tell a weakness, a vulnerability, an exposure and a threat apart. Read a CVE record and say who wrote which part. Use the advisory of the maker to decide whether you are affected. Know why an old version number can still be repaired | SP 800-40r4, ISO/IEC 27002 8.8, CWE-732, CWE-125, Control 7 |
| 2. CVSS: how bad is it? | Read and write a CVSS vector. Work out a CVSS 3.1 base score by hand. Change a score with time and with your own environment. Name the groups of CVSS 4.0 and read a MacroVector | SP 800-40r4, Control 7 |
| 3. Which hole comes first? | Read EPSS and say what it does not tell you. Use a list of exploited holes. Decide with SSVC. Combine severity, attacks, exposure and value into an order | SP 800-40r4, SP 800-30r1, Control 7 |
| 4. What do we have? | Compare an inventory with the real network. Decide what to do with a computer that nobody owns. Read a parts list of a program (SBOM). Find a library that a scanner does not see | SP 800-40r4, SP 800-218, Control 1, Control 2, CWE-1104, CWE-502, A03:2025 |
| 5. Scan without breaking things | Explain what a scan with sign-in sees and one without does not. Give a scanner its own account. Choose ports, speed and hour so that nothing breaks. Know which devices must not be scanned. Scan only what you may scan | SP 800-115, SP 800-40r4, SP 800-82r3, T1595.002, Control 7 |
| 6. Is it true? | Judge a finding by how it was found. Prove a hole with the smallest harmless step. Mark a false positive so that others can follow you. Notice a finding that is missing for the wrong reason | SP 800-115, SP 800-40r4, CWE-22, CWE-79, Control 7 |
| 7. Patch a Linux server | Test an update before the real server gets it. Put an older version back. Know when a service or the whole computer must restart. Let security updates install themselves. Prove that a hole is closed | SP 800-40r4, Control 7, T1190 |
| 8. Patch the Windows laptops | Read the update state of a Windows computer. Plan the restart, and check that it has happened. Roll out updates in rings. Stop and remove a bad update without stopping the good one | SP 800-40r4, Control 7 |
| 9. When there is no patch | Use a workaround of the maker. Write a filter rule that stops attacks and no customers. Limit who can reach a service. Accept a risk with an owner, a reason and an end | SP 800-40r4, SP 800-41r1, Control 7, Control 12, Control 13, T1190, CWE-22, CWE-502, CWE-668 |
| 10. Are we getting better? | Set and check repair times. Tell a mean from a median, and know when it matters. Notice when a number changes for the wrong reason. Report to managers so that they can decide | SP 800-40r4, SP 800-55v1, Control 7 |
| 11. A stranger finds a hole | Answer a report so that the finder stays on your side. Check a report without looking at real data. Publish a security.txt that follows the standard. Report a hole to a maker in a fair way. Apply the rules of a bug bounty | ISO/IEC 29147, ISO/IEC 30111, SP 800-216, CWE-306 |
| 12. Case file: the long weekend | Decide quickly, with the little that is known. Close a hole without an update and without stopping the work. Find out whether somebody was inside already. Save evidence, throw the intruder out, and then patch. Tell others what they need to know | SP 800-40r4, SP 800-61r3, T1190, T1136, T1078, T1133, CWE-787, Control 7, Control 17 |

## 24. Frameworks and careers

| Lab | Objectives | Standards |
|---|---|---|
| 1. One language for security | Explain why security people use common names. Choose the framework that answers a question. Tell a description, a goal, a to-do list and a duty apart. Recognise promises that no framework makes | T1566.001, T1059.001, T1078, T1486, CSWP 29, SP 800-181r1 |
| 2. The cyber kill chain | Name the seven steps of the cyber kill chain in order. Find the trace of each step in a log. Work out how long an attacker stayed. Choose measures that break the chain at two places. Say where the model does not fit | T1589.003, T1566.001, T1204.002, T1059.001, T1547.001, T1071.001, T1041, SP 800-61r3 |
| 3. ATT&CK: tactics and techniques | Tell tactic, technique and procedure apart. Find a technique by its number or by a word. Read a technique page: tactics, platforms, mitigations, detection. Tell password guessing spraying and stuffing apart in a log. Translate an old number into the current one | T1110.001, T1110.003, T1110.004, T1078, T1685 |
| 4. From the log to the number | Map single events to ATT&CK in six steps. Choose between similar techniques. Stop at the parent technique when the evidence says no more. Turn a mapping into a table and into a layer | T1110.001, T1133, T1033, T1087.001, T1685, T1105, T1053.005, T1136.001, T1098.007, T1560.001, T1567.002, T1070.004 |
| 5. A map of what you can see | Build a layer with scores and comments. Combine two layers with a score expression. Find the gaps between threats and alarms. Bring an old layer up to date. Say honestly what a coloured field means | T1566.001, T1059.001, T1110.003, T1053.005, T1021.001, T1486, CSWP 29 |
| 6. D3FEND and good alarms | Sort defences into the seven tactics of D3FEND. Go from an attack to the defences that touch the same thing. Write a detection rule and test it on data. Remove false alarms without losing the attack. Count over time instead of looking at single lines | T1059.001, T1110.003, T1567.002, CSWP 29 |
| 7. Pain and diamonds | Sort indicators by how much their loss hurts the attacker. Explain why a list of hashes gets old quickly. Describe an event with the four corners of the diamond model. Find connected attacks by pivoting. Say what a shared trace proves and what it does not | T1105, T1071.001, T1560.001, T1583.001 |
| 8. The NIST Cybersecurity Framework | Name the six functions of the CSF 2.0 and what belongs to them. Read an identifier such as PR.DS-11. Rate a company with evidence instead of feelings. Choose priorities from a current and a target profile. Explain what the CSF does not do | CSWP 29 |
| 9. The CIS Controls, put to work | Explain the order of the CIS Controls and the three implementation groups. Check a company against a safeguard with real data. Lock dormant accounts and set the length of passwords. Calculate how long logs are kept and extend it. Turn a check into a short plan | Control 1, Control 2, Control 4, Control 5, Control 6, Control 7, Control 8, CSWP 29, T1078 |
| 10. A report that others can use | Write a finding as behaviour, technique and evidence. Correct a wrong mapping. Make a table from a CSV file. Defang addresses before you pass them on. Choose the right TLP label. Say how sure you are | T1110.001, T1133, T1685, T1105, T1053.005, T1136.001, T1560.001, T1567.002, SP 800-61r3 |
| 11. Jobs in security, and how a day feels | Name six fields of work in security and what people do there. Make typical decisions of three jobs. Read a job title critically. Find the work role behind a job in the NICE Framework. Say which kind of work could suit you | SP 800-181r1 |
| 12. What can you really do? | Tell task, knowledge and skill statements apart. Search the NICE Framework with jq. Rate a person by evidence and not by claims. Set a learning goal that can be checked. Write a plan that contains more practice than watching | SP 800-181r1 |
| 13. Portfolio, CV and the advertisement | Decide what may go into a public portfolio. Find and remove secrets and names from your own work. Describe a project so that a stranger understands it. Write a CV with evidence instead of adjectives. Read an advertisement critically, and recognise a false one | SP 800-181r1, CWE-312 |
| 14. The interview | Prepare an interview with the help of the invitation and the company. Tell your own story in four parts. Answer honestly when you do not know something. Solve a practical task and explain your way. Ask questions that tell you whether the job fits you | SP 800-181r1, T1110.001, T1078 |
| 15. Case file: the trial week | Rebuild an attack on a web server from logs. Map ten events and make a layer. Compare the layer with the alarms of a company. Write and test a rule for web shells. Turn a case into recommendations with CSF and CIS. Hand over a report that others can use | T1595.003, T1190, T1505.003, T1087.001, T1105, T1053.003, T1552.001, T1021.004, T1560.001, T1041, CSWP 29, SP 800-61r3, Control 7, Control 13, Control 16 |

## 25. Pentest methodology

| Lab | Objectives | Standards |
|---|---|---|
| 1. What a pentest is | Tell a pentest from a scan, a red team, an audit and a bug bounty. Explain what a scanner finds, and what only a person finds. Choose between black, grey and white box. Say honestly what a test can and cannot show | SP 800-115 |
| 2. Permission, law and ethics | Explain why every test needs a written permission. Find out who may give it. Describe the Computer Misuse Act 1990 and the Computer Fraud and Abuse Act in outline. Ask third parties and cloud providers in the right way | SP 800-115 |
| 3. Scoping and effort | Ask the questions that decide about the size of a test. Sort systems into in, out and ask first. Estimate the days of a test. Stop a scope that grows by itself | SP 800-115 |
| 4. Rules of engagement | Write rules of engagement that leave nothing open. Choose a test window that disturbs nobody. Know when to stop and whom to call. Practise the emergency stop before it is needed | SP 800-115 |
| 5. The phases, in four languages | Name the phases of PTES and of NIST SP 800-115, and match them. Say what the OWASP WSTG and the OSSTMM are good for. Find and quote a test of the WSTG with its number. Make a test plan that begins with the question of the client | SP 800-115 |
| 6. Reconnaissance inside the scope | Tell passive from active reconnaissance. Collect facts from public sources, with the source. Scan only the targets of the scope. Decide what to do with systems that nobody mentioned | T1593, T1596.003, T1595.001, T1594, SP 800-115, WSTG-v42-INFO-01, WSTG-v42-INFO-02, WSTG-v42-INFO-03 |
| 7. The smallest proof | Prove a weakness without harming data or people. Use two test accounts to test a wall between customers. Do risky tests on the test system. Report a critical find on the same day | CWE-639, CWE-89, CWE-79, CWE-1004, CWE-530, WSTG-v42-ATHZ-04, WSTG-v42-INPV-05, WSTG-v42-INPV-01, WSTG-v42-SESS-02, WSTG-v42-CONF-04, SP 800-115 |
| 8. Evidence, notes and client data | Write notes that another person can follow. Take evidence with time and hash and check it later. Black out secrets and personal data for the report. Send, keep and delete the data of a client in the right way | SP 800-115, SP 800-88 |
| 9. When it goes wrong | React in the right order when a system breaks during a test. Recognise traces of a real attacker, and hand over. Tell your own traces from those of a stranger. Know what to do with illegal material | SP 800-115, SP 800-61r3, T1505.003 |
| 10. Rating and writing a finding | Rate a finding by likelihood and impact. Say what CVSS is good for and what it leaves out. Write title, description, steps, impact and repair for a developer. Join findings that have one cause | CWE-639, CWE-89, CWE-400, CWE-209, WSTG-v42-ATHZ-04, WSTG-v42-INPV-05, SP 800-115 |
| 11. The whole report | Put the parts of a report into an order that serves the readers. Write a summary without technical words. Check a report for secrets and for data of other clients. Send a report in a safe way | SP 800-115 |
| 12. Debrief, retest and closing | Lead a talk about findings without blame. Retest a repair, and check that nothing else broke. Tell fixed, partly fixed, open and accepted risk apart. Close an engagement completely | SP 800-115, WSTG-v42-ATHZ-04, WSTG-v42-INPV-05, WSTG-v42-CONF-04 |
| 13. Case file: the small engagement | Run a small engagement alone from the first message to the closing. Stay inside your own rules from the first to the last request. Prove an access control weakness without touching real data. Report and retest it | WSTG-v42-ATHZ-04, WSTG-v42-IDNT-04, WSTG-v42-INFO-03, CWE-639, CWE-306, CWE-204, SP 800-115 |

## 26. Git and GitHub

| Lab | Objectives | Standards |
|---|---|---|
| 1. Your first commits | Set up Git with your name. Make a repository and commit to it. Explain the staging area. Keep files out with .gitignore. Write commit messages that help others | SP 800-218, CWE-540 |
| 2. Reading history | Read git log in several forms. Look at old versions of a file. Filter by person. time. file and text. Find who wrote a line and why | SP 800-218, T1213.003 |
| 3. Undo almost anything | Choose the right command for each kind of undo. Correct the newest commit. Undo a published commit safely. Find lost commits in the reflog. Put unfinished work aside | SP 800-218, CWE-212 |
| 4. Branches | Explain what a branch is. Create and switch and delete branches. Join a branch by fast-forward and by merge commit. Visit an old version without a branch. Use two folders for one repository | SP 800-218 |
| 5. Merge conflicts | Read and solve a conflict. Stop a merge. Choose one side for a whole file. Find a mistake that Git cannot see. Undo a merge | SP 800-218, CWE-1127 |
| 6. Remotes, push and pull | Clone a repository with a token of the smallest possible size. Push and pull and fetch. Handle a rejected push. Track branches and tidy them up. Use SSH keys for Git | T1552.001, T1528, T1213.003, SP 800-218, CWE-522 |
| 7. Pull requests and reviews | Open a pull request that is easy to review. Read a failed check. Answer and give a review. Choose how to merge. Contribute to a project without write access | SP 800-218, CICD-SEC-1, CWE-732 |
| 8. Rewriting your commits | Rebase a branch and solve a conflict on the way. Squash and reorder and reword and drop commits. Copy a repair to another branch. Know when rewriting is forbidden. Force-push safely | SP 800-218, CWE-540 |
| 9. Detective work | Find the commit that brought a bug with bisect. Let a script do the search. Search content and messages of the whole history. Tell author and committer apart. Write down evidence | T1213.003, T1070, SP 800-86, SP 800-218, CWE-697 |
| 10. Inside .git | Explain blob tree commit and tag. Follow a commit down to the bytes of a file. Build a commit by hand. Repair and recover. Recognise an exposed .git folder | CWE-527, CWE-538, A05:2021, T1213.003, T1595.003, SP 800-218 |
| 11. Releases and signatures | Name versions so that others can plan. Sign commits and tags with an SSH key. Check who really made a commit. Build a release from a tag. Verify a download | SP 800-218, CWE-345, CWE-347, CWE-494, T1195.002 |
| 12. Hooks and workflows | Write a hook and share it with the team. Write a workflow and read its log. Use secrets without showing them. Recognise and repair script injection. Give a workflow the smallest rights | CICD-SEC-4, CICD-SEC-5, CICD-SEC-6, CWE-78, CWE-94, CWE-798, SP 800-218, SP 800-204D, T1677 |
| 13. Secrets in the history | React to a leaked secret in the right order. Find secrets in all commits. Remove them from the whole history. Explain the limits of cleaning. Stop the next leak before it leaves the computer | CWE-798, CWE-540, CWE-312, A07:2021, CICD-SEC-6, T1552.001, T1552.004, T1078.004, SP 800-61, SP 800-218 |
| 14. Protect a repository | Clean up sessions keys and tokens. Use two-factor authentication. Give people the smallest role. React to a hole in a dependency. Pin foreign actions. Protect a branch and prove it. Read the audit log | CICD-SEC-1, CICD-SEC-2, CICD-SEC-3, CICD-SEC-10, SP 800-218, SP 800-63B, CWE-1104, CWE-284, CWE-308, T1078, T1195.001, T1195.002 |
| 15. Case file: the night shift | Separate names from facts. Use Git history and audit log together. Find every trace of an intruder. Contain and repair in the right order. Write a report that prevents the next case | SP 800-61, SP 800-218, T1552.001, T1078, T1098.004, T1195.002, T1036, T1677, CICD-SEC-1, CICD-SEC-6, CICD-SEC-10, CWE-506, CWE-798 |

## 27. Text and data wrangling

| Lab | Objectives | Standards |
|---|---|---|
| 1. Look at unknown data | Find out what is in a file without guessing. Recognise and convert UTF-16, Windows-1252 and a BOM. Repair Windows line ends. Find characters that cannot be seen | T1036, SP 800-92 |
| 2. Regular expressions from zero | Read and write simple patterns. Use classes, anchors and quantifiers. Escape characters that mean something. Search a log with grep -E | SP 800-92 |
| 3. Groups, choices and traps | Use groups and alternatives. Match numbers in a range. Avoid greedy matches. Look ahead and behind with grep -P. Recognise patterns that can hang a program | CWE-1333, CWE-185, CWE-777, SP 800-92 |
| 4. grep in depth | Search many files at once. Show what happened before and after a line. Search for a whole list of indicators. Use grep in a script | T1078, T1552.001, SP 800-92, SP 800-61 |
| 5. Cut, sort and count | Cut columns out of lines. Build a top list with sort and uniq. Sort numbers and sizes and addresses properly. Compare and join two lists | T1595.002, T1530, SP 800-92 |
| 6. sed, the editor without hands | Replace text and patterns. Change files safely with a copy. Limit a change to certain lines. Rearrange a line with groups | SP 800-92, CWE-489 |
| 7. awk, columns that can count | Print and rearrange columns. Choose lines by their numbers. Add up and calculate averages. Read CSV and key=value logs | T1041, T1048, SP 800-92 |
| 8. awk, small programs | Count and add per group with arrays. Combine two files. Follow events that belong together. Find gaps in a log | T1110.001, T1071.001, T1070, T1041, SP 800-92, SP 800-61 |
| 9. jq, read JSON | Read objects and arrays. Write a path to any value. Filter with select. Find the error in a broken file | T1078.004, T1136.003, T1087.004, SP 800-92 |
| 10. jq, reshape and report | Build new objects from old ones. Group and add up. Write CSV from JSON. Use jq safely in a script | T1078.004, T1530, T1098.003, T1685.002, SP 800-61, SP 800-92 |
| 11. CSV done right | Read and write CSV with proper tools. Convert between separators. Find and repair broken rows. Recognise and disarm formulas in cells | CWE-1236, CSV Injection, T1204.002 |
| 12. Dates and time zones | Read the common ways to write a time. Convert between time zones and seconds. Bring logs to UTC. Correct a wrong clock | SP 800-92, SP 800-86, T1070.006 |
| 13. One timeline from many logs | Bring different logs into one simple form. Sum up repeated events. Merge and check a timeline. Read a story from it and find the holes | T1110.001, T1078, T1041, T1070, SP 800-86, SP 800-61 |
| 14. Big files without waiting | Look into a huge file without opening it. Take a fair sample. Split, pack and search in packed files. Use averages and percentiles | SP 800-92 |
| 15. Clean before you share | Find personal data and secrets in a log. Mask values and keep the log useful. Replace names consistently. Notice when anonymous data are not anonymous | SP 800-122, SP 800-188, CWE-532, CWE-598, CWE-359 |
| 16. Case file: the empty gift cards | Choose the right tool for each kind of file. Find an attack that hides behind many addresses. Join logs and orders and calculate the damage. Share evidence without the data of customers. Write a short report from numbers that you can prove | T1110, T1090, SP 800-61r3, SP 800-86, CWE-799, CWE-307 |

## 28. Active Directory

| Lab | Objectives | Standards |
|---|---|---|
| 1. Why a company needs a directory | Explain what a directory service is. Compare a workgroup with a domain. Find an object and read its attributes. Change an account once for the whole company | SP 800-53 AC-2, T1078 |
| 2. Domain controllers and replication | Name the parts and services of a domain controller. Find the domain controller that a computer uses. Explain the five operations master roles. Check health and replication | SP 800-53 CP-10, T1018, T1003.003 |
| 3. Names, trees, forests and trusts | Read and write distinguished names. Tell domain tree and forest apart. Explain direction and transitivity of a trust. Remove or limit a trust | SP 800-53 AC-20, T1482 |
| 4. Bring a computer into the domain | Prepare a computer for a domain join. Join and check it. Explain the computer account and the secure channel. Repair a broken trust relationship | SP 800-53 IA-3, T1136.002 |
| 5. User accounts | Create and change user accounts. Reset passwords and unlock accounts. Treat leavers correctly. Create accounts from a list | SP 800-53 AC-2, T1136.002, T1098 |
| 6. Groups, scopes and AGDLP | Choose scope and type of a group. Build access with the AGDLP pattern. Explain why a new sign-in is needed. Find nested members of powerful groups | SP 800-53 AC-3, SP 800-53 AC-6, T1069.002, T1098.007 |
| 7. Organisational units and delegation | Plan and build OUs. Tell an OU from a container and from a group. Delegate one task to one group. Find delegated rights that are too wide | SP 800-53 AC-6, T1098, T1222.001 |
| 8. DNS and sites in a domain | Read SRV records of a domain. Create and delete records. Make dynamic updates safe. Connect subnets with sites | SP 800-81r2, T1018, T1557.001 |
| 9. Group Policy | Create edit and link a Group Policy object. Set the password rules of a domain. Refresh and check policies on a client. Explain computer and user settings | SP 800-63B, SP 800-53 CM-6, T1484.001 |
| 10. Which policy wins? | Predict which policy wins. Use link order enforced and block inheritance. Find out why a policy is filtered. Link settings to the right objects | SP 800-53 CM-6, T1484.001 |
| 11. Signing in with Kerberos and NTLM | Explain a Kerberos sign-in step by step. Read tickets with klist. Tell when Windows uses NTLM. Find both in the Security log | SP 800-63B, T1558, T1550.003, T1110 |
| 12. File shares and permissions | Read share and NTFS permissions. Work out the effective access over the network. Build a share with groups. Find shares that are too open | SP 800-53 AC-3, SP 800-53 AC-6, T1135, T1039 |
| 13. Service accounts and gMSA | Find out which account a service uses. Judge the risks of service accounts. Create and install a group managed service account. Move a service to it | SP 800-53 IA-5, SP 800-53 AC-6, T1078.002, T1558.003, CWE-250 |
| 14. Reports and bulk changes with PowerShell | Write filters for the directory. Export reports. Change many objects safely. Restore a deleted object | SP 800-53 AC-2, SP 800-53 CP-10, T1087.002 |
| 15. Entra ID and the hybrid company | Compare Active Directory with Entra ID. Follow an account through the sync. Read sign-in logs. Write two basic Conditional Access policies | SP 800-63B, SP 800-207, T1078.004, T1556.009 |
| 16. How attackers look at a domain | Name the usual weak spots of a domain. Find them with ordinary read access. Recognise the traces in the Security log. Close each of them | SP 800-53 SI-4, SP 800-53 RA-5, T1087.002, T1110.003, T1558.003, T1558.004, T1003.006, T1552.006, CWE-256, CWE-521 |
| 17. Protect the domain | Explain the tier model. Protect administration accounts. Switch on Windows LAPS and read a password. Audit changes in the directory | SP 800-53 AC-6, SP 800-53 IA-5, SP 800-53 AU-12, SP 800-207, T1078.002, T1003.001, T1550.002 |
| 18. Case file: the night of the 17th | Rebuild an attack on a domain from the log and the directory. Find every backdoor. Respond in the right order. Write a report | SP 800-61r3, T1110.003, T1558.003, T1136.002, T1098.007, T1484.001, T1003.006 |

## 29. Secure SDLC and threat modelling

| Lab | Objectives | Standards |
|---|---|---|
| 1. How software is made | Name the phases of making software, and what happens in each. Say where a flaw is born and where it is found. Put each security activity into the phase where it works. Sort security work into the four groups of the SSDF | SP 800-218, SAMM |
| 2. Requirements and abuse stories | Tell a wish from a requirement that can be tested. Write an abuse story: who, what, why. Answer each abuse story with a security requirement. Find requirements in catalogues and contracts. See which story has no answer yet | SP 800-218, ASVS 5.0, CWE-307, CWE-639, CWE-434 |
| 3. Draw how the data flows | Read and draw a data flow diagram. Know the rules that such a diagram must follow. Draw trust boundaries and see which flows cross them. Say what is out of scope and why | SP 800-154, SP 800-218, Threat Modeling Process |
| 4. STRIDE: what can go wrong? | Explain the six letters of STRIDE. Know which letters fit which kind of element. Put a threat on the right element, with the right letter. Write threats of your own so that others understand them | SP 800-154, CWE-287, CWE-285, CWE-778, CWE-319, CWE-400 |
| 5. Rate, choose and prove | Rate a threat by likelihood and impact, with facts. Choose between mitigate, eliminate, transfer and accept. Tell a measure that works from one that only looks good. Close a threat only when there is proof | SP 800-30r1, SP 800-154, Risk Rating Methodology, CWE-862, CWE-345, CWE-311 |
| 6. Attack trees: the cheapest way in | Build an attack tree with OR and AND. Calculate the cheapest way to the goal. See why a better door sometimes changes nothing. Spend a small budget where it raises the price of the attack | SP 800-154, SP 800-30r1, CWE-639, CWE-89, CWE-311 |
| 7. A whole model: the sailmaker's shop | Find the parts of a system in its files, not only in what people tell. Make a complete threat model from an empty page. Rate and answer five threats with facts. Carry out the first measures yourself | SP 800-154, SP 800-218, CWE-1392, CWE-472, CWE-312, CWE-1059, Threat Modeling Process |
| 8. A thing and its app: the TideTag | Draw trust boundaries around things that are in foreign hands. Find a shared key and an unsigned update in the files of a device. Know what an app must not leave on a telephone. See threats for people, not only for data. Know the basic rules for connected products | SP 800-213, SP 800-154, CWE-321, CWE-494, CWE-312, CWE-639, MASVS, IoT Top 10 |
| 9. Design review: eight old principles | Name the eight principles of Saltzer and Schroeder in plain words. Find weak points in a design document. Recommend a change instead of only saying no. Write down a decision, with its reason | SP 800-160v1r1, SP 800-218, CWE-636, CWE-250, CWE-656, CWE-657, A04:2021 |
| 10. A pipeline that says stop | Search for secrets in files and in the whole history. Read the report of a static scan, repair what is real and mark what is harmless. Find parts with known holes and decide about those without a repair. Build a gate that stops a bad change. Prove that the gate works | SP 800-218, SP 800-204D, CWE-798, CWE-89, CWE-328, CWE-338, CWE-1395, CICD-SEC-4, CICD-SEC-6 |
| 11. From the folder to the customer | Scan a running test system from outside, and read the result. Repair headers and settings that only show when the shop runs. Write a parts list and get answers out of it. Sign a version, and let production refuse everything else | SP 800-218, SP 800-204D, CWE-489, CWE-614, CWE-693, CWE-353, CWE-494, CICD-SEC-9, A05:2021, A08:2021 |
| 12. Four eyes, and what done means | Review a change for security, with a short list of questions. Write comments that lead to a better change. Write a test that proves that a stranger is refused, and see it fail first. Agree on a definition of done, and on owners for dangerous files | SP 800-218, CWE-862, CWE-636, CWE-532, Code Review Guide |
| 13. After the release: answer, repair, learn | Write a SECURITY.md that a finder can use. Find out since which version a hole exists. Look for the same mistake in other places. Write an own rule that finds this mistake for ever. Choose numbers that change something | SP 800-218, ISO/IEC 29147, ISO/IEC 30111, CWE-639, CWE-636 |
| 14. Case file: open on Saturday? | Go through the whole way from the design to the release. Decide what must be repaired today, what gets an owner and what is accepted. Prove each repair. Give a clear answer to the people who must decide | SP 800-218, SP 800-154, CWE-862, CWE-798, CWE-89, CWE-489, CWE-1395, A01:2021, A04:2021 |

## 30. Security operations

| Lab | Objectives | Standards |
|---|---|---|
| 1. The room where somebody watches | Say what a security operations centre does and what it does not do. Name the roles and the tools. Follow one alert from the list to the verdict. Know what an analyst may look at, and what not | SP 800-61r3, CSF 2.0 DE.CM, CSF 2.0 DE.AE, Control 8, Control 13 |
| 2. Which logs do we have? | Say which log answers which question. Find a source that has stopped sending. Tell "nothing happened" from "nobody looked". Choose new sources by the questions they answer | SP 800-92, CSF 2.0 DE.CM, Control 8, T1562.001, T1070, Logging Cheat Sheet |
| 3. The way of a log line | Read the priority number of a syslog line. Send the logs of a Linux server to a SIEM. Turn a plain line into fields. Find and repair a wrong time zone | RFC 5424, RFC 3164, RFC 5425, SP 800-92, Control 8.2, Control 8.4, Control 8.9 |
| 4. Ask the logs a question | Choose the right time range before anything else. Search with fields instead of words. Combine conditions with AND, OR, NOT and brackets. Save a search and use it in the terminal | SP 800-92, CSF 2.0 DE.AE, Control 8.11 |
| 5. Count, add, compare | Count and add up by a field. Calculate new fields and filter the result. Draw a count over time. Enrich a table with a list of your own | SP 800-92, CSF 2.0 DE.AE, Control 8.11 |
| 6. What does normal look like? | Describe the daily and weekly rhythm of a network. Notice what is missing and not only what is new. Set a limit with average and deviation. Build a dashboard that answers questions | SP 800-94, CSF 2.0 DE.CM, CSF 2.0 DE.AE-02, Control 8.11, Control 13 |
| 7. Eight alerts before coffee | Decide in which order to work. Tell true from benign and false positives with facts. Correct the severity of an alert. Join several alerts into one case and hand it over | SP 800-61r3, CSF 2.0 DE.AE, CSF 2.0 RS.MA, T1621, T1078, T1190, Control 17 |
| 8. Karen reports a mail | Take a reported mail apart without touching it. Find everybody who is affected: received, clicked, typed. Follow a stolen account. Contain and warn in the right order | SP 800-61r3, SP 800-177r1, T1566.002, T1078, T1534, Control 9, Control 14, Control 17 |
| 9. The loud one and the quiet one | Recognise brute force and password spraying in the logs. Read the reasons of failed sign-ins. Find the one attempt that worked. Follow the stolen account and stop it | T1110.001, T1110.003, T1078, T1021, SP 800-63B-4, CSF 2.0 DE.AE, Control 5, Control 6, Control 8.12 |
| 10. Who started whom? | Read a process tree. Decode a hidden command without running it. Find persistence, connections and other infected computers. Isolate, save evidence and clean in the right order | T1204.002, T1059.001, T1027, T1053.005, T1071.001, T1087.002, SP 800-61r3, SP 800-83r1, Control 10, Control 13.7 |
| 11. Footprints on the website | Read the phases of a web attack in an access log. Judge by status and size whether an attack worked. Decode what stands in a web address. Follow the attacker to a second address | T1595.003, T1190, T1083, T1110, A05:2025 Injection, A01:2025 Broken Access Control, A09:2025 Security Logging and Alerting Failures, CWE-89, CWE-22, Control 8, Control 16 |
| 12. Write it down for the machine | Read and repair a Sigma rule. Write a rule with selection, filter and condition. Test it against old data and remove the noise. Count over time with a correlation | T1059.001, T1204.002, T1110.003, T1036, CSF 2.0 DE.AE, SP 800-94, Control 8.11, Control 13 |
| 13. Let the machine do the boring part | Say what a playbook is and what belongs in it. Build an automatic playbook with conditions. Test it against old alerts for benefit and harm. Decide which steps need a person | SP 800-61r3, CSF 2.0 RS.MA, CSF 2.0 RS.MI, Control 17, T1078, T1110 |
| 14. What others have seen | Read a report and take the indicators out. Search the past for new indicators. Judge the quality of an indicator. Share your own findings safely | SP 800-150, CSF 2.0 ID.RA-02, T1071.001, T1583.001, Control 13, Control 17, ISO/IEC 27002:2022 5.7 |
| 15. Five minutes to eight | Write a handover that needs no telephone call. Calculate MTTD and MTTR, and know their traps. Find the cause of alert fatigue. Choose numbers that lead to a decision | SP 800-61r3, SP 800-55v1, CSF 2.0 RS.MA, CSF 2.0 ID.IM, Control 17 |
| 16. Case file: one night shift | Run a whole shift alone. Follow a story backwards, from the last trace to the first. Contain an attack, and live with the side effects. Hand over and report | T1566.001, T1059.001, T1053.005, T1555.004, T1078.002, T1490, T1071.001, SP 800-61r3, CSF 2.0 DE.AE, CSF 2.0 RS.MI, Control 5.5, Control 11, Control 17 |

## 31. Compliance and standards

| Lab | Objectives | Standards |
|---|---|---|
| 1. Law, standard, contract, policy | Tell law, standard, contract and policy apart. Find the duties in a contract. Decide which rule counts when two rules disagree. Say in honest words what a company can prove | ISO/IEC 27002:2022, control 5.31, NIST CSF 2.0 GV.OC-03 |
| 2. ISO 27001: the management system | Explain what a management system is. Find the clause of ISO/IEC 27001 for a task. Write a scope that an auditor accepts. Keep documents under control | ISO/IEC 27001:2022, clauses 4 to 10, ISO/IEC 27001:2022/Amd 1:2024, NIST CSF 2.0 GV |
| 3. Annex A: from risks to controls | Choose controls for a risk. Decide for each control whether it applies, and why. Find gaps between risks and controls. Make a treatment plan and freeze a version | ISO/IEC 27001:2022, 6.1.3 and Annex A, ISO/IEC 27002:2022, SP 800-30r1 |
| 4. Policies that people can follow | Tell policy, standard, procedure and guideline apart. Write rules that can be kept and checked. Handle exceptions with an end date. Compare a policy with the real settings | ISO/IEC 27002:2022, control 5.1, SP 800-63B-4, SP 800-12r1, Control 5 |
| 5. PCI DSS: where is the card data? | Find card numbers in files and sort out false alarms. Know what may never be stored. Decide which systems are in scope. Make the scope smaller with segmentation and a payment provider | PCI DSS 4.0.1: 3.3.1, 3.4.1, 3.5.1, 11.4.5, 12.5.2, Control 3, Control 12 |
| 6. PCI DSS: prove it | Turn a requirement into a command that proves it. Notice a gap before the assessor does. Hand in evidence without secrets. Protect evidence against later changes | PCI DSS 4.0.1: 1.2.7, 3.5.1, 8.2.5, 8.2.6, 8.3.4, 8.4.2, 10.5.1, 10.6.1, SP 800-92, Control 5, Control 8 |
| 7. SOC 2: read the report | Tell SOC 1, SOC 2 and SOC 3 apart, and type 1 from type 2. Find the opinion, the period and the exceptions in a report. Do your own part of a shared control. Take a random sample | Trust Services Criteria 2017, with the points of focus of 2022, ISO/IEC 27002:2022, controls 5.19 to 5.22, Control 15 |
| 8. GDPR: the record of processing | Tell controller, processor and joint controllers apart. Choose a lawful basis. Find personal data in a database that nobody has listed. Check a processor contract and a transfer | GDPR articles 5, 6, 26, 28, 30, 35, 44 to 49, ISO/IEC 27701, NIST Privacy Framework 1.0, Control 3 |
| 9. GDPR: requests and breaches | Check who is asking without asking for too much. Collect the data of one person from a database and from files. Take out the data of other people. Report a breach as a processor | GDPR articles 12, 15 to 22, 33, 34, SP 800-122, CWE-359, CWE-639 |
| 10. India's DPDP Act | Name the parts of the DPDP Act that count today and those that come in May 2027. Translate its words into those of the GDPR. Check a consent and a notice. Prepare a breach message for India | Digital Personal Data Protection Act, 2023, Digital Personal Data Protection Rules, 2025 (G.S.R. 846(E)), ISO/IEC 27701 |
| 11. HIPAA, NIS2, DORA and the CRA | Decide which sector rule counts for a company. Calculate the deadlines for reports. Compare a company with the ten measures of NIS2. Check a digital product against the Cyber Resilience Act | Directive (EU) 2022/2555 (NIS2), articles 20, 21, 23, Regulation (EU) 2022/2554 (DORA), article 19, Regulation (EU) 2024/2847 (CRA), articles 13, 14, 45 CFR Part 164 (HIPAA), SP 800-66r2 |
| 12. The internal audit | Plan an audit: criteria, scope, independence. Check accounts and settings against a rule. Take a sample and know its limits. Write results that others can repeat | ISO/IEC 27001:2022, 9.2, ISO 19011:2026, SP 800-53A, Control 5, Control 11 |
| 13. Findings, causes and the certificate | Tell a major from a minor nonconformity. Write a finding with rule, fact and effect. Find a cause that is not a person. Check a corrective action with PowerShell | ISO/IEC 27001:2022, 10.2, ISO/IEC 17021-1:2015, Control 4, Control 5, SP 800-53A |
| 14. Questions to and from suppliers | Answer a security questionnaire truthfully and with evidence. Sort suppliers by risk. Find contradictions in the answers of a supplier. Put the right clauses into a contract | ISO/IEC 27002:2022, controls 5.19 to 5.22, SP 800-161r1, NIST CSF 2.0 GV.SC, Control 15 |
| 15. Case file: the day of the audit | Collect evidence for a customer audit and repair what is wrong. Secure and measure a leak of personal data and card data. Decide who has to know it, and until when. Find a cause and write an honest report | UK GDPR articles 33 and 34, PCI DSS 4.0.1: 12.10, ISO/IEC 27001:2022, 10.2, SP 800-61r3, CWE-552 |

## 32. Toolkit and lab hygiene

| Lab | Objectives | Standards |
|---|---|---|
| 1. What belongs in a toolkit | Keep an inventory of your tools and know where each one comes from. Decide what you may do with a tool and what not. Read a permission with its dates and addresses. Write a script that stops you before a mistake | SP 800-115, Control 2 |
| 2. Planning a home lab | Calculate what a practice lab needs. Choose the right network for the attack machine and the targets. Find an open door from the internet into a lab. Pick an address range that does not collide with others | SP 800-125, SP 800-125B, Control 12 |
| 3. Building the lab | Build machines from one golden image. Prove who can reach whom. Take snapshots before every exercise. Reset a whole lab with one script | SP 800-125, Control 4 |
| 4. Downloads that you can trust | Explain what a checksum proves and what it does not. Verify a signature and read what was signed. Check a public key over a second way. Add a package source that is bound to one key | T1195.002, T1553.006, CWE-494, CWE-347, SP 800-218, A08:2021 |
| 5. Installing tools properly | Choose the right way to install a tool. Keep the libraries of tools apart. Pin a version and find out later what was installed. Remove a tool with everything that belongs to it | T1195.001, T1036.005, CWE-1104, CWE-427, SP 800-218, Control 2 |
| 6. The terminal as a workplace | Work in several panes and windows. Leave a session and come back without losing anything. Keep a history with date and time. Record a whole session and play it again | SP 800-115, SP 800-92, CWE-214 |
| 7. A browser for testing | Use one browser profile for each client. Send the traffic of one profile through a proxy. Explain what it means to trust the authority of a proxy. Judge an extension by its permissions | T1176, T1553.004, T1539, A07:2021, Control 9 |
| 8. Word lists and own scripts | Clean a word list and remove double lines. Make a list smaller so that it fits the target. Recognise data that you must not keep. Write a script that survives strange file names. Keep a repository without secrets | T1595.003, T1110.003, CWE-798, CWE-78, A07:2021 |
| 9. Notes, pictures and proof | Set up the same folders for every engagement. Preserve originals and prove that they are unchanged. Read and remove metadata. Bring times from several sources onto one clock | T1592, SP 800-86, SP 800-115, CWE-1230 |
| 10. Passwords, keys and tokens | Keep every password in one encrypted store. Use one protected SSH key for each client. Find secrets in notes and know what a scanner misses. Recognise a token that can do too much | T1552.001, T1552.004, CWE-256, CWE-312, CWE-798, SP 800-63B, Control 5, Control 6 |
| 11. The data of your clients | Keep the data of one client in one encrypted volume. Explain why overwriting does not work on an SSD. Find all copies of a file. Destroy data by destroying the key | SP 800-88r2, SP 800-111, CWE-226, CWE-311, CWE-459, Control 3 |
| 12. Handling unknown files safely | Prepare an isolated machine for unknown files. Transport a sample so that nobody starts it by accident. Test a virus scanner without malware. Pass on addresses and hashes in a safe form | T1027.013, T1204.002, T1547, SP 800-83r1, Control 10 |
| 13. Clean work during a test | Send your traffic through the agreed address and prove it. Choose a speed that does no harm. Notice trouble and stop in time. Write a message that helps the client | SP 800-115, T1595.003, T1499 |
| 14. Backups and rebuilding | Decide what is saved and what is built again. Make encrypted backups in two places. Test a backup down to the last byte. Write a script that sets up a new computer and may run twice | SP 800-34r1, SP 800-209, Control 11, T1490 |
| 15. Keeping up | Choose sources that are worth the time. Compare advisories with your own inventory. Let the computer look for new versions. Make a learning plan that lasts | SP 800-40r4, SP 800-150, Control 7 |
| 16. Case file: seat 41 | Judge what a finder can really read. Find every key and token that was on a computer. Close the doors and only these. Tell a client what has happened. Write a timeline and a report | SP 800-61r3, SP 800-111, CWE-311, CWE-522, Control 3, Control 17 |

## Commands in the Linux terminal

- **Getting around:** `pwd` `cd` `ls` `tree` `pushd` `popd` `dirs` `realpath` `readlink` `basename` `dirname` `clear`
- **Files and folders:** `touch` `mkdir` `rmdir` `cp` `mv` `rm` `ln` `stat` `file` `mktemp` `shred`
- **Reading files:** `cat` `less` `more` `head` `tail` `wc` `nl` `tac` `rev` `fold` `diff` `cmp` `comm` `strings` `xxd` `hexdump`
- **Editing:** `nano` `vim` `vi`
- **Searching:** `find` `locate` `grep` `which` `whereis` `xargs`
- **Text processing:** `sort` `uniq` `cut` `tr` `paste` `tee` `column` `sed` `awk` `jq` `join` `split` `shuf` `iconv` `dos2unix` `unix2dos` `od` `numfmt` `expand` `unexpand` `gawk` `zgrep` `base64` `md5sum` `sha1sum` `sha256sum`
- **Permissions and users:** `chmod` `chown` `chgrp` `umask` `whoami` `id` `groups` `sudo` `su` `passwd` `who` `w` `last`
- **Processes and jobs:** `ps` `pstree` `top` `kill` `pkill` `killall` `pgrep` `jobs` `fg` `bg` `wait` `nohup` `nice` `renice` `sleep` `time` `timeout` `watch` `ionice` `strace` `ulimit` `nproc`
- **Shell and scripting:** `echo` `printf` `export` `declare` `local` `readonly` `getopts` `trap` `let` `mapfile` `readarray` `shopt` `exec` `env` `printenv` `set` `unset` `alias` `unalias` `source` `history` `type` `read` `test` `seq` `true` `false` `bash` `exit` `yes` `shellcheck`
- **Archives:** `tar` `gzip` `gunzip` `zcat` `zip` `unzip`
- **Packages:** `apt` `dpkg` `apt-cache` `apt-mark`
- **Network:** `ip` `ping` `ss` `curl` `wget` `dig` `host` `nslookup` `traceroute` `ssh` `scp` `netplan` `resolvectl` `ufw` `telnet`
- **Services and logs:** `systemctl` `service` `systemd-analyze` `journalctl` `logger` `logrotate` `dmesg` `crontab` `run-parts` `at` `atq` `atrm` `timedatectl` `hostnamectl` `nginx` `auditctl` `augenrules` `ausearch`
- **Accounts and access:** `useradd` `adduser` `usermod` `userdel` `groupadd` `groupdel` `gpasswd` `chage` `chpasswd` `getent` `visudo` `setfacl` `getfacl` `fail2ban-client` `lynis` `gpg`
- **Remote access:** `ssh-keygen` `ssh-copy-id` `ssh-agent` `ssh-add` `ssh-keyscan` `sshd` `rsync`
- **Disks:** `mount` `umount` `findmnt` `fdisk` `mkfs.ext4` `blkid` `truncate` `lsof` `fuser` `swapon` `pvcreate` `pvs` `vgcreate` `vgextend` `vgs` `lvcreate` `lvextend` `lvs` `lvremove` `resize2fs` `fallocate` `mkswap` `swapoff` `fsck`
- **System info:** `uname` `hostname` `uptime` `date` `cal` `df` `du` `free` `lsblk` `lscpu` `vmstat` `iostat` `iotop` `sysctl` `lsmod` `modprobe` `modinfo` `update-grub`
- **Help:** `man` `apropos` `whatis` `help` `updatedb`
