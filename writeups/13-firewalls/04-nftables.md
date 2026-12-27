# nftables: the successor

The small firewall between office, guests and servers still runs on old iptables rules. Move it to nftables, with sets that grow while they work, a map that sorts the traffic, and one file that is loaded as a whole.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/13-firewalls/04-nftables) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Out with the old

### 1. Look at the active rules with `nft`. A warning says who manages the table `ip filter`. Which program is it?

The kernel knows only one packet filter. Both programs write into it, and `nft` can show the rules of the other one. The first line is a warning for people who would like to mix them.

- `sudo nft list ruleset`. The password is `shellschool`.
- Read the line that begins with `# Warning`.

**Answer:** `iptables-nft`

### 2. Let the computer translate: how does nft write `-m multiport --dports 80,443`?

`iptables-translate` changes nothing. It only shows how nft would write the same rule. This is a good dictionary while you learn.

- Type the command from the task. It works without sudo.
- In nft, lists stand in braces.

**Answer:** `tcp dport { 80, 443 }`

### 3. Clear the table: remove the whole old ruleset

Everything goes through at this moment, because without rules Linux lets all packets pass. At night, in a maintenance window, this is acceptable. By day you would load a finished file, which replaces everything in one step.

```
sudo nft flush ruleset
```

## A new house

### 4. Make a new table `inet filter`, and in it a chain `forward` at the hook `forward`, with priority 0. For now, its policy stays `accept`

In nftables, nothing exists until you make it. `inet` sees IPv4 and IPv6. The line with `type`, `hook` and `priority` connects your chain with the way of the packets. The shell must not touch the braces and semicolons, so they stand in single quotes.

```
sudo nft add table inet filter
sudo nft add chain inet filter forward '{ type filter hook forward priority 0; policy accept; }'
```

### 5. The first rule: packets of `established` and `related` connections are accepted, `invalid` ones are dropped

As in iptables, one early rule lets all answers pass. A verdict map shows its strength here: three states, three verdicts, one line.

```
sudo nft add rule inet filter forward ct state vmap '{ established : accept, related : accept, invalid : drop }'
```

### 6. Computers behind `eth0` may reach the ports 80 and 443. Then set the policy to `drop`

Until now, the rule before was enough for the policy to become dangerous or safe. First open what is needed, then close the rest. An existing chain gets a new policy if you "add" it once more, with only this line in the block.

```
sudo nft add rule inet filter forward iifname "eth0" tcp dport '{ 80, 443 }' accept
sudo nft add chain inet filter forward '{ policy drop; }'
[pc2] curl http://web01/
```

## Lists that live

### 7. Make a **named set** `admins` of the type `ipv4_addr` with the address `10.20.4.21`. Only addresses in this set may use SSH, port 22

In the old rules, every admin had lines of his own. Now there is one list with a name. The `@` in a rule means: look it up in this set.

```
sudo nft add set inet filter admins '{ type ipv4_addr; }'
sudo nft add element inet filter admins '{ 10.20.4.21 }'
sudo nft add rule inet filter forward ip saddr @admins tcp dport 22 accept
```

### 8. The admins may also reach the database: port 5432, but only on `db01` (`10.20.8.30`)

The same set again, in another rule. This is the second advantage of names. A rule can have as many conditions as you like, and all of them must fit.

```
sudo nft add rule inet filter forward ip saddr @admins ip daddr 10.20.8.30 tcp dport 5432 accept
```

### 9. Paige (`10.20.4.22`) becomes an admin. Change only the set, not the rules

This is the moment for which the set was made. No rule is touched, no order can go wrong, and the change counts at once.

```
sudo nft add element inet filter admins '{ 10.20.4.22 }'
```

### 10. Make a chain `guests` without a hook, which accepts only the ports 80 and 443. Send everything from `eth1` there with `jump`

A chain without a hook is like a drawer: one per network, and each one short enough to read. If no rule in the drawer fits, the packet comes back, and the chain `forward` goes on.

```
sudo nft add chain inet filter guests
sudo nft add rule inet filter guests tcp dport '{ 80, 443 }' accept
sudo nft add rule inet filter forward iifname "eth1" jump guests
```

### 11. `guest2` (`10.20.30.66`) causes trouble. Block it for **ten minutes only**: a set `blocked` with the flag `timeout`, and a rule for it that stands before all others

Blocks that somebody has to remove by hand stay for ever. This one ends by itself. The rule must be read first, because `jump guests` has accepted the packet otherwise.

```
sudo nft add set inet filter blocked '{ type ipv4_addr; flags timeout; }'
sudo nft add element inet filter blocked '{ 10.20.30.66 timeout 10m }'
sudo nft insert rule inet filter forward ip saddr @blocked drop
sudo nft list set inet filter blocked
```

## One file for everything

### 12. Martin has tried it as well, in `~/martin.nft`. Check his file **without** loading it. In which line does nft find a mistake?

`-c` means check. nft reads the whole file and says what is wrong, but changes nothing. The message begins with the name of the file, the line and the columns.

- `sudo nft -c -f ~/martin.nft`
- The message looks like `file:LINE:COLUMNS: Error: ...`

**Answer:** `14`

### 13. Write your ruleset into `/etc/nftables.conf`, with `flush ruleset` at the beginning, and make sure that the service `nftables` loads it at every start. Prove it with a restart

Now your rules live only in memory. The service `nftables` loads `/etc/nftables.conf` at every start, but it is not enabled yet. The program that writes into `/etc` must have root rights, so use `tee`.

```
(echo 'flush ruleset'; sudo nft list ruleset) | sudo tee /etc/nftables.conf
sudo systemctl enable --now nftables
sudo reboot
sudo nft list ruleset
```
