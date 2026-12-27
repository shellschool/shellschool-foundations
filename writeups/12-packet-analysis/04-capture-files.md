# Files: save, cut, split and protect

Most recordings are read later, by somebody else, on another computer. Write files, let them rotate, cut the interesting minutes out of a long one, repair a damaged one, and keep the original safe as evidence.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/12-packet-analysis/04-capture-files) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Recording to a file

### 1. Record 20 packets from `eth0` into the file `/tmp/web.pcap`

With `-w` nothing is printed. The packets go to the disk just as they came from the cable. Later you can ask the file as many questions as you like.

```
sudo tcpdump -i eth0 -c 20 -w /tmp/web.pcap
```

### 2. Look at the new file with `ls -l`. You used sudo, but it does not belong to root. To whom does it belong?

A program that reads data from strangers is a target. So tcpdump gives up the power of root as soon as the network card is open. The new file belongs to a user who may do nothing else.

- `ls -l` shows the owner in the third column.
- `ls -l /tmp/web.pcap`

**Answer:** `tcpdump`

### 3. Record 20 packets into `/tmp/heads.pcap`, but keep only the first **96 bytes** of each: the headers, not the content

Who, when and how much is in the first bytes of a packet. What they said comes after that. If you do not need the content, do not record it. Your colleagues will thank you.

```
sudo tcpdump -i eth0 -c 20 -s 96 -w /tmp/heads.pcap
```

### 4. Let tcpdump start a new file every **10 seconds**, and stop after **3 files**. Give them names with the time: `/tmp/ring-%H%M%S.pcap`

For a fault that comes at night you need many small files with the time in the name. Then you can fetch exactly the one that belongs to the complaint.

```
sudo tcpdump -i eth0 -G 10 -W 3 -w /tmp/ring-%H%M%S.pcap
```

## Facts and scissors

### 5. Now `/srv/captures/office.pcap`. Ask `capinfos` for the facts. How large is a packet **on average**, in full bytes?

Before you open a file from somebody else: how big is it, from when is it, is the content complete? One command answers all of that.

- `capinfos /srv/captures/office.pcap`
- Look for the line Average packet size.

**Answer:** `457`

### 6. Cut the five minutes from **09:05 to 09:10** out of it, and save them as `five.pcapng` in your home folder

The specialist asked for five minutes. A small file is faster to read, and it contains fewer secrets that are none of her business.

```
editcap -A '2026-12-01 09:05:00' -B '2026-12-01 09:10:00' /srv/captures/office.pcap five.pcapng
```

### 7. The specialist needs only Tyler's computer, 10.20.4.45. Read the original with a filter, and write the result to `tyler.pcap` in your home folder

tcpdump can read and write at the same time. With a filter in between, it makes a new, smaller recording. The original does not change.

```
tcpdump -r /srv/captures/office.pcap -w tyler.pcap 'host 10.20.4.45'
```

### 8. Make the folder `parts`, and split `office.pcap` into files of 500 packets there. How many files do you get?

Some programs give up at files of many gigabytes. In parts, everything can be opened. The number and the time of the first packet are added to the name of each part.

```
mkdir -p parts
editcap -c 500 /srv/captures/office.pcap parts/office.pcap
ls -l parts
```

### 9. Two sensors recorded the same morning: `yard-a.pcap` and `yard-b.pcap`. Put them together into `yard.pcapng`, sorted by time

A person walks from one gate to the other, and two sensors have seen a part of it. Together, sorted by time, they tell the whole story. This works only if both clocks are right.

```
mergecap -w yard.pcapng /srv/captures/yard-a.pcap /srv/captures/yard-b.pcap
```

## Damage and evidence

### 10. `broken.pcap` was cut off when a disk was full. How many whole packets can still be read?

The end of the file is missing, in the middle of a packet. That sounds bad, but everything before it is readable.

- Let tcpdump count: `--count`.
- `tcpdump -r /srv/captures/broken.pcap --count`

**Answer:** `56`

### 11. Save the packets that are still whole as `repaired.pcapng`, so that no program complains any more

The complaint comes again with every program. A new file with only the whole packets ends that. Keep the damaged original as well, and write down what you did.

```
editcap /srv/captures/broken.pcap repaired.pcapng
```

### 12. Before the original leaves the house, write its SHA-256 into the file `office.sha256` in your home folder

In a dispute, the other side will ask: how do we know that nobody changed this file? A hash from the first day answers that.

```
sha256sum /srv/captures/office.pcap > office.sha256
```

### 13. Your files contain the traffic of colleagues. Let nobody but you read `tyler.pcap`

Everybody on this computer can read your new files at the moment. They contain the names of websites that a colleague visited. That is nobody's business.

```
chmod 600 tyler.pcap
```
