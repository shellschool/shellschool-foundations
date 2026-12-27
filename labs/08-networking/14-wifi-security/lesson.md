# Wi-Fi security

## What you'll learn
- What WEP, WPA2, WPA3, OWE and WPS are, and which ones you may use
- Why the length of a password decides
- What does not help: hidden names and lists of MAC addresses
- How to keep guests away from the office, and from each other
- How to recognise a false access point

## The cable that everybody can touch
To reach a cable, somebody has to come into the building. Radio goes through walls and over the fence. Everybody nearby can **listen**, **send**, and pretend to be somebody else. So a wireless network needs protection that a cable does not have. The three questions are:

1. Who may come in? (**authentication**)
2. Who can read along? (**encryption**)
3. Is this really our access point?

### Words that you need
| Word | Means |
|---|---|
| **SSID** | The name of a network. Anybody can choose any name |
| **BSSID** | The MAC address of the radio that sends this name. One access point can have several |
| **Beacon** | A short message, about ten times per second: here I am, this is my name and my security |
| **Client** | A device that is connected to an access point |

```
$ nmcli dev wifi list
IN-USE  BSSID              SSID               MODE   CHAN  RATE        SIGNAL  BARS  SECURITY
*       00:1B:21:A0:01:01  Harbourline-Staff  Infra  1     130 Mbit/s  78      ▂▄▆_  WPA2
        00:1B:21:A0:02:02  --                 Infra  6     130 Mbit/s  62      ▂▄▆_  WPA2
```

## From WEP to WPA3
| Name | Year | Today |
|---|---|---|
| **Open** | | Nobody needs a password, and nothing is encrypted by the Wi-Fi |
| **WEP** | 1997 | Broken since 2001. Falls within minutes, whatever the password is. Never use it |
| **WPA** (TKIP) | 2003 | A quick repair for old devices. Outdated |
| **WPA2** (AES-CCMP) | 2004 | Good, if the password is long |
| **WPA3** | 2018 | The best choice. A recording cannot be attacked at home any more |
| **WPA2/WPA3** | | Both together, while old devices are still around |
| **OWE** | 2018 | Open, but encrypted. Shown as Enhanced Open |

### Why WPA2 needs a long password
When a device connects, both sides prove that they know the password, without sending it. This exchange of four messages is called the **four-way handshake**. It is not secret. Whoever records it can go home and try passwords until one fits. No access point notices, and nobody can slow it down. This is an **offline attack**.

A graphics card tries about a million WPA2 passwords per second. Lists of common words, with a number at the end, are finished within seconds. `harbour1` has eight characters, a word and a number. It does not survive the first minute.

| Password | Time for a million guesses per second |
|---|---|
| A word and a digit | Seconds, from a list |
| 8 random small letters | About 2 days |
| 12 random small letters | About 3,000 years |
| Four random words | Far longer than anybody wants to wait |

So take **16 characters or more**, for example four words that have nothing to do with each other or with your company. WPA2 allows 8 to 63.

**WPA3** uses another exchange, called SAE. Every guess needs a new conversation with the access point. A recording is worthless. WPA3 also demands protection against false "please disconnect" messages (protected management frames).

### WPS
WPS was meant to make things easy: press a button, or type a PIN of 8 digits. In 2011 it was found that the PIN can be checked in two halves. That leaves about 11,000 attempts instead of 100 million. Switch it off.

### A company with many people
With one shared password (**WPA2/WPA3-Personal**), everybody knows the same secret. When a laptop is stolen or somebody leaves, all devices need a new one. **WPA2/WPA3-Enterprise** gives everybody an own account or a certificate. A server, called RADIUS, checks it. That is the right choice for companies. This lab uses Personal.

## What does not help
- **Hiding the name.** The network still sends beacons, only without a name. When a device connects, it says the name aloud. In addition, your laptops then ask for this name everywhere they go.
- **Lists of allowed MAC addresses.** Every frame shows the address of its sender. An attacker listens, and takes one of them.
- **Less transmitting power.** A good antenna hears you from much further away than your phone does.

