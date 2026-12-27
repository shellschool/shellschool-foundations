# Build a network

An empty office with one computer and a router on the wall. Add devices, connect cables, give out addresses, make a classic mistake on purpose, and go online.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/08-networking/03-build-a-network) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Switch and cables

### 1. Add a switch to the empty office

Every small network begins with a switch in the middle. It needs no address and no settings. All other devices get one cable that leads to it.

- Click **Switch** in the bar at the bottom.
- A new device called `sw1` appears.

### 2. Connect `pc1` with the switch `sw1`

The tool **Connections** puts a cable between two devices. Watch the small dots at the ends: green means that both sides feel each other. This is the link.

- Connections, `pc1`, `sw1`.
- The dots at both ends become green.

### 3. Add a second computer, `pc2`, and connect it with the switch as well

A network needs at least two that want to talk. The new computer gets the next free name by itself.

- Computer, then Connections, `pc2`, `sw1`.

## Addresses

### 4. Give `pc1` its address from the plan, on the command line

The cable is there, but nobody has an address yet, so nobody can be called. The plan says which address belongs to which computer. The address needs its size, `/24`, or the computer thinks that it is alone in its network.

```
sudo ip addr add 10.20.6.21/24 dev eth0
```

### 5. Give `pc2` its address, in the panel of the Network Lab

The panel of the Network Lab does the same as the command, with a form. On a real computer this is the window with the network settings.

- Click `pc2`, write `10.20.6.22/24`, and press Enter.

### 6. Can they talk? Ping `pc2` from `pc1`

Cable, address, neighbour: always test in this order. If a neighbour answers, everything up to here is right.

```
ping -c 1 10.20.6.22
```

## A mistake, on purpose

### 7. Now a mistake, on purpose: add `pc3`, connect it, and give it the address of `pc2`

This fault costs administrators whole days. Somebody takes an address that already belongs to another device. Build it once yourself, and you will recognise it later. Watch for the red mark with the exclamation mark.

- Computer, Connections `pc3` to `sw1`, then click `pc3` and write `10.20.6.22/24`.

### 8. Repair the mistake: `pc3` gets its own address from the plan

Click one of the two computers: the panel says which address exists twice, and who the other one is. The MAC address is the number of the network card, and it tells you which device you have to look for.

- `10.20.6.23/24`, then Enter.
- The red marks disappear.

### 9. Add the printer with its address, and reach it from `pc1`

A printer is a small computer with a network card. It needs a fixed address, because everybody has to find it tomorrow, too. So it is in the plan, and outside the range of DHCP.

```
ping -c 1 10.20.6.50
```

## Circles, and the way out

### 10. Add a second switch, and connect it with `sw1` by two cables. What does the switch do with one of them?

Two cables between two switches make a circle. A broadcast would run round for ever. The switches notice it, and one of them blocks a port. The cable is still there, as a reserve.

- Two cables from `sw1` to `sw2`.
- One is green, and the other one amber and dashed: **blocked**.

### 11. Connect the office with the router `r1`

The router has two interfaces: GigabitEthernet0/0 for the office, and GigabitEthernet0/1 for the line to the provider. The first one already has the address 10.20.6.1.

- Connections, `sw1`, `r1`.
- The cable takes GigabitEthernet0/0, the port with the address 10.20.6.1.

### 12. Add another computer with a cable, and let it ask for an address. Which one does the first computer get?

Now the comfortable way. The router runs a DHCP server. A computer asks everybody, the router offers an address, and nobody types anything. The gateway comes with it.

- Add another computer and connect it. In its panel, tick "Ask for an address (DHCP)".
- Watch the four messages in the Event List. Then read the address below the new computer.

**Answer:** `10.20.6.100`

### 13. `pc1` still cannot leave the office. Tell it who the gateway is, then ping `198.51.100.10`

Everybody in the office answers, but the world does not. `pc1` has a fixed address, and nobody told it who leads out of the office. That is the **default gateway**. Computers with DHCP know it already.

```
sudo ip route add default via 10.20.6.1
ping -c 1 198.51.100.10
```
