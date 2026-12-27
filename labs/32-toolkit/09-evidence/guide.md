# A place for everything
## tree > The same folders every time
If every job has the same folders, every colleague finds everything, also when you are ill. `~/engagements` is the shelf, and each client gets a box.
? `mkdir -p` makes a path with all its parts.
? You can type four commands, or one with braces: `{notes,evidence,logs,report}`.
? `mkdir -p ~/engagements/2026-11-northpier/{notes,evidence,logs,report}`
! mkdir -p ~/engagements/2026-11-northpier/{notes,evidence,logs,report}
~ if isdir(/home/learner/engagements/2026-11-northpier): The box is there. Now the four folders in it: notes, evidence, logs and report.
~ cmd /\{notes, /: No spaces between the braces: `{notes,evidence,logs,report}`.
## note > Notes that help in three weeks
A note without a time is a memory. With a time it can be compared with the logs of the client. Let `date` write it, then it is right.
? `date -u +%H:%M` prints the time in UTC.
? `echo "$(date -u +%H:%M) UTC  what you do" >> FILE`. Two arrows add to the file.
? `cd ~/engagements/2026-11-northpier`, then `echo "$(date -u +%H:%M) UTC  sorting the evidence of yesterday" >> notes/2026-11-18.md`
! cd ~/engagements/2026-11-northpier
! echo "$(date -u +%H:%M) UTC  sorting the evidence of yesterday" >> notes/2026-11-18.md
~ if exists(/home/learner/engagements/2026-11-northpier/notes/2026-11-18.md): The file is there. The line should look like `09:15 UTC  what you do`.
# Originals
## copy > Originals
`cp` alone would give every copy the time of now. But the time when the file was last changed is a part of the evidence.
? The option is `-p`, for preserve.
? The files are `IMG_2041.jpg`, `shot-login.png` and `scan.txt`. The draft of the report is no evidence.
? `cp -p ~/inbox/IMG_2041.jpg ~/inbox/shot-login.png ~/inbox/scan.txt evidence/`
! cp -p ~/inbox/IMG_2041.jpg ~/inbox/shot-login.png ~/inbox/scan.txt evidence/
~ cmd /^cp (?!.*(-\w*[pa]|--preserve))/: Look at `ls -l evidence`: the copies are from today. Copy them once more with `-p`.
~ cmd /^mv/: Move nothing out of the inbox yet. Copy it, with the time.
## lock > Originals
Now nobody writes into them by accident, neither a tool nor you at eleven at night. You could take it back at any time. It is a seat belt, not a lock.
? `chmod` with `a-w`: all, minus writing.
? `chmod a-w evidence/*`
! chmod a-w evidence/*
~ cmd /^chmod .*[+]x/: They need no right to be executed. Take away writing: `a-w`.
~ if mode(/home/learner/engagements/2026-11-northpier/evidence/scan.txt, 444) && !mode(/home/learner/engagements/2026-11-northpier/evidence/IMG_2041.jpg, 444): Do it for all three files.
## sums > Originals
From today, everybody can check that these files are the same. Make the list inside the folder, so that it holds only names and no paths.
? Go into the folder with `cd evidence`.
? `sha256sum *.*` prints one line for each file. Send it into `SHA256SUMS`.
? `cd evidence && sha256sum *.* > SHA256SUMS`
! cd evidence
! sha256sum *.* > SHA256SUMS
~ if exists(/home/learner/engagements/2026-11-northpier/evidence/SHA256SUMS): The list is there. Does it contain all three files, with their current hashes?
~ if exists(/home/learner/engagements/2026-11-northpier/SHA256SUMS): The list lies one folder too high. Move it into `evidence`, or make it there.
## sign > Originals
You could still change a file and then make a new list. With a signature, the list belongs to this day and to you. Even better: also send it to the client.
? `gpg` can write the text and the signature into one readable file.
? The option is `--clear-sign`.
? `gpg --clear-sign SHA256SUMS`
! gpg --clear-sign SHA256SUMS
~ cmd /gpg (--detach-sign|-b|-ab)/: That makes a separate signature, which is fine as well. Here we want one file that a person can read: `--clear-sign`.
~ cmd /gpg (-s|--sign)/: That packs the list into a file that nobody can read. Use `--clear-sign`.
# What files tell
## when > Hidden data
A camera writes local time. Whether that is London or Berlin stands in another field, if the camera knows it at all.
? `exiftool FILE` shows everything. Look for "Date/Time Original" and "Offset Time Original".
? 16:20:05 with an offset of +01:00. The clock on the wall is one hour ahead of UTC.
? One hour less: **15:20** UTC.
! exiftool -s -time:all ~/inbox/IMG_2041.jpg
~ ans 16:20: That is the local time. The offset is +01:00, so UTC is one hour earlier.
~ ans 17:20: The wrong direction. +01:00 means that the local clock is ahead of UTC.
~ ans 15:21: That is the time when the file was last changed. The camera noted the moment of the picture one minute earlier.
## where > Hidden data
Whoever gets this photo knows the name of your colleague and where he stood, exact to a few metres. Now think of a photo from the server room of a client.
? Look for the lines that begin with GPS.
? `exiftool -GPSLatitude FILE` shows only this one.
? It is **51** degrees north. The photo was taken in the west of England.
! exiftool -GPSPosition ~/inbox/IMG_2041.jpg
~ ans 2: That is the longitude, 2 degrees west. The latitude comes first.
~ ans 27: Those are the minutes. The degrees stand in front of them.
## strip > Hidden data
The report needs the picture and not the story behind it. So you clean a copy, and the original stays in the evidence, with its hash.
? `exiftool -all=` removes everything. `-o` names the new file.
? You are perhaps still in the folder `evidence`. From the folder of the job, the paths are `evidence/IMG_2041.jpg` and `report/photo.jpg`.
? `cd ~/engagements/2026-11-northpier`, then `exiftool -all= -o report/photo.jpg evidence/IMG_2041.jpg`
! cd ~/engagements/2026-11-northpier
! exiftool -all= -o report/photo.jpg evidence/IMG_2041.jpg
~ if nometa(/home/learner/engagements/2026-11-northpier/evidence/IMG_2041.jpg): You have cleaned the original! The hash no longer fits. There may be a file `IMG_2041.jpg_original`, or copy it again from the inbox with `cp -p`.
~ if exists(/home/learner/engagements/2026-11-northpier/report/photo.jpg): The copy is there, but it still talks. `exiftool -all= -overwrite_original report/photo.jpg` cleans it.
## template > Hidden data
A template saves an hour, and it brings the past along. The visible text is about Northpier. The title in the properties of the file is not.
? `exiftool ~/inbox/report-draft.pdf`
? Look at the line Title.
? It says "Test report **Westmoor University**".
! exiftool ~/inbox/report-draft.pdf
~ ans Northpier: That is the client of today. Another name stands in the title.
~ ans Simon Grant: He is the author. Which client does the title name?
## pdf > Hidden data
The client would now know for whom you have worked before, and next year somebody else would know about him.
? The same command as for the photo.
? `exiftool -all= -o report/draft.pdf ~/inbox/report-draft.pdf`
! exiftool -all= -o report/draft.pdf ~/inbox/report-draft.pdf
~ if metaLike(/home/learner/engagements/2026-11-northpier/report/draft.pdf, /Author|Creator/): Some of it is still there. `-all=` takes everything.
~ cmd /exiftool -Title=/: The title is gone, but not the author and the program. `-all=` takes everything.
# Was that us?
## alarm > One clock
The question from Rachel. The client means the clock on his wall. Our log is in UTC, and it says so in the first line.
? 16:21 at UTC+1 is 15:21 in UTC. Let `date` do it if you are not sure: `date -u -d '2026-11-17 16:21 +0100'`.
? Which command in `commands.log` had started shortly before 15:21?
? At 15:20:47, **tidescan** started, with 60 requests in a second. Yes, that was us.
! date -u -d '2026-11-17 16:21 +0100'
! cat ~/inbox/commands.log
~ ans restic: That one ran at 16:21 UTC. The client means 16:21 on his own clock, one hour earlier.
~ ans curl: The first curl was at 14:01, and the second came after the alarm. Look around 15:21 UTC.
~ ans keel: That was at 13:58 UTC, more than an hour before.
## ask > Notes that help in three weeks
The client may ask nearly everything about his own test. About others he gets nothing, and what is dangerous goes by a safe way.
? Open the **Case Desk**. Ask for each question: is it about him, about somebody else, or about single persons?
? Raw output is a map of all weak points. It belongs to him, but not into a normal mail.
? Gladly: times and addresses, your traces, the proof with the hash. By a safe way: the raw output. No: the competitor, and the names of people who clicked.
~ if deck.ask == no: Some answers need another look. The reason stands on the cards.
