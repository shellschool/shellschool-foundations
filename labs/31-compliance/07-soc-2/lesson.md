# SOC 2: read the report

## What you'll learn
- What SOC 2 is, and what it is not
- The five categories of the Trust Services Criteria
- The five places in a report that you must read
- To do your own part of a shared control
- To take a fair sample

This describes the state of December 2026, in our own words. It is no legal advice.

## An opinion, no certificate
**SOC** means System and Organization Controls. It is a family of reports from the American institute of accountants, the **AICPA**. An independent accountant (a **CPA**) examines a service provider and gives an **opinion**. There is no certificate and no "passed".

| Report | About | For whom |
|---|---|---|
| **SOC 1** | Controls that matter for the financial statements of the customers | Their accountants |
| **SOC 2** | Security, and if wanted four more categories | Customers, confidential |
| **SOC 3** | The same as SOC 2, without the details | Everybody |

And there are two types:

- **Type 1**: on **one day**, are the controls suitably designed and in place?
- **Type 2**: did they also **work over a period**, often 6 or 12 months?

A type 1 report is a photo, a type 2 report is a film. Most customers want the film.

Compare it with ISO/IEC 27001: there, a certification body checks the management system and issues a certificate for three years. In SOC 2, you choose your own controls, and the reader gets to see each test. Many companies have both.

## The five categories
The **Trust Services Criteria** have five categories:

| Category | The question of the customer |
|---|---|
| **Security** | Can strangers get in? It is always included. Its criteria are called the common criteria, CC1 to CC9 |
| **Availability** | Is the service there when I need it? (A1) |
| **Processing integrity** | Is the result complete and correct? (PI1) |
| **Confidentiality** | Do my business secrets stay secret? (C1) |
| **Privacy** | What happens to data about people? (P1 to P8) |

The criteria are from 2017, with revised explanations from 2022. A larger update was published as a draft in October 2026. If it is approved, it counts for examinations that begin at the end of 2027. Until then, nothing changes.

## Reading a report
A SOC 2 report has four or five sections: 1 the opinion of the auditor, 2 the statement of the management, 3 the description of the system, 4 the controls with tests and results, and perhaps 5, other information, which nobody has examined. Read these five places:

**1. The opinion** (section 1)

| Word | Meaning |
|---|---|
| **Unqualified** | The best result: no reservation |
| **Qualified** | Fine, **except for** something important |
| **Adverse** | Not fine |
| **Disclaimer** | The auditor could not form an opinion |

Careful: "qualified" sounds good and is not.

**2. The scope and the period.** Is it the service that you use? Which building? Which categories? And until when? For the months since then, ask for a **bridge letter**: a statement of the management, without tests.

```
echo $(( ($(date -u -d 2026-11-18 +%s) - $(date -u -d 2026-06-30 +%s)) / 86400 ))      days between two dates
```

**3. The exceptions** (section 4). "No exceptions noted" means: all right. Everything else is an exception, no matter how politely it is written. For each of them ask: does it touch us, how many of the sample were it, and what has been done since?

**4. What is not covered.** Companies that work for your provider are **subservice organisations**. With the **carve-out** method they are left out, and you need their own report. With the **inclusive** method they are in.

**5. Your own job.** The provider assumes that you do your part. The report lists it as **complementary user entity controls**, short **CUEC**. If nobody at your company knows this list, the controls of the provider have a hole, and the hole is you.

## Do your part
One classic item on this list: tell the provider who has left. Two lists, one comparison:

```
awk -F, 'NR==FNR {s[$1]=1; next} $4=="active" && !($2 in s) {print $1}' staff.txt users.csv
```

Read it like this: while `awk` reads the first file, remember every name. In the second file, print the login of those who are active and whose name was not remembered. With five lines, you can also use your eyes.

## Taking a sample
An auditor cannot look at 512 changes. He takes a **sample** from the **population**, that is the complete list. Two rules make it fair:

- The list must be **complete**. He asks how it was made.
- The choice must be **random**. If the company picks the five, it picks the five best.

```
tail -n +2 changes.csv | shuf -n 5 > sample.csv
```

`tail -n +2` leaves out the heading, `shuf` mixes the lines and takes five.

A sample can miss something. If 3 of 40 changes have a mistake, a sample of 5 finds one of them in only about one of three cases. If you have the complete list and a computer, test all of it:

```
awk -F, 'NR>1 && $4==""' changes.csv
```

## Getting your own report
1. Choose the categories. Security is always in. Take only what customers need.
2. Write down the system and your controls. Close the gaps (this is called a **readiness assessment**).
3. Type 1 for a first date, if a customer cannot wait.
4. Let the controls run and leave traces: tickets, approvals, logs.
5. Type 2 after some months, then every year.

## Walkthrough
1. Service there: Availability. Strangers: Security. Invoice: Processing integrity. Price lists: Confidentiality. Names: Privacy.
2. Accountant: SOC 1. Website: SOC 3. Boston: SOC 2 type 2. Start-up: SOC 2 type 1.
3. "Except for": qualified.
4. From 30 June to 18 November 2026: 141 days.
5. Exceptions: CC6.2, CC7.1 and A1.3.
6. 3 of 25: 12 per cent.
7. Our own job: 3.6, 3.7, 3.8. Not covered: 3.2, 3.4.
8. `jack.turner` is not on the list of the staff.
9. `sed -i '/^jack.turner,/s/active$/disabled/' ~/tidewater/users.csv`
10. Tidewater: No, one control. Proof and a letter. Three things. Blue Pier: a CPA. Security and availability. Type 1, then type 2.
11. `tail -n +2 ~/soc2/changes.csv | shuf -n 5 > ~/soc2/sample.csv`
12. `awk -F, 'NR>1 && $4==""' ~/soc2/changes.csv`: 3 changes.

## Further reading
- [AICPA: SOC 2, the overview](https://www.aicpa-cima.com/topic/audit-assurance/audit-and-assurance-greater-than-soc-2)
- [AICPA: the proposed update of the criteria, October 2026](https://www.aicpa-cima.com/news/article/aicpa-proposes-update-of-soc-2-r-trust-services-criteria-to-enhance-the-relevance-usability-and-value-of-cpas-reports)
- [NCSC: supply chain security guidance](https://www.ncsc.gov.uk/collection/supply-chain-security)
