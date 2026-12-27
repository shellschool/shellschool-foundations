# A report that others can use

## What you'll learn
- How a finding with ATT&CK is written
- To turn a mapping into a table and into recommendations
- To make dangerous addresses harmless before you pass them on
- To say who may read it, and how sure you are

## For whom is it?
The best investigation is worth nothing if nobody understands the report. And a report always has several readers:

| Reader | Wants to know | Gets |
|---|---|---|
| Management | What happened, what does it cost, what do we decide? | One page, no numbers of techniques |
| Partner | Does it concern us? What shall we look for? | Way of working, addresses, a table |
| Colleague | How do I check it, how do I repair it? | Times, events, files, evidence |

So put the page for the management at the front, in words that somebody can repeat in a meeting. The details follow behind it.

## A finding with ATT&CK
A technique number is an addition, never the sentence itself. A good finding has five parts:

> At 01:24 *(when)* the attacker loaded the program `kit.exe` from 203[.]0[.]113[.]50 *(what)*, to have his own tool on the laptop *(what for)* (Ingress Tool Transfer, T1105) *(technique)*. Evidence: event 4688 on WS-12 *(how do we know)*.

Check the numbers before you send them:

- **Twins:** T1021.001 is Remote Desktop *inside* the network. From the internet it is T1133.
- **Old numbers:** T1562.001 is T1685 since April 2026.
- **The version:** write "ATT&CK for Enterprise, version 20.2" once in the report.

A table gives the overview. In Markdown it looks like this:

```
| Time | Technique | Name |
|---|---|---|
| 01:24 | T1105 | Ingress Tool Transfer |
```

You do not type it by hand. `awk` makes it from the CSV file. The first line of the file is the heading, so begin with `NR > 1`:

```
( echo '| Time | Technique | Name |'
  echo '|---|---|---|'
  awk -F, 'NR > 1 {print "| " $1 " | " $2 " | " $3 " |"}' ~/report/mapping.csv ) > ~/report/table.md
```

## From the number to the recommendation
"More security" is no recommendation. ATT&CK helps you here as well: every technique page has **mitigations**. Look for one that helps against several steps, and best against the first ones. Then say who does it and until when:

> Remote Desktop is closed for the internet (done). Until 4 December, every remote access needs a second proof (M1032, responsible: IT).

## Defanging
Addresses of attackers belong in the report, because others must look for them. But a mail program turns them into links, and somebody clicks. So you make them harmless: you **defang** them, you pull their teeth.

| Live | Defanged |
|---|---|
| 192.0.2.10 | 192[.]0[.]2[.]10 |
| http://bad.example/x | hxxp://bad[.]example/x |

`sed` does it for a whole file:

```
sed 's/http/hxxp/; s/\./[.]/g' ~/report/iocs-raw.txt > ~/report/iocs.txt
```

(In a normal text you must not change every full stop. There, change only `http` to `hxxp`, and the addresses.)

## Who may read it?
The **Traffic Light Protocol**, or **TLP**, is a short label at the top of a document. It says how far it may go. Version 2.0 comes from FIRST, the world association of incident teams, in 2022:

| Label | May be passed on |
|---|---|
| **TLP:RED** | Not at all. Only for the people who are there |
| **TLP:AMBER+STRICT** | Only inside of your own organisation, to those who need it |
| **TLP:AMBER** | Your own organisation and its clients, to those who need it |
| **TLP:GREEN** | Your community, for example an industry. Not in public |
| **TLP:CLEAR** | Without limits |

It is an agreement between people, no lock and no law.

## How sure are you?
Three kinds of sentences, and a reader must be able to tell them apart:

1. **Known:** "At 01:21 somebody signed in from 198[.]51[.]100[.]77." There is evidence.
2. **Concluded:** "It is *likely* that both attacks belong together, *because* address and tool are the same." A word for the certainty and a reason.
3. **Unknown:** "We do not know who sits behind it." This sentence makes the others credible.

Avoid *certainly*, *obviously* and *surely*. They stand mostly where the evidence is missing.

## Without blame
"Martin made a stupid mistake" repairs nothing. And the next one who makes a mistake will say nothing. Write what happened, not who is guilty: "A rule in the router opened the laptop to the internet. Such changes are not checked by a second person." This is called **blameless**. It is not only kind. It is more exact, because it names the cause.

## Walkthrough
1. `cat ~/report/draft.md`
2. Version C: time, action, purpose, number, evidence.
3. T1110.001, T1133, T1685 and T1567.002.
4. The command with `awk` above.
5. M1032, Multi-factor Authentication.
6. The command with `sed` above.
7. `sed 's/Martin made a stupid mistake in the router/A wrong rule in the router was not noticed/; s/ as always//' ~/report/draft.md > ~/report/final.md`
8. `sed -i 's/http/hxxp/g' ~/report/final.md`
9. Likely, with a reason, and with a limit.
10. `sed -i '/certainly/d' ~/report/final.md`, then `echo 'Mapped to MITRE ATT&CK for Enterprise, version 20.2.' >> ~/report/final.md`
11. Association: GREEN. Northgate: AMBER. Meeting: RED.
12. Page 1: got in at night and stole documents, open remote access with a guessed password, 25 minutes, 0 noticed, second proof first.

## Further reading
- [FIRST: Traffic Light Protocol, version 2.0](https://www.first.org/tlp/)
- [CISA: Best Practices for MITRE ATT&CK Mapping (PDF)](https://www.cisa.gov/sites/default/files/2023-01/Best%20Practices%20for%20MITRE%20ATTCK%20Mapping.pdf)
