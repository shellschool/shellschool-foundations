# IPsec and remote access

Office and depot want one common network, and the other side is ready. Only the configuration on your side has a mistake in almost every line. Find them one by one in the log, then look after the portal for people at home, where somebody has let a stranger in.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/13-firewalls/12-ipsec-and-remote-access) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Phase 1

### 1. Try to build the tunnel: `sudo swanctl --initiate --child net --timeout 15`. It repeats its first message, because nobody answers. Compare the address with `~/depot.txt`, correct `/etc/swanctl/swanctl.conf`, load it, and try again

Do not read the whole file and guess. Let the program tell you how far it comes. This time it comes nowhere.

```
sudo swanctl --initiate --child net --timeout 15
sudo sed -i 's/203.0.113.131/203.0.113.130/' /etc/swanctl/swanctl.conf
sudo swanctl --load-all
sudo swanctl --initiate --child net --timeout 15
```

### 2. Now there is an answer, but not a friendly one. Which **error** does the other side send?

`parsed IKE_SA_INIT response`: somebody is there. He has read your offer and does not like it.

- The last lines of `sudo swanctl --initiate --child net` contain the word `received ... notify error`.
- It means: "none of your proposals is acceptable".

**Answer:** `no_proposal_chosen`

### 3. Both sides must offer the same methods for phase 1. Correct the line `proposals`

A proposal has three parts: encryption, check sum, key exchange. The old ones in your file are also the weak ones: SHA-1 and a key exchange with 1024 bits should not be used any more.

```
sudo sed -i 's/aes128-sha1-modp1024/aes256-sha256-ecp256/' /etc/swanctl/swanctl.conf
sudo swanctl --load-all
sudo swanctl --initiate --child net --timeout 15
```

### 4. The next one is `AUTHENTICATION_FAILED`. The names are right, so look closely at the **secret**. When it fits, phase 1 is complete

Both sides now speak the same language, but they do not believe each other. The secret came by telephone, and on the telephone, a zero sounds like an O.

```
sudo sed -i 's/Foghorn-O418/Foghorn-0418/' /etc/swanctl/swanctl.conf
sudo swanctl --load-all
sudo swanctl --initiate --child net --timeout 15
```

## Phase 2

### 5. `IKE_SA depot established`, and still no tunnel. Which **error** is the last one now?

You have a safe channel with the depot, and nothing to send through it. Now both sides must agree on the networks.

- Initiate once more, and read the last lines.
- `received ... notify, no CHILD_SA built`.

**Answer:** `ts_unacceptable`

### 6. TS are the traffic selectors: the networks behind the tunnel. Correct the wrong one. `sudo swanctl --list-sas` then shows `net` as `INSTALLED`

Your side asks for a network that the depot does not have. One of the two lines with `_ts` is wrong.

```
sudo sed -i 's|10.3.0.0/24|10.30.0.0/24|' /etc/swanctl/swanctl.conf
sudo swanctl --load-all
sudo swanctl --initiate --child net --timeout 15
sudo swanctl --list-sas
```

### 7. The tunnel stands, but `ping -c 3 dep1` on `pc1` gets no answer, and `--list-sas` counts 0 packets out. NAT has changed the source before IPsec looks at it! Make an **exception** for the depot in the chain `postrouting`

Everything is green, and nothing works. The counters show that no packet goes into the tunnel. Something changes them before.

```
sudo nft insert rule ip nat postrouting ip daddr 10.30.0.0/24 accept
[pc1] ping -c 3 dep1
sudo swanctl --list-sas
```

### 8. Run `sudo timeout 8 tcpdump -n -i eth1 host 203.0.113.130` on `fw1` while the ping is running on `pc1`. Which **protocol** do you see instead of ICMP?

Somebody on the internet cannot see that you ping. He sees that two addresses exchange packets with a strange content.

- Two windows: on `pc1` a long ping, `ping -c 20 dep1`, on `fw1` the capture.
- Behind the addresses, tcpdump writes the protocol and a number called `spi`.

**Answer:** `esp`

### 9. After a restart of `fw1`, somebody would have to build the tunnel by hand. Let it come up by itself as soon as there is traffic for it: `start_action`

Nobody will sit here at night and type `--initiate`. With `trap`, the first packet for the depot wakes up the tunnel. The nft rules would be lost at a restart as well. Lab 4 has shown how to write them into `/etc/nftables.conf`.

```
sudo sed -i 's/start_action = none/start_action = trap/' /etc/swanctl/swanctl.conf
sudo swanctl --load-all
```

### 10. A tunnel is not a reason to trust. From `10.30.0.0/24`, only port 80 of `files01` may be reached in the office. The office may still go to the depot

The depot stands at the edge of the harbour, and its door is often open. What comes from there has to pass your rules like everybody else.

```
sudo nft add rule inet filter forward ct state established,related accept
sudo nft add rule inet filter forward ip saddr 10.30.0.0/24 ip daddr 10.20.4.20 tcp dport 80 accept
sudo nft add rule inet filter forward ip saddr 10.30.0.0/24 drop
```

## People from outside

### 11. Now the people at home. Open `Gatehouse`, the portal. In the list of today, somebody is in two places at the same time. **Who**?

Another door into the same office. The portal shows who has signed in, and from where. Compare time and place for each person.

- Open `Gatehouse`. The filter helps, for example `signed in`.
- Two sign-ins within twenty minutes: one from Harbour town, one from another continent.

**Answer:** `lily`

### 12. Throw the stranger out: end this session, and let Lily choose a new password. Give her a **second factor** as well

First the session, because the stranger is inside right now. Then the password. Then the second factor, so that a password alone is never enough again.

- In the same line, choose a second factor: question with a number, or a security key

### 13. Somebody has a second factor, and it did not help. In the night, he was asked on his phone again and again, until he gave in. **Who**?

Look at the first hours of the day. The attacker had the password already. What he did not have was the phone.

- Filter for `denied`.
- One name appears 17 times. And what stands in the line after that?

**Answer:** `tyler`

### 14. Change the policy: a second factor for **everybody**, with **number matching**, and accounts are locked after wrong attempts. Tyler needs a new password, too

Single repairs do not help the next person. Change the rules for all, and do not forget Tyler: a stranger knows his password.

- Then `Users`, `Reset password` for `tyler`
