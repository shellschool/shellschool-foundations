# Rules without memory
## list > The table of connections
Every connection that passes the firewall has a line here. The first `src` is the one who began, the number behind `dport` in the first half is the door that he wanted.
? `sudo conntrack -L`. The password is `shellschool`.
? Find the line that has `src=10.20.4.22` in its first half.
? `dport=5432`, so the answer is **5432**. Paige works with the database.
! sudo conntrack -L
~ cmd /^conntrack /: Only root may see the table. Put `sudo` in front.
~ ans /^(3[2-9]|[45]\d|60)\d{3}$/i: That is the source port of Paige's computer. Take the number behind `dport` in the first half.
## sneak > Without memory
Rule 2 trusts packets because of their **source port**. But the sender chooses it himself. Here you play the attacker, on your own practice server. Ports below 1024 need root rights, and an attacker on a server has them.
? `sudo iptables -L FORWARD -n --line-numbers` on `terminal`: which source ports does rule 2 allow?
? On `web01`, `nc -p 80` uses port 80 as its own port. The target is port 22 of `pc1`.
? In the window `web01`: `sudo nc -v -w 2 -p 80 pc1 22`
! [web01] sudo nc -v -w 2 -p 80 pc1 22
~ cmd /nc .*pc1 22$/: Without the right source port you get stuck. Add `-p 80`, with `sudo` in front.
~ cmd /nc .*-p 80 pc1 80/: `-p 80` is your own port. The door that you want is 22: `pc1 22`.
## memory > The four states
The firewall knows who has begun each connection. So the answers need no description any more, only the question whether they belong to something known. This also makes the list shorter, and it is right for all future services.
? First insert the new rule, then delete the two old ones. In this order nobody is cut off.
? `sudo iptables -I FORWARD 1 -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT`
? Then `sudo iptables -L FORWARD -n --line-numbers`. The rules with `the answers` are now 3 and 5. Delete 5 first, then 3: `sudo iptables -D FORWARD 5`, `sudo iptables -D FORWARD 3`
! sudo iptables -I FORWARD 1 -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
! sudo iptables -D FORWARD 5
! sudo iptables -D FORWARD 3
~ if says(web01, pc1, 22, open, 80) && fwLike(fw1, /ESTABLISHED/): The new rule is there, but the hole is still open. Delete the old rules with the comment "the answers".
~ if noreach(pc1, web01, 80) && noruleLike(fw1, /ESTABLISHED/): Now the answers do not come back any more. You need the rule with `--ctstate ESTABLISHED,RELATED`.
~ if noreach(pc1, web01, 80): The office does not get to the web page any more. Did you delete one rule too many? After each deletion, the numbers change. Use Reset if you are lost.
~ if fwLike(fw1, /--ctstate [\w,]*NEW[\w,]* -j ACCEPT/): A rule that accepts NEW for everything opens the firewall completely.
# What the table knows
## udp > The table of connections
UDP only sends. But if somebody asks a name server, the answer must come back. So the table waits a moment for an answer here, too. The log server never sends one.
? Type the line from the task in the window `pc1`.
? Then on the firewall: `sudo conntrack -L -p udp`. Be quick, this entry lives only 30 seconds.
? In the middle stands `[UNREPLIED]`. The answer is **UNREPLIED**
! [pc1] echo test | nc -u -w 1 web01 514
! sudo conntrack -L -p udp
~ ans assured: This word would stand there if both sides had spoken for some time.
## ban > The four states
A rule at the end does nothing, because the packets of the running connection are accepted at the top. Even with a ban at the top, the entry stays in the table for days. If the ban is lifted tomorrow, the old connection goes on. Clear it away.
? The ban must be the first rule of FORWARD.
? `sudo iptables -I FORWARD 1 -s 10.20.4.22 -j DROP`
? Then `sudo conntrack -D -s 10.20.4.22`
! sudo iptables -I FORWARD 1 -s 10.20.4.22 -j DROP
! sudo conntrack -D -s 10.20.4.22
~ cmd /iptables -A FORWARD .*10\.20\.4\.22/: At the end, this rule is never reached. Two rules above accept these packets. Use `-I FORWARD 1`.
~ if noreach(pc2, web01, 80) && ctLike(fw1, /ESTABLISHED src=10\.20\.4\.22/): The ban works for new connections. The old one still stands in the table: `sudo conntrack -D -s 10.20.4.22`
~ if noreach(pc1, web01, 80): Now the whole office is locked out. The ban should name only `10.20.4.22`.
## ack > The four states
An ACK says "I have received your packet". Without a connection, that is nonsense, and the server answers with a reset. For the attacker, any answer is good news: his packets get through the firewall.
? Type the command in the window `guest1`. It needs `sudo`.
? The table of nmap has the columns PORT, STATE and SERVICE.
? The state is **unfiltered**: the packet has passed the firewall
! [guest1] sudo nmap -Pn -sA -p 80 web01
~ ans open: An ACK scan cannot tell open from closed. Read the column STATE.
~ ans filtered: That is what we want to reach in the next task. Read it once more.
## invalid > The four states
With `tcp_loose`, Linux takes an unknown ACK for an old connection and makes an entry. Without it, such a packet is INVALID. Then one rule is enough to throw all of them away, before anything else is asked.
? Two steps: `sysctl -w`, and a rule with `--ctstate INVALID` at the top.
? `sudo sysctl -w net.netfilter.nf_conntrack_tcp_loose=0`
? `sudo iptables -I FORWARD 1 -m conntrack --ctstate INVALID -j DROP`, and then the scan on `guest1` once more. The task is done when the rule has met its first packet
! sudo sysctl -w net.netfilter.nf_conntrack_tcp_loose=0
! sudo iptables -I FORWARD 1 -m conntrack --ctstate INVALID -j DROP
! [guest1] sudo nmap -Pn -sA -p 80 web01
~ if ctval(fw1, loose, 0) && fwLike(fw1, /INVALID.* -j DROP/): Everything is ready. Now send something invalid: repeat the scan on `guest1`.
~ if ctval(fw1, loose, 1) && fwLike(fw1, /INVALID/): The rule is there, but Linux is still generous: `sudo sysctl -w net.netfilter.nf_conntrack_tcp_loose=0`
~ if fwLike(fw1, /-A INPUT .*INVALID/): The scan goes through the firewall, not to it. The rule belongs into FORWARD.
# Special cases
## ftp > Helpers for difficult protocols
The helper reads along on port 21 and hears which port the server names for the file. For exactly this one connection it opens the door, and it counts as RELATED. Your rule from above accepts it.
? The table is `raw`, because the helper must be there before the table of connections looks at the packet.
? `sudo iptables -t raw -A PREROUTING -p tcp --dport 21 -j CT --helper ftp`
? Then, on `pc1`: `curl ftp://learner:shellschool@files01/berths.csv`
! [pc1] curl ftp://learner:shellschool@files01/berths.csv
! sudo iptables -t raw -A PREROUTING -p tcp --dport 21 -j CT --helper ftp
! [pc1] curl ftp://learner:shellschool@files01/berths.csv
~ if fwLike(fw1, /CT --helper ftp/): The helper is there. Now fetch the file again on `pc1`. It works only for connections that begin from now on.
~ cmd /--dports? .*(20|1024|30000|4\d{4})/: Opening all high ports would work, but it is a very big hole. Use the helper.
~ if noruleLike(fw1, /ESTABLISHED/): The data connection counts as RELATED. Is there still a rule for `ESTABLISHED,RELATED`?
## days > Timeouts
Five days without a single packet: computers have been restarted, people have moved, and the entry is still there. The value is so high because a wrong end would hurt more than a long wait.
? The name of the setting stands in the task.
? `sysctl net.netfilter.nf_conntrack_tcp_timeout_established`
? The number is **432000**. Divided by 86400, that is five days
! sysctl net.netfilter.nf_conntrack_tcp_timeout_established
~ ans 5: That is the number of days. The setting counts in seconds.
## idle > Timeouts
What you change with `sysctl -w` is gone after a restart. The files in `/etc/sysctl.d/` are read at every start. `sysctl --system` reads them now.
? Write one line into a new file, for example `/etc/sysctl.d/60-conntrack.conf`. You need root rights for it, so use `tee`.
? `echo 'net.netfilter.nf_conntrack_tcp_timeout_established = 7200' | sudo tee /etc/sysctl.d/60-conntrack.conf`
? Then `sudo sysctl --system`
! echo 'net.netfilter.nf_conntrack_tcp_timeout_established = 7200' | sudo tee /etc/sysctl.d/60-conntrack.conf
! sudo sysctl --system
~ if ctval(fw1, tcp_established, 7200): The value counts now, but after a restart it is gone. Write it into `/etc/sysctl.d/60-conntrack.conf` as well.
~ if sysctlkept(fw1, net.netfilter.nf_conntrack_tcp_timeout_established, 7200): The file is right, but nobody has read it yet: `sudo sysctl --system`
~ cmd /sudo echo .*> *\/etc/: The redirection is done by your own shell, without root rights. Use `| sudo tee /etc/sysctl.d/60-conntrack.conf`.
# Too many
## full > A full table
The rules are right, the server is running, and still nobody new gets in. Without the log you would search for a long time. The kernel writes a clear sentence.
? `sudo journalctl -k | tail`. If it is not there yet, wait a few seconds.
? The message says: table full. Its size is a setting: `sysctl net.netfilter.nf_conntrack_max`
? The table may have **300** entries. That is very small. The setting comes from a time when this computer had little memory
! sudo journalctl -k | tail -5
! sysctl net.netfilter.nf_conntrack_max
~ ans 65536: That will be the new value. How much is allowed now?
## raise > A full table
This does not solve the problem, but it gives you air. 65536 entries need about 20 megabytes of memory. That is nothing for a computer of today.
? The same command as before, with `-w` and `=`.
? `sudo sysctl -w net.netfilter.nf_conntrack_max=65536`
! sudo sysctl -w net.netfilter.nf_conntrack_max=65536
~ prog sysctl
## limit > A full table
Look who it is: all entries begin with an address of the guest network, each time another one. A limit for each single address would not help, because the addresses are forged. So you count the whole network together.
? The rule must stand before the one that allows the guests, so insert it at the top.
? `-s 10.20.30.0/24 -p tcp --dport 80`, then the words of the task, and `-j DROP`.
? `sudo iptables -I FORWARD 1 -s 10.20.30.0/24 -p tcp --dport 80 -m connlimit --connlimit-above 20 --connlimit-mask 24 -j DROP`
! sudo conntrack -L 2>/dev/null | grep -o 'src=[0-9.]*' | sort | uniq -c | sort -n | tail -3
! sudo iptables -I FORWARD 1 -s 10.20.30.0/24 -p tcp --dport 80 -m connlimit --connlimit-above 20 --connlimit-mask 24 -j DROP
~ if fwLike(fw1, /connlimit-above 20 --connlimit-mask 32/): This counts for each address alone. But every packet comes from another address. Add `--connlimit-mask 24`.
~ if fwLike(fw1, /connlimit-above 20 --connlimit-mask 24/): The rule is right. If its counter stays at 0, it stands too far down.
~ if noreach(pc1, web01, 80): Now the office cannot reach the web page. Limit the rule to `-s 10.20.30.0/24`.
