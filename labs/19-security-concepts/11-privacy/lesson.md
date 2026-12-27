# Data about people

## What you'll learn
- What personal data is, and how to sort data into classes
- The main ideas of the GDPR in plain words
- To keep less, and for a shorter time
- What has to happen in the 72 hours after a breach

This lesson explains ideas for beginners. It is **no legal advice**. Laws differ between countries and they change. In a real case, ask somebody who does this for a living.

## Personal data
**Personal data** is everything that belongs to a person who can be identified, directly or in a roundabout way. A name, a mail address, a photo, a number plate, a place, an IP address together with a time. It does not have to be secret.

Some kinds are protected more strictly, because they can hurt people very much: health, religion, political opinion, origin, sexual orientation, trade union membership, and genetic or biometric data. The GDPR calls them **special categories**.

Two words that people confuse:

- **Pseudonymised**: names are replaced by codes, and a separate list can bring them back. It is still personal data.
- **Anonymous**: nobody can find the person any more. This is harder than it sounds. Birthday, sex and postcode together are often enough to find somebody.

## Classes of data
You cannot protect everything with the same effort. So a company sorts its data into a few classes, and writes down for each of them what it demands.

| Class | Meaning at Harbourline | What we do |
|---|---|---|
| **Public** | Everybody may read it | Only take care that it is correct |
| **Internal** | For all who work here | Not on the website, no open links |
| **Confidential** | For those who need it. People or business secrets are in it | Rights, encryption on laptops, no copies at home |
| **Restricted** | For a few named people. Great harm if it gets out | Like confidential, and in addition a list of who opened it |

Other companies have other names. Three or four classes are enough, with ten of them nobody can remember which is which. To find out where personal data is, ask people, and search:

```
grep -rlE '[a-z.]+@[a-z.-]+' ~/share        names of files with mail addresses
grep -ril 'tom ellis' ~/share               files about one person
grep -ri 'tom ellis' ~/share | wc -l        how many lines
```

## The GDPR in outline
The **General Data Protection Regulation** is a law of the European Union, and it counts since 25 May 2018. It counts for companies in the EU, and also for companies elsewhere who offer things to people in the EU. The United Kingdom has its own version, the UK GDPR, together with the Data Protection Act 2018.

**Principles** (article 5):

| Principle | In plain words |
|---|---|
| Lawfulness, fairness, transparency | You have a legal reason, and you say openly what you do |
| Purpose limitation | Only for the reason for which you collected it |
| Data minimisation | Only what you need |
| Accuracy | It must be correct |
| Storage limitation | Not longer than needed |
| Integrity and confidentiality | It must be protected |
| Accountability | You can show that you do all this |

**A legal reason** is always necessary. There are six (article 6): consent, a contract, a legal duty, vital interests, a public task, or legitimate interests. "We might need it one day" is not among them.

**Rights of the people**: to know what you have about them (access), to have it corrected, to have it deleted, to take it with them, to object. A company normally has one month for the answer. The right to deletion has limits: what a law orders you to keep, you keep.

**Two roles**: the **controller** decides why and how data is used. The **processor** works with it on his behalf, such as a cloud provider.

The largest fines go up to 20 million euros, or 4 per cent of the yearly turnover worldwide, whichever is higher.

## Keep less
The cheapest protection is not to have the data.

- **Do not ask for it.** A form for visitors needs no birthday.
- **Delete it in time.** Write down for each kind how long you need it, and let a program do the rest.
- **Give away less.** If somebody needs numbers, give him numbers and no names.

```
find ~/share/visitors -name '*.csv' -mtime +90            show files older than 90 days
find ~/share/visitors -name '*.csv' -mtime +90 -delete    delete them
cut -d, -f1,4,5 orders.csv > ~/stats.csv                  keep only columns 1, 4 and 5
```

Always look first and delete afterwards. And remember that copies are also in backups and in mailboxes.

## 72 hours
A **personal data breach** is more than theft. It is a breach of security after which personal data is lost, changed, or seen by somebody who should not see it. A mail to the wrong person is one.

Under the GDPR (articles 33 and 34) there are three steps:

| Risk for the people | What to do |
|---|---|
| Unlikely | Write it down in your own list, with the reason |
| A risk | Tell the data protection authority, without undue delay, and where possible **within 72 hours** |
| A high risk | Tell the authority, **and** the people, without undue delay and in clear words |

The clock begins when the company **becomes aware** of the breach, not when the breach happened. Nights and weekends count. If it takes longer, you must explain why.

What the notice says: what happened, which data and about how many people, what could follow from it, what you have done, and whom one can ask. If something is missing, send what you know and the rest later.

72 hours are exactly three days: aware on Monday at 09:00 means Thursday at 09:00.

The EU has been talking since the end of 2025 about changing this (96 hours, and only for a high risk). While this lesson was written, in December 2026, it was only a proposal. Always look up what counts today.

## Other laws in one line each
- **USA**: no single law for everything. Among others HIPAA for health data, and state laws such as the CCPA in California.
- **Brazil**: LGPD. **India**: Digital Personal Data Protection Act, 2023. Both have similar basic ideas.
- **NIS2** in the EU is about the security of important companies, with short times for reporting incidents.
- **PCI DSS** is not a law. It is a set of rules from the card companies for everybody who handles card data.

A later module goes deeper into standards and compliance.

## Walkthrough
1. `grep -rlE '[a-z.]+@[a-z.-]+' ~/share | wc -l`: three files.
2. Price list: Public. Berths: Internal. Customers and visitor book: Confidential. Sick notes and bank accounts: Restricted.
3. Health data is in `sick-notes.csv`.
4. `chmod 600 ~/share/sick-notes.csv`
5. Advertising: purpose limitation. Form: data minimisation. Applications: storage limitation.
6. `find ~/share/visitors -name '*.csv' -mtime +90 -delete`
7. `cut -d, -f1,4,5 ~/share/orders.csv > ~/stats.csv`
8. `grep -ri 'tom ellis' ~/share | wc -l`: 5 lines.
9. Mailbox: `Here is what we have, and what we delete`.
10. Aware on Monday, 16 November, 14:20. The 72 hours end on 2026-11-19 at 14:20.
11. Encrypted laptop: only our own list. Open list: the authority. Sick notes: the authority and the people.
12. Mailbox, Mary: `What we know now, and the rest will follow`.

## Further reading
- [The text of the GDPR, article 33](https://gdpr-info.eu/art-33-gdpr/)
- [ICO: UK GDPR guidance and resources](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/)
- [NIST Privacy Framework](https://www.nist.gov/privacy-framework)
