# Case file: seat 41

It happens to the best. A bag stays in the rack, a jacket on a chair, and with it goes a computer that opens half of your firm. This case needs everything from this module: encrypted disks, keys and tokens, the backup, evidence with exact times, and a computer that can be built again.

## What you'll learn

- What a finder can really read, and what only perhaps
- How to find all doors that a computer opens, and close only these
- Who must be told, and in which time
- How to write it down so that it helps the next time

## What can a finder read?

"The disk is encrypted" is the beginning of the answer. The state of the computer is the rest:

| State | Where is the key of the disk? | Who can read the data? |
|---|---|---|
| shut down | nowhere, it must be typed in | nobody without the passphrase |
| hibernated | with the memory on the disk, encrypted together with it | nobody, if this area is encrypted as well |
| **asleep** (lid closed) | in the memory, which still has power | somebody with special knowledge, or with a hole in the lock screen |
| running, screen locked | in the memory | the same, and programs go on working in the background |
| running and open | in the memory | everybody |

A sleeping laptop wakes up when somebody opens the lid. The screen is locked, but the network is not: it joins a known wifi, synchronises notes, and shows its address in your logs. That can be a help for the investigation, and it also means that its tokens are in use.

And never forget the small things: **memory cards, USB sticks, and discs** in the slot. They are often not encrypted, and everybody can read them in any other computer. The partition that starts the computer is not encrypted either, but it holds only programs for starting.

## The first hour

1. **Listen, and write down the times.** No blame. Whoever is afraid tells you only half.
2. **Tell your lead**, also when you do not know everything yet.
3. **Close the doors**: VPN, SSH keys, tokens, sessions in the browser, passwords.
4. **Give the order to lock and erase** the device. It waits until the device is online.
5. **Find out what was on it**, and tell those whose data it was.

Then come the lost property office, the new computer and the report.

## Which doors?

Nobody knows by heart what lies on his disk. The best list is the **backup**: it is a copy of the lost computer from last night.

```bash
export RESTIC_PASSWORD_COMMAND="pass show team/curlew"
restic -r /mnt/vault/curlew snapshots
restic -r /mnt/vault/curlew restore latest --target ~/case/curlew
find ~/case/curlew -type f
```

Then search in it, as in lab 10:

| Door | Where it lies | How to recognise it on the other side |
|---|---|---|
| SSH | `~/.ssh/*.pub` | the long middle part of the public key in `authorized_keys`. The name at the end is only a comment, and anybody can change it |
| WireGuard | `/etc/wireguard/*.conf` | the public key, which you calculate from the private one with `wg pubkey` |
| Tokens | settings and scripts, found with `gitleaks dir` (see lab 8 for older versions) | the first characters, which the server shows in its list |
| Websites | the profile of the browser | end all sessions of the account |

```bash
grep PrivateKey FILE | cut -d' ' -f3 | wg pubkey
```

Close **exactly** these. If you remove all keys of all people, the whole firm stands still, and the next time nobody will call you so quickly.

The restored files are now a second copy of all these secrets, and of the data of the client. When the case is over, delete the folder.

## Times

Three logs, three clocks. `+01:00` at the end means that this clock is one hour ahead of UTC: 09:31+01:00 is 08:31 UTC. Let the computer calculate:

```bash
date -u -d '2026-11-18T09:31:08+01:00' +%H:%M
```

Write the timeline in UTC only, and say so at the top. One line for each event: time, what happened, and from where you know it.

## Whom do you tell?

If data about people is concerned, there is a law. In the European Union it is the **GDPR**, and the United Kingdom has nearly the same rules:

- The **controller** decides why and how the data is used. Here that is the museum. It must tell the authority **within 72 hours** after it has learned about it, unless there is unlikely to be a risk for the people.
- The **processor** works for the controller. Here that is Saltmarsh. It must tell the controller **without undue delay**.
- If the risk for the people is high, they must be told as well.

And do not forget the clients whose data was on the **encrypted** disk. The laptop was asleep, so "probably safe" is all that you can say. Most contracts want to be told in this case as well, and a new password for the test accounts costs nobody much.

The hours at night and at the weekend count too. A first message may have holes: what is missing can follow. Other countries and contracts have other rules, so in real life a lawyer or the data protection officer looks at it. Module 31 has more about it.

A good message to a client is short:

| Part | Example |
|---|---|
| what and when | "On 18 November 2026 at about 08:12 UTC, one of our laptops was left on a train." |
| what it means for them | "In it was a memory card that was not encrypted, with your list of 21 members: names, email addresses and phone numbers." |
| what you have done | "We have blocked all accesses of the laptop." |
| what comes next | "We will write again today at 17:00." |
| who answers | "Rachel Moore, 07700 900 118" |

No "we take security very seriously", no excuses, and no name of the colleague.

## Afterwards

If the laptop comes back, erase it and set it up again. It was in strange hands. Its old keys stay revoked for ever.

And then the question that counts: what would have made this harmless? Not "be more careful", because that never holds. Better: laptops that shut down when the lid is closed for long, cards that are encrypted or forbidden, tokens with few rights and a short life, and a list of who has which key.

## Walkthrough

1. `calls.txt`, then `grep curlew devices.log | tail -1`.
2. `jq '.volumes[] | select(.encrypted == false)' curlew.json`.
3. Case Desk: doors first.
4. `restic ... restore latest --target ~/case/curlew`.
5. `ssh tester@jump01`: compare the middle part of the key.
6. `wg pubkey`, then remove one `[Peer]` with three lines.
7. `gitleaks dir curlew -v`: two tokens.
8. `tickets.log`: subtract one hour.
9. `sort -u` on the list of members.
10. `date -u -d '2026-11-18 09:30 UTC +72 hours'`.
11. `to-museum.md`.
12. `scp -r` with two folders, not with the whole home folder.
13. `timeline.md`.
14. Report.

## Further reading

- [GDPR, Articles 33 and 34](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
- [NIST SP 800-61 Rev. 3, Incident Response](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [NIST SP 800-111, Storage Encryption for End User Devices](https://csrc.nist.gov/pubs/sp/800/111/final)
