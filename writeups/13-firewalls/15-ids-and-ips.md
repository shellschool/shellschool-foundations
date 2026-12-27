# IDS and IPS

A firewall looks at addresses, an intrusion detection system looks at what is said. Read the alarms of Suricata, write your own rules, silence a false alarm without becoming blind, and in the end let the system block an attack by itself.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/13-firewalls/15-ids-and-ips) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Noise and signal

### 1. Look into `/var/log/suricata/fast.log`. The number in the middle of `[1:9000010:1]` is the **sid**, the number of the rule. Which sid appears most often?

Paige does not read the alarms any more, and you will see why. First find out which rule makes the noise.

- `sudo tail /var/log/suricata/fast.log`. Each line contains something like `[1:9000010:1]`.
- Count them: `sudo grep -oP '\[1:\K[0-9]+' /var/log/suricata/fast.log | sort | uniq -c | sort -n`

**Answer:** `9000010`

### 2. Between the noise there are alarms with **Priority: 1**. From which address do they come?

Two alarms per minute, buried under fifteen others. The priority helps to find them.

- Filter the file: `sudo grep 'Priority: 1' /var/log/suricata/fast.log`. If there is nothing yet, wait half a minute.
- The address in front of the arrow is the source.

**Answer:** `203.0.113.134`

### 3. `fast.log` does not say what was asked. `eve.json` does. Which **file** did this stranger want, by the parameter `file=` in the URL?

`path traversal` means: with `../`, somebody climbs out of the folder of the web page. Which file did he hope for?

- One line of `eve.json` is one event. The alarms have `"event_type":"alert"`, and the URL is in `.http.url`.
- `sudo cat /var/log/suricata/eve.json | jq -r 'select(.event_type=="alert" and .alert.severity==1) | .http.url'`

**Answer:** `../../../etc/hostname`

### 4. The pings of `mon1` (`203.0.113.138`) are agreed. Silence rule 9000010 **only for this address**, in `/etc/suricata/threshold.config`, and restart Suricata

The pings are agreed with the provider. A ping from somebody else is still interesting. So do not switch off the rule, make one exception.

```
echo 'suppress gen_id 1, sig_id 9000010, track by_src, ip 203.0.113.138' | sudo tee -a /etc/suricata/threshold.config
sudo systemctl restart suricata
```

## Your own rules

### 5. Your first rule, in `/etc/suricata/rules/local.rules`: an alarm when somebody asks `web01` for a page that begins with `/admin`. Test with `sudo suricata -T`, then load the rules

Begin with a simple one. Think of three questions: which protocol, which direction, and where in the request should the word stand?

```
echo 'alert http any any -> $HOME_NET any (msg:"Somebody opens the admin page"; flow:established,to_server; http.uri; content:"/admin"; startswith; sid:1000001; rev:1;)' | sudo tee -a /etc/suricata/rules/local.rules
sudo suricata -T | tail -n 4
sudo systemctl reload suricata
```

### 6. Does it work outside of the test, too? Be the visitor on `out1`: `curl http://www.harbourline.example/admin`. The alarm must stand in `fast.log`

A test with real packets is worth more than a test of the grammar.

```
[out1] curl http://www.harbourline.example/admin
sudo tail -n 3 /var/log/suricata/fast.log
```

### 7. Attackers write it differently: `/ADMIN` or `/%61dmin`. Your rule must see these as well

A program that attacks tries many spellings. The web server understands them, so your rule must, too. One of the two is already solved by the choice of `http.uri`.

```
sudo sed -i 's|content:"/admin";|content:"/admin"; nocase;|' /etc/suricata/rules/local.rules
sudo suricata -T | tail -n 1
sudo systemctl reload suricata
```

### 8. Somebody tries passwords at `/login`, with the method `POST`. One attempt is normal. Write a rule that gives **one alarm** when an address tries it 5 times within 60 seconds

Now two places in one rule, and a counter. The word `both` makes sure that you get one alarm and not a hundred.

```
echo 'alert http any any -> $HOME_NET any (msg:"Many logins from one address"; flow:established,to_server; http.method; content:"POST"; http.uri; content:"/login"; threshold:type both, track by_src, count 5, seconds 60; classtype:attempted-user; sid:1000002; rev:1;)' | sudo tee -a /etc/suricata/rules/local.rules
sudo suricata -T | tail -n 1
sudo systemctl reload suricata
```