These things cost work and give a false feeling of safety. A good password and WPA3 are worth more.

## Guests
Guests want the internet, and nothing else. So give them a network of their own:

1. **An own VLAN.** The access point puts each network into a VLAN. A trunk carries them to the switch, and the router lets the guests only out. You know this from the last lab.
2. **Client isolation.** The access point does not pass frames from one guest to another. So the laptop of one guest cannot attack the phone of the next.
3. **OWE**, if the devices support it. Everybody can come in without a password, but nobody can listen to the others. It does not prove who the access point is.

When the VLAN of a network changes, its clients lose the connection for a moment, connect again, and get a new address by DHCP.

## The evil twin
Your laptop connects to names, not to places. If somebody puts up an access point with the same name, the same security and the same password, it is a network like any other, and the strongest signal wins. This is called an **evil twin**. The attacker is then the man in the middle: he sees all traffic that is not encrypted, and he can show false sign-in pages.

If the company password is known or easy to guess, the twin can even use it. After a change of the password, it is easy to see who still hangs on the twin: the devices for which "nothing has changed".

What you can do:

| | |
|---|---|
| **Keep a list** | Which BSSID belongs to which access point, on which channel, and where |
| **Look regularly** | Walk around and compare. Many company access points do this by themselves (wireless intrusion detection) |
| **Find it** | The signal gets stronger the closer you come. In dBm, closer to 0 is stronger |
| **Make it worthless** | WPA3 or Enterprise with checked certificates, HTTPS everywhere, a VPN for people on the road |

Do not switch off or disturb a foreign device yourself, even if it looks malicious. Jamming radio is forbidden in most countries, and the box may belong to a neighbour. Write down what you see, and talk to the people who are responsible for security.

An access point that an employee has brought from home and plugged in is called a **rogue access point**. He means no harm, but he opens a door that nobody watches.

## On the road
In a cafe, an airport or a hotel you do not know who runs the network.

- Use pages with HTTPS, and never click a certificate warning away.
- Use the VPN of your company.
- Let your devices forget open networks that you no longer need. Otherwise they connect to every network with this name.

## What you may do
Reading the list of networks is harmless, every phone does it. But recording the traffic of others, or guessing passwords, is a crime without written permission from the owner. That also counts if the neighbour still uses WEP.

## In this lab
Access points are set up in the Network Lab: click the device, and look at the settings on the right. In real life you would open the web page of the access point, or the controller of your company. There you find the same settings with similar names.

## Walkthrough
1. `nmcli dev wifi list`: HL-Scanner has WEP
2. The line with `--` as its name: channel 6
3. `cat ~/wifi-inventory.txt`: 02:c0:ca:77:10:0e is not on the list
4. Wi-Fi Analyser, choose the devices one after the other: strongest at lap3
5. Network Lab, click ap1, Password of Harbourline-Staff: for example `violet-tractor-seven-moons`
6. Security: WPA2/WPA3
7. Take away the tick at WPS
8. `nmcli dev wifi connect Harbourline-Staff password violet-tractor-seven-moons`, then `curl http://web01/`
9. On lap3: the same `nmcli` command
10. Click ap2, HL-Scanner: Security WPA2, and a new password
11. On lap2: `ping -c 1 10.20.4.20`
12. ap1, Harbourline-Guest: VLAN 30
13. Tick Client isolation
14. Security: OWE

## Further reading
- [NIST SP 800-153, Guidelines for Securing Wireless Local Area Networks](https://csrc.nist.gov/pubs/sp/800/153/final)
- [Wi-Fi Alliance: Security](https://www.wi-fi.org/discover-wi-fi/security)
- [RFC 8110, Opportunistic Wireless Encryption](https://www.rfc-editor.org/rfc/rfc8110)
- [nmcli reference manual](https://networkmanager.dev/docs/api/latest/nmcli.html)
