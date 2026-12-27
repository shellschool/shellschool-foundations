# Phase 1
## silence > Reading the log
Do not read the whole file and guess. Let the program tell you how far it comes. This time it comes nowhere.
! sudo swanctl --initiate --child net --timeout 15
! sudo sed -i 's/203.0.113.131/203.0.113.130/' /etc/swanctl/swanctl.conf
! sudo swanctl --load-all
! sudo swanctl --initiate --child net --timeout 15
? Look at the address behind `initiating IKE_SA depot to`. Is this the depot?
? In `/etc/swanctl/swanctl.conf`, the line is `remote_addrs`. `~/depot.txt` has the right address.
? `remote_addrs = 203.0.113.130`, then `sudo swanctl --load-all`, and initiate again
~ if swan-load == bad: The file was not accepted. Read the line that says `loading connection 'depot' failed`, or `syntax error`: is there a brace missing?
~ if fileLike(fw1:/etc/swanctl/swanctl.conf, /remote_addrs = 203\.0\.113\.130/) && !ikeLike(fw1, /received packet: from 203\.0\.113\.130\[500\]/): The address is right. Load the file with `sudo swanctl --load-all`, and initiate again.
## noprop > Reading the log
`parsed IKE_SA_INIT response`: somebody is there. He has read your offer and does not like it.
! sudo swanctl --initiate --child net --timeout 15
? The last lines of `sudo swanctl --initiate --child net` contain the word `received ... notify error`.
? It means: "none of your proposals is acceptable".
? It is **NO_PROPOSAL_CHOSEN**
~ ans authentication_failed: This comes later. What does the answer to the first message say?
## phase1 > Two phases
A proposal has three parts: encryption, check sum, key exchange. The old ones in your file are also the weak ones: SHA-1 and a key exchange with 1024 bits should not be used any more.
! sudo sed -i 's/aes128-sha1-modp1024/aes256-sha256-ecp256/' /etc/swanctl/swanctl.conf
! sudo swanctl --load-all
! sudo swanctl --initiate --child net --timeout 15
? The line `proposals`, directly under `remote_addrs`. Not `esp_proposals`, that is phase 2.
? The agreement is in `~/depot.txt`: `aes256-sha256-ecp256`.
? `proposals = aes256-sha256-ecp256`, then load, and initiate again
~ if swan-load == bad: `invalid value for: proposals` means that a word in it is not known. Copy it from `~/depot.txt`.
~ if fileLike(fw1:/etc/swanctl/swanctl.conf, /^ +proposals = aes256-sha256-ecp256/m) && !ikeLike(fw1, /selected proposal: IKE:AES_CBC_256/): The line is right. `sudo swanctl --load-all`, and initiate once more.
## secret > Reading the log
Both sides now speak the same language, but they do not believe each other. The secret came by telephone, and on the telephone, a zero sounds like an O.
! sudo sed -i 's/Foghorn-O418/Foghorn-0418/' /etc/swanctl/swanctl.conf
! sudo swanctl --load-all
! sudo swanctl --initiate --child net --timeout 15
? `sudo grep secret /etc/swanctl/swanctl.conf`, and compare it letter by letter with `~/depot.txt`.
? Behind the last dash: is it a zero or an O?
? `secret = "Pier-7-Foghorn-0418"` with a zero
~ if ikeLike(fw1, /AUTHENTICATION_FAILED/) && fileLike(fw1:/etc/swanctl/swanctl.conf, /Foghorn-0418/) && !ikeup(fw1, depot): The secret is right. Loaded? And the names behind `id` must stay as they were.
# Phase 2
## phase2 > Two phases
You have a safe channel with the depot, and nothing to send through it. Now both sides must agree on the networks.
! sudo swanctl --initiate --child net --timeout 15
? Initiate once more, and read the last lines.
? `received ... notify, no CHILD_SA built`.
? It is **TS_UNACCEPTABLE**. TS means traffic selector
~ ans no_proposal_chosen: That was phase 1. Look at the last lines of a new try.
## nets > Two phases
Your side asks for a network that the depot does not have. One of the two lines with `_ts` is wrong.
! sudo sed -i 's|10.3.0.0/24|10.30.0.0/24|' /etc/swanctl/swanctl.conf
! sudo swanctl --load-all
! sudo swanctl --initiate --child net --timeout 15
! sudo swanctl --list-sas
? `local_ts` is your network, `remote_ts` that of the depot.
? By the plan, the depot has `10.30.0.0/24`.
? `remote_ts = 10.30.0.0/24`, load, initiate. Then `sudo swanctl --list-sas`
~ if fileLike(fw1:/etc/swanctl/swanctl.conf, /remote_ts = 10\.30\.0\.0\/24/) && !childup(fw1, net): The network is right. Load the file, and initiate again.
~ if fileLike(fw1:/etc/swanctl/swanctl.conf, /local_ts = 10\.30/): You have changed `local_ts`. That is your own network, `10.20.4.0/24`.
## nat > NAT in the way
Everything is green, and nothing works. The counters show that no packet goes into the tunnel. Something changes them before.
! sudo nft insert rule ip nat postrouting ip daddr 10.30.0.0/24 accept
! [pc1] ping -c 3 dep1
! sudo swanctl --list-sas
? Look at the rules: `sudo nft list table ip nat`. Everything that leaves through `eth1` is masqueraded.
? The exception must stand above it: `nft insert rule`, not `add`.
? `sudo nft insert rule ip nat postrouting ip daddr 10.30.0.0/24 accept`
~ if fwLike(fw1, /10\.30\.0\.0\/24 .*accept/) && noreach(pc1, dep1): There is a rule, but it does not help. Does it stand in the chain `postrouting` of the table `ip nat`, and above `masquerade`?
~ if !childup(fw1, net): There is no tunnel at the moment. `sudo swanctl --initiate --child net`
~ if noreach(pc1, 203.0.113.130): Now the office does not reach the internet at all. Keep the rule with `masquerade` for the rest.
## wire > Two sites, one network
Somebody on the internet cannot see that you ping. He sees that two addresses exchange packets with a strange content.
! [pc1] ping -c 4 dep1
? Two windows: on `pc1` a long ping, `ping -c 20 dep1`, on `fw1` the capture.
? Behind the addresses, tcpdump writes the protocol and a number called `spi`.
? It is **ESP**
~ ans icmp: That is inside of the tunnel. What stands behind the addresses on `eth1`?
~ ans udp: UDP is used by IKE, for the agreement. The data has a protocol of its own.
## auto > NAT in the way
Nobody will sit here at night and type `--initiate`. With `trap`, the first packet for the depot wakes up the tunnel. The nft rules would be lost at a restart as well. Lab 4 has shown how to write them into `/etc/nftables.conf`.
! sudo sed -i 's/start_action = none/start_action = trap/' /etc/swanctl/swanctl.conf
! sudo swanctl --load-all
? The line is `start_action`, in the part `children`.
? `none` means by hand, `start` at once, `trap` with the first packet.
? `start_action = trap`, then `sudo swanctl --load-all`
~ if fileLike(fw1:/etc/swanctl/swanctl.conf, /start_action = (trap|start)/) && !ikeauto(fw1, net): The file is right. Load it: `sudo swanctl --load-all`
## limit > NAT in the way
The depot stands at the edge of the harbour, and its door is often open. What comes from there has to pass your rules like everybody else.
! sudo nft add rule inet filter forward ct state established,related accept
! sudo nft add rule inet filter forward ip saddr 10.30.0.0/24 ip daddr 10.20.4.20 tcp dport 80 accept
! sudo nft add rule inet filter forward ip saddr 10.30.0.0/24 drop
? In the chain `forward` of the table `inet filter`, three rules: known connections, the one allowed way, and drop.
? The source is `ip saddr 10.30.0.0/24`, the destination `ip daddr 10.20.4.20 tcp dport 80`.
? `sudo nft add rule inet filter forward ip saddr 10.30.0.0/24 drop` as the last one
~ if noreach(pc1, dep1, 22): The office does not get into the depot any more. The answers need `ct state established,related accept` at the top.
~ if noreach(dep1, files01, 80): The depot does not reach the web of `files01`. The accept must stand above the drop.
~ if noreach(dep1, files01, 22) && reach(dep1, pc1): A ping still gets through. Drop everything from `10.30.0.0/24`, not only TCP.
# People from outside
## twice > People from outside
Another door into the same office. The portal shows who has signed in, and from where. Compare time and place for each person.
? Open `Gatehouse`. The filter helps, for example `signed in`.
? Two sign-ins within twenty minutes: one from Harbour town, one from another continent.
? It is **lily**. She has no second factor, so her password was enough
~ ans mary: There were only wrong passwords for her. Who has really got in twice?
~ ans tyler: This is another story, from the night. Look at the morning.
## throw > People from outside
First the session, because the stranger is inside right now. Then the password. Then the second factor, so that a password alone is never enough again.
? `Sessions`: the button `End` in the line with the other continent.
? `Users`: `Reset password` for `lily`.
? In the same line, choose a second factor: question with a number, or a security key
~ if gateuser(lily, reset=1) && gatefrom(192.0.2.44): She must choose a new password, but the stranger is still inside. Look at `Sessions`.
~ if !gatefrom(192.0.2.44) && gateuser(lily, reset=0): The session is over. But he still knows the password, and can come back.
~ if !gatefrom(192.0.2.44) && gateuser(lily, reset=1 method=none): Now the second factor for Lily, in the column of the same name.
## tired > People from outside
Look at the first hours of the day. The attacker had the password already. What he did not have was the phone.
? Filter for `denied`.
? One name appears 17 times. And what stands in the line after that?
? It is **tyler**. At 02:16, he has pressed "Yes" to get some sleep
~ ans mary: At her account, somebody only tried passwords. Look for questions on the phone.
~ ans martin: At his account, somebody only tried passwords. Look for questions on the phone.
## policy > People from outside
Single repairs do not help the next person. Change the rules for all, and do not forget Tyler: a stranger knows his password.
? `Policy`: second factor for `Everybody, without exception`.
? Tick `Number matching`, choose 5 or 10 attempts, and press `Save`.
? Then `Users`, `Reset password` for `tyler`
~ if gate(mfa=required number=1 lock=1) && gateuser(tyler, reset=0): The policy is good. Tyler's password is still known to a stranger: reset it.
~ if gate(mfa=required number=0): Without number matching, the trick of last night works again.
~ if gate(mfa=required lock=0): Somebody has tried passwords for Mary and Martin in the morning. Lock accounts after some wrong attempts.
~ if gate(mfa=admins): Lily and Tyler are not administrators. Take everybody.
