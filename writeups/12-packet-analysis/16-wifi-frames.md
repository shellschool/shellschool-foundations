# Forty seconds of air: Wi-Fi frames

Lily is thrown off the Wi-Fi every day at lunch. The air in the canteen is full of frames that a normal recording never shows. Read who calls, who joins, who sends in plain text, and who shouts goodbye in a false name.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/12-packet-analysis/16-wifi-frames) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Who is calling

### 1. Choose the first frame. The sensor writes radio data before each frame. On which **channel** did it listen?

This recording looks different from all others: no IP addresses, but radio data and MAC addresses. The sensor hears one channel at a time, so this is only a part of the air.

- Choose the first line, and look at the details below.
- Open **802.11 radio information**. There stand channel, speed and signal strength.

**Answer:** `6`

### 2. Networks announce themselves with **beacons** (`wlan.fc.type_subtype == 8`). How many different access points (BSS Id) call here?

More than half of all frames are beacons. Each access point says "I am here" ten times per second, all day long.

- Menu Wireless > **WLAN Traffic** has one line for each access point.
- Or filter `wlan.fc.type_subtype == 8`, and compare the source addresses.
- In the shell the names appear as hexadecimal text. `xxd -r -p` turns one back into letters.

**Answer:** `5`

### 3. One of them sends no name, because it is "hidden". What is its BSS Id?

Somebody nearby thinks that a network without a name is a secret. Everybody sees it, only the name is missing, and that is called out by its own devices.

- In the column Info of the beacons: `SSID=Wildcard (Broadcast)`.
- The BSS Id stands in the details, in the part IEEE 802.11 Beacon frame.

**Answer:** `b0:39:56:81:0c:44`

### 4. Our staff network is called by **two** access points. One of them is not in the README. What is its BSS Id?

A name can be chosen by anybody. The address of the access point is the better sign, if you have a list of your own ones.

- `wlan.fc.type_subtype == 8 && wlan.ssid == "Harbourline-Staff"`
- Compare the source with the README. The second one begins to call only after 14 seconds. The column Source shows the maker instead of the first half. The whole address stands in the details, in the line BSS Id.

**Answer:** `00:c0:ca:9b:12:7e`

### 5. Compare the beacons of the two. The real one demands encryption. What does the false one say about **Privacy**: `true` or `false`?

The false one is louder than the real one: -39 instead of -48. And it makes it easy for everybody: no password needed.

- Choose one of its beacons. Open **IEEE 802.11 Wireless Management**, Fixed parameters, Capabilities Information.

**Answer:** `false`

## Who joins

### 6. An old laptop (00:21:6a:3c:90:17) calls for networks that it knows (`wlan.fc.type_subtype == 4`). In which **hotel** has its owner been?

This laptop tells everybody nearby where it has been. An attacker only has to offer a network with such a name, and it connects by itself.

- Filter `wlan.fc.type_subtype == 4`, and read the names in the column Info.
- It asks three times each round: once without a name, once for an airport, once for a hotel.

**Answer:** `hotel-lighthouse-oban`

### 7. Lily's laptop joins at 4.6 seconds. After the association, both sides prove that they know the password. Filter `eapol`. How many messages does this need **for each join**?

In these messages the password never appears. But they contain numbers that were calculated with it. Whoever records them can test guesses at home.

- Filter `eapol`. In the column Info stands which message it is.
- Lily's laptop joins twice in the recording, so the messages appear twice.

**Answer:** `4`

### 8. The guest network is open. Everybody in the canteen can read what is not encrypted by itself. Filter `http`. Which **host** does the visitor's phone ask?

This is what "open" means. The visitor only wanted to see the menu. The same would be true for a login page without HTTPS.

- Filter `http`, and choose the line with GET.
- Open Hypertext Transfer Protocol, and look at the line Host.

**Answer:** `menu.galley-canteen.example`

## Who disturbs

### 9. Now Lily's fault. `wlan.fc.type_subtype == 12` is **deauthentication**: "you are logged off". How many of these frames are there?

A real access point says goodbye once, perhaps twice. Here it rains, for almost three seconds. Until then Lily's laptop has given up.

- Filter `wlan.fc.type_subtype == 12`.
- The status line shows the number.

**Answer:** `64`

### 10. Half of them claim to come from our access point, which the sensor hears with -48 dBm. How strong are the deauthentication frames really?

Names and addresses can be forged. But the strength with which a sender arrives depends on where he stands. Here somebody stands further away than our access point.

- Choose one of these frames, and open 802.11 radio information.
- Compare with a beacon of f0:9f:c2:10:04:06: -48 dBm.

**Answer:** `-71`

### 11. With **protected management frames**, such false frames would have no effect. Which network here **requires** them (`wlan.rsn.capabilities.mfpr == 1`)?

Our network does not demand protection, and so it has none. A neighbour has done it better, with WPA3.

- Filter `wlan.rsn.capabilities.mfpr == 1`.

**Answer:** `cafe-anchor`

### 12. Next time you want to see the false access point at first sight. Open **View > Coloring Rules**, and add a rule with the filter `wlan.bssid == 00:c0:ca:9b:12:7e`

Goodbye frames already have a colour in this viewer. Give one to the false access point as well, and it jumps out of thousands of beacons.

- Give it a name, and type the filter `wlan.bssid == 00:c0:ca:9b:12:7e`.
- Then OK.

### 13. Save the evidence for Mary: only the deauthentication frames, as `/home/learner/deauth.pcapng`

Only 64 frames of 2163, and no content of anybody. That is the smallest file that proves what happened.

```
tshark -r /srv/captures/air.pcap -Y 'wlan.fc.type_subtype == 12' -w /home/learner/deauth.pcapng
```
