# Behind the host
## addr > Five ways to plug in a cable
Start inside. `ip -br a` lists the network cards in short form. shop-web has two of them. The second one is there, but has no cable yet.
? Select shop-web and press Show. The command goes into this window.
? Look at the line enp1s0. `lo` is only the machine itself.
? It is **10.0.2.15**. Nearly every machine behind NAT has this address.
! slipway startvm shop-web --type separate
~ ans 127.0.0.1: That is `lo`, the machine itself. Look at enp1s0.
~ ans 10.20.4.90: That is bench01. Ask inside shop-web.
## map > Five ways to plug in a cable
shop-db has the same address, 10.0.2.15. In one network that would be a disaster. But NAT gives every machine a little network of its own, so they never meet. Slipway can show who reaches whom.
? Tools is the first line above the list of machines.
? On the right there is a box, Reachable from. It begins with the host.
? Click **Tools**, then choose shop-web in the box. The office answers yes, shop-db answers no.
~ if sw.tested == host: The page is open. Now choose shop-web in the box on the right.
## office > NAT is not a wall
Many people believe that NAT locks a machine in. It does not. It only keeps others out. Try it yourself, from inside.
? In the window of shop-web, use the command that knocks at another computer.
? The name of the server is web01.
? In shop-web: `ping -c 1 web01`. It answers. An unknown program in there could reach it, too.
! slipway startvm shop-web --type separate
! [vmwin] ping -c 1 web01
~ if ping-ok == "host web01": That was bench01 itself. Ask from inside shop-web.
# Let one thing in
## forward > Port forwarding
The shop answers on port 80 of shop-web, but nobody can get there. With a rule, bench01 passes on everything that arrives at its port 8080.
? Open the Settings of shop-web, page Network, Adapter 1. The rules are at the bottom.
? Add port forwarding rule. Host Port 8080, Guest Port 80. The name is up to you.
? Host Port **8080**, Guest Port **80**, OK. Or `slipway controlvm shop-web natpf1 "web,tcp,,8080,,80"`
! slipway controlvm shop-web natpf1 "web,tcp,,8080,,80"
~ if forwards(shop-web, 80, 8080): The numbers are the wrong way round. The host has 8080, the guest has 80.
~ cmd /modifyvm shop-web/: `modifyvm` is for machines that are off. For a running one, use `controlvm shop-web natpf1 "web,tcp,,8080,,80"`.
## word > Port forwarding
Test it like a visitor. For your computer, the shop now seems to run on bench01 itself.
? Use the terminal of bench01, and the command that fetches a web page.
? `curl http://localhost:8080`
? The page says that the code word is **lighthouse**.
~ ans ropes: That is something they sell. The page names a code word for the test.
## kiosk > Five ways to plug in a cable
A bridged machine asks the office network for an address, like any new computer. Everybody in the office can reach it, and it can reach everybody.
? Look inside, or let the Guest Additions tell you.
? In the window of kiosk: `ip -br a`. In the terminal: `slipway guestproperty get kiosk /Slipway/GuestInfo/Net/0/V4/IP`
? It is **10.20.4.151**, an address between the servers of the office.
~ ans 10.0.2.15: That is the address of a NAT machine. kiosk is bridged.
## hostonly > Five ways to plug in a cable
Nobody but bench01 needs to talk to the kiosk. So take it out of the office network. In a host-only network there are only the host, with the address 192.168.56.1, and its machines.
? Settings of kiosk, Network, Attached to. This works while it is running.
? Choose Host-only Adapter. Then find the new address, and ping it from the terminal of bench01.
? `slipway controlvm kiosk nic1 hostonly`, then `ping -c 1 192.168.56.101`
! slipway controlvm kiosk nic1 hostonly
! ping -c 1 192.168.56.101
~ if vmis(kiosk, nics.0.mode, hostonly): The cable is in the right place. Now ping the new address from bench01. It begins with 192.168.56.
# A private line
## private > A network with only the right members
Now the shop. shop-db goes into an internal network, away from everything. shop-web gets the same network at its second card, and keeps the first one for the visitors. Only machines with the same network name see each other.
? Two settings: Adapter 1 of shop-db, and Adapter 2 of shop-web. Both get the same mode and the same name.
? Mode: Internal Network. Name: `shop-net`. Leave Adapter 1 of shop-web alone, or the port of the shop is gone.
? `slipway controlvm shop-db nic1 intnet shop-net`, then `slipway controlvm shop-web nic2 intnet shop-net`
! slipway controlvm shop-db nic1 intnet shop-net
! slipway controlvm shop-web nic2 intnet shop-net
~ if vmis(shop-web, nics.0.mode, intnet): You moved the first card of shop-web, and the visitors cannot reach it any more. Put it back to NAT with its port, and use Adapter 2.
~ if vmis(shop-db, nics.0.net, shop-net) && !canreach(shop-web, shop-db): shop-db is in the new network. Now attach the second card of shop-web to it, with exactly the same name.
~ if vmis(shop-web, nics.1.net, shop-net) && canreach(shop-db, office): The card of shop-web is right. shop-db still has its old connection.
## talk > A network with only the right members
Trust the picture, but test the line. First you need the address that shop-db has now.
? In the window of shop-db: `ip -br a`. There are tabs in the window for all running machines.
? The address begins with 192.168.77. Go back to shop-web, and ping it.
? In shop-web: `ping -c 1 192.168.77.101`. If that is shop-web itself, take .102.
! slipway startvm shop-web --type separate
! [vmwin] ping -c 1 192.168.77.101
~ if ping-fail ~ /^host 192\.168\.77/: bench01 is not in this network, and that is the idea. Ping from inside shop-web.
## silent > A network with only the right members
Now the other side. If somebody breaks into the database, how far can they get? Address 10.20.4.20 is web01 in the office.
? Type the command in the window of shop-db.
? `ip r` shows why: there is no line that begins with default.
? It says **Network is unreachable**. There is no way out at all.
~ ans 100% packet loss: That would mean that packets are sent and lost. Here not even that. Read the message in shop-db.
# Twins, and a guest who misbehaves
## loss > Twins in the network
Somebody copied tug-1 and kept its MAC address. Now two machines claim to be the same one. The network gives both of them the same IP address, and the packets go to one or the other.
? Run the command from the task in the terminal of bench01.
? The answer is in the line that says how many packets were received.
? 4 packets transmitted, 2 received: **50**% packet loss.
~ ans 0: Look at the summary at the end, and use -c 4.
~ ans 100: Then none would come back. Count again.
## mac > Twins in the network
Compare the two under Settings, Network: 5254007A110C appears twice. In a real network this fault can hide for weeks. A new address for one of them is enough.
? Shut down tug-2 first. The address is part of the hardware.
? Settings, Network. The small button next to the MAC address makes a new one. OK.
? `slipway controlvm tug-2 acpipowerbutton`, then `slipway modifyvm tug-2 --macaddress1 auto`
! slipway controlvm tug-2 acpipowerbutton
! slipway modifyvm tug-2 --macaddress1 auto
~ if vmup(tug-2): tug-2 is running. Shut it down, then change the address.
~ if !vmis(tug-1, nics.0.mac, 52:54:00:7a:11:0c): You changed tug-1, the original. That repairs it as well, but others may know its address. Give it back 5254007A110C, and change tug-2.
## cable > Pull the plug
If something looks infected, you want two things: nobody gets in or out any more, and nothing is lost. Powering off destroys the memory. So pull the virtual cable.
? The window of the kiosk has a menu for its devices.
? Devices, Network: disconnect adapter 1. Or take the tick away from Cable Connected in the settings.
? `slipway controlvm kiosk setlinkstate1 off`
! slipway controlvm kiosk setlinkstate1 off
~ if vmstate(kiosk, off): Now its memory is lost, and the traces with it. Start it again. This time, pull only the cable.
