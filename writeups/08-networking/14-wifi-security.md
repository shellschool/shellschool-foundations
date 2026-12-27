# Wi-Fi security

Radio does not stop at the fence. Look at what is in the air around Harbourline, replace weak protection, keep guests apart, and find an access point that nobody has bought.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/08-networking/14-wifi-security) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What is in the air

### 1. List all wireless networks around you. Which one still uses WEP?

Before you change anything, look around. Every access point announces itself about ten times per second, with its name, channel and security. Your laptop only has to listen. This is allowed, and every phone does it.

- The tool for this on Linux desktops is `nmcli`, with `dev wifi list`.
- Look at the last column, SECURITY.

**Answer:** `HL-Scanner`

### 2. One network hides its name, and is in the list all the same. On which channel?

Somebody has hidden the name of a network "for security". You can see how much that helps: everything else is still there. Only the name is missing, until the next device connects and says it aloud.

- Where the name should be, there are two dashes.
- Read the column CHAN in this line.

**Answer:** `6`

### 3. `Harbourline-Staff` appears twice. Compare with `~/wifi-inventory.txt`: which BSSID is not ours?

One name, two radios. That can be normal, when a company has several access points. So compare the BSSID with your own list. The name can be chosen freely. The list says what is really yours.

- `cat ~/wifi-inventory.txt`
- The one at Harbourline-Staff in the list ends with 01:01. What does the other line in `nmcli` say?

**Answer:** `02:c0:ca:77:10:0e`

### 4. Where is it? In the Wi-Fi Analyser, measure at the place of each device. Where is this BSSID strongest?

Where does it stand? You find a transmitter by walking around: the closer you are, the stronger the signal. Here you can measure at the place of every device, without walking. Closer to 0 is stronger.

- In the Wi-Fi Analyser, there is a list at the top left: "at lap1".
- Go through all devices, and look at the line with 02:c0:ca:77:10:0e.

**Answer:** `lap3`

## The staff network

### 5. Open `ap1` in the Network Lab. Give `Harbourline-Staff` a password of at least 16 characters

`harbour1` is a word and a digit. A recording of one connection is enough to find it at home, within seconds. And the stranger already uses it! Take four words that have nothing to do with each other or with the harbour.

- For example `violet-tractor-seven-moons`

### 6. Change its security to WPA2/WPA3, or to WPA3 alone

With WPA3, a recording is worthless, because every guess needs a new conversation with the access point. Some devices in the office are older, so choose the mixture that accepts both.

- In the Network Lab, click ap1, Harbourline-Staff, **Security: WPA2/WPA3**.

### 7. Switch off WPS for it

The PIN of WPS can be found with about 11,000 attempts. Then the best password does not help, because the access point hands it out by itself.

- Network Lab, ap1, Harbourline-Staff: **WPS off**

### 8. Connect your laptop to `Harbourline-Staff` with the new password, and get the page of `web01`

Since the change, all devices need the new password. Begin with your own laptop. If it connects to the BSSID that ends with 01:01 and the intranet opens, everything is right.

- `nmcli dev wifi connect Harbourline-Staff password violet-tractor-seven-moons`, with the password that you have chosen.

### 9. Martin is still connected to the stranger. Connect `lap3` with the new password

For Martin "nothing has changed", and exactly that is suspicious. His laptop knows the old password, and only the stranger still accepts it. That is why he is connected and the intranet does not open. Everything that he types there, somebody could read.

- On lap3: `nmcli dev wifi connect Harbourline-Staff password violet-tractor-seven-moons`

## The warehouse

### 10. Get rid of WEP: `HL-Scanner` on `ap2` gets WPA2 and a new password of at least 12 characters

WEP has been broken since 2001. It does not matter how good the password is. The hand scanners were the reason to keep it, but the new ones can do WPA2. So this door can be closed at last.

- For example `copper-lantern-42-owls`, then press Enter.

## Guests

### 11. Now the guests. Can the laptop of a guest, `lap2`, reach the intranet at `10.20.4.20`? Ping it

The guest network is open, so everybody in the car park can be in it. Find out what such a visitor can reach. Take the laptop of a guest, and try the intranet.

```
[lap2] ping -c 1 10.20.4.20
```

### 12. Send the guests into VLAN 30: they keep the internet, and lose the office

The way for guests is already there: VLAN 30 is on the switch, and the router lets it only into the internet. The access point only has to put the guest network into it. The guests are then disconnected for a moment, and get a new address.

- Type **30**, and press Enter.
- Then try the ping from lap2 again.

### 13. Two guests do not have to see each other. Switch on client isolation for `Harbourline-Guest`

Guests do not know each other. If the laptop of one is infected, it should not reach the phone of the next. The access point can stop this: it does not pass such frames on.

- Network Lab, ap1, Harbourline-Guest: **tick Client isolation**

### 14. Encrypt the guest network without a password: choose OWE, also called Enhanced Open

Guests should not need a password, but nobody should be able to listen to them either. OWE does both: every device agrees on its own key with the access point. Old devices that do not know it need an open network beside it.

- Network Lab, ap1, Harbourline-Guest: **Security: OWE**
