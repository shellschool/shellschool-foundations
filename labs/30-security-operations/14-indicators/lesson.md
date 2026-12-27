# What others have seen

Attackers are lazy in one way: what worked in one harbour, they try in the next one. So the harbours warn each other. If your neighbour tells you which car the burglar drove, you look out of the window with other eyes. This is **threat intelligence** in daily work.

## What you'll learn
- What indicators are, and what they are not
- To look back with new knowledge
- To tell a good indicator from noise
- Who may read what: TLP
- To give something back

## Indicators
An **indicator of compromise** (**IOC**) is a trace that was seen in an attack:

| Kind | Example | Found in |
|---|---|---|
| Domain | `status-metrics[.]example` | DNS, web proxy, mail |
| Address | `203.0.113[.]214` | Firewall, VPN, DNS answers |
| Hash of a file | `0b9ea255...` | EDR, process log |
| Mail address, subject | `helpdesk@...` | Mail gateway |
| Web address | `hxxps://.../login` | Web proxy |

In reports they are **defanged**: `[.]` instead of the point, `hxxp` instead of `http`. So nobody clicks by mistake, and no program makes a link out of it. To search for them you must write them normally again.

An indicator is a **hint, not a proof**. A match says: look here.

### Where they come from
- Your **own cases**. The best ones: they are about you, and you know the story.
- **Groups** of firms of the same kind. In many countries they are called **ISAC**. Here: the Coast Exchange.
- National teams, such as the NCSC in the UK or CISA in the US.
- Makers of security products, and free lists in the internet. Here the quality is very different.

## Looking back
On 12 November nobody knew that this domain was bad. No rule could have made an alert. On the 18th you know it, and your logs still have the 12th. So every new indicator is used in two directions:

- **Forward**: from now on, every match makes an alert.
- **Backward**: search all old logs. This is a **retrospective search**, and here the length of your storage pays off.

Watchroom does both by itself when you add an indicator.

Then tell apart what you see. **Asked the name server** means: something on this computer knew the name. **Connected and sent** means: it really talked to it. The second is worse. The first also needs an explanation.

## Good and bad indicators
More is not better. A list with a million entries makes a thousand alerts a day, and nobody reads them. Ask four questions:

1. **Who else is there?** One address can belong to hundreds of websites (shared hosting, big cloud services). A match means nothing.
2. **How old is it?** A rented server belongs to somebody else next month. Every indicator needs an **end date**: addresses for some weeks, domains for some months, hashes for longer.
3. **Who says so, and how sure?** Write down the **source** and the **confidence**. "Not sure" in a report must not become "high" in your list.
4. **Can it be true at all?** Free lists contain private addresses, your own servers, and the search engine that everybody uses.

Programs that import lists do not ask these questions. You do.

### How much does it hurt?
David Bianco drew this in 2013 as the **pyramid of pain**. What does it cost the attacker if you know this about him?

| | He must | It costs him |
|---|---|---|
| **Behaviour** | Do everything in another way | Months |
| **Tools** | Write or learn a new one | Weeks |
| **Domains** | Buy a new name | An hour |
| **Addresses** | Rent another server | Minutes |
| **Hashes** | Change one byte | A second |

(The original has one more level between domains and tools: typical traces in the network and on the computer.)

So use the lower ones quickly and for a short time. And turn what you learn into rules about **behaviour**: "a program sends the same small message every five minutes to a domain that nobody knows". This also finds his next domain.

## Who may read it: TLP
Reports carry a mark, the **Traffic Light Protocol**, version 2.0:

| Mark | You may share it with |
|---|---|
| **TLP:RED** | Nobody. Only for the persons addressed |
| **TLP:AMBER+STRICT** | Your organisation only, who needs to know |
| **TLP:AMBER** | Your organisation, and its customers who need it to protect themselves |
| **TLP:GREEN** | Your community, not the public |
| **TLP:CLEAR** | Everybody |

The one who writes sets the mark. If you want to share it further, ask him. A group in which somebody talks to the newspaper once has no more reports next week.

## Give something back
Everybody takes, few give. A good message is short:

```
TLP:AMBER
Harbourline, 18 November 2026
domain   cdn-sync[.]example    seen since 17 November, confidence high
What it does: started from a document, POST to /status every five minutes, about 412 bytes.
Scheduled task "Tide Update".
```

No names of your people, no names of your computers, nothing that shows where you are weak. But the behaviour, because it helps longest.

For large amounts there are formats and programs: **STIX** (how to describe), **TAXII** (how to send), and platforms such as **MISP**.

## Walkthrough
1. `cat ~/report.txt`. Take the brackets out.
2. Indicators, "New indicator...", twice. The report says "for sure": high. As end, for example three months.
3. Click on the domain in the list. On the right you see first and last.
4. "Look at these events", or `domain=status-metrics.example method=POST`.
5. `query=status-metrics.example | top src`. Click on the address.
6. Click on the indicator, "Who is this?". Then go to Alerts.
7. For each of the three: "Remove" or "Switch it off".
8. "Block it", in the detail of the indicator.
9. Case Files.
10. `sourcetype=proxy:web method=POST category="not yet rated" | stats count by src, domain | where count>=3`.
11. Mailbox.
12. Write the file with the editor or with `cat > ~/share.txt`.

## Further reading
- [NIST SP 800-150, Guide to Cyber Threat Information Sharing](https://csrc.nist.gov/pubs/sp/800/150/final)
- [Traffic Light Protocol 2.0, FIRST](https://www.first.org/tlp/)
- [The Pyramid of Pain, David Bianco](https://detect-respond.blogspot.com/2013/03/the-pyramid-of-pain.html)
- [MISP, open source platform for threat intelligence](https://www.misp-project.org/)
