# Case file: one line too much

On Friday evening, somebody opened the firewall for a supplier. On Monday, a stranger offers the customer list of Harbourline for sale. Follow him through logs, rules and tunnels, throw him out, close every door that he has opened, and write the report.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/13-firewalls/16-case-file) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What was opened

### 1. Look at the running rules: `sudo iptables -S FORWARD`. The **first** one has no source, no destination and no port. Which ticket does its comment name?

Martin swears that the firewall is tight. Do not discuss it, look at the running rules. The first one that fits decides.

- `sudo iptables -S FORWARD` prints the rules in their order.
- The first line with `-A FORWARD` has only a card and a comment. That means: everything from the internet, to everywhere.

**Answer:** `cr-118`

### 2. Read `~/CR-118.txt`. Which **port** of `app01` was really asked for?

There was a request, and it was a good one: one address, one port, three days.

- `cat ~/CR-118.txt`, the line `Wish`.

**Answer:** `8443`

## What happened

### 3. Now `/var/log/fw1-2026-11-14.log`, the new connections of Saturday. One address from outside tries port **22** of `app01` again and again. Which one?

On Saturday at three in the morning, the harbour sleeps. The log does not.

- Only what comes from outside: `IN=eth1`. Only SSH: `DPT=22 `.
- `sudo grep 'IN=eth1 .*DPT=22 ' /var/log/fw1-2026-11-14.log | grep -o 'SRC=[0-9.]*' | sort | uniq -c`

**Answer:** `192.0.2.201`

### 4. Later, `app01` itself begins to talk to somebody outside, every ten minutes, the whole day. To which **address**?

The victim has become the attacker's tool. Search with the address of `app01` as the **source**, on the way out.

- `app01` is `203.0.113.20`. The way out is `OUT=eth1`.
- `sudo grep 'OUT=eth1 .*SRC=203.0.113.20 ' /var/log/fw1-2026-11-14.log`. Look at `DST=` and at the times.

**Answer:** `198.51.100.77`

### 5. From `app01`, he went on to `fw1`, the firewall itself. `/var/log/auth.log.1` shows the sign-ins. With whose **account** did he get in?

Two lines in the log are odd: `app01` knocks at port 22 of the firewall itself. What came of it, you find in the log of the sign-ins.

- `sudo grep Accepted /var/log/auth.log.1`. From where do people normally come?
- One line has the address of `app01`, `203.0.113.20`.

**Answer:** `jason`

### 6. On the firewall, he changed the tunnel for the people at home. Compare `sudo wg show` with `~/vpn-users.txt`. Which **address in the tunnel** belongs to nobody?

Four minutes on the firewall were enough. The commands with `sudo` tell you what he has touched.

- He has written something to the end of `/etc/wireguard/wg0.conf`.
- `sudo wg show` lists all peers with `allowed ips`. Compare them with `~/vpn-users.txt`.

**Answer:** `10.66.0.77`

## Throwing him out

### 7. Enough reading. Replace the rule of Friday by the one that was approved: `203.0.113.130` to `app01`, port 8443, and nothing else

First the door. The supplier may still work, but only as it was agreed. `-R` replaces a rule at its place.

```
sudo iptables -R FORWARD 1 -i eth1 -s 203.0.113.130 -d 203.0.113.20 -p tcp --dport 8443 -m comment --comment "CR-118 supplier, until 16 November" -j ACCEPT
```

### 8. New connections of the stranger are stopped now. But an old one still lives, because the firewall knows it! Find it with `sudo conntrack -L -s 192.0.2.201`, and delete it

The first rules of a firewall say: what is known may pass. He came in on time, and is still sitting at `app01`.

```
sudo conntrack -L -s 192.0.2.201
sudo conntrack -D -s 192.0.2.201
```

### 9. `app01` is not yours any more. Until it is set up again, nothing may go **from** it to the internet, to the office or to the database. The office must still reach it

Whatever runs on `app01` works for somebody else now. It tries to send data out every ten minutes. Lock it in, but keep the way **to** it open, for the investigation.

```
sudo iptables -I FORWARD 3 -s 203.0.113.20 -j DROP
sudo conntrack -D -s 203.0.113.20
```

### 10. Remove the strange key from the tunnel, from the running one **and** from `/etc/wireguard/wg0.conf`. Paige, Owen and Lily keep theirs

With this key, he could come back every night, whatever the rules for `eth1` say. Running tunnel and file are two different things.

```
sudo wg set wg0 peer AcakeDKB4CfTaxUPtptKpuvH9YaFlRmnEMqz1CLn4QM= remove
sudo wg-quick save wg0
```

### 11. In `/etc/iptables/rules.v4` still stands the rule of Friday. Save the good rules, so that they survive a restart

Jason has done one thing very well on Friday: he has saved his rule. After the next restart, the hole would be back.

```
sudo netfilter-persistent save
```

## The end of the case

### 12. Write the incident report in the window `Report`, and submit it

Mary needs it in an hour. Every line must have a proof in one of the files.

- Approved was one address and one port.
- He has left a key for the tunnel. app01 is set up again, and the password changed.
- A second person would have prevented it
