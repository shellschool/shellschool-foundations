# Names, the tree, and dig

People use names, packets use addresses. Learn how names are built, who is responsible for which part, and how to read every line of an answer from dig.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/10-dns-routing/01-names-and-dig) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The first questions

### 1. Ask for `www.ferryline.example` with `host`. Which IPv4 address does the name have?

Before a browser can load a page, it needs an address. It asks a name server, and you can ask the same question yourself. `host` is the shortest tool for this. It answers in small sentences.

- Type `host` and the name behind it.
- You want the line with "has address". The long one with colons is the IPv6 address.

**Answer:** `198.51.100.61`

### 2. Now ask the same with `dig`. Which word stands behind `status:`?

`dig` shows the complete answer, also the parts that other tools hide. It looks like a lot at first. Take your time, and look for one word: `status` in the line that begins with `->>HEADER<<-`.

- `dig www.ferryline.example`
- The fourth or fifth line has `opcode`, `status` and `id`.

**Answer:** `noerror`

### 3. Who has answered you? Find the address in the line `SERVER`

You did not ask the ferry company. You asked the name server of the office, and it has asked others for you. Such a server is a **resolver**. dig tells you who has answered, in one of the last lines.

- Look below the answer section.
- The line begins with `;; SERVER:`. The part behind `#` is the port.

**Answer:** `10.20.4.2`

### 4. Ask for `timetable.ferryline.example`. How many records are in the answer section?

A name can point to another name. Then the answer has several lines, and you read them from top to bottom like a chain. The number behind `ANSWER:` counts them.

- `dig timetable.ferryline.example`
- Count the lines below `ANSWER SECTION`, or look at the header.

**Answer:** `2`

## Up the tree

### 5. The top of the tree is a single dot. Ask who is responsible for it: `dig . ns`. How many root servers does this small internet have?

Every name ends, strictly speaking, with a dot. This dot is the root of the tree. The type `ns` asks: which name servers are responsible for this part?

- `dig . ns`. The dot is the name.
- Or shorter: `dig . ns +short`, and count the lines.

**Answer:** `2`

### 6. Below the root is `example`. Which name servers are responsible for it? Type one of them

One step down from the root, you find the top-level domains. Each has its own name servers. They do not know the address of www.ferryline.example, but they know whom to ask next.

- The same question, but for `example.` instead of the dot.
- `dig example. ns +short`

**Answer:** `a.nic.example`

## What the status tells you

### 7. Martin has typed `www.ferrylin.example`. Ask for exactly this name. Which status do you get?

Two people, two results. Martin says the page is down. Compare his name with the right one, letter by letter, and then ask for his version. A name server is very exact.

- `dig` with the name exactly as Martin typed it.
- Look at the word behind `status`.

**Answer:** `nxdomain`

### 8. Ask for the mail server of `www.ferryline.example` (type `mx`). There is no answer. Which status is it this time?

Now ask for something that does not exist, although the name does. www is a web server, and nobody sends mail to it. Many people take the empty answer for an error. It is not one.

- The type stands behind the name: `dig NAME mx`
- `dig www.ferryline.example mx`, and look at both numbers: status and ANSWER.

**Answer:** `noerror`

### 9. Ask the server of the ferry company directly: `@ns1.ferryline.example`. Which new flag stands behind `qr`?

So far, all answers came second hand from the office server. With `@` you ask somebody else, here the server that is responsible for the ferry company. It does not have to ask anybody.

- `dig @ns1.ferryline.example www.ferryline.example`
- Compare the line `flags:` with the answer from before.

**Answer:** `aa`

### 10. Ask the same server for `www.example`, which is not its business. Which status comes back?

A company server answers questions about its own names, and nothing else. If it searched the whole internet for strangers, it would be an **open resolver**. Attackers use those to flood others with answers.

- Ask ns1.ferryline.example for `www.example`.
- `dig @ns1.ferryline.example www.example`

**Answer:** `refused`

## Other directions

### 11. In a log file you see `203.0.113.25`. Which name belongs to it?

Somebody has written an address into a log, and you want to know who it is. For this there is a second tree, where the address stands backwards. You do not have to turn it round yourself.

- dig has the option `-x` for this.
- `dig -x 203.0.113.25 +short`

**Answer:** `mail.harbourline.lab`

### 12. Ask for the mail servers of `harbourline.lab` with another tool: `nslookup` or `host`

On a foreign computer, dig is often missing. `nslookup` is on every Windows computer, and `host` on most Linux computers. Learn one question in all three. You want to know who takes the mail for harbourline.lab.

```
nslookup -type=mx harbourline.lab
```

### 13. Write the addresses of the three names in `~/names.txt` into the file `~/addresses.txt`, and nothing else

Now something useful: a list that a program can read. No comments, no names, only addresses. dig can answer several questions in one command, and `>` writes the result into a file.

```
dig +short www.ferryline.example mail.harbourline.lab www.example > ~/addresses.txt
```
