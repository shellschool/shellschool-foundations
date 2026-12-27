# Out with the old
## seen > One program instead of four
The kernel knows only one packet filter. Both programs write into it, and `nft` can show the rules of the other one. The first line is a warning for people who would like to mix them.
? `sudo nft list ruleset`. The password is `shellschool`.
? Read the line that begins with `# Warning`.
? The table is managed by **iptables-nft**
! sudo nft list ruleset
~ cmd /^nft /: Without `sudo`, nft may not read the rules.
## multi > One program instead of four
`iptables-translate` changes nothing. It only shows how nft would write the same rule. This is a good dictionary while you learn.
? Type the command from the task. It works without sudo.
? In nft, lists stand in braces.
? The part is **tcp dport { 80, 443 }**
! iptables-translate -A FORWARD -p tcp -m multiport --dports 80,443 -j ACCEPT
~ ans counter accept: That is the end of the rule. Which words stand for the ports?
~ ans dport: Take the whole part, from `tcp` to the brace at the end.
## flush > One program instead of four
Everything goes through at this moment, because without rules Linux lets all packets pass. At night, in a maintenance window, this is acceptable. By day you would load a finished file, which replaces everything in one step.
? One command of `nft` deletes all tables of all families.
? The word for it is `flush`.
? `sudo nft flush ruleset`
! sudo nft flush ruleset
~ cmd /iptables -F/: This deletes the rules, but the old tables stay. `nft flush ruleset` removes everything.
# A new house
## chain > Tables, chains and hooks
In nftables, nothing exists until you make it. `inet` sees IPv4 and IPv6. The line with `type`, `hook` and `priority` connects your chain with the way of the packets. The shell must not touch the braces and semicolons, so they stand in single quotes.
? First the table: `sudo nft add table inet filter`
? Then `add chain inet filter forward`, and the block in braces.
? `sudo nft add chain inet filter forward '{ type filter hook forward priority 0; policy accept; }'`
! sudo nft add table inet filter
! sudo nft add chain inet filter forward '{ type filter hook forward priority 0; policy accept; }'
~ cmd /add chain [^']*\{/: The shell reads the semicolon as the end of the command. Put the block with the braces in single quotes.
~ if fwLike(fw2, /table ip filter/): Your table has the family `ip`, so it sees only IPv4. Delete it with `sudo nft delete table ip filter`, and write `inet`.
~ if fwLike(fw2, /chain forward \{\n\s+\}/): The chain exists, but it has no hook. So no packet comes by. Delete it, and make it again with the block in braces.
~ prog nft
## state > Tables, chains and hooks
As in iptables, one early rule lets all answers pass. A verdict map shows its strength here: three states, three verdicts, one line.
? The rule goes to `inet filter forward`, and begins with `ct state vmap`.
? In the braces stand pairs: `established : accept`, and so on.
? `sudo nft add rule inet filter forward ct state vmap '{ established : accept, related : accept, invalid : drop }'`
! sudo nft add rule inet filter forward ct state vmap '{ established : accept, related : accept, invalid : drop }'
~ if fwLike(fw2, /ct state (established,related|vmap)/) && noruleLike(fw2, /invalid/): Good. Now the packets that belong to nothing: `ct state invalid drop`.
~ cmd /vmap \{/: The shell would read the braces. Put them in single quotes.
## office > Sets and maps
Until now, the rule before was enough for the policy to become dangerous or safe. First open what is needed, then close the rest. An existing chain gets a new policy if you "add" it once more, with only this line in the block.
? The rule: `iifname "eth0" tcp dport { 80, 443 } accept`
? The policy: `sudo nft add chain inet filter forward '{ policy drop; }'`
? `sudo nft add rule inet filter forward iifname "eth0" tcp dport '{ 80, 443 }' accept`, and then the line with the policy
! sudo nft add rule inet filter forward iifname "eth0" tcp dport '{ 80, 443 }' accept
! sudo nft add chain inet filter forward '{ policy drop; }'
! [pc2] curl http://web01/
~ if policyis(fw2, forward, drop) && noreach(pc2, web01, 80): The policy is closed, but Paige does not reach the web page. Is there a rule for `eth0` with port 80?
~ if !policyis(fw2, forward, drop) && fwLike(fw2, /dport \{ 80, 443 \} accept/): The rule is right. Now close the rest: `sudo nft add chain inet filter forward '{ policy drop; }'`
~ if policyis(fw2, forward, drop) && noreach(pc2, web01, 443): Port 80 works, port 443 is missing in the set.
~ if fwLike(fw2, /oifname "eth0"/): `oifname` is where the packet goes out. From the office, it comes in: `iifname`.
# Lists that live
## admins > Sets and maps
In the old rules, every admin had lines of his own. Now there is one list with a name. The `@` in a rule means: look it up in this set.
? Three steps: `add set`, `add element`, `add rule`.
? The set: `sudo nft add set inet filter admins '{ type ipv4_addr; }'`
? `sudo nft add element inet filter admins '{ 10.20.4.21 }'`, then `sudo nft add rule inet filter forward ip saddr @admins tcp dport 22 accept`
! sudo nft add set inet filter admins '{ type ipv4_addr; }'
! sudo nft add element inet filter admins '{ 10.20.4.21 }'
! sudo nft add rule inet filter forward ip saddr @admins tcp dport 22 accept
~ if fwLike(fw2, /set admins/) && fwLike(fw2, /ip saddr 10\.20\.4\.21/): The set exists, but your rule names the address itself. Write `ip saddr @admins`.
~ if fwLike(fw2, /ip saddr @admins/) && noreach(pc1, web01, 22): The rule asks the set, but the set is empty, or your address is not in it. `sudo nft list set inet filter admins`
~ if fwLike(fw2, /set admins/): The set is there. Now fill it, and use it in a rule with `ip saddr @admins`.
## db > Sets and maps
The same set again, in another rule. This is the second advantage of names. A rule can have as many conditions as you like, and all of them must fit.
? You need `ip saddr @admins`, `ip daddr` and `tcp dport`.
? The address of db01 is `10.20.8.30`.
? `sudo nft add rule inet filter forward ip saddr @admins ip daddr 10.20.8.30 tcp dport 5432 accept`
! sudo nft add rule inet filter forward ip saddr @admins ip daddr 10.20.8.30 tcp dport 5432 accept
~ if reach(pc2, db01, 5432): Now everybody in the office gets to the database. `ip saddr @admins` is missing in the rule.
## element > Sets and maps
This is the moment for which the set was made. No rule is touched, no order can go wrong, and the change counts at once.
? `add element`, as before.
? `sudo nft add element inet filter admins '{ 10.20.4.22 }'`
! sudo nft add element inet filter admins '{ 10.20.4.22 }'
~ cmd /add rule/: It works without a new rule. Put the address into the set `admins`.
~ if reach(pc2, db01, 5432): Paige gets through, but her address is not in the set. Remove the extra rule, and use `add element`.
## guests > Sets and maps
A chain without a hook is like a drawer: one per network, and each one short enough to read. If no rule in the drawer fits, the packet comes back, and the chain `forward` goes on.
? `sudo nft add chain inet filter guests` makes the drawer.
? Into it: `tcp dport { 80, 443 } accept`. Into `forward`: `iifname "eth1" jump guests`
? `sudo nft add chain inet filter guests`, `sudo nft add rule inet filter guests tcp dport '{ 80, 443 }' accept`, `sudo nft add rule inet filter forward iifname "eth1" jump guests`
! sudo nft add chain inet filter guests
! sudo nft add rule inet filter guests tcp dport '{ 80, 443 }' accept
! sudo nft add rule inet filter forward iifname "eth1" jump guests
~ if fwLike(fw2, /chain guests \{\n\s+type/): This chain has a hook of its own, so all packets go through it. Delete it, and make it without the block in braces.
~ if fwLike(fw2, /chain guests/) && noruleLike(fw2, /(jump|goto) guests/): The chain is there, but nobody goes to it. `forward` needs a rule with `jump guests`.
~ if reach(guest1, web01, 22): The guests get more than the web page. The chain `guests` must accept only the ports 80 and 443.
## block > Sets and maps
Blocks that somebody has to remove by hand stay for ever. This one ends by itself. The rule must be read first, because `jump guests` has accepted the packet otherwise.
? The set needs the line `flags timeout;`, and the element needs `timeout 10m`.
? `insert rule` puts a rule at the top.
? `sudo nft add set inet filter blocked '{ type ipv4_addr; flags timeout; }'`, `sudo nft add element inet filter blocked '{ 10.20.30.66 timeout 10m }'`, `sudo nft insert rule inet filter forward ip saddr @blocked drop`
! sudo nft add set inet filter blocked '{ type ipv4_addr; flags timeout; }'
! sudo nft add element inet filter blocked '{ 10.20.30.66 timeout 10m }'
! sudo nft insert rule inet filter forward ip saddr @blocked drop
! sudo nft list set inet filter blocked
~ if fwLike(fw2, /@blocked (counter .*)?drop/) && reach(guest2, web01, 80): The rule exists, but guest2 still gets through. Is it the first rule? Is the address in the set, and has its time not run out?
~ if fwLike(fw2, /set blocked \{\n\s+type ipv4_addr\n\s+(elements|\})/): This set has no flag `timeout`. Delete it, and make it again: `'{ type ipv4_addr; flags timeout; }'`
~ cmd /add rule .*@blocked/: `add` puts the rule at the end. It has to be read first: `insert rule`.
# One file for everything
## broken > The file and the service
`-c` means check. nft reads the whole file and says what is wrong, but changes nothing. The message begins with the name of the file, the line and the columns.
? `sudo nft -c -f ~/martin.nft`
? The message looks like `file:LINE:COLUMNS: Error: ...`
? Line **14**. The word is `acept` instead of `accept`. nft marks the end of the line, because there it notices that something is missing.
! sudo nft -c -f ~/martin.nft
~ cmd /nft -f .*martin/: Careful, without `-c` this would load the file. Here it fails because of the mistake, and nothing changes.
~ ans /^4\d$|^5\d$/i: Those are the columns. The line stands before them, right after the name of the file.
## file > The file and the service
Now your rules live only in memory. The service `nftables` loads `/etc/nftables.conf` at every start, but it is not enabled yet. The program that writes into `/etc` must have root rights, so use `tee`.
? `nft list ruleset` prints exactly what a file needs, only `flush ruleset` is missing at the top.
? `(echo 'flush ruleset'; sudo nft list ruleset) | sudo tee /etc/nftables.conf`
? Then `sudo systemctl enable --now nftables`, `sudo reboot`, and look: `sudo nft list ruleset`
! (echo 'flush ruleset'; sudo nft list ruleset) | sudo tee /etc/nftables.conf
! sudo systemctl enable --now nftables
! sudo reboot
! sudo nft list ruleset
~ cmd /sudo nft list ruleset *> */: The redirection is done by your shell, and it has no root rights. Send the text through `sudo tee /etc/nftables.conf`.
~ if rebooted(fw2) && !policyis(fw2, forward, drop): After the restart, your rules are gone. Is the service enabled? `systemctl is-enabled nftables`. And is there something in the file?
~ if !has(/etc/nftables.conf, /admins/): The file still has the empty example of the system in it. Write your own ruleset there.
~ if has(/etc/nftables.conf, /admins/) && !has(/etc/nftables.conf, /flush ruleset/): `flush ruleset` is missing at the top. Each reload would add all rules once more.
