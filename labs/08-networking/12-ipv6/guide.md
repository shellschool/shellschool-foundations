# Addresses
## own > Kinds of addresses
Every network card gives itself an IPv6 address as soon as it is on, without asking anybody. It begins with **fe80** and is only valid on your own cable. So IPv6 is always there, even in companies that "do not use it".
? The command from IPv4 works here, too, with `-6`.
? `ip -6 a`, and then the lines of `eth0`.
? After `inet6` stands **fe80::21b:21ff:fe3a:4f10**. The /64 is the length of the network part.
! ip -6 a
~ ans ::1: That is the loopback address, the computer itself. Look at eth0.
~ ans 00:1b:21:3a:4f:10: That is the MAC address. Look at the line that begins with inet6.
## short > Read and shorten an address
In a plan, addresses are often written in full. Nobody types that. Two rules make them short: leave out zeros at the beginning of each group, and replace one row of zero groups by two colons.
? `cat ~/ipv6-plan.txt`. First shorten each of the eight groups.
? That makes 2001:db8:4:0:0:0:0:20. Now replace the row of zeros.
? **2001:db8:4::20**
! cat ~/ipv6-plan.txt
~ ans 2001:db8:4:0:0:0:0:20: Right so far. Now replace the row of zero groups by `::`.
~ ans 2001:db8:4::2: Only zeros at the beginning of a group may go. 0020 is 20.
~ ans 2001:db8:4::1: That is the router. Take the line of web01.
## local > Link-local needs the card
fe80 exists on every cable. If a computer has two cards, it cannot know which cable you mean. So you add the name of the card, with a percent sign.
? Use `ping -c 1` as always, with the long address.
? Put `%eth0` behind the address, without a space.
? `ping -c 1 fe80::21b:21ff:fe3a:4f22%eth0`
! ping -c 1 fe80::21b:21ff:fe3a:4f22%eth0
~ cmd /^ping [^%]*4f22 *$/: Your computer does not know on which cable to look. Write `%eth0` directly behind the address.
~ cmd /^ping .*4f10/: That is your own address. The one of pc2 ends with 4f22.
## mac > Neighbours without ARP
Without a MAC address, no frame gets anywhere, in IPv6 either. There is no ARP here, but the question is the same. The answer comes with an ICMPv6 message, and it is kept in a list of neighbours.
? The list has the same command as in IPv4, with `-6`.
? `ip -6 n`, and there the MAC address after `lladdr`.
? **00:1b:21:3a:4f:22**. You can also see it inside the address: 21b:21**ff:fe**3a:4f22.
! ip -6 n
~ ans 00:1b:21:3a:4f:10: That is your own card. Take the line that ends with 4f22 before `dev`.
# The router says hello
## routing > Switch it on at the router
Until now, r1 forwards only IPv4. IPv6 has its own switch for the whole router. After that, it also begins to announce itself to the computers.
? On r1, go into the configuration mode.
? The command begins with `ipv6`. Type `ipv6 ?` to see what is possible.
? `enable`, `configure terminal`, `ipv6 unicast-routing`
! [r1] enable
! [r1] configure terminal
! [r1] ipv6 unicast-routing
~ cmd /^ipv6 routing/: Nearly. The whole name is `ipv6 unicast-routing`.
## addr > Switch it on at the router
Now the router needs an address in the office. The plan says which one. In contrast to IPv4, there is no mask: the length stands behind a slash.
? Choose the interface to the office, Gi0/0.
? The command is `ipv6 address`, with the short form of the address and /64.
? `interface Gi0/0`, `ipv6 address 2001:db8:4::1/64`
! [r1] interface Gi0/0
! [r1] ipv6 address 2001:db8:4::1/64
~ if v6(r1, 2001:db8:4::1) && !router6(r1, eth0): The address is there, but the router says nothing yet. In `(config)#`, type `ipv6 unicast-routing`.
~ if v6(r1, 2001:db8:4::20): That is the address of web01! Remove it with `no ipv6 address 2001:db8:4::20/64`, and take the one that ends with ::1.
## slaac > How a computer gets its address
Nobody has touched your computer, and still it has a new address. The router has announced the network in a Router Advertisement. Your computer has taken the first half from it, and made the second half itself.
? The same command as in the first task.
? The new address begins with 2001:db8:4 and is marked `scope global`.
? **2001:db8:4:0:21b:21ff:fe3a:4f10**
! ip -6 a
~ ans fe80::21b:21ff:fe3a:4f10: That is still the local one. Take the line with `scope global`.
~ if route-del: If the address is gone, `sudo nmcli con up "Wired connection 1"` asks the router again.
## gateway > How a computer gets its address
The announcement also said who is the way out. Look closely: it is not the address from the plan, but the link-local address of the router. The next stop must only be reachable on your own cable.
? The routing table of IPv6: `ip -6 r`
? Look at the line that begins with `default via`.
? **fe80::21b:21ff:fe77:1**
! ip -6 r
~ ans 2001:db8:4::1: That is the global address of the router. What does the line with `default via` say?
# Out into the world
## name > Names
Nobody wants to type such addresses, so DNS is even more important here. The record type for IPv6 is **AAAA**, four times A, because the address is four times as long.
? The program is `dig`, with the type and the name.
? `+short` shows only the answer.
? `dig AAAA www.example +short` prints **2001:db8:99::10**.
! dig AAAA www.example +short
~ ans 198.51.100.10: That is the A record, for IPv4. Ask for the type AAAA.
## out > Names
Now the whole way: your address, your router, the provider, the server. The page is the same as over IPv4. Only the packets are different. With `-6` you tell curl to use IPv6.
? `curl` with the option `-6` and the address of the page.
? The page is http://www.example/
? `curl -6 http://www.example/`
! curl -6 http://www.example/
~ if typed(/^curl http:..www/): The page arrived, but over IPv4. Add `-6`.
# The second router
## second > IPv6 and security
Something has just changed. IPv4 still works, IPv6 hangs. If your own table has two ways out, one of them has come from somewhere. The plan knows only one router.
? `ping -6 -c 1 www.example`, then `ip -6 r`.
? There are two lines with `default via`. One you know already.
? The new one is **fe80::a00:27ff:fe5b:11c3**.
! ping -6 -c 1 www.example
! ip -6 r
~ ans fe80::21b:21ff:fe77:1: That is r1, the real one. Take the other line.
~ if out && route6(pc1, default, fe80::a00:27ff:fe5b:11c3): It is there now. Look at `ip -6 r`.
## port > Where the last 64 bits come from
In this address there is `ff:fe` in the middle. So it was made from a MAC address, and you can read it backwards: 08:00:27:5b:11:c3. It is not in the plan. The switch knows where it is.
? `ip -6 n` shows the MAC address, too.
? On sw1: `enable`, `show mac address-table`. The switch writes 0800.275b.11c3.
? It is behind **Gi0/6**, the socket in the meeting room.
! ip -6 n
! [sw1] enable
! [sw1] show mac address-table
~ ans gi0/8: That is 001b.2177.0001, the real router.
## guard > RA guard
You could switch off the port. But next week somebody else sits there. Better: no computer port may play router. The switch then drops every Router Advertisement that comes in there.
? On sw1: `configure terminal`, `interface Gi0/6`.
? The command belongs to `ipv6 nd`. Try `ipv6 nd ?`.
? `ipv6 nd raguard`
! [sw1] enable
! [sw1] configure terminal
! [sw1] interface Gi0/6
! [sw1] ipv6 nd raguard
~ if raguard(sw1, 8): Careful, that is the port of the real router! Now nobody hears it. `interface Gi0/8`, `no ipv6 nd raguard`.
~ if port(sw1, 6, off): That stops it for today. The task is to forbid it for good: `ipv6 nd raguard`.
## clean > RA guard
The lie does not come in any more, but your computer remembers the old one until its time is over. Restart the connection. It forgets everything and asks again, and now only the real router answers.
? `sudo nmcli con up "Wired connection 1"` restarts the connection.
? Wait a second, look at `ip -6 r`, then ping.
? `sudo nmcli con up "Wired connection 1"`, then `ping -6 -c 1 www.example`
! sudo nmcli con up "Wired connection 1"
! ping -6 -c 1 www.example
~ cmd /^nmcli con/: Only the administrator may do this. Put `sudo` in front.
~ if noroute6(pc1, default) && raguard(sw1, 6): One moment. Your computer has asked for a router, and the answer is on its way.
~ if noroute6(pc1, default, fe80::a00:27ff:fe5b:11c3) && !reach(pc1, 2001:db8:99::10): The false route is gone, but the false address 2001:db8:66:... is still there. Restarting the connection removes both.
