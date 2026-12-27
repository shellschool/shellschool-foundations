# Law, standard, contract, policy

## What you'll learn
- Four kinds of rules, who writes them, and who enforces them
- To read "shall", "should" and "may" as a lawyer or an auditor reads them
- What to do when two rules disagree
- What "compliant", "certified" and "attested" really mean

These labs explain ideas for beginners, with an invented company. They are **no legal advice**. Laws differ between countries, and they change. The facts here are as of December 2026. In a real case, ask a person who does this for a living.

## Four kinds of rules
**Compliance** means: you keep the rules that count for you, and you can show it. So the first question is never "are we compliant?" It is "with what?"

| Kind | Who writes it | Why it counts for you | If you break it |
|---|---|---|---|
| **Law** | A parliament or government | You are in its territory, or do business there | Fines, orders, courts |
| **Standard** | Experts of an organisation such as ISO or the PCI council | Only if a law or a contract points to it, or you choose it | Alone: nothing. You lose the certificate |
| **Contract** | Two parties | You have signed it | You pay damages, or lose the customer |
| **Policy** | Your own management | You work there | A talk with your boss, or more |

One word more: a **framework**, such as the NIST Cybersecurity Framework, is a collection of good ideas in a useful order. Nobody can certify you for it. Module 24 is about frameworks.

In the European Union there are two kinds of law that you will meet often. A **regulation** counts directly in all member states, such as the GDPR. A **directive** tells the states what to reach, and each one writes its own law for it, such as NIS2.

## Shall, should, may
In standards and good contracts, small words have a fixed meaning:

| Word | Meaning |
|---|---|
| **shall**, in contracts and laws also **must** | A requirement. No excuse |
| **should** | A recommendation. Another way is possible, with a good reason |
| **may** | A permission |
| **can** | It is possible |

Reading a rule means looking for these words, and asking **who** shall do it. "Northgate shall name a contact" is not your duty. A right of the other side can hide a duty for you: "Northgate may audit" means that you have to let them in.

```
grep -c shall has-7.txt        count the lines with the word
grep -n shall has-7.txt        show them, with line numbers
```

## The register of obligations
Write all rules into one list. For each of them: what is it, why does it count for us, which articles matter, who looks after it, when did somebody check it last. This list is called a **register of obligations**, or legal register. Control 5.31 of ISO/IEC 27002 asks for one.

Three things surprise beginners:

- **Write down what does not count**, with the reason. Then nobody has to ask again.
- **A draft binds nobody.** Before the signature you can change a contract, after it you cannot. Security people should read contracts early.
- **Rules have editions.** ISO/IEC 27001 has the edition of 2022, and certificates for the edition of 2013 ended on 31 October 2025. PCI DSS has version 4.0.1. An old edition in your list is a mistake that an auditor finds in one minute.

## One control, many rules
Laws and standards ask for the same few things again and again: know who has access, keep logs, look after suppliers, report incidents. So do not work through them one after the other. Build **one** good control, and write beside it which rules it satisfies. This is called **mapping**.

```
cut -d, -f3 requirements.csv | sort | uniq -c | sort -rn      which topic do most rules ask for?
grep ',logging$' requirements.csv > logging.csv               all rules for one control
```

If the rules demand different numbers, take the strictest one. Who keeps logs for 12 months has also kept them for 90 days. But be careful with data about people: there, "longer" is not stricter. It can be forbidden.

## When two rules disagree
- **Law beats contract, contract beats policy.** A policy cannot allow what a contract forbids, and a contract cannot allow what a law forbids.
- Often it is no conflict at all, but **two duties**. The law wants a report to the authority within 72 hours. The contract wants a report to the customer within 24 hours. You do both.
- If your policy says less than what you have signed, change the policy. A wrong policy is worse than none: it proves that you did it on purpose.

```
date -d '2026-11-18 16:30 24 hours'                 when does a time limit end?
sed -i 's/30 days/12 months/' logging.txt            change a text in a file
```

Write no plus sign after a time, also not with a space. `date` would read `16:30 +24` as a time zone, and the result is wrong by days, without any warning.

## What you may claim
| Word | Who has checked it |
|---|---|
| **Compliant** | Perhaps nobody. Ask: with what, and who says so? |
| **Self-assessed** | The company itself, against a list |
| **Attested** | An independent accountant has written a report, such as SOC 2 |
| **Certified** | An accredited body has checked a management system and issued a certificate, such as ISO/IEC 27001 |

**Accredited** means that a national body, in the UK it is UKAS, checks the checkers. A certificate always has a **scope**: the part of the company for which it counts. A certificate of your cloud provider covers the provider, not you.

A false claim is not only embarrassing. It can break the law against misleading advertising, and a customer who trusted it can go to court.

## Walkthrough
1. `grep -c shall ~/library/has-7.txt`: 5 requirements.
2. UK GDPR and HIPAA: Law. Card agreement and Northgate: Contract. PCI DSS, ISO/IEC 27001, HAS-7: Standard. Password rules: Policy.
3. UK GDPR: a law says so. Card agreement and PCI DSS: we signed a contract. Password rules and HAS-7: we decided it ourselves. ISO, Northgate and HIPAA: they do not count today.
4. Mark 4.1, 4.2, 4.3, 4.5, 5.1 and 5.2. Then `Check my marks`.
5. 30 June 2027.
6. `date -d '2026-11-18 16:30 24 hours' '+%F %R'`: 2026-11-19 16:30.
7. `sed -i 's/30 days/12 months/' ~/policies/logging.txt`
8. `cut -d, -f3 ~/register/requirements.csv | sort | uniq -c | sort -rn`: access control.
9. `grep ',logging$' ~/register/requirements.csv > ~/register/logging.csv`
10. ISO/IEC 27001 has the edition of 2022.
11. GDPR: nobody has certified that. Data centre: only with the scope. HAS-7: true.
12. `sed -i 's/Harbourline is ISO 27001 certified/Harbourline is working towards ISO\/IEC 27001/' ~/website/trust.html`

## Further reading
- [ISO: what is a standard, and how is it made?](https://www.iso.org/standards.html)
- [European Union: types of legislation](https://european-union.europa.eu/institutions-law-budget/law/types-legislation_en)
- [UKAS: what is accreditation?](https://www.ukas.com/accreditation/about/)
