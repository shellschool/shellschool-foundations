# Noise and signal
## noise > Reading alarms
Paige does not read the alarms any more, and you will see why. First find out which rule makes the noise.
! sudo tail -n 5 /var/log/suricata/fast.log
! sudo grep -oP '\[1:\K[0-9]+' /var/log/suricata/fast.log | sort | uniq -c | sort -n
? `sudo tail /var/log/suricata/fast.log`. Each line contains something like `[1:9000010:1]`.
? Count them: `sudo grep -oP '\[1:\K[0-9]+' /var/log/suricata/fast.log | sort | uniq -c | sort -n`
? It is **9000010**, a ping to a server
~ ans 1: This is the generator, the same for all rules. The sid is the second number.
~ ans 9000021: This one appears, too, but not so often. And it is more interesting.
## real > Reading alarms
Two alarms per minute, buried under fifteen others. The priority helps to find them.
! sudo grep 'Priority: 1' /var/log/suricata/fast.log
? Filter the file: `sudo grep 'Priority: 1' /var/log/suricata/fast.log`. If there is nothing yet, wait half a minute.
? The address in front of the arrow is the source.
? It is **203.0.113.134**
~ ans 203.0.113.138: This is the monitoring, with priority 3. Look only at `Priority: 1`.
~ ans 203.0.113.20: This is your own web server, the destination.
## eve > Reading alarms
`path traversal` means: with `../`, somebody climbs out of the folder of the web page. Which file did he hope for?
! sudo cat /var/log/suricata/eve.json | jq -r 'select(.event_type=="alert" and .alert.severity==1) | .http.url' | sort -u
? One line of `eve.json` is one event. The alarms have `"event_type":"alert"`, and the URL is in `.http.url`.
? `sudo cat /var/log/suricata/eve.json | jq -r 'select(.event_type=="alert" and .alert.severity==1) | .http.url'`
? The parameter says **../../../etc/hostname**
~ ans hostname: This is the name of the file. Write everything behind `file=`.
## suppress > False alarms
The pings are agreed with the provider. A ping from somebody else is still interesting. So do not switch off the rule, make one exception.
! echo 'suppress gen_id 1, sig_id 9000010, track by_src, ip 203.0.113.138' | sudo tee -a /etc/suricata/threshold.config
! sudo systemctl restart suricata
? The examples in `/etc/suricata/threshold.config` show the form. You need `suppress`.
? `suppress gen_id 1, sig_id 9000010, track by_src, ip 203.0.113.138`
? Then `sudo systemctl restart suricata`
~ if noidsees(fw1, otherping, 9000010): Now the rule is silent for everybody. The exception should name one source: `track by_src, ip 203.0.113.138`.
~ if fileLike(fw1:/etc/suricata/threshold.config, /^suppress .*9000010.*138/m) && idsees(fw1, monping, 9000010): The line is there. Restart Suricata, so that it counts.
~ if fileLike(fw1:/etc/suricata/threshold.config, /by_dst/): `by_dst` compares the destination. The monitoring is the source.
# Your own rules
## first > Writing rules
Begin with a simple one. Think of three questions: which protocol, which direction, and where in the request should the word stand?
! echo 'alert http any any -> $HOME_NET any (msg:"Somebody opens the admin page"; flow:established,to_server; http.uri; content:"/admin"; startswith; sid:1000001; rev:1;)' | sudo tee -a /etc/suricata/rules/local.rules
! sudo suricata -T | tail -n 4
! sudo systemctl reload suricata
? The head: `alert http any any -> $HOME_NET any`. In the brackets: `msg`, `flow:established,to_server`, the place, the word, `sid`, `rev`.
? The place is `http.uri;` and the word `content:"/admin";`. Each option ends with a semicolon.
? `alert http any any -> $HOME_NET any (msg:"Admin page"; flow:established,to_server; http.uri; content:"/admin"; startswith; sid:1000001; rev:1;)`. In the shell, put it into single quotes, because of `$HOME_NET`
~ if ids-test == bad: `suricata -T` names the line and the reason. The most common ones: a missing semicolon at the end, or missing quotes.
~ if fileLike(fw1:/etc/suricata/rules/local.rules, /-> +any \(|->  any/): There is an empty place in the rule. In double quotes, the shell replaces `$HOME_NET` by nothing. Use single quotes, or an editor.
~ if idsees(fw1, admin) && idsees(fw1, badminton): Your rule also cries for `/badminton`. Look for `/admin` with the slash, and only at the beginning: `startswith`.
~ if idsees(fw1, home): Your rule cries for every page. Is there a `content` in it, and does it stand behind `http.uri;`?
~ if fileLike(fw1:/etc/suricata/rules/local.rules, /^alert.*admin/m) && noidsees(fw1, admin): The rule is in the file but does not fire. Is it loaded? `sudo systemctl reload suricata`. Does `sudo suricata -T` accept it?
## fire > Writing rules
A test with real packets is worth more than a test of the grammar.
! [out1] curl http://www.harbourline.example/admin
! sudo tail -n 3 /var/log/suricata/fast.log
? In the window `out1`: `curl http://www.harbourline.example/admin`.
? Then on `fw1`: `sudo tail /var/log/suricata/fast.log`
~ if curl == www.harbourline.example/: This was the home page. Your rule waits for `/admin`.
## tricks > Writing rules
A program that attacks tries many spellings. The web server understands them, so your rule must, too. One of the two is already solved by the choice of `http.uri`.
! sudo sed -i 's|content:"/admin";|content:"/admin"; nocase;|' /etc/suricata/rules/local.rules
! sudo suricata -T | tail -n 1
! sudo systemctl reload suricata
? `http.uri` is decoded, so `%61` is already an `a`.
? For capital letters, there is a word that stands directly behind `content:"...";`.
? `content:"/admin"; nocase; startswith;`, then reload
~ if idsees(fw1, upper) && noidsees(fw1, coded): Capital letters are fine, but `/%61dmin` gets through. Look in `http.uri` and not in `http.uri.raw` or in the whole packet.
~ if fileLike(fw1:/etc/suricata/rules/local.rules, /nocase/) && noidsees(fw1, upper): Is the new version loaded? `sudo systemctl reload suricata`
## brute > Writing rules
Now two places in one rule, and a counter. The word `both` makes sure that you get one alarm and not a hundred.
! echo 'alert http any any -> $HOME_NET any (msg:"Many logins from one address"; flow:established,to_server; http.method; content:"POST"; http.uri; content:"/login"; threshold:type both, track by_src, count 5, seconds 60; classtype:attempted-user; sid:1000002; rev:1;)' | sudo tee -a /etc/suricata/rules/local.rules
! sudo suricata -T | tail -n 1
! sudo systemctl reload suricata
? First `http.method; content:"POST";`, then `http.uri; content:"/login";`.
? The counter: `threshold:type both, track by_src, count 5, seconds 60;`
? A new rule needs a new `sid`, such as 1000002
~ if idsees(fw1, login1): Now a single login is already an alarm. Add the `threshold`, with `count 5`.
~ if idscount(fw1, brute, 3, 99): Too many alarms for one attack. `type limit` gives the first five, `type both` gives one.
~ if idsees(fw1, manyhome): Your rule also counts normal pages. It should look only at `POST` and `/login`.
~ if noidsees(fw1, admin): The rule for `/admin` is gone. Did you use the same `sid` twice, or `tee` without `-a`?
## night > Writing rules
A recording is a time machine. You wrote the rule today, and it looks at yesterday.
! suricata -r ~/night.pcap -S /etc/suricata/rules/local.rules -l /tmp | tail -n 1
! cat /tmp/fast.log
? `suricata -r ~/night.pcap -S /etc/suricata/rules/local.rules -l /tmp` writes into `/tmp/fast.log`.
? `cat /tmp/fast.log`, and there the address in front of the arrow.
? It is **203.0.113.146**. Ten passwords for Paige within half a minute
~ ans 203.0.113.130: This customer has signed in once. Who has done it again and again?
~ ans 203.0.113.20: This is the web server, the destination.
# The right place
## dns > Writing rules
Before a program can call home, it asks for the address. This question is not encrypted, so it is a good place for an alarm.
! echo 'alert dns any any -> any any (msg:"Question for status-sync.example"; dns.query; content:"status-sync.example"; nocase; endswith; classtype:domain-c2; sid:1000003; rev:1;)' | sudo tee -a /etc/suricata/rules/local.rules
! sudo suricata -T | tail -n 1
! sudo systemctl reload suricata
? The protocol is `dns`, the place is `dns.query`.
? Something may stand in front, but nothing behind: `endswith`.
? `alert dns any any -> any any (msg:"..."; dns.query; content:"status-sync.example"; nocase; endswith; sid:1000003; rev:1;)`
~ if idsees(fw1, synclike): `status-sync.example.lab` is another domain. Add `endswith`.
~ if idsees(fw1, sync) && noidsees(fw1, sync2): The name with something in front is missing. Do not use `startswith` or `bsize` here.
## place > Where the sensor stands
On `eth1`, all computers of the office look the same. NAT has replaced their addresses. One card further inside, they still have their own.
! sudo sed -i 's|^  - interface: eth1|&\n  - interface: eth0|' /etc/suricata/suricata.yaml
! sudo systemctl restart suricata
? In `/etc/suricata/suricata.yaml`, look for `af-packet:`. Below it stands `  - interface: eth1`.
? Add a line with the same number of spaces: `  - interface: eth0`.
? Then `sudo systemctl restart suricata`. A reload reads only the rules
~ if fileLike(fw1:/etc/suricata/suricata.yaml, /interface: eth0/) && !idsif(fw1, eth0): The file is right. A new card needs a restart.
~ if idsif(fw1, eth0) && !idsif(fw1, eth1): You have replaced `eth1`. The sensor should listen on both.
## who > Where the sensor stands
Wait some seconds. The next question for this name now shows who has asked it.
! sudo grep status-sync /var/log/suricata/fast.log | tail -n 3
? `sudo grep status-sync /var/log/suricata/fast.log | tail`. The message of your rule helps to find the lines.
? There are two lines for each question: one from `eth1` with `203.0.113.2`, one from `eth0`.
? It is **10.20.4.37**. This computer should be taken off the network and looked at
~ ans 203.0.113.2: This is `fw1`, after NAT. Look for a line with an address of the office.
~ ans 198.51.100.53: This is the name server that was asked.
# In the way
## block > From watching to blocking
The stranger is still trying. Your rule list has an `alert` for it, but it is replaced every night. So write your own rule, with `drop`, and then put Suricata into the way of the packets.
! echo 'drop http any any -> $HOME_NET any (msg:"Blocked: path traversal"; flow:established,to_server; http.uri.raw; content:"../"; classtype:web-application-attack; sid:1000004; rev:1;)' | sudo tee -a /etc/suricata/rules/local.rules
! sudo mkdir -p /etc/systemd/system/suricata.service.d
! printf '[Service]\nExecStart=\nExecStart=/usr/bin/suricata -D -q 0 -c /etc/suricata/suricata.yaml --pidfile /run/suricata.pid\n' | sudo tee /etc/systemd/system/suricata.service.d/override.conf
! sudo systemctl daemon-reload
! sudo suricata -T | tail -n 1
! sudo systemctl restart suricata
! sudo nft insert rule inet filter forward ip daddr 203.0.113.20 tcp dport 80 queue num 0
! sudo nft insert rule inet filter forward ip saddr 203.0.113.20 tcp sport 80 queue num 0
? Copy rule 9000021 into `local.rules`, with `drop` instead of `alert` and with a `sid` of your own.
? `sudo systemctl edit suricata`, and above the comment: `[Service]`, then an empty `ExecStart=`, then `ExecStart=/usr/bin/suricata -D -q 0 -c /etc/suricata/suricata.yaml --pidfile /run/suricata.pid`. Then `sudo systemctl restart suricata`.
? Two rules, one for each direction, at the top of the chain: `sudo nft insert rule inet filter forward ip daddr 203.0.113.20 tcp dport 80 queue num 0`, and the same with `ip saddr` and `tcp sport`
~ if idsips(fw1) && fwLike(fw1, /dport 80 queue/) && noruleLike(fw1, /sport 80 queue/): Suricata sees only what the client says, and does not understand the conversation. Send the answers of the server into the queue, too.
~ if fwLike(fw1, /queue/) && !idsips(fw1): The packets go into the queue, but Suricata does not read from it. Its start line needs `-q 0` instead of `--af-packet`. Look with `systemctl cat suricata`, then restart it.
~ cmd /\/etc\/default\/suricata/: Only the old start script reads this file. The service has its own start line. Change it with `sudo systemctl edit suricata`.
~ if idsips(fw1) && noruleLike(fw1, /queue/): Suricata waits at the queue, but nobody sends packets. Add the nft rules.
~ if idsips(fw1) && fwLike(fw1, /queue/) && !nobody(out1, http://203.0.113.20/view?file=../../etc/hostname): The attack still gets an answer. Is there a rule with `drop` and `http.uri.raw`? And do the queue rules stand above `ct state established,related accept`? Use `nft insert`.
~ if idsips(fw1) && nobody(out1, http://203.0.113.20/): Now the whole portal is dead. Do both directions go to queue 0? Does your drop rule contain a `content`?
## open > From watching to blocking
Every program stops one day. Decide now what happens then. For a shop, a few minutes without inspection are better than a closed door.
! sudo systemctl stop suricata
! [out1] curl -m 3 http://www.harbourline.example/
! sudo nft flush chain inet filter forward
! sudo nft add rule inet filter forward ip daddr 203.0.113.20 tcp dport 80 queue flags bypass to 0
! sudo nft add rule inet filter forward ip saddr 203.0.113.20 tcp sport 80 queue flags bypass to 0
! sudo nft add rule inet filter forward ct state established,related accept
! sudo nft add rule inet filter forward iifname "eth0" accept
! sudo nft add rule inet filter forward ip daddr 203.0.113.20 tcp dport 22 accept
! sudo nft add rule inet filter forward ip daddr 203.0.113.20 icmp type echo-request accept
! [out1] curl -m 3 http://www.harbourline.example/
! sudo systemctl start suricata
? The form is `queue flags bypass to 0`, instead of `queue num 0`.
? List the rules with their numbers: `sudo nft -a list chain inet filter forward`. Replace each queue rule: `sudo nft replace rule inet filter forward handle N ... queue flags bypass to 0`.
? Do it for both rules. Then test with Suricata stopped, and `sudo systemctl start suricata` at the end
~ if fwLike(fw1, /queue .*bypass/) && !idson(fw1): The portal survives without Suricata now. Start it again, otherwise nobody watches: `sudo systemctl start suricata`
~ if fwLike(fw1, /queue .*bypass/) && !noruleLike(fw1, /queue (to|num) \d+\s*$/m): One of the two rules still waits for ever. Both directions need `bypass`.
