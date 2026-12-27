# Notes, pictures and proof

In module 25 you collected evidence with a ready-made notebook. In real life, you have a folder, a terminal, and a colleague who throws everything into `~/inbox`. This lab shows how to build order out of plain files, how to prove that nothing was changed, and what pictures and documents tell about you behind your back.

## What you'll learn

- A folder structure that everybody in the team understands
- How to keep originals, and prove that they are originals
- What hidden data is in photos and documents, and how to remove it
- How to bring times from several sources onto one clock

## The same folders every time

```
engagements/2026-11-northpier/
  notes/       one file for each day
  evidence/    originals, never changed
  logs/        output of tools, recordings of the terminal
  report/      cleaned copies and the text
  scope.txt, permission.pdf
```

Date first in the name, year before month before day: then the list sorts itself. `mkdir -p` makes a whole path at once, and braces repeat a part:

```bash
mkdir -p ~/engagements/2026-11-northpier/{notes,evidence,logs,report}
```

## Notes that help in three weeks

One file for each day, one line for each thing you do, with the **time in UTC**, what, where, and the result. Also write down what did **not** work, everything that you created or changed at the client, and every telephone call.

```
09:15 UTC  sorted the evidence of yesterday, hashes in evidence/SHA256SUMS
09:40 UTC  keel on stage, ports 22 and 443 open, see logs/keel-0940.txt
```

Let the computer write the time:

```bash
echo "$(date -u +%H:%M) UTC  sorted the evidence" >> notes/$(date -u +%F).md
```

## Originals

An **original** is the file as it came from the tool or the camera. The rules:

1. Copy with `cp -p`, so that the time of the last change stays.
2. Take away the right to write: `chmod a-w`. That is a seat belt, not a lock: you own the file and could undo it. But it stops accidents.
3. Make the hashes on the same day: `sha256sum *.* > SHA256SUMS`.
   With `*` alone, the list would contain a line about itself on the second run, and the check of that line fails.
4. Sign the list, or send it to somebody else. `gpg --clear-sign SHA256SUMS` writes `SHA256SUMS.asc`, which has the readable list and your signature in one file.
5. Work only on copies.

If a case could end in court, there is one more rule, the **chain of custody**: a list of who had the evidence, from when to when, and where it was kept.

## Hidden data

A file knows more than it shows. **EXIF** data in photos hold the camera, the time, often the place and a name. PDF and office documents hold author, program, title and dates. `exiftool` reads them all:

```bash
exiftool photo.jpg                     # everything
exiftool -s -time:all photo.jpg        # all times, with short names
exiftool -n -GPSPosition photo.jpg     # the place, as plain numbers
```

| Tag | What it tells |
|---|---|
| `DateTimeOriginal` | when the picture was taken, in **local time** |
| `OffsetTimeOriginal` | the difference to UTC, if the camera knows it. `+01:00` means: take one hour away to get UTC |
| `GPSPosition` | the place, often exact to a few metres |
| `Artist`, `Author` | a name |
| `Title`, `Creator` | in documents, often left over from the template |

That helps you twice. Files on the website of a client tell you names, programs and even folder names. And your own report tells the client the same about you. An old report used as a template, with the name of another client still in the title, has cost firms a contract.

Remove everything from a **copy**:

```bash
exiftool -all= -o report/photo.jpg evidence/IMG_2041.jpg
```

`-o` writes a new file. Without it, exiftool changes the file itself and keeps the old one as `IMG_2041.jpg_original`. With `-overwrite_original` it keeps nothing.

Two warnings:

- In a real **PDF**, exiftool only hides the old data. They can be brought back. The maker of the tool says so himself. Export the document again without them, or rebuild the file afterwards with `qpdf --linearize`. In this simulation they are really gone.
- Hidden data is only the invisible part. Look at the picture itself: other tabs, a clock, a name on a note at the screen.

## One clock

"There was an alarm at 16:21." Whose 16:21? Before you compare logs, bring all of them to UTC. `date` does it:

```bash
date -u -d '2026-11-17 16:21 +0100'
```

The text after `-d` holds the date, the time, and the zone. In winter, central Europe is `+0100` and Britain `+0000`, in summer both have one hour more. Better than a guess: ask the client which zone his log uses.

A few seconds or a minute of difference are normal. A clock that is not set by the network can be wrong by much more, so write down the difference at the beginning of a test.

## Walkthrough

1. `mkdir -p` with braces.
2. One line with `date -u` into the notes of today.
3. `cp -p` three files into `evidence`.
4. `chmod a-w evidence/*`.
5. `cd evidence`, `sha256sum *.* > SHA256SUMS`.
6. `gpg --clear-sign SHA256SUMS`.
7. `exiftool` on the photo: time and offset.
8. The position.
9. `exiftool -all= -o report/photo.jpg ...`
10. `exiftool` on the draft.
11. A cleaned copy of the draft.
12. 16:21 at UTC+1 is 15:21 UTC. Read the log.
13. Case Desk: six questions of a client.

## Further reading

- [ExifTool by Phil Harvey](https://exiftool.org/)
- [NIST SP 800-86, Guide to Integrating Forensic Techniques into Incident Response](https://csrc.nist.gov/pubs/sp/800/86/final)
- [RFC 3227, Guidelines for Evidence Collection and Archiving](https://www.rfc-editor.org/rfc/rfc3227)
