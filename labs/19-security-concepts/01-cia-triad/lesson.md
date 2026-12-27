# Three ways to lose

## What you'll learn
- The three goals of security: confidentiality, integrity, availability
- How the damage looks when one of them is lost
- Which tools protect which goal
- Why the three pull in different directions

## The CIA triad
Security sounds like locks and hackers. It begins with a simpler question: **what must stay true about our information?** There are three answers, and almost everything in this module goes back to them.

| Goal | The promise | Lost when |
|---|---|---|
| **Confidentiality** | Only those who may read it can read it | Somebody sees, copies or overhears it |
| **Integrity** | It is correct and complete, and only changed by those who may | Somebody or something changes it, on purpose or by mistake |
| **Availability** | It is there when it is needed | It is deleted, blocked, too slow or switched off |

The first letters give the name **CIA triad**. It has nothing to do with the American agency.

One incident can hit more than one goal. Somebody who encrypts all your files takes away availability. If he copied them first, confidentiality is gone as well.

## Who read it?
You lose confidentiality in silence. The list is still there, every number is right, and nothing is broken. That is why many thefts are noticed only months later.

Two questions help:

1. **Who could read it?** Look at the rights. On Linux, `ls -l` shows them. In `-rw-rw-r--` the last three characters are for *everybody else*: here they may read.
2. **Who did read it?** Look at the log, if there is one. The file server of Harbourline writes a line for each file that somebody opens:

```
Nov 18 08:21:15 files01 smbd_audit[2211]: tyler|10.20.4.66|office|openat|ok|r|crew/salaries.csv
```

The fields between the bars are: user, address of his computer, share, action, result, `r` for reading or `w` for writing, and the file.

```
grep salaries /var/log/samba/audit.log     who opened this file?
getent group personnel                          who belongs to this group?
```

To close a file for everybody else and keep it for the owner and the group: `sudo chmod 640 file`. Owner 6 (read and write), group 4 (read), others 0 (nothing).

**What you cannot repair:** somebody who has read a secret knows it. Closing the file protects only the future.

## Is it still true?
Integrity means that you can rely on the data. A loading plan that is wrong is worse than no plan, because people act on it.

You learned in earlier modules what a **hash** is: a fingerprint of a file. Change one letter, and the fingerprint is another one. So you write down the fingerprint of the approved file, and compare later:

```
cd /srv/yard
sha256sum -c SHA256SUMS
berths.csv: OK
cranes.csv: OK
loading-plan.csv: FAILED
```

`diff old new` shows which lines are different. Lines with `<` are from the first file, lines with `>` from the second one.

Keep the fingerprints in a place where the file itself is not. Somebody who can change both changes both.

Integrity is also about people. Two more words belong to it:

- **Accountability**: every action can be traced to one person. A shared account destroys that.
- **Authenticity** and **non-repudiation**: a message really comes from the person it names, and this person cannot deny it later. Digital signatures do this. They are a subject of the module on cryptography.

## Is it there?
Availability is lost through attacks, but much more often through mistakes, broken parts, full disks and power cuts. For the customer it makes no difference.

```
systemctl status portal          does it run? since when?
journalctl -u portal             what happened to it?
sudo systemctl enable --now portal     start it now, and at every boot
```

Protection means: a second one of everything important, **backups** that were tested, monitoring that notices a failure before the customers do, and people who know what to do.

## Which goal, which tool

| Goal | Typical tools |
|---|---|
| Confidentiality | Rights, encryption, sign-in, sorting data by how secret it is |
| Integrity | Hashes, signatures, rights to write, two people for one approval, logs |
| Availability | Backups, spare parts, updates that were planned, monitoring, a plan for emergencies |

**How serious is it?** The American standard FIPS 199 rates each goal separately as low, moderate or high. That is useful, because the answers differ. For a public price list, confidentiality is low and integrity is high. For the control of a crane, integrity and availability come first. For a list of illnesses, confidentiality does.

## More of one, less of another
The three goals pull in different directions.

- Take the rights away from everybody, and the list is perfectly secret. But nobody can pay the salaries.
- Make ten copies, so that one is always there. Now there are ten places from which it can be stolen.
- Ask for two signatures for every change, and errors become rare. But at night, nobody can repair anything.

There is no setting that is right for all systems. Security work is finding the right amount **for this system**, and being able to say why.

## Walkthrough
1. Open **Operations** and count the red lamps: three.
2. Salary list: confidentiality. Crane 2: integrity. Customer portal: availability.
3. `grep salaries /var/log/samba/audit.log`, then `getent group personnel`. Tyler is not in the group.
4. `tail -n +2 /srv/office/crew/salaries.csv | wc -l` gives 14.
5. `sudo chmod 640 /srv/office/crew/salaries.csv`
6. `cd /srv/yard`, then `sha256sum -c SHA256SUMS`: `loading-plan.csv` has FAILED.
7. `diff loading-plan.csv approved/loading-plan.csv`: 24100 kilograms, and not 2410.
8. `sudo cp approved/loading-plan.csv loading-plan.csv`, then check the sums again.
9. `grep loading-plan /var/log/samba/audit.log`: the change was made with the account `yard`.
10. `journalctl -u portal`: Martin stopped it for an update, and forgot to start it.
11. `sudo systemctl enable --now portal`
12. Open the mail of Mary, press `Reply` and choose the answer that keeps all three goals in mind.

## Further reading
- [NIST SP 800-12 Rev. 1: An Introduction to Information Security](https://csrc.nist.gov/pubs/sp/800/12/r1/final)
- [FIPS 199: Standards for Security Categorization](https://csrc.nist.gov/pubs/fips/199/final)
- [ISO/IEC 27000: overview of the standards for information security](https://www.iso.org/standard/27000)
