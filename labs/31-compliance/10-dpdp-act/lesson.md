# India's DPDP Act

## What you'll learn
- What the Act covers, and which part of it counts when
- Its words, compared with those of the GDPR
- Consent, notice, children and breaches in India
- What a company has to prepare until May 2027

This lesson shows the state of **27 December 2026**, in simple words. It is **no legal advice**. Rules and dates can still change: look at the website of the ministry (MeitY) and of the Data Protection Board before you decide something.

## The Act and the Rules
The **Digital Personal Data Protection Act, 2023** was passed in August 2023. For two years, hardly anything happened. On 13 November 2025, the government published the **Digital Personal Data Protection Rules, 2025**, together with a timetable of three waves:

| Date | What came or comes into force |
|---|---|
| **13 November 2025** | Definitions, and the Data Protection Board of India |
| **13 November 2026** | Registration of Consent Managers |
| **13 May 2027** | Nearly everything else: notice, consent, security, breaches, children, rights, transfers, penalties |

Until 13 May 2027, most duties do not bind anybody. In November 2026, the Board had no members yet either. But the date is printed in the Gazette, and it does not wait. In 2026 the ministry also proposed a shorter time for the largest companies, and an order of October 2026 repaired the wording of two sentences, about the consent for children and about audits. As of 27 December 2026, the three dates above stood unchanged.

**One rule counts today already**: since 2022, the Indian computer emergency team, **CERT-In**, demands that security incidents are reported within **6 hours**. This has nothing to do with personal data, and it stays in force beside the Act.

## For whom?
The Act counts for personal data in **digital** form, or data that is digitised later:

- processed in India, or
- processed anywhere, if goods or services are offered to people in India (section 3).

It does not count for private use at home, nor for data that the person has made public. Paper that is never digitised is outside.

## Two dictionaries
| DPDP Act | GDPR |
|---|---|
| **Data Fiduciary** | Controller |
| **Data Principal** | Data subject |
| **Data Processor** | Processor |
| **Data Protection Board of India** | Supervisory authority |
| **Consent Manager**: a registered company through which people manage their consents | nothing like it |
| **Significant Data Fiduciary**: named by the government, with extra duties such as an officer in India, a yearly impact assessment and an audit | nothing like it |

There is no group of "special categories" such as health or religion: all data is treated alike. And the Act speaks nearly only to the Fiduciary. He answers for what his processors do.

## Two ways to process data
1. **Consent** (section 6). It must be free, specific, informed, unconditional and unambiguous, with a clear action. So a box that is ticked in advance is no consent. It is limited to the data that the purpose needs, and it must be as easy to take back as to give.
2. **Certain legitimate uses** (section 7): a closed list. For example: the person has given her data voluntarily for a certain purpose and has not said no, a duty from another law, a medical emergency, a disaster, and purposes of the employment.

**There are no "legitimate interests"**, and no general basis "contract". Whoever comes from Europe must look at each activity again.

**The notice** (section 5, rule 3) comes before or together with the question. It must be understandable **on its own**, in plain language, with an itemised list of the data, the purpose and the service, and the way to take back the consent, to use the rights and to complain to the Board. The person can choose English or any of the 22 languages in the Eighth Schedule of the constitution.

**Children** are all people under **18**. A parent must agree in a verifiable way. Tracking children and advertising aimed at them are forbidden (section 9), with a few exceptions.

## Every breach counts
| | GDPR | DPDP Act, from 13 May 2027 |
|---|---|---|
| Which breaches? | Authority: unless a risk is unlikely. People: only with a high risk | **Every** breach, to the Board **and** to every affected person |
| When? | Authority: 72 hours | Both: **without delay**. The details to the Board within **72 hours** |

The message to a person has five parts (rule 7): what happened, how large and when. What it may mean for her. What was done. What she can do for her own safety. Whom she can ask.

## Numbers to remember
| What | How much |
|---|---|
| Logs and the data that belongs to them are kept (rules 6 and 8) | at least **one year** |
| Answer to a grievance (rule 14) | within **90 days** at the latest |
| Details of a breach to the Board (rule 7) | **72 hours** |
| Security incident to CERT-In | **6 hours** |
| Penalty for missing security measures | up to **250 crore rupees** (2.5 billion) |
| Penalty for breaches that were not reported, or for duties to children | up to **200 crore rupees** |

After the purpose has ended, or if the consent is taken back, data must be erased, also at the processor, unless a law demands that it is kept. The year for the logs is such a case.

**Transfers** out of India work the other way round than in Europe: they are allowed, unless the government restricts a country. As of December 2026, no country was on such a list. But the European side has its own rules: data that comes from the UK or the EU to India needs a safeguard.

## Checking consents in a table
```
SELECT how, count(*) FROM consents GROUP BY how;
SELECT * FROM consents WHERE born > DATE '2008-11-18';                 under 18 today
SELECT * FROM consents WHERE purpose = 'adverts';
DELETE FROM advert_list WHERE person IN ('...', '...');
```

Somebody who was born **after** 18 November 2008 is not yet 18 today. Do not delete rows from the table of the consents itself: it is your proof of what was given and taken back.

## Walkthrough
1. Fiduciary: Controller. Principal: Data subject. Processor: Processor. Board: Supervisory authority. Consent Manager: Nothing like it.
2. Board: 13 November 2025. Consent Managers: 13 November 2026. The rest: 13 May 2027.
3. `echo $(( ($(date -u -d 2027-05-13 +%s) - $(date -u -d 2026-11-18 +%s)) / 86400 ))`: 176.
4. ShipSync: Yes. Paper: No.
5. Demanded: 2, 3, 5, 7, 9. Must not be in it: 4, 6, 8.
6. Two consents were ticked in advance.
7. Dora Lane and Stella Grant are under 18 without a parent.
8. Delete Emily Ross, Irene Moss and Stella Grant from `advert_list`.
9. `log_retention_days = 365`, `grievance_answer_days = 90`, `consent_box_preselected = no`.
10. Add what the person can do, and a contact.
11. `date -d '2027-01-12 21:15 6 hours' '+%F %R'`: 2027-01-13 03:15.
12. Look at each activity again. Tell the person and the Board. Nothing extra. Repair the consents first.

## Further reading
- [The text of the Act, Ministry of Electronics and IT](https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf)
- [The text of the Rules in the Gazette of India, Ministry of Electronics and IT](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf)
- [CERT-In: directions of 28 April 2022](https://www.cert-in.org.in/Directions70B.jsp)
