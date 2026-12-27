# What is in the air
## scan > From WEP to WPA3
Before you change anything, look around. Every access point announces itself about ten times per second, with its name, channel and security. Your laptop only has to listen. This is allowed, and every phone does it.
? The tool for this on Linux desktops is `nmcli`, with `dev wifi list`.
? Look at the last column, SECURITY.
? `nmcli dev wifi list` shows WEP in the line of **HL-Scanner**.
! nmcli dev wifi list
~ ans Harbourline-Guest: Its security is `--`, so it is open. That is another problem. Look for the word WEP.
## hidden > What does not help
Somebody has hidden the name of a network "for security". You can see how much that helps: everything else is still there. Only the name is missing, until the next device connects and says it aloud.
? Where the name should be, there are two dashes.
? Read the column CHAN in this line.
? The line with 00:1B:21:A0:02:02 has `--` as its SSID and channel **6**.
~ ans 1: That is the channel of the networks of ap1. Look for the line without a name.
~ ans 11: That is one of the two lines with Harbourline-Staff. Look for the line without a name.
## twice > The evil twin
One name, two radios. That can be normal, when a company has several access points. So compare the BSSID with your own list. The name can be chosen freely. The list says what is really yours.
? `cat ~/wifi-inventory.txt`
? The one at Harbourline-Staff in the list ends with 01:01. What does the other line in `nmcli` say?
? **02:c0:ca:77:10:0e** on channel 11. Nobody at Harbourline has bought this device.
! cat ~/wifi-inventory.txt
~ ans 00:1b:21:a0:01:01: That one is in the inventory. Take the other.
~ ans 00:1b:21:a0:02:02: That is our own hidden network, it is in the inventory. Look for the second Harbourline-Staff.
## near > The evil twin
Where does it stand? You find a transmitter by walking around: the closer you are, the stronger the signal. Here you can measure at the place of every device, without walking. Closer to 0 is stronger.
? In the Wi-Fi Analyser, there is a list at the top left: "at lap1".
? Go through all devices, and look at the line with 02:c0:ca:77:10:0e.
? It is strongest at **lap3**, the laptop of Marcus in the yard. So it stands near the fence.
~ ans lap1: There it is weakest. Choose another place at the top left.
~ ans phone1: Better than at lap1, but there is a place where it is stronger.
# The staff network
## pass > Why WPA2 needs a long password
`harbour1` is a word and a digit. A recording of one connection is enough to find it at home, within seconds. And the stranger already uses it! Take four words that have nothing to do with each other or with the harbour.
? In the Network Lab, click `ap1`. On the right are its two networks.
? Type the new password into the field Password of Harbourline-Staff, and press Enter.
? For example `violet-tractor-seven-moons`
~ if passlen(ap1, Harbourline-Staff, 9) && !passlen(ap1, Harbourline-Staff, 16): Better, but still short. At least 16 characters.
~ if passlen(ap1, Harbourline-Staff, 16) && devLike(ap1, /"pass":"[^"]*(harbou?r|ship|dock|port|anchor|crane)/i): Long enough, but it has a word about the harbour. That is what somebody would try first.
## wpa3 > From WEP to WPA3
With WPA3, a recording is worthless, because every guess needs a new conversation with the access point. Some devices in the office are older, so choose the mixture that accepts both.
? The field Security, in the same place as the password.
? Choose WPA2/WPA3.
? In the Network Lab, click ap1, Harbourline-Staff, **Security: WPA2/WPA3**.
~ if ssid(ap1, Harbourline-Staff, sec, open, owe, wep, wpa): That is weaker than before! Choose WPA2/WPA3.
## wps > WPS
The PIN of WPS can be found with about 11,000 attempts. Then the best password does not help, because the access point hands it out by itself.
? It is a box with a tick, below the password.
? Take the tick away at "WPS (push button and PIN)".
? Network Lab, ap1, Harbourline-Staff: **WPS off**
## join > Why WPA2 needs a long password
Since the change, all devices need the new password. Begin with your own laptop. If it connects to the BSSID that ends with 01:01 and the intranet opens, everything is right.
? `nmcli dev wifi connect` with the name of the network, the word `password`, and the password.
? Then `curl http://web01/`
? `nmcli dev wifi connect Harbourline-Staff password violet-tractor-seven-moons`, with the password that you have chosen.
~ if wifi(lap1, Harbourline-Staff, van): You are connected to the stranger! It still has the old password. Use the new one.
~ if wifi(lap1, Harbourline-Guest): That is the guest network. Connect to Harbourline-Staff.
~ if wifi(lap1, Harbourline-Staff, ap1): Connected. Now `curl http://web01/`.
## marcus > The evil twin
For Marcus "nothing has changed", and exactly that is suspicious. His laptop knows the old password, and only the stranger still accepts it. That is why he is connected and the intranet does not open. Everything that he types there, somebody could read.
? In the window of `lap3`, look first: `iw dev wlan0 link`. Which BSSID is it?
? Now the same command as on your own laptop, with the new password.
? On lap3: `nmcli dev wifi connect Harbourline-Staff password violet-tractor-seven-moons`
~ if wifi(lap3, Harbourline-Staff, van) && passlen(ap1, Harbourline-Staff, 16): lap3 is still on 02:c0:ca:77:10:0e. Give it the new password.
~ if nowifi(lap3): lap3 has no connection at the moment. Check the password: capital and small letters count.
# The warehouse
## wep > From WEP to WPA3
WEP has been broken since 2001. It does not matter how good the password is. The hand scanners were the reason to keep it, but the new ones can do WPA2. So this door can be closed at last.
? In the Network Lab, click `ap2`.
? At HL-Scanner, first choose Security WPA2, then type a new password with at least 12 characters.
? For example `copper-lantern-42-owls`, then press Enter.
~ if ssid(ap2, HL-Scanner, sec, wpa2, wpa3, wpa2/wpa3) && !passlen(ap2, HL-Scanner, 12): WPA2 is on, but the password is still the old, short one. At least 12 characters.
~ if ssid(ap2, HL-Scanner, sec, wpa): WPA with TKIP is outdated, too. Choose WPA2 or better.
# Guests
## see > Guests
The guest network is open, so everybody in the car park can be in it. Find out what such a visitor can reach. Take the laptop of a guest, and try the intranet.
? The window `lap2` is the laptop of a guest.
? On lap2: `ping -c 1 10.20.4.20`
? It answers. So a stranger without a password is in the middle of the office.
! [lap2] ping -c 1 10.20.4.20
~ if pinged(lap1, web01): That was your own laptop. Take the window of lap2.
## vlan > Guests
The way for guests is already there: VLAN 30 is on the switch, and the router lets it only into the internet. The access point only has to put the guest network into it. The guests are then disconnected for a moment, and get a new address.
? In the Network Lab, click `ap1`, and look at Harbourline-Guest.
? The field is called VLAN. Now it says 1.
? Type **30**, and press Enter. Then try the ping from lap2 again.
~ if ssid(ap1, Harbourline-Staff, vlan, 30): You have moved the staff! Set Harbourline-Staff back to VLAN 1, and Harbourline-Guest to 30.
~ if ssid(ap1, Harbourline-Guest, vlan, 30) && !reach(lap2, 198.51.100.10): One moment, the guests are asking for a new address.
## isolate > Guests
Guests do not know each other. If the laptop of one is infected, it should not reach the phone of the next. The access point can stop this: it simply does not pass such frames on.
? It is a box with a tick, at Harbourline-Guest of ap1.
? It is called "Client isolation".
? Network Lab, ap1, Harbourline-Guest: **tick Client isolation**
~ if ssid(ap1, Harbourline-Staff, isolate): That was the network of the staff. They may see each other. The guests are the second network.
## owe > Guests
Guests should not need a password, but nobody should be able to listen to them either. OWE does both: every device agrees on its own key with the access point. Old devices that do not know it need an open network beside it.
? The field Security of Harbourline-Guest.
? It is the last entry in the list.
? Network Lab, ap1, Harbourline-Guest: **Security: OWE**
~ if ssid(ap1, Harbourline-Guest, sec, wpa2, wpa3, wpa2/wpa3): Then guests need a password that you have to tell everybody. The task is OWE.
