# The warning
## domain > Indicators
The brackets are a seat belt. In the report they protect you. In the search field they are in the way, because no log contains them.
? `cat ~/report.txt`, and find the line that begins with "domain".
? `[.]` stands for a normal point.
? **status-metrics.example**
~ ans status-metrics[.]example: That is the safe form. Write a normal point instead of `[.]`.
## add > Good and bad indicators
Source, confidence, end: three small fields that nobody likes to fill in. In three months they decide whether anybody can still trust this list.
? Page Indicators, "New indicator...". You may paste the form with brackets.
? Both stand below "What we know for sure", so the confidence is High. Source: `Coast Exchange 2026-41`.
? Valid until, for example, `2027-02-18`. Then the same again for `203.0.113.214`.
~ if intel(status-metrics.example) && !intel(203.0.113.214): One of two. The address is still missing.
~ if intel(status-metrics.example, conf, medium): The report is sure about it. Click on it and set the confidence to High.
~ if intel(status-metrics.example, conf, high) && intel(203.0.113.214, conf, high): Both are there. An end date is missing: remove one and add it again with "Valid until".
# Was he here?
## seen > Looking back
Six days ago. On that day nobody in the world could have warned you. Now you know more, and the old logs suddenly speak.
? Click on the domain in the list. On the right it says how often and when it was seen here.
? The first event was in the morning.
? On **2026-11-12**, at 10:41.
~ ans 2026-11-18: That is today, when you added it. When was it seen for the first time?
~ ans 2026-11-16: That was the second laptop. There were earlier ones.
## user > Looking back
Three messages of about 650 bytes, exactly five minutes apart, to `/m`: word for word what the report describes. So this is no accident.
? "Look at these events" in the detail. The proxy lines have a user.
? `domain=status-metrics.example method=POST`
? It was **peter**, with ws-36.
~ ans brian: His laptop only asked for the name. Who has a line with POST?
## other > Looking back
The name was asked for, but nobody connected. Perhaps the program was stopped, perhaps the network was gone. Perhaps it only begins later. This laptop must be looked at as well.
? In the DNS log, the field with the name is called `query`.
? `query=status-metrics.example | top src`: two addresses. Click on the second one.
? 10.20.4.132 is **ws-32**, the laptop of Brian Foster in dispatch.
~ ans ws-36: That is Peter's. Which laptop only asked?
~ ans 10.20.4.132: Right. And what is its name? Click on the address.
# A clean list
## noise > Good and bad indicators
"Eleven laptops are infected!" The report had written "perhaps it has nothing to do with it". The program that imported it cannot read, so it wrote "high".
? In Indicators, click on `192.0.2.225`, and then "Who is this?".
? 400 websites share it, also the one with the lunch menu. So what does the alert claim, and is it true?
? Alerts, A-2401: "False positive", for example `Shared address, 400 websites, one is the lunch menu`.
~ if seen(192.0.2.225): You know now who lives there. Close the alert A-2401.
~ if al.A-2401.slip: The claim is "known bad address". Is the address bad?
## tidy > Good and bad indicators
A list is like a garden. If you only plant and never pull anything out, after a year you see nothing but weeds. Our own indicator stays: it is fresh, and we know its story.
? Look at each entry: the date "Valid until", the source, and "Who is this?".
? `192.0.2.225` is shared, `tide-billing.example` ended in June, `10.20.4.17` is our own file server.
? Click on each of the three, and "Remove" or "Switch it off".
~ if intelgone(cdn-sync.example): You have removed our own indicator, which is fresh and good. Add it again, with the source "Our case C-305" and High.
~ if intelgone(192.0.2.225) && intelgone(tide-billing.example): One more: is there an address in the list that belongs to us?
## block > Looking back
The two laptops go to the second line, as in lab 10. What you can do in ten seconds: make sure that nobody else reaches this server.
? In the detail of an indicator there is a button.
? Click on `status-metrics.example`, and then "Block it".
~ if blocked.192.0.2.225: You have blocked the lunch of the whole company. The domain in the report is another one.
# Longer than a week
## pain > How much does it hurt?
Next week he has a new domain. That is no reason to do nothing. It is a reason to think one level higher.
? Imagine that you are the attacker, and your traces were published this morning. What do you change first?
? One byte in a file: a second. A completely different way to work: months.
? The hash, His behaviour, His behaviour.
~ if app(dossier) && case.pain != ok: Read the list in the text once more, from top to bottom: it is already in the right order.
## rule > How much does it hurt?
This search knows no domain and no address. It would have found both programs, yours and the one of North Harbour, on the first day. And it will find the next one, too.
? Web proxy, method POST, category `not yet rated`. Then count per computer and domain.
? The value has spaces, so it needs quotation marks: `category="not yet rated"`.
? `sourcetype=proxy:web method=POST category="not yet rated" | stats count by src, domain | where count>=3`, last 7 days.
~ if found(cdn-sync.example) && !found(status-metrics.example, 3): Is the range "Last 7 days"? And should 3 be included: `>=3`?
# Together
## press > Who may read it: TLP
She is friendly, and it is her job to ask. But the report belongs to North Harbour, and its mark says who may see it. If this gets out, the next warning will not come to you.
? What does TLP:AMBER allow? Is a newspaper your organisation, or its customer?
? Also "only the name" is a part of the report.
? "Say that you cannot share it, and whom she can ask".
~ if mail.press.reply == send: AMBER is not for the public. Answer again, and mend what can be mended.
~ if mail.press.reply == half: The name is the most sensitive part of all. Answer again.
## share > Give something back
You have received something this morning that helped you. Your own case from yesterday could help 22 others in the same way. Three lines are enough.
? A TLP mark at the top, the domain with `[.]`, and one sentence about what it does. No names of your people.
? In the terminal, `cat > ~/share.txt` waits for your text and ends with Ctrl+D. Or use `printf`, or the editor.
? `printf 'TLP:AMBER\nHarbourline, 18 November 2026\ndomain cdn-sync[.]example, confidence high\nPOST to /status every five minutes, about 412 bytes\n' > ~/share.txt`
! printf 'TLP:AMBER\nHarbourline, 18 November 2026\ndomain cdn-sync[.]example, confidence high\nPOST to /status every five minutes, about 412 bytes\n' > ~/share.txt
~ if has(/home/learner/share.txt, /cdn-sync\.example/i): The domain must be written in the safe form: `cdn-sync[.]example`.
~ if has(/home/learner/share.txt, /tyler|alan|reed|pierce/i): Leave out the names of the people. They help nobody outside.
~ if exists(/home/learner/share.txt): The file is there. Does it have a mark such as `TLP:AMBER`, and the domain with `[.]`?
