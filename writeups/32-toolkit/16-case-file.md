# Case file: seat 41

A colleague has left his laptop on the train. Find out what was on it, close every door that it could open, tell the right people in time, and give him a new computer.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/32-toolkit/16-case-file) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What do we know?

### 1. Read `calls.txt`. Then `devices.log`: which **state** did `curlew` report last?

Simon had closed the lid, and that is not the same as switching it off. The device management has written down what the laptop told it.

- `cat calls.txt`, then `cat devices.log`. Two computers are in there.
- `grep curlew devices.log | tail -1`

**Answer:** `suspend`

### 2. `curlew.json` describes the disks. Two places are not encrypted. One of them only starts the computer. What is the path of the other?

The big disk is encrypted. But a laptop has more places for data than its disk.

- `jq` can choose: `select(.encrypted == false)`.
- `jq '.volumes[] | select(.encrypted == false)' curlew.json`. The one with `/boot/efi` holds only programs for starting.

**Answer:** `/media/simon/CARD`

### 3. **Case Desk**: what happens in the first hour?

Not everything that feels urgent is urgent. Ask of each card: does it close a door, or does somebody need this time?

- Later today: Northpier, the lost property office, and the new computer.
- Not at all: threats, and waiting until Friday.

## Close the doors

### 4. To know which doors the laptop opens, you need to see what was on it. Restore the newest snapshot of `/mnt/vault/curlew` into `~/case/curlew`

The backup of last night is the best list of what was on the laptop. Restore it into the folder of the case, never over your own files.

```
export RESTIC_PASSWORD_COMMAND="pass show team/curlew"
restic -r /mnt/vault/curlew restore latest --target ~/case/curlew
find curlew -type f
```

### 5. Door 1, SSH. On `jump01`, in the account `tester`, `authorized_keys` has four keys, and the names do not help. Remove the key of `curlew`, and only this one

The name at the end of a key is only a comment. "work" can be anybody. The long middle part is the key itself, and it stands in the `.pub` file from the backup.

```
cat curlew/home/simon/.ssh/id_ed25519.pub
ssh tester@jump01 "sed -i '/AAAAC3NzaC1lZDI1NTE5AAAAIVxnVVG231mCTiGYQ6sD7Sg6J7VT9uRF8x8xRTYERBPi/d' .ssh/authorized_keys"
```

### 6. Door 2, VPN. `~/access/wg0.conf` lists five accesses by their **public** keys. In the backup you have the private key of curlew. Find its public key, and remove this one `[Peer]` with all its lines

The server knows only public keys. The laptop had the private one. From the private key, the public one can be calculated, and never the other way round.

```
grep PrivateKey curlew/etc/wireguard/saltmarsh.conf | cut -d' ' -f3 | wg pubkey
awk -v RS= -v ORS='\n\n' '!/uwcbVFDQ/' ~/access/wg0.conf > /tmp/wg0.conf && cp /tmp/wg0.conf ~/access/wg0.conf
```

### 7. Doors 3 and more. Search the restored files for tokens. In `~/access/tokens.csv`, set every token that was on curlew from `active` to `revoked`, and leave the others alone

Tokens hide in settings and scripts. They need no password and no second factor, so a finder would like them best.

```
gitleaks dir curlew -v
sed -i '/^byp_4Rn8/s/active/revoked/; /^byp_9Lq2/s/active/revoked/' ~/access/tokens.csv
```

## What has happened?

### 8. Was the laptop online again after Simon had got off? `tickets.log` shows what its token did. At what time, in **UTC**, was the list of clients fetched (`/api/clients`)?

The server for tickets writes its own local time. The `+01:00` at the end says that it is one hour ahead of UTC.

- `grep api/clients tickets.log`
- `date -u -d '2026-11-18T09:31:08+01:00' +%H:%M` calculates it.

**Answer:** `08:31`

### 9. And the card? In the restored files lies the list that was on it. How many **different** people does it contain?

For the client, one number counts more than everything else. The list has some lines twice, so count people and not lines.

- The file lies in `curlew/media/simon/CARD/`. The first line is only the heading.
- `tail -n +2 FILE | sort -u | wc -l`

**Answer:** `21`

## Tell them

### 10. Rachel calls the museum today at 09:30 UTC. From then on, the museum has 72 hours to tell the data protection authority. When does the time end?

The museum is the controller: it decides what happens with the data. Its 72 hours begin when it learns about it, and nights and weekends count.

- 72 hours are three days.
- `date -u -d '2026-11-18 09:30 UTC +72 hours' '+%F %H:%M'`

**Answer:** `2026-11-21 09:30`

### 11. Rachel needs a text for the museum. Write `~/case/to-museum.md`: the date, what was lost, that the card was **not encrypted**, which data (names, email, phone) of how many people, what you have done, and whom they can call

The reader wants to know: what, when, which data, what now, whom do I call? The lesson has an example for each part.

```
echo "On 18 November 2026, one of our laptops was left on a train. In it was a memory card that was not encrypted, with your list of 21 members: names, email addresses and phone numbers. We have blocked all accesses of the laptop. Questions: Rachel Moore, 07700 900 118." > ~/case/to-museum.md
```

## Go on

### 12. A new computer for Simon: `heron`. Copy his folders `engagements` and `setup` out of the backup into the home folder there, and **no** old key or token

Simon needs his work, and not his old keys. Those are burnt. On the new computer he makes fresh ones himself.

```
scp -r curlew/home/simon/engagements curlew/home/simon/setup learner@heron:
```

### 13. Write `~/case/timeline.md`, everything in UTC and in the right order: laptop asleep, Simon gets off, laptop online again, Simon calls

Now everything on one clock. Whoever reads this in a year must understand it without you.

```
printf 'All times in UTC, 2026-11-18\n07:52 laptop goes to sleep (devices.log)\n08:12 Simon gets off without it (his call)\n08:31 laptop online again from 203.0.113.140 (tickets.log)\n08:50 Simon calls (calls.txt)\n' > ~/case/timeline.md
```

### 14. Write the report

Facts first, then the one lesson that prevents the next case. "Be more careful" is not a lesson, because nobody can check it.

- Asleep; probably, but not certainly; the memory card; 21; 203.0.113.140; 4; no client data on cards without encryption, and laptops that shut down.
