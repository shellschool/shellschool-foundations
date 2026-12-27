# IDS and IPS

## What you'll learn
- What an intrusion detection system sees that a firewall does not
- To read alarms and to find the real ones among the false ones
- To write rules in the language of Suricata
- Where a sensor should stand
- How detection becomes prevention, and what can go wrong

## Looking inside
A firewall asks: may this address talk to this port? Port 80 of the web server is open for everybody, and the attacker uses it like everybody else. The difference is in **what he says**.

| | Works on | What it does |
|---|---|---|
| **IDS**, intrusion detection system | a copy of the traffic | reports |
| **IPS**, intrusion prevention system | the traffic itself | reports and stops |

Both compare the traffic with a list of **rules**, also called signatures. **Suricata** is a well-known free program that can be either. Companies buy or download rule lists with ten thousands of rules and add a few of their own.

Another way is to learn what is normal, and to report everything else. That finds new attacks, and many innocent things, too.

## Reading alarms
`/var/log/suricata/fast.log` has one line for each alarm:

```
11/18/2026-09:31:07.803112  [**] [1:9000021:3] LAB WEB path traversal in the URL [**]
  [Classification: Web Application Attack] [Priority: 1] {TCP} 203.0.113.134:41722 -> 203.0.113.20:80
```

`1:9000021:3` is generator, **sid** (the number of the rule), and its version. **Priority** 1 is the most serious.

`eve.json` contains much more: the URL, the browser, the answer of the server, and also normal requests. Each line is one JSON object. `jq` picks out what you need:

```
sudo cat /var/log/suricata/eve.json | jq 'select(.event_type=="alert") | .alert.signature'
```

An alarm is only the beginning. Ask: did the attack **succeed**? What did the server answer? Has the same address done other things?

## False alarms
A **false positive** is an alarm without an attack. A **false negative** is an attack without an alarm. Both cannot be zero at the same time.

A sensor that cries all day is soon ignored, so somebody must look after the rules. This is called **tuning**. In `/etc/suricata/threshold.config`:

```
suppress gen_id 1, sig_id 9000010, track by_src, ip 203.0.113.138
```

Rule 9000010 stays, but it is silent for this one source. Make exceptions as small as possible, and write down the reason. Attackers love exceptions.

## Writing rules
```
alert http any any -> $HOME_NET any (msg:"Admin page"; flow:established,to_server; http.uri; content:"/admin"; startswith; sid:1000001; rev:1;)
```

| Part | Meaning |
|---|---|
| `alert` | the action. Others: `drop`, `reject`, `pass` |
| `http` | the protocol: `tcp`, `udp`, `icmp`, `ip`, or `http`, `dns`, `tls`, `ssh` |
| `any any -> $HOME_NET any` | source address and port, direction, destination address and port |
| `msg` | the text of the alarm |
| `flow:established,to_server` | only in real connections, only what the client says |
| `http.uri; content:"/admin";` | first **where** to look, then **what** to find |
| `sid`, `rev` | number and version. Own rules begin at 1000000 |

Everything in the brackets ends with a **semicolon**, also the last option. `$HOME_NET` stands for your own networks and is defined in `suricata.yaml`.

Words that follow a `content`:

- `nocase`: capital letters do not matter
- `startswith`, `endswith`: at the beginning, at the end

Places to look: `http.uri` (already decoded, so `%61` is an `a`), `http.uri.raw` (as it was sent), `http.method`, `http.user_agent`, `http.request_body`, `dns.query`, `tls.sni`.

**Counting**: one failed password is normal, a hundred are not.

```
threshold:type both, track by_src, count 5, seconds 60;
```

`threshold` gives an alarm at every fifth, `limit` at most five, `both` one alarm per minute, and only after five.

Always test, then load:

```
sudo suricata -T
sudo systemctl reload suricata
```

A good rule is also tested with old recordings: `suricata -r FILE.pcap -S RULES -l DIRECTORY`.

## Where the sensor stands
| Place | Sees | Does not see |
|---|---|---|
| outside the firewall | every attempt, also what is blocked | which computer inside it was, because of NAT |
| inside | who it really was, and only what got through | attacks that the firewall stopped |

In a larger network, a switch sends a copy of the traffic to the sensor, through a **mirror port**. Encrypted traffic stays closed for all of them.

## From watching to blocking
On Linux, the firewall can hand packets to a program and wait for its decision. This is the **NFQUEUE**:

```
sudo nft insert rule inet filter forward ip daddr 203.0.113.20 tcp dport 80 queue num 0
sudo nft insert rule inet filter forward ip saddr 203.0.113.20 tcp sport 80 queue num 0
```

Suricata needs **both** directions, otherwise it does not understand the conversation.

`systemctl cat suricata` shows how the service starts the program: with `--af-packet`, that is, listening on the cards. For the queue, it must start with `-q 0`. You do not change the file of the package, because the next update would overwrite it. You write a small extra file, a **drop-in**, with `sudo systemctl edit suricata`:

```
[Service]
ExecStart=
ExecStart=/usr/bin/suricata -D -q 0 -c /etc/suricata/suricata.yaml --pidfile /run/suricata.pid
```

The empty `ExecStart=` deletes the old start line, and the second one replaces it. After `sudo systemctl restart suricata`, rules with the action `drop` really drop. Old instructions tell you to write `LISTENMODE=nfqueue` into `/etc/default/suricata`. Only the old start script reads this file, the service does not.

Two things change:

- A false alarm is now a customer who cannot buy. Use `drop` only for rules that have been silent for weeks when they should be.
- If the program stops, the packets wait for nobody and are lost. **Fail closed** is safe, but the shop is closed. With `queue flags bypass to 0`, the packets pass: **fail open**. Which one is right depends on what you protect.

## Walkthrough
1. Count the sids: `9000010`, the pings.
2. `grep 'Priority: 1'`: `203.0.113.134`.
3. `jq` on `eve.json`: the URL is `/view?file=../../../etc/hostname`.
4. The line `suppress gen_id 1, sig_id 9000010, track by_src, ip 203.0.113.138`, then restart.
5. The rule for `/admin` from above, in `local.rules`, then `sudo suricata -T` and `sudo systemctl reload suricata`.
6. On `out1`: `curl http://www.harbourline.example/admin`.
7. Add `nocase;` to the rule. `http.uri` has already decoded `%61`.
8. A second rule with `http.method; content:"POST"; http.uri; content:"/login";` and the threshold `both`.
9. The recording: `203.0.113.146`.
10. `alert dns any any -> any any (msg:"..."; dns.query; content:"status-sync.example"; nocase; endswith; sid:1000003; rev:1;)`
11. A second line `  - interface: eth0` in the part `af-packet`, then restart.
12. The alarm now names `10.20.4.37`.
13. The rule with `drop`, a drop-in that starts Suricata with `-q 0`, a restart, and the two nft rules.
14. The same nft rules with `queue flags bypass to 0`.

## Further reading
- [Suricata User Guide: Rules](https://docs.suricata.io/en/suricata-7.0.3/rules/index.html)
- [Suricata User Guide: Setting up IPS for Linux](https://docs.suricata.io/en/suricata-7.0.3/setting-up-ipsinline-for-linux.html)
- [NIST SP 800-94: Guide to Intrusion Detection and Prevention Systems](https://csrc.nist.gov/pubs/sp/800/94/final)
- [MITRE ATT&CK M1031: Network Intrusion Prevention](https://attack.mitre.org/mitigations/M1031/)
