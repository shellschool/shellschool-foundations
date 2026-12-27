# Notes, pictures and proof

Build a folder that every colleague understands, keep originals untouched, read the hidden data of photos and documents, and find out which command set off an alarm.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/32-toolkit/09-evidence) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A place for everything

### 1. Make a home for this job: `~/engagements/2026-11-northpier`, and in it the folders `notes`, `evidence`, `logs` and `report`

If every job has the same folders, every colleague finds everything, also when you are ill. `~/engagements` is the shelf, and each client gets a box.

```
mkdir -p ~/engagements/2026-11-northpier/{notes,evidence,logs,report}
```

### 2. Write the first line of today's notes into `notes/2026-11-18.md`. It begins with the time, like `09:15 UTC`, and says what you do

A note without a time is a memory. With a time it can be compared with the logs of the client. Let `date` write it, then it is right.

```
cd ~/engagements/2026-11-northpier
echo "$(date -u +%H:%M) UTC  sorting the evidence of yesterday" >> notes/2026-11-18.md
```

## Originals

### 3. Copy the two pictures and `scan.txt` from `~/inbox` into `evidence`, so that they keep the time of their last change

`cp` alone would give every copy the time of now. But the time when the file was last changed is a part of the evidence.

```
cp -p ~/inbox/IMG_2041.jpg ~/inbox/shot-login.png ~/inbox/scan.txt evidence/
```

### 4. These are originals now. Take away the right to write from all three, also from yourself

Now nobody writes into them by accident, neither a tool nor you at eleven at night. You could take it back at any time. It is a seat belt, not a lock.

```
chmod a-w evidence/*
```

### 5. Write the SHA-256 of all three into `evidence/SHA256SUMS`

From today, everybody can check that these files are the same. Make the list inside the folder, so that it holds only names and no paths.

```
cd evidence
sha256sum *.* > SHA256SUMS
```

### 6. Sign this list with your gpg key as a readable text. That makes `SHA256SUMS.asc`

You could still change a file and then make a new list. With a signature, the list belongs to this day and to you. Even better: also send it to the client.

```
gpg --clear-sign SHA256SUMS
```

## What files tell

### 7. Ask the photo `IMG_2041.jpg` with `exiftool`. At what time was it taken, in **UTC**?

A camera writes local time. Whether that is London or Berlin stands in another field, if the camera knows it at all.

- `exiftool FILE` shows everything. Look for "Date/Time Original" and "Offset Time Original".
- 16:20:05 with an offset of +01:00. The clock on the wall is one hour ahead of UTC.

**Answer:** `15:20`

### 8. The photo also says who took it and where. Which degree of latitude is it? Whole degrees are enough

Whoever gets this photo knows the name of your colleague and where he stood, exact to a few metres. Now think of a photo from the server room of a client.

- Look for the lines that begin with GPS.
- `exiftool -GPSLatitude FILE` shows only this one.

**Answer:** `51`

### 9. For the report, make a copy `report/photo.jpg` that tells nothing about camera, person and place. The original stays as it is

The report needs the picture and not the story behind it. So you clean a copy, and the original stays in the evidence, with its hash.

```
cd ~/engagements/2026-11-northpier
exiftool -all= -o report/photo.jpg evidence/IMG_2041.jpg
```

### 10. Simon has used an old report as a template. Which other client does `~/inbox/report-draft.pdf` name in its hidden data?

A template saves an hour, and it brings the past along. The visible text is about Northpier. The title in the properties of the file is not.

- `exiftool ~/inbox/report-draft.pdf`
- Look at the line Title.

**Answer:** `Westmoor University`

### 11. Put a cleaned copy of the draft into `report/draft.pdf`, without title, author and program

The client would now know for whom you have worked before, and next year somebody else would know about him.

```
exiftool -all= -o report/draft.pdf ~/inbox/report-draft.pdf
```

## Was that us?

### 12. The alarm of the client: 16:21 on 17 November, in local time, which is UTC+1. Which of our programs was running then? See `~/inbox/commands.log`

The question from Rachel. The client means the clock on his wall. Our log is in UTC, and it says so in the first line.

- 16:21 at UTC+1 is 15:21 in UTC. Let `date` do it if you are not sure: `date -u -d '2026-11-17 16:21 +0100'`.
- Which command in `commands.log` had started shortly before 15:21?

**Answer:** `tidescan`

### 13. **Case Desk**: the client asks six things. What do you answer?

The client may ask nearly everything about his own test. About others he gets nothing, and what is dangerous goes by a safe way.

- Gladly: times and addresses, your traces, the proof with the hash.
- By a safe way: the raw output.
- No: the competitor, and the names of people who clicked.
