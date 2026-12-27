# Who is calling
## channel > Monitor mode
This recording looks different from all others: no IP addresses, but radio data and MAC addresses. The sensor hears one channel at a time, so this is only a part of the air.
? Choose the first line, and look at the details below.
? Open **802.11 radio information**. There stand channel, speed and signal strength.
? Channel **6**
! tshark -r /srv/captures/air.pcap -c 1 -T fields -e wlan_radio.channel -e wlan_radio.signal_dbm
~ ans 2437: That is the frequency in MHz. The channel stands beside it.
## beacon > Who is calling?
More than half of all frames are beacons. Each access point says "I am here" ten times per second, all day long.
? Menu Wireless > **WLAN Traffic** has one line for each access point.
? Or filter `wlan.fc.type_subtype == 8`, and compare the source addresses.
? In the shell the names appear as hexadecimal text. `xxd -r -p` turns one back into letters.
? **5**. Two of them belong to the same device in the canteen.
! tshark -r /srv/captures/air.pcap -Y 'wlan.fc.type_subtype == 8' -T fields -e wlan.bssid -e wlan.ssid | sort | uniq -c
! echo 436166652d416e63686f72 | xxd -r -p
~ ans 4: Is one without a name among them? And the same name can be called by two.
~ ans 3: These are the names that you can see. Count the BSS Ids.
## hidden > Who is calling?
Somebody nearby thinks that a network without a name is a secret. Everybody sees it, only the name is missing, and that is called out by its own devices.
? In the column Info of the beacons: `SSID=Wildcard (Broadcast)`.
? The BSS Id stands in the details, in the part IEEE 802.11 Beacon frame.
? **b0:39:56:81:0c:44**
! tshark -r /srv/captures/air.pcap -Y 'wlan.fc.type_subtype == 8' -T fields -e wlan.bssid -e wlan.ssid | sort -u | grep MISSING
~ ans ff:ff:ff:ff:ff:ff: That is the destination, everybody. Look at the BSS Id.
## twin > False access points and false goodbyes
A name can be chosen by anybody. The address of the access point is the better sign, if you have a list of your own ones.
? `wlan.fc.type_subtype == 8 && wlan.ssid == "Harbourline-Staff"`
? Compare the source with the README. The second one begins to call only after 14 seconds. The column Source shows the maker instead of the first half. The whole address stands in the details, in the line BSS Id.
? **00:c0:ca:9b:12:7e**
! tshark -r /srv/captures/air.pcap -Y 'wlan.fc.type_subtype == 8 && wlan.ssid == "Harbourline-Staff"' -T fields -e wlan.bssid | sort | uniq -c
~ ans f0:9f:c2:10:04:06: That is the real one, it stands in the README. Which is the other?
~ ans f2:9f:c2:10:04:06: That is our guest network. Look at those with the name Harbourline-Staff.
## open > False access points and false goodbyes
The false one is louder than the real one: -39 instead of -48. And it makes it easy for everybody: no password needed.
? Choose one of its beacons. Open **IEEE 802.11 Wireless Management**, Fixed parameters, Capabilities Information.
? The line Privacy: not required. As a field: **false**
! tshark -r /srv/captures/air.pcap -Y 'wlan.fc.type_subtype == 8 && wlan.ssid == "Harbourline-Staff"' -T fields -e wlan.bssid -e wlan.fixed.capabilities.privacy -e wlan_radio.signal_dbm | sort | uniq -c
~ ans true: That is the real one. Choose a beacon of 00:c0:ca:9b:12:7e.
# Who joins
## probe > Who is calling?
This laptop tells everybody nearby where it has been. An attacker only has to offer a network with such a name, and it connects by itself.
? Filter `wlan.fc.type_subtype == 4`, and read the names in the column Info.
? It asks three times each round: once without a name, once for an airport, once for a hotel.
? **Hotel-Lighthouse-Oban**
! tshark -r /srv/captures/air.pcap -Y 'wlan.fc.type_subtype == 4' -T fields -e _ws.col.Info | grep -o 'SSID=.*' | sort | uniq -c
~ ans leith airport free: That is the airport. There is one name more.
## join > The way into a network
In these messages the password never appears. But they contain numbers that were calculated with it. Whoever records them can test guesses at home.
? Filter `eapol`. In the column Info stands which message it is.
? Lily's laptop joins twice in the recording, so the messages appear twice.
? **4** messages for each join
! tshark -r /srv/captures/air.pcap -Y eapol
~ ans 8: That is right for the whole recording. She joined twice.
## guest > The way into a network
This is what "open" means. The visitor only wanted to see the menu. The same would be true for a login page without HTTPS.
? Filter `http`, and choose the line with GET.
? Open Hypertext Transfer Protocol, and look at the line Host.
? **menu.galley-canteen.example**
! tshark -r /srv/captures/air.pcap -Y http -O http | grep -E 'Host|GET|soup'
~ ans 192.0.2.66: That is the address. Look for the name in the line Host.
# Who disturbs
## deauth > False access points and false goodbyes
A real access point says goodbye once, perhaps twice. Here it rains, for almost three seconds. Until then Lily's laptop has given up.
? Filter `wlan.fc.type_subtype == 12`.
? The status line shows the number.
? **64**
! tshark -r /srv/captures/air.pcap -Y 'wlan.fc.type_subtype == 12' | head -4
~ ans 32: These go in one direction. Count both.
## signal > Monitor mode
Names and addresses can be forged. But the strength with which a sender arrives depends on where he stands. Here somebody stands further away than our access point.
? Choose one of these frames, and open 802.11 radio information.
? Compare with a beacon of f0:9f:c2:10:04:06: -48 dBm.
? **-71** dBm, for the frames in both directions. One sender plays both roles.
! tshark -r /srv/captures/air.pcap -Y 'wlan.fc.type_subtype == 12' -T fields -e wlan.ta -e wlan_radio.signal_dbm | sort | uniq -c
~ ans -48: That is the real access point. Choose a frame of the type 12.
~ ans -39: That is the false access point. Choose a frame of the type 12.
## mfp > What helps
Our network does not demand protection, and so it has none. A neighbour has done it better, with WPA3.
? Filter `wlan.rsn.capabilities.mfpr == 1`.
? **Cafe-Anchor**. Our access point can do it, too. Somebody only has to switch it on.
! tshark -r /srv/captures/air.pcap -Y 'wlan.rsn.capabilities.mfpr == 1' -T fields -e wlan.ssid | sort -u | xxd -r -p
~ ans harbourline-staff: There the bit is not set. Try the filter from the task.
## rule > False access points and false goodbyes
Goodbye frames already have a colour in this viewer. Give one to the false access point as well, and it jumps out of thousands of beacons.
? Menu View > **Coloring Rules**, then the button with the plus.
? Give it a name, and type the filter `wlan.bssid == 00:c0:ca:9b:12:7e`. Then OK.
~ if pk.filter ~ /00:c0:ca:9b:12:7e/ && !pk.rule: The filter line shows only these frames. A colour rule is made in View > Coloring Rules.
## save > What helps
Only 64 frames of 2163, and no content of anybody. That is the smallest file that proves what happened.
? Filter `wlan.fc.type_subtype == 12`, then File > Export Specified Packets, Displayed.
? Or `tshark -r /srv/captures/air.pcap -Y 'wlan.fc.type_subtype == 12' -w ~/deauth.pcapng`
! tshark -r /srv/captures/air.pcap -Y 'wlan.fc.type_subtype == 12' -w /home/learner/deauth.pcapng
~ if pcapLike(/home/learner/deauth.pcapng) && !dfall(/home/learner/deauth.pcapng, wlan.fc.type_subtype == 12): Other frames are in your file, too. Export only the displayed ones.
