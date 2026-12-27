# Name tags
## mine > MAC addresses
Every network card has a number of its own, the **MAC address**. `ip link` shows the cards of your computer. The number stands after `link/ether`.
? Type `ip link` into the Terminal. `lo` is not a real card, so look at eth0.
? Six pairs of hexadecimal digits with colons between them.
? It is **00:1b:21:3a:4f:10**. What stands after `brd` is the address for everybody.
~ ans ff:ff:ff:ff:ff:ff: That is the address for everybody (broadcast). Yours stands after `link/ether`.
~ ans 00:00:00:00:00:00: That is `lo`, which is not a real card. Look at eth0.
## maker > MAC addresses
The first three bytes belong to the maker of the card. So a MAC address often tells you what kind of device you have found. `ip n` lists the neighbours that your computer has talked to. That is why you need the ping first.
? `ping -c 1 kiosk1`, then `ip n`. The MAC address stands after `lladdr`.
? It begins with `b8:27:eb`. Compare it with the list: `cat ~/oui.txt`.
? B8-27-EB belongs to the **Raspberry Pi Foundation**. The information screen is a tiny computer.
! ping -c 1 kiosk1
! ip n
! grep -i b8-27-eb ~/oui.txt
~ ans intel: That is your own card. Which MAC address does 10.20.4.61 have?
~ ans virtualbox: That is the laptop of the guest, 10.20.4.66.
# The switch learns
## enable > The command line of a switch
Double-click the switch in the Network Lab to open its command line. The prompt `sw1>` means that you may look at only a few things. In the privileged mode, the prompt ends with `#`.
? Open `sw1` from the dock, or double-click it in the picture. Press Enter, and type `?` to see all commands.
? One of the commands in the list turns on the privileged mode.
? Type `enable`. The prompt changes to `sw1#`.
! [sw1] enable
## table > The command line of a switch
This table is the memory of the switch: which MAC address is behind which port. You may shorten the words, as long as they are clear, and Tab completes them.
? All commands that only show something begin with `show`. Try `show ?`.
? You want the table with the MAC addresses: `show mac ?`
? `show mac address-table`, or short `sh mac add`
! [sw1] show mac address-table
~ cmd /^arp|^ip /: These are commands of a computer. The switch has its own language. Type `?`.
## where > How a switch learns
You need two lists. Your computer knows which MAC address belongs to web01. The switch knows on which port this MAC address is. Watch out: the switch writes the number in groups of four digits.
? `ping -c 1 web01` and `ip n` on your computer give you the MAC address.
? It is 00:50:56:0a:14:20. The switch writes 0050.560a.1420. Look at the column Ports.
? It is behind **Gi0/3**.
! ping -c 1 web01
! ip n
! [sw1] show mac address-table
~ ans gi0/1: That is your own computer. Compare the MAC address again.
~ ans gi0/5: Two devices are behind this port, because the hub hangs there. web01 is somewhere else.
## forget > How a switch learns
The switch learns from every frame that comes in: this sender is behind this port. You can watch it. Make it forget everything, and send one ping. Two entries come back at once.
? The command begins with `clear`, in the privileged mode.
? `clear mac address-table dynamic` on the switch, then a ping from your computer.
? On sw1: `clear mac address-table dynamic`. In the Terminal: `ping -c 1 web01`. Then look at the table again.
! [sw1] clear mac address-table dynamic
! ping -c 1 web01
! [sw1] show mac address-table
~ if clear-mac && !macof(sw1, web01): The table is empty now. Send a ping to `web01`, so that the switch can learn again.
## flood > How a switch learns
What does a switch do when it does not know the receiver? It cannot throw the frame away. So it sends the frame to everybody, except back to the sender. This is called **flooding**. Only the right one takes it, and answers.
? Clear the table, switch the Network Lab to Simulation, and send the ping. Your computer still knows the MAC address, so the first event is ICMP, not ARP.
? Press Capture / Forward twice, and count the envelopes that leave `sw1`.
? They go to pc2, web01, printer1 and hub1. That makes **4**.
~ ans 5: The frame does not go back to the port where it came from.
~ ans 1: That happens only when the switch knows the receiver already. Clear the table first.
~ ans 6: The hub repeats the frame later. How many leave the switch?
# The waiting room
## hub > How a switch learns
A hub does not learn. It repeats every frame on all ports. So everybody on the hub gets everything, and only the politeness of the network cards keeps them from reading it. Try it: ping web01 from the kiosk, in Simulation mode, and watch the hub.
? Look at the devices that hang on the same hub as `kiosk1`.
? Follow a ping from kiosk1 to web01 in the Event List. Where does the hub send it?
? The hub also sends it to **guest1**, the laptop of a visitor.
~ ans hub1: The hub passes it on. Which computer gets a copy?
~ ans sw1: The switch has to get it, because the way leads through it. Who gets it without a reason?
## direct > How a switch learns
The kiosk belongs on the switch. There, only the frames that are meant for a device arrive at its port.
? First remove the cable between `kiosk1` and `hub1`. Click it, then **Delete** in the toolbar.
? Then choose Connections, and click `kiosk1` and `sw1`.
? Delete the cable kiosk1 to hub1, then Connections, `kiosk1`, `sw1`. The switch takes the next free port, Gi0/6.
~ if nocable(kiosk1, hub1) && nocable(kiosk1, sw1): The kiosk has no cable now. Connect it with `sw1`.
~ if cable(kiosk1, sw1) && !nocable(kiosk1, hub1): The kiosk has only one network card. Remove the cable to the hub.
## name > Protect the ports
In a real cabinet, 48 cables look the same. A **description** at the port saves an hour in the night when something breaks. You have to go into the configuration, and there into the interface.
? The way is: `configure terminal`, then `interface`, then `description`.
? `configure terminal`, `interface Gi0/3`. The prompt says `(config-if)#`.
? `configure terminal`, `interface Gi0/3`, `description web01`
! [sw1] configure terminal
! [sw1] interface Gi0/3
! [sw1] description web01
~ if ios-conf && !desc(sw1, 3, web01): You are in the configuration. Now choose the port with `interface Gi0/3`, then type `description web01`.
## off > Protect the ports
A port that nobody uses is an open window. Switched off, it does nothing, even if somebody plugs in a cable.
? Choose the interface first, as before.
? The command has the same name as switching off a computer on Linux.
? `interface Gi0/8`, then `shutdown`
! [sw1] interface Gi0/8
! [sw1] shutdown
~ if port(sw1, 3, off): That was the port of web01! Switch it on again: `interface Gi0/3`, `no shutdown`.
~ cmd /^sh *$/: In the configuration mode this is not clear. Type `shutdown`.
## secure > Protect the ports
The hub hangs on Gi0/5. **Port security** remembers the first MAC address that it sees there. If another one appears, the switch stops the port. It works only on a port in access mode, so set that first.
? Choose the interface Gi0/5, then make it an access port.
? The commands begin with `switchport`. Try `switchport ?`.
? `interface Gi0/5`, `switchport mode access`, `switchport port-security`
! [sw1] interface Gi0/5
! [sw1] switchport mode access
! [sw1] switchport port-security
~ if tried(/^sw\w* port-s\w*$/) && !portsec(sw1, 5) && !typed(/^sw\w* mo\w* ac/): The switch says that the port is dynamic. Give it a fixed mode first: `switchport mode access`.
~ if tried(/port-security/) && !portsec(sw1, 5): The line `switchport port-security` alone switches it on. The others only change the details. Are you in `interface Gi0/5`?
## alarm > Protect the ports
A protection that nobody has tested is only a hope. Bring a second device onto the protected port, and watch. The switch shows the port as `err-disabled`.
? Connect `kiosk1` with `hub1` again. Then let both devices of the waiting room send something.
? On kiosk1 and on guest1: `ping -c 1 web01`.
? Delete the cable kiosk1 to sw1, Connections kiosk1 to hub1. Then `ping -c 1 web01` on both. Look at `show interfaces status`.
! [guest1] ping -c 1 web01
! [kiosk1] ping -c 1 web01
~ if portsec(sw1, 5) && nocable(kiosk1, hub1): Only one device hangs on the hub. Plug the kiosk back into it.
~ if portsec(sw1, 5) && !nocable(kiosk1, hub1) && !port(sw1, 5, stopped): Now both devices have to send something. Ping web01 from `kiosk1` and from `guest1`.
## save > Protect the ports
Your changes are in the memory of the switch, and a power cut deletes them. Every administrator has forgotten this once. Copy the running configuration to the one for the next start.
? You have to be in the privileged mode. `end` leads there from everywhere.
? You copy `running-config` to `startup-config`.
? `end`, then `copy running-config startup-config`, and press Enter. `write memory` works, too.
! [sw1] end
! [sw1] write memory
