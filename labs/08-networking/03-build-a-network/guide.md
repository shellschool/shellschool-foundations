# Switch and cables
## switch > Devices and cables in the Network Lab
Every small network begins with a switch in the middle. It needs no address and no settings. All other devices get one cable that leads to it.
? The devices that you can add are in the bar at the bottom of the Network Lab.
? Click **Switch** once, or drag it into the picture.
? Click **Switch** in the bar at the bottom. A new device called `sw1` appears.
~ if devs(hub, 1): That is a hub. It looks similar, but it repeats everything to everybody. Take the switch.
## plug > Devices and cables in the Network Lab
The tool **Connections** puts a cable between two devices. Watch the small dots at the ends: green means that both sides feel each other. This is the link.
? Choose **Connections** in the toolbar.
? Click `pc1` first, and then `sw1`. Or drag from one to the other.
? Connections, `pc1`, `sw1`. The dots at both ends become green.
~ if devs(switch, 2) && nocable(pc1, sw1): Is the cable in the right switch? The first one is called `sw1`.
## second > Devices and cables in the Network Lab
A network needs at least two that want to talk. The new computer gets the next free name by itself.
? Click **Computer** in the bar at the bottom. It is called `pc2`.
? Then choose Connections again, and connect `pc2` with `sw1`.
? Computer, then Connections, `pc2`, `sw1`.
~ if dev(pc2) && nocable(pc2, sw1): `pc2` is there, but without a cable to `sw1`.
~ if !nocable(pc1, pc2): `pc1` and `pc2` are connected directly. That works for two, but not for three. Connect `pc2` with the switch.
# Addresses
## addr1 > Addresses by hand
The cable is there, but nobody has an address yet, so nobody can be called. The plan says which address belongs to which computer. The address needs its size, `/24`, or the computer thinks that it is alone in its network.
? Read the plan: `cat ~/plan.txt`. Then use the command `ip addr add`, with `sudo`.
? The pattern is `sudo ip addr add ADDRESS/24 dev eth0`.
? `sudo ip addr add 10.20.6.21/24 dev eth0`. Check it with `ip -br a`.
! sudo ip addr add 10.20.6.21/24 dev eth0
~ if ip-nomask: The size is missing, so the network has only one address: your own. Remove it with `sudo ip addr del 10.20.6.21/32 dev eth0`, then add it again with `/24`.
~ cmd /^ip a\w* add/: Changing the network needs administrator rights. Put `sudo` in front.
~ prog ip
## addr2 > Addresses by hand
The panel of the Network Lab does the same as the command, with a form. On a real computer this is the window with the network settings.
? Choose **Select**, and click `pc2`.
? The field is called "IP address / size". Write the address from the plan, with `/24`.
? Click `pc2`, write `10.20.6.22/24`, and press Enter.
~ if addr(pc2, 10.20.6.21/24): That is the address of `pc1`. Every address may exist only once.
~ if dev(pc2) && inside(pc2, 10.20.6.0/24) && noaddr(pc2, 10.20.6.22/24): The network is right, but the plan says 10.20.6.22.
## talk > Check in this order
Cable, address, neighbour: always test in this order. If a neighbour answers, everything up to here is right.
? Send one ping from the Terminal of `pc1`, or use Add Simple PDU.
? `ping -c 1 ADDRESS`
? `ping -c 1 10.20.6.22`
! ping -c 1 10.20.6.22
~ prog ping
~ if pingfail(pc1, 10.20.6.22): No answer. Do both computers have a green link, and an address with `/24`?
# A mistake, on purpose
## clash > The same address twice
This fault costs administrators whole days. Somebody takes an address that already belongs to another device. Build it once yourself, and you will recognise it later. Watch for the red mark with the exclamation mark.
? Add a third computer and connect it with `sw1`.
? Give `pc3` the address that `pc2` already has: `10.20.6.22/24`.
? Computer, Connections `pc3` to `sw1`, then click `pc3` and write `10.20.6.22/24`.
~ if dev(pc3) && nocable(pc3, sw1): `pc3` has no cable yet, so nobody notices the mistake.
~ if addr(pc3, 10.20.6.23/24): That is the right address for later. First make the mistake: `10.20.6.22/24`.
## fix > The same address twice
Click one of the two computers: the panel says which address exists twice, and who the other one is. The MAC address is the number of the network card, and it tells you which device you have to look for.
? The plan has an address for `pc3`.
? Click `pc3`, and replace the address in the field.
? `10.20.6.23/24`, then Enter. The red marks disappear.
~ if addr(pc3, 10.20.6.23/24) && addr(pc3, 10.20.6.22/24): `pc3` has both addresses now. Remove the wrong one: `sudo ip addr del 10.20.6.22/24 dev eth0` on `pc3`.
## printer > First the plan
A printer is a small computer with a network card. It needs a fixed address, because everybody has to find it tomorrow, too. So it is in the plan, and outside the range of DHCP.
? Add the printer from the bar at the bottom, connect it, and give it its address.
? The address is 10.20.6.50. Then test it from `pc1`.
? Printer, Connections to `sw1`, `10.20.6.50/24`, then `ping -c 1 10.20.6.50`.
! ping -c 1 10.20.6.50
~ if dev(printer1) && noaddr(printer1, 10.20.6.50/24): The plan says 10.20.6.50 for the printer, with the size `/24`.
~ if addr(printer1, 10.20.6.50/24) && pingfail(pc1, printer1): It has the address, but does not answer. Is its cable in a switch that `pc1` reaches?
# Circles, and the way out
## loop > Circles and the spanning tree
Two cables between two switches make a circle. A broadcast would run round for ever. The switches notice it, and one of them blocks a port. The cable is still there, as a reserve.
? Add another switch. Then use Connections twice, with the same two switches.
? Connections, `sw1`, `sw2`, and once more `sw1`, `sw2`. Look at the colours.
? Two cables from `sw1` to `sw2`. One is green, and the other one amber and dashed: **blocked**.
~ if devs(switch, 2) && links(sw1, sw2, 1) && !links(sw1, sw2, 2): One cable is there. Now the second one, between the same two.
## router > The way out
The router has two interfaces: GigabitEthernet0/0 for the office, and GigabitEthernet0/1 for the line to the provider. The first one already has the address 10.20.6.1.
? Connect one of your switches with `r1`.
? The cable to the provider is already in GigabitEthernet0/1. Yours goes into the free port.
? Connections, `sw1`, `r1`. The cable takes GigabitEthernet0/0, the port with the address 10.20.6.1.
~ if !nocable(sw1, r1) && noreach(pc1, 10.20.6.1): There is a cable to the router, but `pc1` does not reach it. Has `pc1` a cable to `sw1`, and its address from the plan?
## dhcp > Addresses with DHCP
Now the comfortable way. The router runs a DHCP server. A computer asks everybody, the router offers an address, and nobody types anything. The gateway comes with it.
? Add another computer and connect it. In its panel, tick "Ask for an address (DHCP)".
? Watch the four messages in the Event List. Then read the address below the new computer.
? The first one gets **10.20.6.100**, as the plan says.
~ ans 10.20.6.1: That is the router, which gives out the addresses. Which one did the new computer get?
~ ans 10.20.6.101: That is the second address. The first computer that asked got the one before.
## online > The way out
Everybody in the office answers, but the world does not. `pc1` has a fixed address, and nobody told it who leads out of the office. That is the **default gateway**. Computers with DHCP know it already.
? `ip r` shows no line with `default`. You add one.
? The pattern is `sudo ip route add default via ADDRESS`, with the address of the router.
? `sudo ip route add default via 10.20.6.1`, then `ping -c 1 198.51.100.10`
! sudo ip route add default via 10.20.6.1
! ping -c 1 198.51.100.10
~ if gw(pc1, 10.20.6.1) && !pinged(pc1, 198.51.100.10): The gateway is right. Now test it: `ping -c 1 198.51.100.10`.
~ if route-bad: That address is not in the network of `pc1`. The gateway must be a neighbour: 10.20.6.1.
~ cmd /^ip r\w* add/: Changing the routes needs `sudo`.
