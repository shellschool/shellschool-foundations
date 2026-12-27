# Recording to a file
## write > Writing to a file
With `-w` nothing is printed. The packets go to the disk just as they came from the cable. Later you can ask the file as many questions as you like.
? Take the command from lab 2, and add `-w` with the name of the file.
? `sudo tcpdump -i eth0 -c 20 -w /tmp/web.pcap`
! sudo tcpdump -i eth0 -c 20 -w /tmp/web.pcap
~ cmd /tcpdump .*> ?\/tmp/: That saves the text, not the packets. Use `-w` in place of `>`.
~ if pcapLike(/tmp/web.pcap, /./) && !pcount(/tmp/web.pcap, 20): There are fewer than 20 packets in the file. Record again with `-c 20`.
~ if pcount(/tmp/web.pcap, 21): There are more than 20 packets in it. Record again with `-c 20`.
## owner > Writing to a file
A program that reads data from strangers is a target. So tcpdump gives up the power of root as soon as the network card is open. The new file belongs to a user who may do nothing else.
? `ls -l` shows the owner in the third column.
? `ls -l /tmp/web.pcap`
? It is the user **tcpdump**
! ls -l /tmp/web.pcap
~ ans root: Look again, at the third column. On this system it is another name.
~ ans learner: You may read it, but you are not the owner. Look at the third column of `ls -l`.
## short > Writing to a file
Who, when and how much is in the first bytes of a packet. What they said comes after that. If you do not need the content, do not record it. Your colleagues will thank you.
? The option for the length is `-s`, the snapshot length.
? `sudo tcpdump -i eth0 -c 20 -s 96 -w /tmp/heads.pcap`
! sudo tcpdump -i eth0 -c 20 -s 96 -w /tmp/heads.pcap
~ cmd /tcpdump .*-S/: The capital -S is something else. The length needs a small s: `-s 96`.
~ if pcapLike(/tmp/heads.pcap, /./) && !psnap(/tmp/heads.pcap, 96): The packets in this file are complete. Add `-s 96`.
## ring > Recording for a long time
For a fault that comes at night you need many small files with the time in the name. Then you can fetch exactly the one that belongs to the complaint.
? `-G` is the number of seconds per file, `-W` the number of files.
? `sudo tcpdump -i eth0 -G 10 -W 3 -w /tmp/ring-%H%M%S.pcap`
? It takes half a minute. Then it stops by itself: Maximum file limit reached: 3
! sudo tcpdump -i eth0 -G 10 -W 3 -w /tmp/ring-%H%M%S.pcap
~ cmd /tcpdump .*-G 10(?!.*%)/: Without the time in the name, each file overwrites the one before. Write `/tmp/ring-%H%M%S.pcap`.
~ cmd /tcpdump .*-C 10/: `-C` counts millions of bytes. The seconds are `-G`.
# Facts and scissors
## facts > Facts about a file
Before you open a file from somebody else: how big is it, from when is it, is the content complete? One command answers all of that.
? `capinfos /srv/captures/office.pcap`
? Look for the line Average packet size.
? **457** bytes. Many small confirmations and some full packets give a value in the middle.
! capinfos /srv/captures/office.pcap
~ ans 1423: That is the number of packets. Look for Average packet size.
~ ans 650: That is the size of all data in kilobytes. Look for Average packet size.
## minutes > Cut, split and merge
The specialist asked for five minutes. A small file is faster to read, and it contains fewer secrets that are none of her business.
? The date is part of the time: `'2026-12-01 09:05:00'`, in quotes because of the space.
? `editcap -A '2026-12-01 09:05:00' -B '2026-12-01 09:10:00' /srv/captures/office.pcap five.pcapng`
! editcap -A '2026-12-01 09:05:00' -B '2026-12-01 09:10:00' /srv/captures/office.pcap five.pcapng
~ cmd /editcap .*-A ['"]?09:/: editcap wants the date, too: `'2026-12-01 09:05:00'`
~ if pcapLike(/home/learner/five.pcapng, /./) && !pcount(/home/learner/five.pcapng, 1): The file is empty. Check date and time: 2026-12-01, from 09:05:00 to 09:10:00.
~ if pcapLike(/home/learner/five.pcapng, /./) && !pdur(/home/learner/five.pcapng, 300): The file covers more than five minutes. You need both, `-A` and `-B`.
## tyler > Cut, split and merge
tcpdump can read and write at the same time. With a filter in between, it makes a new, smaller recording. The original does not change.
? Use `-r` for the original, `-w` for the new file, and a filter at the end.
? `tcpdump -r /srv/captures/office.pcap -w tyler.pcap 'host 10.20.4.45'`
! tcpdump -r /srv/captures/office.pcap -w tyler.pcap 'host 10.20.4.45'
~ if pcapLike(/home/learner/tyler.pcap, /./) && !pall(/home/learner/tyler.pcap, host 10.20.4.45): There are packets of other people in this file. Add the filter `'host 10.20.4.45'`.
~ if pcount(/home/learner/tyler.pcap, 1, 218): Some packets of Tyler's computer are missing. Use `host`, not `src host`, and take the whole office.pcap.
## split > Cut, split and merge
Some programs give up at files of many gigabytes. In parts, everything can be opened. The number and the time of the first packet are added to the name of each part.
? First the folder: `mkdir parts`
? `editcap -c 500 /srv/captures/office.pcap parts/office.pcap`
? 1423 packets make 3 files: 500, 500 and 423.
! mkdir -p parts
! editcap -c 500 /srv/captures/office.pcap parts/office.pcap
! ls -l parts
~ cmd /editcap -i/: `-i` splits by seconds. For 500 packets per file it is `-c 500`.
~ cmd /editcap -c 500 \S+$/: editcap needs two names: the original and the new file, `parts/office.pcap`.
## merge > Cut, split and merge
A person walks from one gate to the other, and two sensors have seen a part of it. Together, sorted by time, they tell the whole story. This works only if both clocks are right.
? The program is `mergecap`. The new file comes behind `-w`.
? `mergecap -w yard.pcapng /srv/captures/yard-a.pcap /srv/captures/yard-b.pcap`
! mergecap -w yard.pcapng /srv/captures/yard-a.pcap /srv/captures/yard-b.pcap
~ cmd /mergecap -a/: `-a` puts one file behind the other, without sorting. Leave it out.
~ cmd /^cat .*yard/: Two recordings cannot be joined with cat, because each has its own header. Use `mergecap`.
# Damage and evidence
## broken > A damaged file
The end of the file is missing, in the middle of a packet. That sounds bad, but everything before it is readable.
? Let tcpdump count: `--count`.
? `tcpdump -r /srv/captures/broken.pcap --count`
? After the complaint about the end, it says **56** packets.
! tcpdump -r /srv/captures/broken.pcap --count
~ ans 57: The last one is not complete. How many does tcpdump count?
~ ans 0: Look at the last line of the output. The message is about the end only.
## repair > A damaged file
The complaint comes again with every program. A new file with only the whole packets ends that. Keep the damaged original as well, and write down what you did.
? editcap reads a file and writes a new one, even without any option.
? `editcap /srv/captures/broken.pcap repaired.pcapng`
! editcap /srv/captures/broken.pcap repaired.pcapng
~ cmd /^cp /: A copy has the same damage. Use `editcap`.
~ if pcapLike(/home/learner/repaired.pcapng, /./) && !pcount(/home/learner/repaired.pcapng, 56, 56): There should be 56 packets in it. Take the whole broken.pcap, without a filter.
## hash > Evidence
In a dispute, the other side will ask: how do we know that nobody changed this file? A hash from the first day answers that.
? The program is `sha256sum`. The sign `>` writes its output into a file.
? `sha256sum /srv/captures/office.pcap > office.sha256`
! sha256sum /srv/captures/office.pcap > office.sha256
~ cmd /^sha256sum .*pcap$/: That is the hash. Now write it into the file: `> office.sha256`
~ cmd /^(md5sum|sha1sum)/: These old ones can be tricked. Use `sha256sum`.
## lock > Evidence
Everybody on this computer can read your new files at the moment. They contain the names of websites that a colleague visited. That is nobody's business.
? `chmod` changes the rights. The owner may read and write, all others nothing.
? `chmod 600 tyler.pcap`
! chmod 600 tyler.pcap
~ cmd /chmod 644/: With 644, everybody can still read it. The two zeros at the end close it: 600.
~ cmd /chmod 7/: The first digit is for you, the other two for the others: `chmod 600 tyler.pcap`
