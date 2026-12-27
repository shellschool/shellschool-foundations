# The letter
## letter > First the permission
Traffic contains the private life of your colleagues. That is why this lab does not begin with a tool. It begins with a signed letter that says what you may do.
? The terminal is open. `cat` shows a text file.
? `cat permission.txt`
! cat permission.txt
~ cmd /^ls/: There it is. Read it with `cat permission.txt`.
## limits > First the permission
A good permission names not only the places where you may record, but also the ones where you may not. Guests have a contract with nobody. The company cannot agree for them.
? Look for the line that begins with **Not**.
? It is the network of the guest Wi-Fi: **10.20.30.0/24**
! grep Not permission.txt
~ ans 10.20.4.0/24: That is the office. It is allowed. Look at the line that begins with Not.
~ ans 10.20.5.0/24: The test room is allowed. Look at the line that begins with Not.
# At your own desk
## own > What your own card hears
Your own traffic passes your own card, so you can always see it. This is the most common recording of all: something on my computer does not work, and I want to see why.
? Open the Packet Viewer, and double-click eth0 in the list of interfaces.
? Leave it running. Go back to the terminal and type `curl http://web01/`.
? In the Packet Viewer, lines with your address 10.20.4.21 appear.
~ if pk.source == pc1:eth0 && !typed(/^curl/): The capture is running. Now type `curl http://web01/` in the terminal.
~ if typed(/^curl .*web01/) && pk.source != pc1:eth0: The visit is over already, and nobody recorded it. Start the capture on eth0 first, then ask again.
## blind > What your own card hears
The Network Lab shows Paige's computer at the same switch. It is busy. But the switch knows exactly who should get these frames, and it is not you.
? Keep the capture on eth0 running for half a minute.
? Type the filter `http && ip.addr == 10.20.4.42` into the line above the list, and press Enter.
? The list stays empty, however long you wait. The answer is **0**
~ ans 2: Those may be ARP packets, which go to everybody. The filter `http && ip.addr == 10.20.4.42` counts her web traffic only.
## local > What your own card hears
Many programs talk only to others on the same computer, for example a website with its database. These packets never touch a cable. They have an interface of their own.
? In the Packet Viewer, Capture > Options brings back the list of interfaces.
? 127.0.0.1 belongs to the loopback interface: double-click **Loopback: lo**.
? Then type `curl http://localhost:8080/` in the terminal.
~ if pk.source == pc1:eth0 && typed(/localhost/): This visit does not pass eth0. Record on Loopback: lo, and ask again.
~ if pk.source == pc1:lo && !typed(/localhost|127\.0/): The capture on lo is running. Now `curl http://localhost:8080/`.
## hub > Places where you hear more
A hub does not think. It repeats every signal on all its ports. For decades, whole offices worked like this, and everybody could read along. Radio is still like that today.
? Open the window old1. Its icon is on the desktop.
? There: `sudo tcpdump -n -i eth0 -c 5 port 80`
? The packets go from 10.20.5.12 to port 80 of **10.20.5.13**, the server with the stock list.
! [old1] sudo tcpdump -n -i eth0 -c 5 port 80
~ ans 10.20.5.12: That is the computer that asks. The server is the side with port 80.
~ ans 10.20.5.11: That is old1 itself, the one who listens.
# The mirror port
## mirror > A mirror port on the switch
You are not allowed to touch Paige's computer, and you do not have to. The switch can give you a copy of everything that passes her port. She notices nothing, which is exactly why you need the letter.
? The window is sw1. Type `enable`, then `configure terminal`.
? The source is the port that you want to hear, the destination is the port where the sensor hangs.
? `monitor session 1 source interface Gi0/2`, then `monitor session 1 destination interface Gi0/8`
! [sw1] enable
! [sw1] configure terminal
! [sw1] monitor session 1 source interface Gi0/2
! [sw1] monitor session 1 destination interface Gi0/8
! [sw1] end
! [sw1] show monitor session 1
~ cmd /^monitor session 1 source interface \S*0\/8/: Gi0/8 is the sensor. The source is Paige's port, Gi0/2.
~ cmd /^monitor session 1 source interface \S*0\/[13-7]\s*$/: That is another port. Paige's computer hangs on Gi0/2. `no monitor session 1` starts again.
~ if typed(/^monitor session 1 source/) && !typed(/^monitor session 1 destination/): The source is set. Now the destination: `monitor session 1 destination interface Gi0/8`
## sensor > Places where you hear more
The sensor has a card that only listens. It has no IP address, so nobody can attack it over this cable, and it never says a word itself.
? The window is sensor. The card is eth1.
? `sudo tcpdump -n -i eth1 -c 6 host 10.20.4.42`
? Paige's computer asks every 12 seconds. Wait a moment.
! [sensor] sudo tcpdump -n -i eth1 -c 6 host 10.20.4.42
~ cmd /tcpdump .*eth0/: eth0 is the card for logging in. The copies arrive at eth1.
~ cmd /^tcpdump/: Only the administrator may listen. Put `sudo` in front.
## page > Places where you hear more
The intranet speaks HTTP without encryption, so the sensor can read every word. Remember this moment when somebody asks whether an internal website needs TLS.
? Look at the output of the last command, at the end of the lines.
? One line ends with `HTTP: GET` and the page.
? It is **/rota**, the plan for the shifts.
! [sensor] sudo tcpdump -n -i eth1 -c 6 host 10.20.4.42
~ ans rota: Write it with the slash, as in the request.
~ ans web01: That is the server. Which page is asked for there?
# At the edge
## uplink > The place decides what you see
Every packet to the internet must pass the router. So one port of the switch is enough to see the outside traffic of the whole office. A new source is added to the old one, so clear the session first.
? The Network Lab shows it: the router r1 hangs on Gi0/1.
? In configuration mode: `no monitor session 1`
? `monitor session 1 source interface Gi0/1`, then the destination Gi0/8 again.
! [sw1] enable
! [sw1] configure terminal
! [sw1] no monitor session 1
! [sw1] monitor session 1 source interface Gi0/1
! [sw1] monitor session 1 destination interface Gi0/8
! [sw1] end
~ if devLike(sw1, /"mirror":\{"from":\["p2","p1"\]/): Now both ports are mirrored. Remove the session with `no monitor session 1`, and set only Gi0/1.
~ if typed(/^no monitor session 1/) && !devLike(sw1, /"mirror":/): The session is empty. Now source Gi0/1 and destination Gi0/8.
## tap > Places where you hear more
A tap needs no switch and no setting. It sits in the cable, and its third plug gives a copy of everything. Companies install them at the few places that matter most.
? Open the Network Lab, and choose the tool Cable.
? Click sensor, then tap1. On the sensor, the free card is eth2.
? If the program asks for a port of the tap, take any that is free.
~ if cable(sensor, sw1) && lab.tab: The card eth2 of the sensor is still free. Connect it to tap1.
## nat > The place decides what you see
Martin's computer loads the tides from a website. Inside, his address is in the packets. The tap hangs behind the router, and there his address is gone.
? The window is sensor, the card is eth2.
? `sudo tcpdump -n -i eth2 -c 6 host 203.0.113.20`
? The other side of the conversation is **192.0.2.2**, the public address of the router. All computers of the office look the same from here.
! [sensor] sudo tcpdump -n -i eth2 -c 6 host 203.0.113.20
~ ans 10.20.4.43: That is Martin's address inside, on eth1. Listen on eth2, behind the router.
~ ans 203.0.113.20: That is the website. Which address stands on the other side of the arrow?
~ ans 192.0.2.1: That is the router of the provider. Look at the packets with 203.0.113.20.
## tidy > A mirror port on the switch
A mirror port that nobody needs any more is an open door. Whoever plugs a laptop into it reads the traffic of the whole office. So the last step of every recording is to clean up.
? The window is sw1, in configuration mode.
? `no monitor session 1`
? `show monitor` says then: No SPAN configuration is present in the system.
! [sw1] enable
! [sw1] configure terminal
! [sw1] no monitor session 1
! [sw1] end
! [sw1] show monitor
~ cmd /^show monitor/: This shows the session. To remove it: `configure terminal`, then `no monitor session 1`.
