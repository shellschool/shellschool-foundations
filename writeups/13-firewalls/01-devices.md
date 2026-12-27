# The devices of a network

Ten boxes have arrived for the new harbour office, and only the power is connected. Cable them, find out what each one does, and what it sees of the traffic. In the end, a stranger knocks, and you decide which box can stop him.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/13-firewalls/01-devices) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The way out

### 1. The internet comes out of the **modem**. Connect `modem1` with the card `eth1` of `fw1`

The cable from the street ends at the modem. The next box is `fw1`: router and firewall in one. It has three cards, and `eth1` is the one for the outside.

- A wrong cable?
- Click it, and press `Delete`

### 2. Click `modem1` in the Network Lab. A modem only translates signals. How many **IP addresses** does it have?

A device that works with addresses needs one itself. Does this one?

- Click `modem1`, and look at the panel. Compare it with `fw1`.
- There is no field for an address at all.

**Answer:** `0`

### 3. Connect the office: the **switch** `sw1` with `eth0` of `fw1`, and `pc1` and `pc2` with the switch

One card of the firewall for a whole room full of people: that is what the switch is for.

- Test it on `pc1`: `curl http://www.example/`

### 4. Open the window `sw1`: `enable`, then `show mac address-table`. By which kind of **address** does a switch decide?

The switch has listened for some seconds, and it has already learned something.

- In the window `sw1`, type `enable` and then `show mac address-table`.
- The column `Mac Address` has numbers such as `5254.0012.3456`, and next to them the port.

**Answer:** `mac`

### 5. Now the **access point**: connect `ap1` with `sw1`. The laptop `nb1` then gets out, without any cable of its own

The laptop is connected with the access point, but the access point is connected with nothing.

- `Connections`, `ap1`, `sw1`.
- The rest goes through the air.

### 6. Between two networks stands a **router**. `traceroute -n 198.51.100.10` on `pc1` shows all of them. Which address has the first one, your `fw1`?

The switch does not appear in this list, and the modem does not either. Only those who look at IP addresses count.

- `traceroute -n 198.51.100.10` in the terminal. Each line is one router.
- The first line is the nearest one, the gateway of `pc1`.

**Answer:** `10.20.4.1`

## The servers

### 7. Connect the servers: `sw2` with `eth2` of `fw1`, then `app1`, `app2`, `lb01` and `proxy01` with `sw2`. Customers see the portal at `http://203.0.113.20/`

The servers get a switch and a network of their own. Customers will only ever talk to `lb01`.

- Test it on `out1`: `curl http://203.0.113.20/`

### 8. On `out1`, fetch `http://203.0.113.20/` several times with curl. One address, but how many **different servers** answer? That is the work of the **load balancer** `lb01`

For the customer, there is one address. Behind it, somebody shares the work.

- In the window `out1`: `curl http://203.0.113.20/`, four times. The arrow key up brings the command back.
- The first word of the answer is the name of the server.

**Answer:** `2`

### 9. From `out1`, port 80 is open, but `nc -zv -w 3 203.0.113.20 22` gets no answer. The **firewall** decides. `show rules` in the window `fw1`: which rule lets the customers in?

The same address, two ports, two results. That is not an accident, it is a rule.

- In the window `fw1`, type `show rules`.
- Look for the rule with port 80.

**Answer:** `customers-in`

### 10. Fetch a page through the **proxy**: `curl -x http://proxy01:3128 http://www.example/anchors`. The firewall sees addresses and ports. What does the proxy write as the **address of the page** into `/var/log/squid/access.log`?

A proxy is asked for a page, so it knows which one. Fetch it, and then look over its shoulder.

- First on `pc1`: `curl -x http://proxy01:3128 http://www.example/anchors`.
- Then in the window `proxy01`: `sudo tail -n 1 /var/log/squid/access.log`. Behind `GET` stands the address.

**Answer:** `http://www.example/anchors`

## The listener

### 11. `ids01` is an **intrusion detection system**. Connect it with `sw2`. A switch sends it nothing, so let `sw2` copy everything from the port of `fw1` to the port of `ids01`, until there is an alarm in `/var/log/suricata/fast.log`

Somebody attacks the portal at this moment, every few seconds. `ids01` could tell you. But first it must be able to hear.

```
[sw2] enable
[sw2] show interfaces status
[sw2] configure terminal
[sw2] monitor session 1 source interface gi0/1
[sw2] monitor session 1 destination interface gi0/6
[sw2] end
```

### 12. Read the alarm on `ids01`. From which **address** does the attack come?

The first alarm of your life. It has a time, a rule, a priority, and two addresses.

- In the window `ids01`: `sudo tail -n 1 /var/log/suricata/fast.log`.
- The address in front of the arrow is the source.

**Answer:** `203.0.113.134`

### 13. The IDS has seen him, but it stands beside the road and cannot stop anybody. Choose the device that can, and lock out this address. Other customers must still get in

The IDS sees a copy. When it cries, the packet is already there. All packets from outside pass exactly one box.

```
[fw1] show rules
[fw1] rule insert 1 deny any from 203.0.113.134 to any
```
