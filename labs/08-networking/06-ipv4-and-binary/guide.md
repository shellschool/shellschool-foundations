# Eight switches
## bits > Binary in five minutes
Your address is shown as 32 switches, in four groups of 8. The small number above each switch says how much it is worth. The first group shows 10, so the switches 8 and 2 are on. Now make 192 out of it.
? Click a bit to switch it on or off, and watch the large number above the group.
? 192 is 128 + 64. All other bits of the first group must be off.
? In the first group, switch on 128 and 64, and switch off 8 and 2.
~ if sub.flip && sub.ip ~ /^(128|64|202|200|194|138|74)\./: Good, you are on the way. You need 128 and 64, and nothing else.
~ if sub.ip ~ /\.192(\.|\/)/: That is another group. Change the first one.
## eight > Binary in five minutes
Now write down what you see: 1 for on, 0 for off, from left to right. The first number of many addresses at home is 192, so this pattern is worth knowing.
? Look at the first group of switches.
? The first two are on, and the other six are off.
? **11000000**
~ ans 00000011: That is 3. The largest place, 128, is on the left.
~ ans 1100000: That has only 7 digits. A byte always has 8.
## biggest > An address is a number
Switch all eight bits on, and you get the largest number that fits into one byte. No part of an IP address can be larger.
? Add the values of all switches.
? 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1
? **255**
~ ans 256: That is how many different numbers there are. The first one is 0, so the largest is one less.
## todec > Binary in five minutes
Practice makes it easy. The Bench asks as often as you like, and explains the way after each answer. Reading is the easier direction: add the places with a 1.
? Open the tab **Practice**. In the list you can choose "Binary to number".
? Write the values 128, 64, 32, 16, 8, 4, 2, 1 on paper, and put the digits below them.
? Choose "Binary to number", and answer until three were right. Wrong answers do no harm.
## tobin > Binary in five minutes
Now the other direction. Begin on the left: does 128 fit? Then write 1, and subtract. Go on with 64, and so on.
? Choose "Number to binary" in the tab **Practice**.
? Example: 200 is 128 + 64 + 8, so 11001000.
? Three right answers are enough. After a mistake, read the explanation and take the next one.
# Which address is that?
## wrong > An address is a number
Somebody has typed the labels by hand. clock01 has five parts instead of four. The other mistake is harder to see, if you do not know how large a byte can be.
? `cat ~/labels.txt`. Look at the line with scale02.
? Which number does not fit into 8 bits?
? 10.20.**256**.7 cannot exist, because 255 is the largest number.
! cat ~/labels.txt
## public > Private and public addresses
Three ranges are private: 10, then 172.16 to 172.31, and 192.168. All others are public. In the log of a server inside a company, a public address deserves a second look.
? `cat ~/visitors.txt`, and go through the list line by line.
? 172.20 and 172.31 are both in the private range. So is everything with 10.
? The only public one is **203.0.113.77**.
! cat ~/visitors.txt
~ ans 172.31.254.3: The private range goes from 172.16 to 172.31, so this one is still private.
~ ans 172.20.8.15: 172.20 lies between 172.16 and 172.31, so it is private.
~ ans 10.255.0.9: Everything that begins with 10 is private.
## loop > Special addresses
Your computer can talk to itself, without any network card. Programs use this all the time: a database that listens only on this address cannot be reached from outside.
? The address begins with 127.
? The usual one is 127.0.0.1. It also has a name: localhost.
? `ping -c 1 127.0.0.1`
! ping -c 1 127.0.0.1
~ cmd /^ping .*10\.20\.4\.21/: That works, too, and also stays inside. But there is a special address that every computer has.
## self > Special addresses
The scanner asked for an address with DHCP, and nobody answered. So it chose one from a range that is reserved for this case. If you see such an address, the device works, but it is alone.
? Open the Network Lab, and look below the scanner.
? The address stands under its name. You need only the first two numbers.
? It begins with **169.254**.
~ ans 10.20: These are the addresses of the others. What stands below scanner1?
# Inside and outside
## outside > NAT: many behind one
Your computer has a private address, which nobody on the internet can answer to. Still, web pages arrive. Ask a server outside which address it sees.
? Type the command from the task.
? `curl http://whoami.example/`
? It answers: You are **203.0.113.2**.
! curl http://whoami.example/
~ ans 10.20.4.21: That is your address inside. What does the server outside answer?
~ ans 198.51.100.10: That is the address of the server itself.
## whose > NAT: many behind one
The server has never seen your real address. Somebody has replaced it on the way out, and puts it back when the answer comes in. For the internet, the whole office looks like this one device.
? Look in the Network Lab for the device with the address 203.0.113.2.
? It stands between the office and the provider, and has two addresses.
? It is the router, **r1**.
~ ans isp: The provider has 203.0.113.1. Look at the last number again.
~ ans pc1: Your computer has 10.20.4.21.
## table > How the router remembers who has asked
For the server outside, all devices of the office look the same. But the router has to give every answer to the right one. So it writes down each conversation in a table. Look into it, and you see who is talking to the internet, even if nobody told you.
? Open the window of `r1`. The command begins with `show ip nat`.
? Look at the column **Inside local**. Your own computer is 10.20.4.21. Who else is there?
? `show ip nat translations` shows **10.20.4.77**, the camera at the gate. It reports to its maker.
! [r1] show ip nat translations
~ ans 203.0.113.2: That is the column Inside global, the address that all of them share outside.
~ ans 198.51.100.10: That is the partner on the internet. Look at the column Inside local.
~ ans 10.20.4.21: That is your own computer. There is another address in the same column.
## count > An address is a number
Every bit doubles the number of possibilities. One bit gives 2, two bits 4, three bits 8. With 32 bits, you double 32 times. It sounded endless in 1981. Today it is not enough for one address per person.
? It is 2 to the power of 32.
? 2 to the power of 10 is about a thousand, so 2 to the power of 30 is about a billion. Two more bits are missing.
? 4,294,967,296, so about **4** billion.
~ ans 32: That is the number of bits. How many different numbers can you write with them?
~ ans 1: That is 2 to the power of 30. Two more bits make it four times as much.
