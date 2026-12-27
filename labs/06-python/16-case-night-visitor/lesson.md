# Case file: the night visitor

## What you'll learn
- How to go through a case, from the first hash to the report
- How to connect several logs to one story
- How to find a hidden rhythm in network data
- How to write down findings, so that others can act

This is the last lab of the module. There is not much new here. You use what you have: files, patterns, JSON, CSV, bytes, hashes and times. Your programs from earlier labs are not on this computer, but you may look at the lessons again, and write them better this time.

## Go through a case
| Step | Question |
|---|---|
| 1. Secure | Is the evidence complete and unchanged? |
| 2. Read | What is in each file? Look at the first lines before you write a program |
| 3. Follow | Take one thing that you know, an address or a time, and search for it everywhere |
| 4. Check | What else could explain it? What does not fit? |
| 5. Report | What happened, how do you know, what has to be done? |

Work on copies, and never change the originals. In this lab, the files are write-protected for this reason. Write down what you do.

The guide of NIST for incidents is SP 800-61, and the one for evidence is SP 800-86.

## Check the evidence
A **manifest** is a list of hashes, made when the files were collected. In Python:

```python
hashlib.sha256(Path("case/x.log").read_bytes()).hexdigest()
```

In the shell, `sha256sum -c manifest.txt` does it. It looks for the files in the current folder, so go there first.

## Who came in
Many failures are noise: every server on the internet gets them all day. The interesting line is the **success after failures** from the same address. So count failures per address while you go through the log, and look at the counter when a login works.

The order matters. A colleague who logs in and mistypes something later is no intruder. And somebody with two typing mistakes is a person with cold fingers. This is why the threshold is an option.

MITRE ATT&CK calls the two parts T1110, Brute Force, and T1078, Valid Accounts.

## What did he do
With the address, you go to the next log. In JSON Lines, every line is an object:

```python
entry = json.loads(line)
if entry["ip"] == address: ...
```

Compare the **value**. If you search for the text `192.0.2.1` in the line, you also find `192.0.2.10`.

`GET` reads, `POST` sends. The status 201 means "created": something new is on the server now.

## Read a strange file
Do not run it. Do not import it: that is the same. Read it as text and look for the interesting parts.

Programs that do not want to be found hide their settings. A simple way is two layers: XOR with a key, and Base64 around it, so that it looks like normal text. To read it, go backwards: first Base64, then XOR.

You take values out of the text with patterns. With `re.MULTILINE`, the sign `^` fits at the beginning of every line:

```python
re.search(r"^SPEED = (\w+)", text, re.MULTILINE)[1]
```

`int("0x10", 0)` gives 16, and `int("16", 0)` gives 16 too. The base 0 means: look at the beginning and decide yourself.

`updater.py` in this lab is a sample for training. It has the look of a backdoor and no function.

## The rhythm of a machine
People click irregularly. Programs that wait for orders ask at fixed times: every minute, every ten minutes. This is called **beaconing**. Each connection is small and looks harmless. All together are like the ticking of a clock.

To find it:

1. Collect the times for each pair of source and target.
2. Work out the pauses between neighbours: `zip(when, when[1:])` gives the pairs.
3. If there are enough connections and all pauses are nearly the same, report it.

```python
when = [3, 13, 23, 34]
[b - a for a, b in zip(when, when[1:])]     # [10, 10, 11]
```

`d.setdefault(key, []).append(x)` puts x on the list of this key, and makes the list when it is the first one.

Not every rhythm is bad: backups, clocks and updates have one as well. The tool shows candidates, and you know the network. Clever programs change their pauses on purpose, which is called **jitter**. Then you need more generous limits.

Also look at the **size**. Many small connections and suddenly some big ones: something has left the house. This is **exfiltration**, T1041.

## Hand it over
**IOC** means indicator of compromise: an address, a hash, a name of a file, everything that others can search for or block. Write them as JSON, because programs will read them:

```json
{
  "addresses": ["192.0.2.66", "192.0.2.67"],
  "account": "someone",
  "sha256": "0f3a..."
}
```

A good report separates what you **know** from what you **suppose**. "The account of marcus was used" is known. "Marcus did it" is not. When personal data has left the house, there are deadlines by law. In the European Union it is 72 hours to the data protection authority. So tell the responsible person at once.

## Walkthrough
1. `cat ticket-2318.txt`, `cd case`, `sha256sum -c manifest.txt`, `cd ..`
2. 23 lines with `Failed password`
3. `intruder.py`: count failures per address, look at the counter at `Accepted`
4. `visits.py`: `json.loads(line)`, compare `entry["ip"]`
5. The POST to `/admin/files` was at 02:19:05
6. `unhide.py`: `KEY` and `BLOB` with patterns, Base64, XOR
7. The server is 203.0.113.77, port 8443
8. `rhythm.py`: times for each pair, pauses, compare the longest with the shortest
9. The bytes to 203.0.113.77: 117169847
10. `case/iocs.json`, then `python3 -m json.tool case/iocs.json`
11. Fill in the report

## Further reading
- [NIST SP 800-61 Rev. 3: incident response](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [NIST SP 800-86: forensic techniques](https://csrc.nist.gov/pubs/sp/800/86/final)
- [MITRE ATT&CK T1071.001: web protocols](https://attack.mitre.org/techniques/T1071/001/)
