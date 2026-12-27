# One big network
## flat > Why separate at all
The visitor has given his laptop an address of the office. Nobody stopped him. Check whether his story is true, before you change anything. Then you can compare afterwards.
? The icon `guest1` on the desktop is the command line of his laptop.
? `ping -c 1` and the address of your computer.
? On guest1: `ping -c 1 10.20.10.21`
! [guest1] ping -c 1 10.20.10.21
~ if pinged(pc1, guest1): That was from your computer to him. Do it the other way round, in the window of guest1.
## before > One switch, several networks
A new switch puts all its ports into the same VLAN. So everything that you plug in is in one network, no matter who it is.
? On sw1, the command begins with `show vlan`.
? `show vlan brief`. Which line has the ports Gi0/1 to Gi0/8?
? They all stand in the line with the number **1**, which is called default.
! [sw1] show vlan brief
~ ans 1002: These four lines belong to old techniques. Where do the ports stand?
~ ans 8: That is the number of ports. In which VLAN are they?
# Three networks
## make > One switch, several networks
First the switch has to know the new VLANs. A VLAN has a number and a name. The number is what counts, the name is for people. The plan has both.
? `cat ~/vlan-plan.txt`. Then on sw1: `enable`, `configure terminal`.
? `vlan 10` creates it, and brings you into its settings. There you type `name office`.
? `vlan 10`, `name office`, `vlan 20`, `name cameras`, `vlan 30`, `name guests`
! cat ~/vlan-plan.txt
! [sw1] enable
! [sw1] configure terminal
! [sw1] vlan 10
! [sw1] name office
! [sw1] vlan 20
! [sw1] name cameras
! [sw1] vlan 30
! [sw1] name guests
~ if hasvlan(sw1, 10) && hasvlan(sw1, 20) && hasvlan(sw1, 30) && !devLike(sw1, /office.*cameras.*guests/i): The numbers are there. Now the names: `vlan 10`, `name office`, and so on. Spelling counts.
## office > One switch, several networks
A port for a single computer is an access port. It belongs to exactly one VLAN. You can set several ports together with `interface range`.
? `interface range Gi0/1 - 2` chooses both ports.
? The commands begin with `switchport`. One sets the mode, one the VLAN.
? `switchport mode access`, `switchport access vlan 10`
! [sw1] interface range Gi0/1 - 2
! [sw1] switchport mode access
! [sw1] switchport access vlan 10
~ if vlan(sw1, 1, 10) && !vlan(sw1, 2, 10): Gi0/1 is done. Gi0/2 belongs to the office, too.
## others > One switch, several networks
Now the camera and the visitor. As soon as you have finished, three separate networks run on the same switch, and no cable was moved.
? One interface after the other: Gi0/3 for the camera, Gi0/5 for the guests.
? The numbers are in the plan: 20 and 30.
? `interface Gi0/3`, `switchport access vlan 20`, then `interface Gi0/5`, `switchport access vlan 30`
! [sw1] interface Gi0/3
! [sw1] switchport mode access
! [sw1] switchport access vlan 20
! [sw1] interface Gi0/5
! [sw1] switchport mode access
! [sw1] switchport access vlan 30
~ if vlan(sw1, 3, 30) || vlan(sw1, 5, 20): You have mixed them up. The camera on Gi0/3 is 20, the guests on Gi0/5 are 30.
## apart > Check your work
Always test that the forbidden thing really fails. The laptop asks with ARP for your computer. The question is a broadcast, and it stays in VLAN 30. So nobody answers, although the address would fit.
? The same command as at the beginning, in the window of guest1.
? On guest1: `ping -c 1 10.20.10.21`
? You should read: Destination Host Unreachable.
! [guest1] ping -c 1 10.20.10.21
~ if reach(guest1, pc1): It still works. Compare `show vlan brief` with the plan: Gi0/1 is 10, Gi0/5 is 30.
# Two switches
## trunk > Trunks: many VLANs on one cable
Your computer is in VLAN 10 now, but the cable to sw2 is still in VLAN 1. So the colleagues upstairs are gone. This one cable has to carry all VLANs. That is a trunk, and it needs the same setting at both ends.
? On sw1 and on sw2, choose the interface Gi0/7.
? The mode is called `trunk`.
? On both switches: `interface Gi0/7`, `switchport mode trunk`
! [sw1] interface Gi0/7
! [sw1] switchport mode trunk
! [sw2] enable
! [sw2] configure terminal
! [sw2] interface Gi0/7
! [sw2] switchport mode trunk
~ if trunk(sw1, 7) && notrunk(sw2, 7): One end is ready. sw2 needs the same setting on its Gi0/7.
~ if vlan(sw1, 7, 10): That would carry only the office. The cameras have to pass, too. Use `switchport mode trunk`.
## tag > See a tag
How does sw2 know to which VLAN a frame belongs? sw1 writes it into the frame. Record on the cable between them, and compare the frame with what you know from the lab about layers.
? In the Packet Viewer, double-click `sw1: Gi0/7`. It stands below, at the other devices.
? Then `ping -c 1 pc2` in the Terminal. Click the ICMP packet, and open Ethernet II.
? Type: 802.1Q Virtual LAN (**0x8100**). The next line says ID: 10.
! ping -c 1 pc2
~ ans 0x0800: That comes after the tag, in the line 802.1Q Virtual LAN. What stands in Ethernet II itself?
~ ans 10: That is the number of the VLAN, right. The question is about the Type in the line Ethernet II.
## limit > Trunks: many VLANs on one cable
A trunk carries all VLANs as long as you do not limit it, also those that somebody creates tomorrow. Allow only what is needed. VLAN 1 is not on the list, because nobody should be there.
? The command begins with `switchport trunk allowed`.
? Write the numbers with commas and without spaces.
? On both switches, in `interface Gi0/7`: `switchport trunk allowed vlan 10,20,30`
! [sw1] interface Gi0/7
! [sw1] switchport trunk allowed vlan 10,20,30
! [sw2] interface Gi0/7
! [sw2] switchport trunk allowed vlan 10,20,30
~ if notrunk(sw1, 7, 1) && !notrunk(sw2, 7, 1): sw1 is done. Now the same on sw2.
~ cmd /^sw\w* tr\w* al\w* vl\w* \d+$/: This allows only a single VLAN, and removes the others. Write all three: `10,20,30`.
# The way between them
## stick > A router between VLANs
Office and cameras are two networks now, and between networks there has to be a router. It is connected with a single cable. So this cable becomes a trunk, too. The guests are missing here on purpose.
? The cable to r1 is on Gi0/8 of sw1.
? The same two commands as before, but only with 10 and 20.
? `interface Gi0/8`, `switchport mode trunk`, `switchport trunk allowed vlan 10,20`
! [sw1] interface Gi0/8
! [sw1] switchport mode trunk
! [sw1] switchport trunk allowed vlan 10,20
~ if trunk(sw1, 8, 30): VLAN 30 must not reach the router. `switchport trunk allowed vlan 10,20`
## sub > A router between VLANs
The router has one cable, but it needs a foot in both networks. So you split the interface into two subinterfaces. Each gets the number of its VLAN and an address. This address is the gateway of the computers there.
? On r1: `enable`, `configure terminal`, `interface Gi0/0.10`
? First `encapsulation dot1q 10`, then the address with a mask of 255.255.255.0. After that, the same for 20.
? `interface Gi0/0.20`, `encapsulation dot1q 20`, `ip address 10.20.20.1 255.255.255.0`
! [r1] enable
! [r1] configure terminal
! [r1] interface Gi0/0.10
! [r1] encapsulation dot1q 10
! [r1] ip address 10.20.10.1 255.255.255.0
! [r1] interface Gi0/0.20
! [r1] encapsulation dot1q 20
! [r1] ip address 10.20.20.1 255.255.255.0
~ cmd /^ip addr\w* 10\.20\.[12]0\.1$/: The mask is missing. Write 255.255.255.0 behind the address.
~ if addr(r1, 10.20.10.1/24) && !addr(r1, 10.20.20.1/24): VLAN 10 is ready. Now Gi0/0.20 with the address 10.20.20.1.
## across > A router between VLANs
Your computer is in VLAN 10, the recorder in VLAN 20 on the other switch. The packet goes to the router with the tag 10, and comes back on the same cable with the tag 20.
? `ping -c 1 nvr1` in the Terminal.
? If it does not work, test step by step: first the gateway 10.20.10.1, then 10.20.20.1.
? `ping -c 1 nvr1`, or `curl http://nvr1/`
! ping -c 1 nvr1
~ if pingfail(pc1, nvr1) && !reach(pc1, 10.20.10.1): Your computer does not even reach its gateway. Look at Gi0/8 of sw1 and at Gi0/0.10 of r1.
## hop > A router between VLANs
Although both are on the same switches, every packet makes a detour over the router. That is wanted. This is the place where somebody can check it, with a firewall.
? `traceroute -n nvr1`
? The first line is the first router.
? **10.20.10.1**, the router r1 with its address in your VLAN.
! traceroute -n nvr1
~ ans 10.20.20.1: That is the same router, but seen from the other side. What does line 1 say?
~ ans 10.20.20.10: That is the recorder itself, the last line.
## unused > Tricks, and what helps
Two ports are free, and they are still in VLAN 1 and switched on. Whoever plugs in there would at least hear something. A port that nobody needs is switched off. If you need it, it takes ten seconds to switch it on.
? You can choose both together with `interface range`.
? `interface range Gi0/4, Gi0/6`
? `interface range Gi0/4, Gi0/6`, then `shutdown`
! [sw1] interface range Gi0/4, Gi0/6
! [sw1] shutdown
~ if port(sw1, 5, off): Gi0/5 is the socket for the guests. Switch it on again: `interface Gi0/5`, `no shutdown`.
