# Forty seconds of air: Wi-Fi frames

## What you'll learn
- What monitor mode is, and what you may record with it
- The three kinds of frames, and how a device joins a network
- To find a false access point and forged goodbye frames
- What WPA2, WPA3 and protected management frames do

> Radio does not stop at your wall. With monitor mode you also receive the frames of neighbours and passers-by. Record only in your own network, with a written order, and only as much as you need. In many countries, reading the content of others is a crime. Sending false frames is forbidden as well, because it disturbs others.

## Monitor mode
On a cable you see Ethernet frames. Your Wi-Fi card normally pretends to be a cable, too: it takes off the radio part and shows only your own data. In **monitor mode** it passes on everything that it hears on **one channel**, as it is.

Before each frame, the sensor writes a small note, the **radiotap header**: channel, speed and **signal strength**. The signal is given in dBm. It is always negative, and closer to zero is stronger:

| dBm | Means |
|---|---|
| -40 | Very near |
| -60 | Good |
| -75 | Weak, far away or behind walls |

A sender can forge his address, but not how strong he arrives at your sensor.

## Three kinds of frames
| Kind | Examples | Filter `wlan.fc.type_subtype ==` |
|---|---|---|
| **Management** | Beacon, probe request and response, authentication, association, deauthentication | 8, 4, 5, 11, 0, 12 |
| **Control** | Acknowledgement | 29 |
| **Data** | The content, usually encrypted | 40 (QoS Data) |

Some terms: the **SSID** is the name of the network. The **BSSID** is the MAC address of one access point for one network. A large building has one SSID and many BSSIDs.

A name may contain any bytes, not only letters. So tshark 4.2 prints it as **hexadecimal text** with `-e wlan.ssid`, and an empty one as `<MISSING>`. `xxd -r -p` turns one value back into letters:
```
echo 436166652d416e63686f72 | xxd -r -p        Cafe-Anchor
```
The column Info, `-e _ws.col.Info`, always shows the letters, and in a filter you write them, too: `wlan.ssid == "Cafe-Anchor"`.

## Who is calling?
**Beacon**: about ten times per second, an access point calls "I am here", with its name, channel and security. The line **Privacy** says whether encryption is needed. The part **RSN Information** says how: `PSK` is a shared password (WPA2), `SAE` is WPA3.

A **hidden** network sends its beacon with an empty name. That does not make it safe.

**Probe request**: devices ask, too: "Is anybody here?" Some old ones even call the names of networks that they know. So a stranger can hear in which hotel you have been. Modern phones ask without names, and use random MAC addresses. Delete networks from the list that you no longer need.

## The way into a network
1. Authentication, two frames. In WPA2 only a formality
2. Association: "I would like to join", "yes"
3. The **four-way handshake** (EAPOL): both sides prove that they know the password, without saying it, and agree on fresh keys
4. From now on, data is encrypted. The flag is `wlan.fc.protected`

In an **open** network, steps 3 and 4 are missing. Everything without its own encryption, such as HTTP or DNS, can be read by everybody nearby.

## False access points and false goodbyes
**Evil twin.** Somebody sets up an access point with the same name, often stronger. Devices that know the name may connect by themselves. Signs: a BSSID that is not on your list, other security settings, an unusual signal, or a beginning in the middle of the day.

**Deauthentication.** The subtype 12 (deauthentication) means "you are logged off". In WPA2 without protection, nobody checks who has sent it. So anybody can throw others off the network. Why? To disturb. Or to make devices look for a new access point, where the evil twin is waiting. Or to record a new four-way handshake, and to guess the password at home.

Signs: dozens of these frames in a few seconds, in both directions, with the wrong signal strength and numbers (SN) that do not fit the sequence of the real access point.

## What helps
- **Protected management frames** (802.11w, MFP). In the beacon: `mfpr` means required, `mfpc` means possible. WPA3 requires them
- **WPA3**, or at least a long password for WPA2. In companies better a login for each person (802.1X), where the device also checks the network
- A **list of your BSSIDs**, and a system that reports unknown ones with your name
- For users: no automatic connection to open networks, and a VPN or HTTPS everywhere

## Walkthrough
1. Choose the first frame, open **802.11 radio information**
2. Wireless > WLAN Traffic. Or filter the beacons and compare the column Source
3. Filter `wlan.fc.type_subtype == 8`, look for a beacon with `SSID=Wildcard`
4. Filter `wlan.ssid == "Harbourline-Staff" && wlan.fc.type_subtype == 8`, compare with the README
5. In a beacon of the false one: Fixed parameters, Capabilities Information, Privacy
6. Filter `wlan.fc.type_subtype == 4`, read the names
7. Filter `eapol`
8. Filter `http`, open the Hypertext Transfer Protocol
9. Filter `wlan.fc.type_subtype == 12`
10. In such a frame: 802.11 radio information, Signal strength
11. Filter `wlan.rsn.capabilities.mfpr == 1`
12. View > Coloring Rules, the button with the plus, a name, the filter, OK
13. Filter, then File > Export Specified Packets

## Further reading
- [NIST SP 800-153: Guidelines for Securing Wireless Local Area Networks](https://csrc.nist.gov/pubs/sp/800/153/final)
- [Wi-Fi Alliance: Security, WPA3 and protected management frames](https://www.wi-fi.org/discover-wi-fi/security)
- [MITRE ATT&CK: Evil Twin (T1557.004)](https://attack.mitre.org/techniques/T1557/004/)
