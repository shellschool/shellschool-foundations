# Who would do this?

## What you'll learn
- The most common kinds of threat actors, and what drives them
- How to read motive, skill and patience from the traces
- The difference between a targeted and an opportunistic attack
- Why honest mistakes belong on the same list

## The people behind the threat
A **threat actor** is a person or a group that causes an incident, on purpose or not. If you know who could come, you know what to protect first.

| Actor | Wants | Skill and money | Typical traces |
|---|---|---|---|
| **Criminals** | Money | From weak to very good, often with a division of work | Ransom notes, false invoices, stolen passwords for sale |
| **States**, or people they pay | Secrets, influence, sometimes damage | Very high, years of patience | Own tools, long silence, one single team as the target |
| **Hacktivists** | Attention for an idea | Often simple | A signed message, a website that is down on a special day |
| **Script kiddies** | Fun, fame | Low, with tools of others | Loud and without a plan, everything is tried |
| **Insiders, on purpose** | Revenge, money, a new start | They have rights already | Much copying before the last day, old accounts that still work |
| **Insiders, by mistake** | Nothing | Everybody | Wrong recipient, lost laptop, deleted by accident |
| **Competitors** | An advantage | Different | Prices and plans that somebody else knows |

The borders are not sharp. Some states let criminals work for them. Some activists are paid. And one attack can have several authors: one group steals passwords, the next one buys them.

A group that comes with great skill, much money and years of patience is often called an **APT**, an advanced persistent threat.

## What to look at
NIST SP 800-30 describes attackers with three words. They are good questions for every case:

1. **Capability**: what can they do? Do they use ready-made tools or their own? Do they make beginner's mistakes?
2. **Intent**: what do they want? Do they ask for money, or do they stay quiet? Do they sign their work?
3. **Targeting**: did they want exactly this victim?

The third one is the most important one for you.

- An **opportunistic** attack takes whoever is easy. Programs try millions of addresses, and people come only where a door opened. You protect yourself by not being easy.
- A **targeted** attack is meant for you. The attacker reads about you, writes a mail that fits, and comes back if it did not work. That needs much more protection, and you should also be able to notice him when he is already inside.

## Traces in logs
A log tells you more than a time and an address. Ask it about behaviour.

```
2026-10-02T02:11:05Z DROP TCP 198.51.100.140:51233 -> 203.0.113.4:3389
```

Time, action, protocol, source, target. Port 3389 is remote desktop. If one source tries one address after the other within minutes, nobody was chosen. It is a program that looks for open doors.

```
grep 'TCP 198.51.100.140:' firewall.log              everything from this source
... | awk '{print $6}' | cut -d: -f1                 only the target address
... | sort -u | wc -l                                how many different ones?
```

For a long, quiet attack the questions are others: which address does not belong to this person? At which hours does he work? What does he copy?

```
grep -v 192.0.2.14 vpn.log       everything except the usual address
```

## Who it was, and how sure we are
To name the author of an attack is called **attribution**. It is difficult, because traces can be laid on purpose: a foreign word in the code, a working time that fits another country. Good reports say how sure they are, and what they do not know.

For a company, the name is usually less important than the behaviour. You close the same door, no matter who came through it.

**Do not hit back.** To break into the computer of an attacker is a crime in most countries, and you will probably hit another victim whose computer he uses.

## Mistakes count too
Many of the incidents that are reported to authorities begin without any attacker: a mail to the wrong person, a lost bag, a folder that was open to all. So do not only think of thieves. Think of a tired colleague on a Friday afternoon.

And think about how you treat him. If people are punished for a mistake, they hide the next one.

## Who comes to us?
A list of all actors does not help. You need the few that matter. Three sources:

- **Your own past**: what has happened already?
- **Your neighbours**: reports from your sector. In this lab it is a file with 60 incidents.
- **Public reports**: the EU agency ENISA publishes its Threat Landscape every year, for example. The ENISA report of 2026 counts cybercrime as 29 per cent of all events. Activists made thousands of claims, and nine of ten were only attempts to make a website slow or unreachable.

## Walkthrough
1. Bakery: criminals who want money, and anybody would do.
2. `grep 'TCP 198.51.100.140:' ~/evidence/bakery/firewall.log | awk '{print $6}' | cut -d: -f1 | sort -u | wc -l` gives 64.
3. Shipyard: a state or people it pays, secrets, exactly this one.
4. `grep -v 192.0.2.14 ~/evidence/shipyard/vpn.log | head -3`: the first strange sign-in is on 2026-03-10.
5. Ferry: activists, attention for an idea, exactly this one.
6. Museum: a beginner with tools of others, fun and fame, anybody would do.
7. Workshop: an insider on purpose, revenge or an advantage, exactly this one.
8. `grep user=creed ~/evidence/workshop/files.log | grep -c to=usb` gives 173.
9. Tax office: an insider by mistake, nothing, anybody. Cranes: a competitor, an advantage in business, exactly this one.
10. `tail -n +2 ~/evidence/sector.csv | cut -d, -f3 | sort | uniq -c | sort -rn`: criminals, 29 times.
11. Harbourline: criminals first, mistakes second, and we close the easy doors.

## Further reading
- [ENISA Threat Landscape](https://www.enisa.europa.eu/topics/cyber-threats/threat-landscape)
- [NIST SP 800-30 Rev. 1, appendix D: threat sources](https://csrc.nist.gov/pubs/sp/800/30/r1/final)
- [CISA: Insider threat mitigation](https://www.cisa.gov/topics/insider-threat)
