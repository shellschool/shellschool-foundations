# Two keys
## keys > Keys
A tunnel begins with a secret that never leaves your laptop. First tell the shell to make new files private, then make both keys in one line.
! umask 077
! wg genkey | tee private.key | wg pubkey > public.key
? `umask 077` comes first. Then `wg genkey` prints a private key, and `wg pubkey` calculates the public one from it.
? `tee private.key` writes the key into a file and passes it on.
? `umask 077; wg genkey | tee private.key | wg pubkey > public.key`
~ if keypair(/home/learner/private.key, /home/learner/public.key): The keys fit together, but others can read the private one. `chmod 600 private.key`, and next time `umask 077` first.
~ if typed(/genkey/) && !keypair(/home/learner/private.key, /home/learner/public.key): The two files do not belong together. Every `wg genkey` makes a new key, so the public one must come from the file that you have saved.
## server > Keys
Now the other half: which key does the server have? `wg show` never prints a private key, so you may show it to anybody.
! [vpn01] sudo wg show
? Open the window `vpn01`, and type `sudo wg show`.
? It is in the second line, behind `public key:`. With `sudo wg show wg0 public-key` you get nothing but the key.
? It is **9BSL1/DA1h9S5Z/s+j9iAeGGUNmSk665JZIx6g4Eens=**
~ ans oJapM+VWBtA6KWL9ofbutbejWmh1s34VdA4QYdNoM0Y=: This is one of the peers. The key of the server is above, in the part `interface`.
## conf > The configuration
Put the keys into the form and start the tunnel. Your private key goes into `[Interface]`, the public key of the server into `[Peer]`. If you mix them up, nothing works, and nothing tells you why.
! sed "s|MY-PRIVATE-KEY|$(cat private.key)|; s|SERVER-PUBLIC-KEY|9BSL1/DA1h9S5Z/s+j9iAeGGUNmSk665JZIx6g4Eens=|" wg0.template | sudo tee /etc/wireguard/wg0.conf > /dev/null
! sudo wg-quick up wg0
? `sudo cp wg0.template /etc/wireguard/wg0.conf`, then `sudo nano /etc/wireguard/wg0.conf`. `cat private.key` shows your key.
? Then `sudo wg-quick up wg0`.
? Without an editor: `sed "s|MY-PRIVATE-KEY|$(cat private.key)|; s|SERVER-PUBLIC-KEY|KEY-OF-THE-SERVER|" wg0.template | sudo tee /etc/wireguard/wg0.conf`
~ if wgup(nb1, wg0): The interface is up, but the peer is not right. It needs the public key of `vpn01` and the endpoint `203.0.113.2:51820`. After a change: `sudo wg-quick down wg0`, `sudo wg-quick up wg0`.
~ if wg-failed: `wg-quick` has stopped. The line before `Configuration parsing error` names the wrong value.
## peer > The configuration
A server accepts only keys that are on its list. Send yours: `cat public.key`, copy it, and paste it in the window `vpn01`. Or let SSH carry it.
! ssh vpn01 "sudo wg set wg0 peer $(cat public.key) allowed-ips 10.66.0.2/32"
? The command on `vpn01` is `sudo wg set wg0 peer KEY allowed-ips 10.66.0.2/32`.
? KEY is **your public** key, from `~/public.key` on the laptop.
? In one line from the laptop: `ssh vpn01 "sudo wg set wg0 peer $(cat public.key) allowed-ips 10.66.0.2/32"`. The password is `shellschool`
~ if wgpeer(vpn01, nb1): The server knows your key, but the address is not right. It should be `10.66.0.2/32`, only you.
~ if typed(/wg set/) && nowgpeer(vpn01, nb1): The server has got another key than the one your tunnel uses. Compare `sudo wg show` on both sides.
# Silence
## port > When it stays silent
Both sides know each other, and still nothing happens. So something stands between them. Martin has changed "almost nothing".
! [vpn01] sudo nft list ruleset
? `sudo wg show` on `vpn01` says on which port the server listens.
? `sudo nft list ruleset`, the chain `input`. Which port does the line with `udp dport` name?
? It is **51821**. The server listens on 51820
~ ans 51820: That is where the server listens. What does the firewall let in?
~ ans 22: This is TCP, for SSH. Look for `udp dport`.
## open > When it stays silent
One wrong digit has locked out everybody. Add the right rule, and then give the laptop a reason to call: a ping is enough. It tries again every five seconds.
! [vpn01] sudo nft add rule inet filter input udp dport 51820 accept
! ping -c 6 10.66.0.1
? On `vpn01`: `sudo nft add rule inet filter input ...`
? `sudo nft add rule inet filter input udp dport 51820 accept`
? Then on the laptop `ping -c 6 10.66.0.1`, and `sudo wg show`
~ if typed(/tcp dport 51820/): WireGuard uses UDP, not TCP.
~ if !wgshake(nb1, vpn01) && reach(nb1, 10.66.0.1): It would work now. Send a ping, and give it a few seconds.
~ if noreach(nb1, 10.66.0.1) && typed(/udp dport 51820/): The port is open, and still nothing. Do both sides have the right public key of the other? `sudo wg show` on both sides.
# Through the tunnel
## office > AllowedIPs
You reach the server, but not what is behind it. The laptop still sends packets for the office to the café, because nobody has told it otherwise.
! sudo sed -i 's|^AllowedIPs.*|AllowedIPs = 10.66.0.0/24, 10.20.4.0/24|' /etc/wireguard/wg0.conf
! sudo wg-quick down wg0
! sudo wg-quick up wg0
! curl -m 5 http://files01/
? The line `AllowedIPs` in your own `/etc/wireguard/wg0.conf` decides.
? Write `AllowedIPs = 10.66.0.0/24, 10.20.4.0/24`.
? Then `sudo wg-quick down wg0` and `sudo wg-quick up wg0`, and `curl -m 5 http://files01/`
~ if fileLike(nb1:/etc/wireguard/wg0.conf, /10\.20\.4\.0/) && !egress(nb1, 10.20.4.20, wg0): The file is right, but the running tunnel does not know it. `sudo wg-quick down wg0`, then `up`.
~ if wgLike(nb1, /10\.20\.4\.0\/24/) && !egress(nb1, 10.20.4.20, wg0): `wg set` changes the peer, but not the routing table. Write it into the file, and use `wg-quick`.
## wire > A tunnel through a foreign network
Now look with the eyes of the stranger at the next table. He sees the card `eth0`. The card `wg0` exists only in your computer.
! (sleep 1; curl -s http://files01/) & sudo timeout 4 tcpdump -n -A -i eth0 udp port 51820
? Start the capture in the terminal and send the request in the background: `(sleep 1; curl -s http://files01/) & sudo timeout 5 tcpdump -n -A -i wg0`.
? Then the same with `-i eth0`. In one of them you find `GET / HTTP/1.1`.
? On **wg0**. On `eth0` there are only UDP packets to port 51820, and their content is noise
~ ans eth0: There you see only UDP to port 51820, and the content is encrypted. Try the other one.
## limit > Behind the tunnel
At the moment, a stolen laptop would reach the database. Three rules are enough: answers to known connections, the one allowed way, and then an end for everything else between tunnel and office.
! [vpn01] sudo nft add rule inet filter forward ct state established,related accept
! [vpn01] sudo nft add rule inet filter forward iifname "wg0" ip daddr 10.20.4.20 tcp dport 80 accept
! [vpn01] sudo nft add rule inet filter forward iifname "wg0" oifname "eth0" drop
? On `vpn01`, chain `forward` of the table `inet filter`. `iifname "wg0"` means: comes out of the tunnel.
? First `ct state established,related accept`, then the accept for `ip daddr 10.20.4.20 tcp dport 80`.
? Last: `sudo nft add rule inet filter forward iifname "wg0" oifname "eth0" drop`
~ if noreach(nb1, 10.20.4.20, 80): Now not even the web of `files01` is reachable. The accept must stand above the drop. Look with `sudo nft list chain inet filter forward`.
~ if noreach(files01, 198.51.100.10, 80): The office does not get to the internet any more. Your drop should only hit what comes from `wg0` and goes to `eth0`.
~ if reach(nb1, 10.20.4.20, 80) && noreach(nb1, 10.20.4.30, 5432) && reach(nb1, 10.20.4.20, 22): The database is closed, but SSH on `files01` is open. Allow only `tcp dport 80`.
## keep > Behind the tunnel
The other direction. The router of the café only lets in answers, and it soon forgets who has asked. The laptop must remind it.
! echo 'PersistentKeepalive = 25' | sudo tee -a /etc/wireguard/wg0.conf
! sudo wg-quick down wg0
! sudo wg-quick up wg0
? The line `PersistentKeepalive = 25` belongs into the part `[Peer]` of your file.
? `echo 'PersistentKeepalive = 25' | sudo tee -a /etc/wireguard/wg0.conf`
? Then `sudo wg-quick down wg0` and `sudo wg-quick up wg0`
~ if fileLike(nb1:/etc/wireguard/wg0.conf, /PersistentKeepalive/) && !wgLike(nb1, /PersistentKeepalive/): The file is right. Restart the tunnel.
~ if wgLike(nb1, /PersistentKeepalive/) && noreach(files01, 10.66.0.2, 22): The sign of life is there, but `files01` does not get through. Do the rules of `vpn01` let known connections and the way from `eth0` to `wg0` pass?
# Other people
## twins > AllowedIPs
Two peers cannot have the same address. The server would not know with which key it should encrypt. WireGuard does not complain, it takes the last one.
! [vpn01] sudo cat /etc/wireguard/wg0.conf
? `sudo wg show` on `vpn01`: one peer has `allowed ips: (none)`. That is Paige.
? `sudo cat /etc/wireguard/wg0.conf` shows the names. Compare the lines `AllowedIPs`.
? Both have **10.66.0.3**
~ ans 10.66.0.4: That is the one Owen should have, by the plan. What does the file say?
## repair > AllowedIPs
Take the plan: Paige has .3, Owen has .4. An address wanders to the peer that you set last, so give Owen the new one first, or set both.
! [vpn01] sudo wg set wg0 peer mioTjAzPX7hO0iYmO3v3meI3JurnKfXxD6RfisjOZD4= allowed-ips 10.66.0.4/32
! [vpn01] sudo wg set wg0 peer ghWS/4bxe64Wrw6rTUroNZgPi/PuUsfisCw4qGCxp2A= allowed-ips 10.66.0.3/32
? `sudo wg set wg0 peer KEY allowed-ips ADDRESS/32`, once for each of them.
? The keys stand in the file, under the names. Owen's begins with `mioT`, Paige's with `ghWS`.
? Two commands: Owen `10.66.0.4/32`, Paige `10.66.0.3/32`
~ if reach(nb3, 10.66.0.1) && noreach(nb2, 10.66.0.1): Owen works. Paige still has no address: set `10.66.0.3/32` for her key again.
~ if noreach(nb1, 10.66.0.1): Paige and Owen are not the problem now, you are. If you have restarted `wg0` on `vpn01`, your own key is gone, because it was never written into the file. Add it again.
## full > AllowedIPs
In a strange Wi-Fi it is better to send everything home first. The server has NAT for `eth1` already, so it can pass your requests on.
! sudo sed -i 's|^AllowedIPs.*|AllowedIPs = 0.0.0.0/0|' /etc/wireguard/wg0.conf
! sudo wg-quick down wg0
! sudo wg-quick up wg0
! curl -m 5 http://www.example/
? One network contains all addresses: `0.0.0.0/0`.
? Write `AllowedIPs = 0.0.0.0/0` into your file, and restart the tunnel.
? `curl http://www.example/` then says: You come from 203.0.113.2
~ if egress(nb1, 198.51.100.10, wg0) && noreach(nb1, 198.51.100.10, 80): Everything goes into the tunnel, but nothing gets out on the other side. Does the chain `forward` of `vpn01` drop what goes from `wg0` to `eth1`?
~ if fileLike(nb1:/etc/wireguard/wg0.conf, /0\.0\.0\.0\/0/) && !egress(nb1, 198.51.100.10, wg0): Restart the tunnel, so that the file counts.
## stolen > Behind the tunnel
The thief has the private key, and nobody can take it back from him. But the server decides which keys it accepts. Then write everything down: at the moment, half of your work exists only in memory.
! [vpn01] sudo wg set wg0 peer oJapM+VWBtA6KWL9ofbutbejWmh1s34VdA4QYdNoM0Y= remove
! [vpn01] sudo wg-quick save wg0
! [vpn01] echo 'flush ruleset' | sudo tee /etc/nftables.conf
! [vpn01] sudo nft list ruleset | sudo tee -a /etc/nftables.conf
? `sudo wg set wg0 peer KEY remove`. Tyler's key begins with `oJap`.
? `sudo wg-quick save wg0` writes the running tunnel into its file.
? For the rules: `echo 'flush ruleset' | sudo tee /etc/nftables.conf`, then `sudo nft list ruleset | sudo tee -a /etc/nftables.conf`
~ if noreach(nb4, 10.66.0.1) && afterboot(vpn01, nb4, 10.66.0.1): The thief is out, until the next restart. The key is still in the file. `sudo wg-quick save wg0`
~ if noreach(nb4, 10.66.0.1) && noafterboot(vpn01, nb1, 10.66.0.1): After a restart, you would be locked out. Is the port 51820 open in `/etc/nftables.conf`? Is your key in the file of the tunnel?
~ if noreach(nb4, 10.66.0.1) && afterboot(vpn01, nb1, 10.20.4.30, 5432): After a restart, the database would be open again. Save the rules into `/etc/nftables.conf`.
