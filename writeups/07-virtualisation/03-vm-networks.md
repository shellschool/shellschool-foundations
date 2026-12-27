# Virtual cables

NAT, bridged, host-only and internal networks. Decide who can reach a virtual machine, and prove it with ping and curl.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/07-virtualisation/03-vm-networks) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Behind the host

### 1. Open the window of `shop-web`, and run `ip -br a`. Which address does the first card have?

Start inside. `ip -br a` lists the network cards in short form. shop-web has two of them. The second one is there, but has no cable yet.

- Select shop-web and press Show. The command goes into this window.
- Look at the line enp1s0. `lo` is only the machine itself.

**Answer:** `10.0.2.15`

### 2. In Slipway, open Tools, and choose `shop-web` under Reachable from

shop-db has the same address, 10.0.2.15. In one network that would be a disaster. But NAT gives every machine a little network of its own, so they never meet. Slipway can show who reaches whom.

- Click **Tools**, then choose shop-web in the box.
- The office answers yes, shop-db answers no.

### 3. Prove from inside `shop-web` that NAT does not protect the office: ping `web01`

Many people believe that NAT locks a machine in. It does not. It only keeps others out. Try it yourself, from inside.

```
slipway startvm shop-web --type separate
[vmwin] ping -c 1 web01
```

## Let one thing in

### 4. bench01 cannot reach the shop. Forward port 8080 of bench01 to port 80 of `shop-web`

The shop answers on port 80 of shop-web, but nobody can get there. With a rule, bench01 passes on everything that arrives at its port 8080.

```
slipway controlvm shop-web natpf1 "web,tcp,,8080,,80"
```

### 5. Now read the page of the shop from bench01. What is the code word?

Test it like a visitor. For your computer, the shop now seems to run on bench01 itself.

- Use the terminal of bench01, and the command that fetches a web page.
- `curl http://localhost:8080`

**Answer:** `lighthouse`

### 6. `kiosk` uses a bridged adapter. Which address of the office network did it get?

A bridged machine asks the office network for an address, like any new computer. Everybody in the office can reach it, and it can reach everybody.

- Look inside, or let the Guest Additions tell you.
- In the window of kiosk: `ip -br a`. In the terminal: `slipway guestproperty get kiosk /Slipway/GuestInfo/Net/0/V4/IP`

**Answer:** `10.20.4.151`

### 7. Only bench01 needs the kiosk. Attach it to the host-only adapter, and ping its new address from bench01

Nobody but bench01 needs to talk to the kiosk. So take it out of the office network. In a host-only network there are only the host, with the address 192.168.56.1, and its machines.

```
slipway controlvm kiosk nic1 hostonly
ping -c 1 192.168.56.101
```

## A private line

### 8. Connect `shop-db` and the second card of `shop-web` with an internal network called `shop-net`

Now the shop. shop-db goes into an internal network, away from everything. shop-web gets the same network at its second card, and keeps the first one for the visitors. Only machines with the same network name see each other.

```
slipway controlvm shop-db nic1 intnet shop-net
slipway controlvm shop-web nic2 intnet shop-net
```

### 9. From inside `shop-web`, ping the new address of `shop-db`

Trust the picture, but test the line. First you need the address that shop-db has now.

```
slipway startvm shop-web --type separate
[vmwin] ping -c 1 192.168.77.101
```

### 10. Inside `shop-db`, try `ping -c 1 10.20.4.20`. What does it answer?

Now the other side. If somebody breaks into the database, how far can they get? Address 10.20.4.20 is web01 in the office.

- Type the command in the window of shop-db.
- `ip r` shows why: there is no line that begins with default.

**Answer:** `network is unreachable`

## Twins, and a guest who misbehaves

### 11. `tug-1` and `tug-2` have trouble. Run `ping -c 4 10.20.4.152` on bench01. How many percent of the packets are lost?

Somebody copied tug-1 and kept its MAC address. Now two machines claim to be the same one. The network gives both of them the same IP address, and the packets go to one or the other.

- Run the command from the task in the terminal of bench01.
- The answer is in the line that says how many packets were received.

**Answer:** `50`

### 12. Both have the same MAC address. Give `tug-2` a new one

Compare the two under Settings, Network: 5254007A110C appears twice. In a real network this fault can hide for weeks. A new address for one of them is enough.

```
slipway controlvm tug-2 acpipowerbutton
slipway modifyvm tug-2 --macaddress1 auto
```

### 13. The kiosk shows strange advertisements. Cut it off at once, but leave it running

If something looks infected, you want two things: nobody gets in or out any more, and nothing is lost. Powering off destroys the memory. So pull the virtual cable.

```
slipway controlvm kiosk setlinkstate1 off
```
