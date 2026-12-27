# GDPR: the record of processing

## What you'll learn
- Controller, processor and joint controllers
- The six lawful bases, and how to choose one
- What stands in a record of processing, and how to find what is missing
- When data may leave the country

You know the principles of the GDPR, special categories and the 72 hours from module 19. This lab is about the daily work with them. It shows the state of December 2026, in simple words. It is **no legal advice**.

## Two laws with nearly the same text
The **GDPR** counts in the European Union and the EEA (the EU with Iceland, Liechtenstein and Norway), and for companies elsewhere that offer things to people there. The **UK GDPR** counts in the United Kingdom. They had the same text in 2020. Since then, the UK has changed some details, most of them with the Data (Use and Access) Act 2025, in force since February 2026. A company like Harbourline, with customers on both sides, has to keep both.

The authority in the UK has been called the **Information Commission** since 30 September 2026. Before that, it was the Information Commissioner's Office (ICO).

## Who decides?
| Role | Meaning | Example |
|---|---|---|
| **Controller** | Decides why and how data is used | Harbourline, for its customers |
| **Processor** | Works with the data for a controller, on his instructions | Postwave, which sends our newsletter. And Harbourline itself, for the drivers that other firms store in ShipSync |
| **Joint controllers** | Two or more decide together (article 26). They agree on who does what, and tell people | A stand at a fair with a partner |

The role belongs to the **activity**, not to the company. The same company is a controller in the morning and a processor in the afternoon. Always ask: who would answer the question "why do you have my name"?

## Six lawful bases
Without one of them (article 6), the processing is not allowed. Choose it **before** you begin, and write it down.

| Basis | When it fits |
|---|---|
| **Consent** | People can really say no, and can take it back as easily. Newsletter |
| **Contract** | Without this data you cannot do what was agreed. Name and address of a customer |
| **Legal obligation** | A law orders it. Taxes, accident book |
| **Vital interests** | It is about life and death. Hospital, unconscious person |
| **Public task** | An authority does its work |
| **Legitimate interests** | You have a good reason, it is necessary, and it weighs more than the interests of the people. A camera at the door |

For **legitimate interests**, three questions must be answered in writing: purpose, necessity, balance. The UK has added a short list of **recognised** legitimate interests, such as emergencies and preventing crime, where the balance need not be weighed.

Consent is not "the best". Between boss and employee it hardly ever works, because nobody feels free to say no. And who asks for consent must accept a no.

A processor needs no basis of its own for the work that it does for the controller: the controller must have one.

## The record of processing
**Article 30** demands a table of all processing activities, in German speaking countries known as VVT, elsewhere as **RoPA**. For a controller it has: name and contact, purposes, kinds of people and data, recipients, transfers, how long, and a short description of the protection. A processor keeps a shorter one. The lawful basis is not demanded in it, but nearly everybody writes it down there.

Who needs one? So far, companies with fewer than 250 people are only free if the processing is occasional and harmless, which is hardly ever true. The EU decided in December 2026 to raise this to 1,000 people, except for activities with a high risk. As of 27 December 2026 this was not in force yet: it begins twenty days after its publication in the Official Journal. It does not change the law of the UK. Keep the table anyway: without it, you cannot answer any request, and you do not know what was stolen.

**What is missing?** People forget lists that "only one person uses". The database does not forget. It keeps a list of all its columns:

```
psql harbour -c '\dt'                                        all tables
psql harbour -c "SELECT table_name, column_name FROM information_schema.columns
  WHERE column_name IN ('name', 'email', 'phone', 'birthday')"      tables with such columns
```

## How long?
Storage limitation is only real if somebody deletes. Write the time beside each activity, and check it with a query. Look first, delete afterwards:

```
SELECT * FROM applications WHERE decided_on < '2026-05-18';
DELETE FROM applications WHERE decided_on < '2026-05-18';
```

Rows without a date (`NULL`) are not found by this condition. Here this is right: nobody has decided about them yet.

## A contract with every processor
**Article 28** demands a written contract. The processor promises at least: to work only on documented **instructions**, **secrecy** of its people, **security**, no **subcontractor** without your permission or a chance to object, **help** with requests and breaches, to **delete** or return the data at the end, and to **prove** all this.

If the provider may use the data for its own purposes, it is no processor any more. And it must report a breach to you without undue delay: it does not decide whether you need to know.

## When data leaves the country
| Where to? | What you need |
|---|---|
| Inside the EEA. From the UK to the EEA | Nothing extra |
| A country with an **adequacy decision** | Nothing extra. The EU has decided so for the UK (renewed in December 2025), Japan, Switzerland and others |
| The USA | The decision only helps for companies on the list of the **Data Privacy Framework**. For data from the UK, the company must also have joined the UK part |
| All other countries, such as India | A **safeguard**: usually **standard contractual clauses** (EU), or the **International Data Transfer Agreement** or its addendum (UK), together with a look at the law of that country |

"Transfer" also means that somebody over there can **see** the data. A support team in another country with access to your database is a transfer.

The Data Privacy Framework is being challenged at the European Court of Justice. As of December 2026 it was in force. The two frameworks before it were cancelled by the court, in 2015 and 2020, from one day to the next. So write down which of your providers would be affected.

## Before something risky begins
A **data protection impact assessment** (DPIA, article 35) is needed if a high risk for people is likely: large amounts of sensitive data, systematic watching, judgement about people by machines, new technology with people who cannot say no. It describes the plan, asks whether it is necessary, lists the risks for the **people** (not for the company), and what is done about them. If it is not needed, write down why not.

Some companies must also name a **data protection officer** (article 37): authorities, and companies whose main business is watching people or working with sensitive data on a large scale.

## Walkthrough
1. ShipSync: Processor. Trade fair: Joint controllers. All others: Controller.
2. Bookings: Contract. Salaries: Contract or Legal obligation. Newsletter and fair: Consent. Visitor book: Legitimate interests. Accident book: Legal obligation. ShipSync: the customer decides.
3. `psql harbour -c '\dt'`: `applications` has no line in the record.
4. `Add activity`: Job applications, People who apply, Controller, Contract.
5. `SELECT count(*) FROM applications WHERE decided_on < '2026-05-18'`: 5.
6. `DELETE` with the same condition. Three are left.
7. Newsletter: Needs a safeguard. All others stay in the UK or the EEA.
8. Demanded: 2, 4, 5, 7, 8. Must not stay: 3, 6.
9. Notice break-ins. Only the door, only at night. A sign, and 14 days.
10. Faces: yes. Price requests: no. GPS: yes.
11. The right to complain is missing.
12. `echo '<p>You can complain to us, and to the Information Commission.</p>' >> ~/website/privacy.html`

## Further reading
- [The text of the GDPR, article 30](https://gdpr-info.eu/art-30-gdpr/) and [article 28](https://gdpr-info.eu/art-28-gdpr/)
- [European Commission: adequacy decisions](https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/adequacy-decisions_en)
- [Information Commission (UK): guidance for organisations](https://ico.org.uk/for-organisations/)
