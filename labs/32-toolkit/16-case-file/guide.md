# What do we know?
## state > What can a finder read?
Simon had closed the lid, and that is not the same as switching it off. The device management has written down what the laptop told it.
? `cat calls.txt`, then `cat devices.log`. Two computers are in there.
? `grep curlew devices.log | tail -1`
? The last state is **suspend**: it was asleep, and the key of the disk was still in the memory.
! cat calls.txt
! grep curlew devices.log | tail -1
~ ans running: That was at 07:45. There is a later line.
~ ans shutdown: That is `kestrel`, your own computer.
~ ans locked: That is the screen. What did the whole computer do?
## card > What can a finder read?
The big disk is encrypted. But a laptop has more places for data than its disk.
? `jq` can choose: `select(.encrypted == false)`.
? `jq '.volumes[] | select(.encrypted == false)' curlew.json`. The one with `/boot/efi` holds only programs for starting.
? The memory card in the slot: **/media/simon/CARD**
! jq '.volumes[] | select(.encrypted == false)' curlew.json
~ ans /boot/efi: That one is needed to start the computer, and holds no data of clients.
~ ans /: Look again at `encrypted`: this one is `true`.
## hour > The first hour
Not everything that feels urgent is urgent. Ask of each card: does it close a door, or does somebody need this time?
? Open the **Case Desk**.
? In the first hour: close the doors, give the order to erase, change the password, and tell Helen and Rachel.
? Later today: Northpier, the lost property office, and the new computer. Not at all: threats, and waiting until Friday.
~ if deck.hour == no: Some cards need another look. The reason stands on each of them.
# Close the doors
## restore > Which doors?
The backup of last night is the best list of what was on the laptop. Restore it into the folder of the case, never over your own files.
? restic needs the password: `export RESTIC_PASSWORD_COMMAND="pass show team/curlew"`.
? `restic -r REPO restore latest --target FOLDER`
? `restic -r /mnt/vault/curlew restore latest --target ~/case/curlew`, then `find curlew -type f`
! export RESTIC_PASSWORD_COMMAND="pass show team/curlew"
! restic -r /mnt/vault/curlew restore latest --target ~/case/curlew
! find curlew -type f
~ if exists(/home/learner/case/curlew/home/simon/.ssh/id_ed25519.pub) && !exists(/home/learner/case/curlew/media/simon/CARD/members-harbour-museum.csv): That is not the whole newest snapshot. Eight days ago, there was no card yet. Use `latest`, without `--include`.
~ if exists(/home/learner/case/home/simon): It is one folder too high. The target is `~/case/curlew`.
~ cmd /--target \/( |$)/: That would write over your own computer. The target is `~/case/curlew`.
## ssh > Which doors?
The name at the end of a key is only a comment. "work" can be anybody. The long middle part is the key itself, and it stands in the `.pub` file from the backup.
? `cat curlew/home/simon/.ssh/id_ed25519.pub` shows the key of curlew. `ssh tester@jump01 cat .ssh/authorized_keys` shows the four on the server.
? Compare the last characters of the middle part. It is the line with the comment `work`.
? `ssh tester@jump01`, then `nano .ssh/authorized_keys`, and delete this one line. Or: `ssh tester@jump01 "sed -i '/ work$/d' .ssh/authorized_keys"`
! cat curlew/home/simon/.ssh/id_ed25519.pub
! ssh tester@jump01 "sed -i '/AAAAC3NzaC1lZDI1NTE5AAAAIVxnVVG231mCTiGYQ6sD7Sg6J7VT9uRF8x8xRTYERBPi/d' .ssh/authorized_keys"
~ if hostLike(jump01, /home/tester/.ssh/authorized_keys, /work/) && !hostLike(jump01, /home/tester/.ssh/authorized_keys, /simon desk/): You have removed the key of his desk computer. Compare the long middle part, not the name. The reset button of the lab brings it back.
~ if !hostLike(jump01, /home/tester/.ssh/authorized_keys, /work/) && !hostLike(jump01, /home/tester/.ssh/authorized_keys, /simon desk/): The key of curlew is gone, and the one of his desk computer as well. Now he cannot work at all. The reset button of the lab brings it back.
## vpn > Which doors?
The server knows only public keys. The laptop had the private one. From the private key, the public one can be calculated, and never the other way round.
? The settings lie in `curlew/etc/wireguard/saltmarsh.conf`.
? `grep PrivateKey curlew/etc/wireguard/saltmarsh.conf | cut -d' ' -f3 | wg pubkey`
? The key begins with `uwcbVFDQ`. In `~/access/wg0.conf`, delete its three lines: `[Peer]`, `PublicKey` and `AllowedIPs`.
! grep PrivateKey curlew/etc/wireguard/saltmarsh.conf | cut -d' ' -f3 | wg pubkey
! awk -v RS= -v ORS='\n\n' '!/uwcbVFDQ/' ~/access/wg0.conf > /tmp/wg0.conf && cp /tmp/wg0.conf ~/access/wg0.conf
~ if !has(/home/learner/access/wg0.conf, /uwcbVFDQ/) && has(/home/learner/access/wg0.conf, /10\.66\.0\.5\b/): The key is gone, but its line `AllowedIPs = 10.66.0.5/32` is still there. Delete the whole block.
~ if !has(/home/learner/access/wg0.conf, /uwcbVFDQ/) && has(/home/learner/access/wg0.conf, /\[Peer\]\s*(\[Peer\]|$)/): An empty `[Peer]` is left over. Delete it, too.
~ if has(/home/learner/access/wg0.conf, /uwcbVFDQ/) && !has(/home/learner/access/wg0.conf, /mkeEBrh[\s\S]*zeNtXu[\s\S]*HIgo9x[\s\S]*KRL0r5/): You have removed the access of somebody else. Calculate the public key first, and compare. The reset button of the lab brings it back.
~ cmd /pubkey <<< *xTIBA5/: That is the public key of the server. You need the line `PrivateKey`.
## tok > Which doors?
Tokens hide in settings and scripts. They need no password and no second factor, so a finder would like them best.
? `gitleaks dir curlew -v` shows every finding. The keys for SSH and WireGuard are done already.
? Two tokens begin with `byp_`. The first eight characters stand in `tokens.csv`.
? In `~/access/tokens.csv`, write `revoked` instead of `active` in the lines byp_4Rn8 and byp_9Lq2.
! gitleaks dir curlew -v
! sed -i '/^byp_4Rn8/s/active/revoked/; /^byp_9Lq2/s/active/revoked/' ~/access/tokens.csv
~ if has(/home/learner/access/tokens.csv, /^byp_7Wd5.*revoked/m): `ci-build` was not on the laptop. Now nothing can be built any more. Set it back to `active`.
~ if has(/home/learner/access/tokens.csv, /^byp_2Hc6.*revoked/m): This is the token of his desk computer. It was not on curlew. Set it back to `active`.
~ if has(/home/learner/access/tokens.csv, /^byp_4Rn8.*revoked/m) && has(/home/learner/access/tokens.csv, /^byp_9Lq2.*active/m): One more. Look into `home/simon/bin` in the restored files.
~ if has(/home/learner/access/tokens.csv, /^byp_9Lq2.*revoked/m) && has(/home/learner/access/tokens.csv, /^byp_4Rn8.*active/m): One more. Look into `home/simon/.config` in the restored files.
~ if !has(/home/learner/access/tokens.csv, /^byp_4Rn8/m): Do not delete the line. A list of revoked tokens is evidence. Write `revoked` at the end.
# What has happened?
## used > Times
The server for tickets writes its own local time. The `+01:00` at the end says that it is one hour ahead of UTC.
? `grep api/clients tickets.log`
? `date -u -d '2026-11-18T09:31:08+01:00' +%H:%M` calculates it.
? 09:31 minus one hour is **08:31** UTC. That is 19 minutes after Simon got off.
! grep api/clients tickets.log
! date -u -d '2026-11-18T09:31:08+01:00' +%H:%M
~ ans 09:31: That is the time of this server, one hour ahead of UTC. In UTC it is now 09:14, so this would be in the future.
~ ans 10:31: The wrong direction: this clock is ahead, so subtract.
~ ans 07:49: That was Simon himself, before he got off, and it was `/api/notes`.
## people > What can a finder read?
For the client, one number counts more than everything else. The list has some lines twice, so count people and not lines.
? The file lies in `curlew/media/simon/CARD/`. The first line is only the heading.
? `tail -n +2 FILE | sort -u | wc -l`
? It is **21**.
! tail -n +2 curlew/media/simon/CARD/members-harbour-museum.csv | sort -u | wc -l
~ ans 25: Those are all lines, with the heading. Some people stand there twice.
~ ans 24: Some people stand there twice. `sort -u` keeps each line only once.
~ ans 22: You have counted the heading as a person.
# Tell them
## law > Whom do you tell?
The museum is the controller: it decides what happens with the data. Its 72 hours begin when it learns about it, and nights and weekends count.
? 72 hours are three days.
? `date -u -d '2026-11-18 09:30 UTC +72 hours' '+%F %H:%M'`
? **2026-11-21 09:30**, a Saturday. The office of the museum is closed then, so it is better done today.
! date -u -d '2026-11-18 09:30 UTC +72 hours' '+%F %H:%M'
~ ans 2026-11-23 09:30: The hours at the weekend count as well.
~ ans 2026-11-21 08:12: That would be counted from the train. The time begins when the museum learns about it.
## msg > Whom do you tell?
The reader wants to know: what, when, which data, what now, whom do I call? The lesson has an example for each part.
? The file is `~/case/to-museum.md`. Five sentences are enough.
? It needs the date, "not encrypted", names, email, phone, the number 21, what is blocked, and 07700 900 118.
? For example with `nano`: "On 18 November 2026, one of our laptops was left on a train. In it was a memory card that was not encrypted, with your list of 21 members: names, email addresses and phone numbers. We have blocked all accesses of the laptop. Questions: Rachel Moore, 07700 900 118."
! echo "On 18 November 2026, one of our laptops was left on a train. In it was a memory card that was not encrypted, with your list of 21 members: names, email addresses and phone numbers. We have blocked all accesses of the laptop. Questions: Rachel Moore, 07700 900 118." > ~/case/to-museum.md
~ if has(/home/learner/case/to-museum.md, /Simon|Grant/): Leave the name of your colleague out. The firm is responsible.
~ if exists(/home/learner/case/to-museum.md) && !has(/home/learner/case/to-museum.md, /not\s+(been\s+)?encrypted|unencrypted|without\s+encryption/i): Say it openly: the card was not encrypted.
~ if exists(/home/learner/case/to-museum.md) && !has(/home/learner/case/to-museum.md, /\b(21|twenty-one)\b/i): Of how many people was the data? They need the number.
~ if exists(/home/learner/case/to-museum.md) && !has(/home/learner/case/to-museum.md, /07700\s?900\s?118/): Whom can they call? The number of Rachel is 07700 900 118.
~ if exists(/home/learner/case/to-museum.md) && !has(/home/learner/case/to-museum.md, /revoked|blocked|closed|disabled|removed/i): What have you done already? One sentence, for example that the accesses are blocked.
# Go on
## heron > Which doors?
Simon needs his work, and not his old keys. Those are burnt. On the new computer he makes fresh ones himself.
? The folders lie in `curlew/home/simon/`. `scp -r` takes several of them at once.
? The password on `heron` is shellschool, and you sign in as learner.
? `scp -r curlew/home/simon/engagements curlew/home/simon/setup learner@heron:`
! scp -r curlew/home/simon/engagements curlew/home/simon/setup learner@heron:
~ if hostLike(heron, /home/learner/simon/.ssh/id_ed25519, /PRIVATE/): You have copied everything, also the old keys. Delete `simon` on `heron`, and copy only the two folders.
~ if hostLike(heron, /home/learner/.ssh/id_ed25519, /PRIVATE/): An old key is on the new computer. It is revoked, and anybody may have a copy. Delete it there.
~ cmd /^scp (?!.*-\w*r)/: These are folders. `scp` needs `-r` for that.
~ cmd /^scp .*(?<!:|:\S+)$/: Without a colon at the end, `scp` makes a file on your own computer. Write `learner@heron:`.
## line > Times
Now everything on one clock. Whoever reads this in a year must understand it without you.
? The times: 07:52 from `devices.log`, 08:12 and 08:50 from `calls.txt`, 08:31 from `tickets.log`, already in UTC.
? The first line says "All times in UTC". Then one line for each event.
? With `nano ~/case/timeline.md`: "07:52 laptop asleep", "08:12 left on the train", "08:31 online again from 203.0.113.140", "08:50 Simon calls".
! printf 'All times in UTC, 2026-11-18\n07:52 laptop goes to sleep (devices.log)\n08:12 Simon gets off without it (his call)\n08:31 laptop online again from 203.0.113.140 (tickets.log)\n08:50 Simon calls (calls.txt)\n' > ~/case/timeline.md
~ if has(/home/learner/case/timeline.md, /09:31/): 09:31 is the time of the ticket server. In UTC it is 08:31.
~ if has(/home/learner/case/timeline.md, /07:52/) && !has(/home/learner/case/timeline.md, /UTC/): Which clock is it? Write UTC at the top.
~ if has(/home/learner/case/timeline.md, /08:50[\s\S]*08:31/): The order: 08:31 comes before 08:50.
## rep > Afterwards
Facts first, then the one lesson that prevents the next case. "Be more careful" is not a lesson, because nobody can check it.
? Open the app **Report**. Everything in it you have found already.
? The laptop was asleep, and encryption protects fully only when it is off. One key, one VPN access and two tokens make four doors.
? Asleep; probably, but not certainly; the memory card; 21; 203.0.113.140; 4; no client data on cards without encryption, and laptops that shut down.
