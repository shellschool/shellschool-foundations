# Handling unknown files safely

Sooner or later, somebody sends you a file and asks: is that dangerous? People who analyse malware for a living have a whole track of its own for that. This lab teaches what comes before, and what everybody in security needs: how to receive, store, look at and pass on such a file, without becoming its next victim.

## What you'll learn

- How to transport a sample so that nobody starts it by accident
- How to test a virus scanner without any malware
- How to prepare a machine without a way out, and in which order
- How to pass on the result safely

## Three rules

1. **Never on your own computer.** Not "only quickly". A file is opened in a machine that you can throw away. Hashing and writing it down happen on your computer. Everything that opens the file, and that includes unpacking, belongs into the quarantine. Listing a locked archive and scanning it are a small risk, because these programs have holes, too. Many teams accept it on a patched computer. If the sample is truly dangerous, do that inside as well.
2. **Read before you run.** Most questions can be answered without starting anything. Starting is a job for specialists with a prepared lab.
3. **Write it down.** What, from whom, when, with which hash. Next month the same file comes from another client, and you will know it.

This lab contains **no malware**. The sample is a text written for training. The harmful lines are only words in a variable.

## The locked archive

Samples travel in an archive with the password **`infected`**. That is a convention all over the world, and everybody knows the word. It is a safety catch, not a secret:

- a double click does not start anything
- mail filters and virus scanners on the way do not delete or change the file
- the ending of the file no longer invites anybody to open it

```bash
7z a -pinfected -mhe=on sample.7z sample.bin     # pack
7z l -pinfected sample.7z                        # list
7z x -pinfected sample.7z                        # unpack, only in the quarantine
```

Between `-p` and the password there is no space. `-mhe=on` hides the **names** of the files, too. A ZIP archive always shows the names, even with a password. If the file contains data of a client, choose a real password and send it another way.

## Testing the scanner

How do you know that a virus scanner works? In the 1990s, EICAR and the makers of scanners agreed on a **test file**: 68 characters that do nothing, and that every scanner must report. Its SHA-256 always begins with `275a021b`. Use it to test alarms, mail filters and backups. Never use real malware for that.

`clamscan` is the scanner of ClamAV, a free program:

```bash
clamscan -r folder                         # with all folders inside
clamscan --alert-encrypted=yes file.7z     # report what it cannot look into
```

A scanner knows what somebody has already seen. "OK" means: not known. For an archive with a password it even means: I could not look inside. With the option, it at least says so.

You can teach it a file yourself. A signature with a hash is one line:

```bash
sigtool --sha256 sample.7z > own.hsb
clamscan -d own.hsb -r /home
```

This finds exactly this file and no other: one changed character, and the hash is a new one.

## The quarantine

You built such a machine in module 7, lab 2, and there you also let the sample run. Here nothing is started, and the machine is built **before** the file arrives. Every bridge has to go:

| Bridge | Why it is dangerous |
|---|---|
| Network | the program can send data, fetch orders, and look at other computers |
| Shared folder | it can read and encrypt the files of the host |
| Shared clipboard | it can read what you have just copied, for example a password |
| Your accounts | the machine must not know any password, key or mail account of yours |

The order is important:

1. Off: host-only network, no shared folder, no clipboard.
2. Start it, and take the snapshot `empty`.
3. Bring the **locked** archive in, over the host-only network.
4. **Pull the cable.** `slipway controlvm quarantine setlinkstate1 off`
5. Only now unpack, in the window of the machine.
6. At the end: back to the snapshot. Nothing comes out of the machine except what you typed yourself.

A virtual machine is a strong wall, but not a perfect one. Keep the hypervisor up to date, and do not use the computer with the data of your clients for truly dangerous samples.

## Looking without starting

| Command | Question |
|---|---|
| `file sample` | What is it really? The ending of a name proves nothing |
| `sha256sum sample` | Is it known? You can search for the hash without giving anything away |
| `strings sample` | Which readable texts are in it: addresses, paths, messages? |
| `less sample` | For scripts: read them |

`file` looks at the first bytes. A picture begins with `PNG`, a program for Linux with `ELF`, one for Windows with `MZ`, a 7-Zip archive with `7z`. A program with the ending `.png` has something to hide.

`strings` works with every kind of file. Finished programs have thousands of lines, so search in them: `strings -n 8 sample | grep -iE 'http|host|/tmp|agent'`. If a program shows hardly any text at all, it is probably packed, and that is a hint as well. More belongs into the track Malware Analysis.

Look for: an address on the internet, paths to keys and passwords, places from which programs start by themselves (on Linux `~/.config/autostart`, `~/.bashrc`, cron, systemd), and a friendly message that hides all that.

**Public scanning services** on the internet check a file with many scanners. Whatever you upload there can be downloaded by other customers, and an attacker can watch for his own file. Search for the hash first. Upload only what the whole world may have.

## Passing it on

Your report goes through mail programs that turn every address into a link. So addresses are **defanged**:

```
http://203.0.113.99/gate   ->   hxxp://203[.]0[.]113[.]99/gate
```

A good short report has: what was it, how did it come, what does it want, how do you recognise it (addresses, paths, hashes, called **indicators**), and what should the client do now.

## Walkthrough

1. `sha256sum test/eicar.com`.
2. `clamscan test`.
3. `clamscan --alert-encrypted=yes invoice-viewer.7z`.
4. `7z l -pinfected invoice-viewer.7z`.
5. One line for `LOG.md`.
6. Search the hash in `known.txt`.
7. Close all bridges of `quarantine`, start it, snapshot `empty`.
8. `scp` the locked archive into it, then pull the cable.
9. Unpack in the window of the machine.
10. `file logo.png`.
11. `strings logo.png`.
12. Read the script, then `result.md` with two defanged servers.
13. `sigtool` and `clamscan -d`.
14. Power off, restore `empty`.

## Further reading

- [EICAR, the anti-malware test file](https://www.eicar.org/download-anti-malware-testfile/)
- [ClamAV documentation](https://docs.clamav.net/)
- [NIST SP 800-83 Rev. 1, Guide to Malware Incident Prevention and Handling](https://csrc.nist.gov/pubs/sp/800/83/r1/final)
- [MITRE ATT&CK T1547, starting again at every login](https://attack.mitre.org/techniques/T1547/)
