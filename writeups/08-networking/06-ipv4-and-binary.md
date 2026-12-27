# IPv4 addresses and binary

An IP address is a number with 32 bits. Flip them yourself, practise until binary is easy, and learn which addresses are private, public or special.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/08-networking/06-ipv4-and-binary) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Eight switches

### 1. Look at your address in the Subnet Bench. Click bits until the first number is **192** instead of 10

Your address is shown as 32 switches, in four groups of 8. The small number above each switch says how much it is worth. The first group shows 10, so the switches 8 and 2 are on. Now make 192 out of it.

- In the first group, switch on 128 and 64, and switch off 8 and 2.

### 2. Write 192 in binary, with 8 digits

Now write down what you see: 1 for on, 0 for off, from left to right. The first number of many addresses at home is 192, so this pattern is worth knowing.

- Look at the first group of switches.
- The first two are on, and the other six are off.

**Answer:** `11000000`

### 3. All 8 bits of a number are on. Which number is that?

Switch all eight bits on, and you get the largest number that fits into one byte. No part of an IP address can be larger.

- Add the values of all switches.
- 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1

**Answer:** `255`

### 4. Practice: read 3 binary numbers correctly

Practice makes it easy. The Bench asks as often as you like, and explains the way after each answer. Reading is the easier direction: add the places with a 1.

- Choose "Binary to number", and answer until three were right.
- Wrong answers do no harm.

### 5. Practice: write 3 numbers in binary

Now the other direction. Begin on the left: does 128 fit? Then write 1, and subtract. Go on with 64, and so on.

- Three right answers are enough.
- After a mistake, read the explanation and take the next one.

## Which address is that?

### 6. In `~/labels.txt`, two devices have an address that cannot exist. What is wrong with **scale02**: which of its numbers is too large?

Somebody has typed the labels by hand. clock01 has five parts instead of four. The other mistake is harder to see, if you do not know how large a byte can be.

- `cat ~/labels.txt`. Look at the line with scale02.
- Which number does not fit into 8 bits?

**Answer:** `256`

### 7. In `~/visitors.txt`, all addresses except one are private. Which one is public?

Three ranges are private: 10, then 172.16 to 172.31, and 192.168. All others are public. In the log of a server inside a company, a public address deserves a second look.

- `cat ~/visitors.txt`, and go through the list line by line.
- 172.20 and 172.31 are both in the private range. So is everything with 10.

**Answer:** `203.0.113.77`

### 8. Send a ping that never leaves your own computer

Your computer can talk to itself, without any network card. Programs use this all the time: a database that listens only on this address cannot be reached from outside.

```
ping -c 1 127.0.0.1
```

### 9. Nobody gave `scanner1` an address. It chose one itself. Which two numbers does it begin with?

The scanner asked for an address with DHCP, and nobody answered. So it chose one from a range that is reserved for this case. If you see such an address, the device works, but it is alone.

- Open the Network Lab, and look below the scanner.
- The address stands under its name. You need only the first two numbers.

**Answer:** `169.254`

## Inside and outside

### 10. Ask a server on the internet who you are: `curl http://whoami.example/`. Which address does it see?

Your computer has a private address, which nobody on the internet can answer to. Still, web pages arrive. Ask a server outside which address it sees.

- Type the command from the task.
- `curl http://whoami.example/`

**Answer:** `203.0.113.2`

### 11. This is not the address of your computer. Which device has it?

The server has never seen your real address. Somebody has replaced it on the way out, and puts it back when the answer comes in. For the internet, the whole office looks like this one device.

- Look in the Network Lab for the device with the address 203.0.113.2.
- It stands between the office and the provider, and has two addresses.

**Answer:** `r1`

### 12. Your computer is not the only one behind this address. Open `r1`, and show its table with `show ip nat translations`. Which other address inside is talking to the internet?

For the server outside, all devices of the office look the same. But the router has to give every answer to the right one. So it writes down each conversation in a table. Look into it, and you see who is talking to the internet, even if nobody told you.

- Open the window of `r1`. The command begins with `show ip nat`.
- Look at the column **Inside local**. Your own computer is 10.20.4.21. Who else is there?

**Answer:** `10.20.4.77`

### 13. An IPv4 address has 32 bits. About how many billion addresses exist?

Every bit doubles the number of possibilities. One bit gives 2, two bits 4, three bits 8. With 32 bits, you double 32 times. It sounded endless in 1981. Today it is not enough for one address per person.

- It is 2 to the power of 32.
- 2 to the power of 10 is about a thousand, so 2 to the power of 30 is about a billion. Two more bits are missing.

**Answer:** `4`