### 9. Would it have helped last night? Run your rules over the recording: `suricata -r ~/night.pcap -S /etc/suricata/rules/local.rules -l /tmp`. Which **address** does the alarm for `/login` name?

A recording is a time machine. You wrote the rule today, and it looks at yesterday.

- `suricata -r ~/night.pcap -S /etc/suricata/rules/local.rules -l /tmp` writes into `/tmp/fast.log`.
- `cat /tmp/fast.log`, and there the address in front of the arrow.

**Answer:** `203.0.113.146`

## The right place

### 10. A warning from another company: infected computers ask the name server for `status-sync.example`, also with something in front, like `a7f3.status-sync.example`. Write a rule for **DNS** questions

Before a program can call home, it asks for the address. This question is not encrypted, so it is a good place for an alarm.

```
echo 'alert dns any any -> any any (msg:"Question for status-sync.example"; dns.query; content:"status-sync.example"; nocase; endswith; classtype:domain-c2; sid:1000003; rev:1;)' | sudo tee -a /etc/suricata/rules/local.rules
sudo suricata -T | tail -n 1
sudo systemctl reload suricata
```

### 11. If your rule names `any` as the source, the alarm shows `203.0.113.2`: that is `fw1` itself, because of NAT. Let Suricata listen on **eth0** as well, in the part `af-packet` of `suricata.yaml`, and restart it

On `eth1`, all computers of the office look the same. NAT has replaced their addresses. One card further inside, they still have their own.

```
sudo sed -i 's|^  - interface: eth1|&\n  - interface: eth0|' /etc/suricata/suricata.yaml
sudo systemctl restart suricata
```

### 12. Now the alarm names the computer. Which **address** in the office asks for `status-sync.example`?

Wait some seconds. The next question for this name now shows who has asked it.

- `sudo grep status-sync /var/log/suricata/fast.log | tail`. The message of your rule helps to find the lines.
- There are two lines for each question: one from `eth1` with `203.0.113.2`, one from `eth0`.

**Answer:** `10.20.4.37`

## In the way

### 13. From watching to blocking. Give the path traversal a rule with **drop**, let the service start Suricata with `-q 0` instead of `--af-packet`, restart it, and send forwarded web traffic for `web01` to **queue 0** with nft. The attack must get no answer, the portal must work

The stranger is still trying. Your rule list has an `alert` for it, but it is replaced every night. So write your own rule, with `drop`, and then put Suricata into the way of the packets.

```
echo 'drop http any any -> $HOME_NET any (msg:"Blocked: path traversal"; flow:established,to_server; http.uri.raw; content:"../"; classtype:web-application-attack; sid:1000004; rev:1;)' | sudo tee -a /etc/suricata/rules/local.rules
sudo mkdir -p /etc/systemd/system/suricata.service.d
printf '[Service]\nExecStart=\nExecStart=/usr/bin/suricata -D -q 0 -c /etc/suricata/suricata.yaml --pidfile /run/suricata.pid\n' | sudo tee /etc/systemd/system/suricata.service.d/override.conf
sudo systemctl daemon-reload
sudo suricata -T | tail -n 1
sudo systemctl restart suricata
sudo nft insert rule inet filter forward ip daddr 203.0.113.20 tcp dport 80 queue num 0
sudo nft insert rule inet filter forward ip saddr 203.0.113.20 tcp sport 80 queue num 0
```

### 14. What if Suricata crashes? Try it: `sudo systemctl stop suricata`, and the portal is dead for everybody! Change the queue rule, so that packets pass when nobody listens (**bypass**). Then start Suricata again

Every program stops one day. Decide now what happens then. For a shop, a few minutes without inspection are better than a closed door.

```
sudo systemctl stop suricata
[out1] curl -m 3 http://www.harbourline.example/
sudo nft flush chain inet filter forward
sudo nft add rule inet filter forward ip daddr 203.0.113.20 tcp dport 80 queue flags bypass to 0
sudo nft add rule inet filter forward ip saddr 203.0.113.20 tcp sport 80 queue flags bypass to 0
sudo nft add rule inet filter forward ct state established,related accept
sudo nft add rule inet filter forward iifname "eth0" accept
sudo nft add rule inet filter forward ip daddr 203.0.113.20 tcp dport 22 accept
sudo nft add rule inet filter forward ip daddr 203.0.113.20 icmp type echo-request accept
[out1] curl -m 3 http://www.harbourline.example/
sudo systemctl start suricata
```
