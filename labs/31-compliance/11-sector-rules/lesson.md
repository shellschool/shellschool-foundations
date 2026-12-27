# HIPAA, NIS2, DORA and the CRA

## What you'll learn
- Which sector rule counts for which kind of company
- The deadlines for reports, and how to calculate them
- What NIS2 wants a company to do
- What the Cyber Resilience Act wants from a product

This is a short tour, as of **27 December 2026**, and **no legal advice**. These rules are young, and several of them are being changed. Always look at the current text.

## Four rules in one table
| Rule | Where | For whom | Counts since |
|---|---|---|---|
| **HIPAA** | USA | Hospitals, doctors, health insurers, and their partners (**business associates**) | Privacy 2003, security 2005 |
| **NIS2** | EU, a **directive**: each state writes its own law | Medium and large companies in important sectors: energy, transport, health, water, digital services and more | October 2024 on paper. Many states were late: in July 2026 the Commission took several of them to court, among them Ireland, Spain and France. The Dutch law came in August 2026, and the French parliament passed its law in December 2026 |
| **DORA** | EU, a **regulation** | Financial companies: banks, insurers, payment firms, and through contracts their IT providers | 17 January 2025 |
| **CRA**, Cyber Resilience Act | EU, a **regulation** | Whoever makes, imports or sells **products with digital elements** | Reports since 11 September 2026, everything from 11 December 2027 |

Three questions lead to the right line: **where** does the company work or sell, in which **sector**, and how **large** is it? The CRA is different: it does not ask about the company, but about the product.

**The United Kingdom** is not in the EU any more. It still has the NIS Regulations of 2018. Their successor, the Cyber Security and Resilience (Network and Information Systems) Bill, finished its way through Parliament in December 2026. With Royal Assent a bill becomes an Act, and the duties of this one come step by step, through further regulations. Look up how far it is today.

## NIS2: ten areas and a responsible management
NIS2 counts, as a rule, from 50 people or more than 10 million euros of turnover, if the sector is in one of its annexes. It knows **essential** and **important** entities. The duties are the same, but the first group is watched more closely.

**Article 21** names ten areas in which a company must take measures that fit to its risk:

a) risk analysis and policies, b) handling of incidents, c) backups and crisis management, d) security of the supply chain, e) security when buying and developing systems, with the handling of vulnerabilities, f) checking whether the measures work, g) basic hygiene and training, h) cryptography, i) people, access and assets, j) a second factor and safe communication.

Whoever has ISO/IEC 27001 has done most of this already.

**Article 20**: the management must approve these measures, watch over them and be trained, and it can be held liable. The fines go up to 10 million euros or 2 per cent of the worldwide turnover for essential entities, and 7 million or 1.4 per cent for important ones.

**The supply chain** carries NIS2 to companies that are not in its scope. If your customer must look after his suppliers, he writes it into your contract. Do not sign "the supplier keeps NIS2". Agree on concrete duties.

## One incident, many clocks
| Rule | First | Then | At the end |
|---|---|---|---|
| **NIS2** (significant incident) | Early warning: 24 hours after awareness | Notification: 72 hours after awareness | One month after the notification |
| **DORA** (major incident) | 4 hours after the classification as major, at the latest 24 hours after awareness | Intermediate report: 72 hours after the first one | One month after the intermediate report |
| **CRA** (exploited vulnerability in your product) | Early warning: 24 hours | Notification: 72 hours | 14 days after a repair is available |
| **CRA** (severe incident) | 24 hours | 72 hours | One month after the notification |
| **HIPAA** (breach of health data) | The patients: without unreasonable delay, at the latest 60 days after the discovery | From 500 people on, the authority and often the press in the same time | Smaller ones: once a year |
| **GDPR** (personal data) | The authority: 72 hours, unless a risk is unlikely | The people, with a high risk | More details when they are known |

One night can start several clocks at once. So write down **when** somebody became aware, to the minute.

```
date -d '2026-11-17 22:40 24 hours' '+%F %R'
date -d '2026-11-20 15:00 1 month' '+%F %R'
date -d '2026-11-18 60 days' +%F
```

The **early warning** of NIS2 is short. It says whether the incident is suspected to be malicious, and whether it could have an effect in other countries. Nobody expects a cause after 24 hours.

The EU has discussed one common entry point for all these reports. As of December 2026, this was a proposal.

## The Cyber Resilience Act: safe products
A lock with an app, a camera, a program for download: whoever sells such a thing in the EU must, from 11 December 2027,

- build it so that it is **secure by default**: no password that is the same for all devices, only the necessary functions open
- know what is in it: a list of the components, the **SBOM** (software bill of materials, you know it from module 23)
- give **free security updates** for a support period that fits to the life of the product, normally at least **five years**, and tell the buyer its end
- have a contact for people who find a hole
- keep the papers, and put the CE mark on it

And since **11 September 2026**: report vulnerabilities that attackers are already using, and severe incidents, through the platform of the EU agency ENISA. This counts also for products that were sold long ago.

To compare a parts list with the news:

```
join -t, <(tail -n +2 sbom.csv | sort) <(tail -n +2 advisories.csv | sort)
```

`join` puts lines with the same first word together. Then compare the versions.

## HIPAA in short
HIPAA has a **Privacy Rule** (who may use health data), a **Security Rule** (administrative, physical and technical safeguards for electronic data) and a **Breach Notification Rule**. A partner who works with the data needs a **business associate agreement**. There is no official HIPAA certificate.

A much stricter Security Rule was proposed in January 2025, with a second factor and encryption for all. As of December 2026 it was a proposal, and the plan of the government named July 2027.

## Walkthrough
1. Ohio and Texas: HIPAA. Lisbon and Vienna: DORA. Quayside: NIS2. Lock: Cyber Resilience Act. Yorkshire: UK NIS Regulations. Ghent: none directly.
2. NIS2 is the directive.
3. 2026-11-18 22:40, 2026-11-20 22:40, 2026-12-20 15:00.
4. Malicious: yes. Other countries: yes, Denmark and Norway.
5. Gaps: c, d, f and j.
6. 14:00 plus 4 hours: 2026-11-17 18:00. That is earlier than 24 hours after 11:30.
7. `date -d '2026-11-18 60 days' +%F`: 2027-01-17.
8. `blueradio` 5.0.3 is below 5.0.4, and it is exploited.
9. 2026-11-19 08:20.
10. The password: this must change. The updates: yes.
11. HIPAA: not true. 2027: not true. Bosses: true. Only banks: not true.
12. Not directly. Concrete duties. 12 hours.

## Further reading
- [European Commission: the NIS2 Directive](https://digital-strategy.ec.europa.eu/en/policies/nis2-directive)
- [European Commission: the Cyber Resilience Act](https://digital-strategy.ec.europa.eu/en/policies/cyber-resilience-act)
- [ESMA: Digital Operational Resilience Act](https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/digital-operational-resilience-act-dora)
- [HHS: HIPAA breach notification rule](https://www.hhs.gov/hipaa/for-professionals/breach-notification/index.html)
