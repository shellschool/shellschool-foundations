# The first questions
## first > Why names?
Before a browser can load a page, it needs an address. It asks a name server, and you can ask the same question yourself. `host` is the shortest tool for this. It answers in small sentences.
? Type `host` and the name behind it.
? You want the line with "has address". The long one with colons is the IPv6 address.
? `host www.ferryline.example` says **198.51.100.61**
~ ans 2001:db8:61::1: That is the IPv6 address. The task asks for the IPv4 address, the one with dots.
~ ans 10.20.4.2: That is the server that you have asked, not the answer.
~ cmd /^ping /: Ping also shows the address, but it does more than you need. Try `host`.
## dig > dig, line by line
`dig` shows the complete answer, also the parts that other tools hide. It looks like a lot at first. Take your time, and look for one word: `status` in the line that begins with `->>HEADER<<-`.
? `dig www.ferryline.example`
? The fourth or fifth line has `opcode`, `status` and `id`.
? **NOERROR**. The server has found the name.
~ ans query: That is the opcode. The status is right behind it.
~ prog dig
## server > dig, line by line
You did not ask the ferry company. You asked the name server of the office, and it has asked others for you. Such a server is a **resolver**. dig tells you who has answered, in one of the last lines.
? Look below the answer section.
? The line begins with `;; SERVER:`. The part behind `#` is the port.
? **10.20.4.2**, the server dns1 of the office
~ ans 198.51.100.61: That is the answer. Who has given it to you? Look for `SERVER`.
~ ans 53: That is the port. The address stands before the `#`.
## two > dig, line by line
A name can point to another name. Then the answer has several lines, and you read them from top to bottom like a chain. The number behind `ANSWER:` counts them.
? `dig timetable.ferryline.example`
? Count the lines below `ANSWER SECTION`, or look at the header.
? **2**: timetable is only another name for www, and www has the address.
~ ans 1: Look at the header again, at the number behind ANSWER.
~ ans 3: Did you count the question, too? Only the lines below ANSWER SECTION.
# Up the tree
## root > The tree
Every name ends, strictly speaking, with a dot. This dot is the root of the tree. The type `ns` asks: which name servers are responsible for this part?
? `dig . ns`. The dot is the name.
? Or shorter: `dig . ns +short`, and count the lines.
? **2**: a.root.lab and b.root.lab. The real internet has 13 names, a to m.
~ ans 13: That is right for the real internet. Here it is a smaller one. What does dig say?
~ cmd /^dig ns *$/: Put the dot before `ns`: `dig . ns`.
## tld > The tree
One step down from the root, you find the top-level domains. Each has its own name servers. They do not know the address of www.ferryline.example, but they know whom to ask next.
? The same question, but for `example.` instead of the dot.
? `dig example. ns +short`
? **a.nic.example** or b.nic.example
~ ans a.root.lab: That is a root server. Ask for the name servers of `example.`
~ ans ns1.ferryline.example: That is one step too far down. Ask for `example.`
# What the status tells you
## typo > The status words
Two people, two results. Martin says the page is down. Compare his name with the right one, letter by letter, and then ask for his version. A name server is very exact.
? `dig` with the name exactly as Martin typed it.
? Look at the word behind `status`.
? **NXDOMAIN**: non-existent domain. The page is not down, the name is wrong.
~ ans noerror: Did you type it without the "e" at the end of ferrylin? Martin's name is www.ferrylin.example.
~ cmd /dig .*ferryline/: That is the right name. For this task, type it with Martin's mistake.
## empty > The status words
Now ask for something that does not exist, although the name does. www is a web server, and nobody sends mail to it. Many people take the empty answer for an error. It is not one.
? The type stands behind the name: `dig NAME mx`
? `dig www.ferryline.example mx`, and look at both numbers: status and ANSWER.
? **NOERROR** with `ANSWER: 0`. The name is there, a record of this type is not.
~ ans nxdomain: That would mean that the name does not exist. Look again.
~ ans 0: That is the number of answers. Which word stands behind `status:`?
## aa > The flags
So far, all answers came second hand from the office server. With `@` you ask somebody else, here the server that is responsible for the ferry company. It does not have to ask anybody.
? `dig @ns1.ferryline.example www.ferryline.example`
? Compare the line `flags:` with the answer from before.
? **aa**, authoritative answer
~ ans rd: That one was there before. Which one is new?
~ ans qr: The question is about the flag behind qr.
## refused > The status words
A company server answers questions about its own names, and nothing else. If it searched the whole internet for strangers, it would be an **open resolver**. Attackers use those to flood others with answers.
? Ask ns1.ferryline.example for `www.example`.
? `dig @ns1.ferryline.example www.example`
? **REFUSED**. dig also warns you: recursion requested but not available.
~ ans nxdomain: The server does not say that the name is wrong. It does not want to say anything. Read the status again.
# Other directions
## reverse > From an address back to a name
Somebody has written an address into a log, and you want to know who it is. For this there is a second tree, where the address stands backwards. You do not have to turn it round yourself.
? dig has the option `-x` for this.
? `dig -x 203.0.113.25 +short`
? **mail.harbourline.lab**. This is your own mail server, seen from outside.
~ cmd /^dig (?!.*-x).*203\.0\.113\.25/: Without -x, dig takes the address for a name. `dig -x 203.0.113.25`
## other > Other tools
On a foreign computer, dig is often missing. `nslookup` is on every Windows computer, and `host` on most Linux computers. Learn one question in all three. You want to know who takes the mail for harbourline.lab.
? The type is `mx`, and each tool has its own way to say that.
? `host -t mx NAME` or `nslookup -type=mx NAME`
? `nslookup -type=mx harbourline.lab`
! nslookup -type=mx harbourline.lab
~ cmd /^nslookup (?!.*-(type|q|querytype)=)/: Without a type you only get the address. Add `-type=mx`.
~ cmd /^host (?!.*-t)/: That works, too, if you look at the lines with "mail is handled by". For this task, add `-t mx`.
## list > Short forms
Now something useful: a list that a program can read. No comments, no names, only addresses. dig can answer several questions in one command, and `>` writes the result into a file.
? `+short` leaves everything out but the data.
? One command is enough: write all three names behind `dig +short`.
? `dig +short www.ferryline.example mail.harbourline.lab www.example > ~/addresses.txt`
! dig +short www.ferryline.example mail.harbourline.lab www.example > ~/addresses.txt
~ if has(/home/learner/addresses.txt, /[;a-z]/): There are names or comments in the file. Use `+short`.
~ if exists(/home/learner/addresses.txt) && !has(/home/learner/addresses.txt, /203\.0\.113\.25/): One address is missing. With `>` each command overwrites the file. Use one command, or `>>`.
