# Questions to and from suppliers

## What you'll learn
- To answer a security questionnaire so that it stays true
- To sort suppliers by risk
- To read answers as a whole, and find what does not fit together
- What belongs into a contract, and what to do at its end

This lesson is no legal advice. For the wording of contracts, ask a lawyer.

## Why everybody asks everybody
You know the reasons from the last labs: ISO/IEC 27001 has four controls about suppliers (5.19 to 5.22), PCI DSS wants a list of providers (12.8), the GDPR wants a contract (article 28), NIS2 and DORA want the whole supply chain under control. So your customers ask you, and you ask your suppliers.

A **questionnaire** is the usual tool. Some companies write their own, others use a standard one, for example the CAIQ of the Cloud Security Alliance or the SIG. If you have a SOC 2 report or a certificate with the right scope, many questions fall away.

## Answering truthfully
A questionnaire is not a form, it is a promise. In many contracts, the answers become a part of it. A wrong "yes" can end the contract, and after an incident it is the first page that a lawyer looks for.

| Answer | When |
|---|---|
| **Yes** | You can show it, today |
| **Partly** | With a number: how much, who, until when, and what protects the customer in the meantime |
| **No** | With a plan and a date, or with the reason why it is not needed |
| **Not applicable** | There is nothing here for it. With one sentence why |

Read every word: "**all** employees", "in the **last 12 months**", "**independent**". And check the answer at the source, before you write it:

```
grep minlen /etc/security/pwquality.conf        the length of passwords
grep -c ',yes$' /srv/it/mfa.csv                 how many have a second factor?
cat /etc/logrotate.d/harbour                    monthly, and rotate 12: twelve old files
getent passwd | grep -i skerry                  does a former supplier still have an account?
```

Keep your answers with the evidence and the date in one place. The next questionnaire asks the same things in other words, and then you need ten minutes instead of two days. But check the dates each time.

If you find a gap while you answer, repair it, and say that you have. That is exactly what the customer hopes for.

## Which supplier needs a closer look?
Three questions decide, and the price is not one of them:

1. Which **data** does he get?
2. Which **access** does he have, to systems or to the building?
3. How much do we **depend** on him? What happens tomorrow, if he is gone tonight?

| Group | What we do |
|---|---|
| **High** | Independent report or certificate, contract with security clauses, a look every year |
| **Medium** | A short questionnaire, a look every two or three years |
| **Low** | Nothing special |

Forty questions to a coffee roaster only make sure that nobody has time for the payroll service.

```
awk -F, '$3=="yes" && $6=="never" {print $1}' list.csv      data, and never checked
```

## Reading the answers
Read all answers together, as a story. Do they fit?

- **Contradictions**: a company with six people has a security team of twelve.
- **Advertising** instead of an answer: "military-grade", "state of the art", "fully secure".
- **An answer to another question**: "every month, by ourselves" is no independent test.
- **Something said by accident**: "no subcontractors" and "our support in Manila".
- **Certificates**: whose is it, which scope, which edition, until when, and who has issued it?

A strange answer is a reason for a telephone call, and not yet a verdict. Often somebody was in a hurry. "No" and "one incident, in 2025" are good signs: here somebody has thought before he wrote.

## In the contract
What you want to have in writing:

- the **measures**, as an annex, and that they may not become worse
- a **time** for reports about incidents, in hours. It must be shorter than your own time limits
- **subcontractors** only with your agreement
- the right to an **audit** or to an independent report
- what happens at the **end**: data back in a common format, deletion, confirmation
- a **contact** who answers at night

And what to look for in his draft: vague words such as "when it seems appropriate", the right to change everything alone, and no liability for anything.

## At the end
When a contract ends, go through the list of what this supplier has: accounts, remote access, keys, certificates, data. Take all of it back on the same day.

```
sudo usermod -L -e 1 skerry       lock the password, and let the account expire
sudo passwd -S skerry             the status: L means locked
```

`-L` alone only locks the password. Somebody with an SSH key could still get in. The date of expiry (`-e 1` is 2 January 1970) shuts the account completely. The files of the account stay for the investigation.

## Walkthrough
1. `grep -c ',yes$' /srv/it/mfa.csv`: 8 of 14.
2. `grep rotate /etc/logrotate.d/harbour`: 12.
3. `getent passwd | grep -i skerry`: the login `skerry`.
4. Yes: passwords, logs, restore. Partly: second factor. No: penetration test, certificate, access of suppliers. Not applicable: software of others.
5. `sudo usermod -L -e 1 skerry`
6. A no with a date. Eight of fourteen, with a date.
7. The awk line above: Lantern Payroll.
8. Tidewater and Lantern: High. Coffee: Low. Cleaning: Medium.
9. Mark 3, 5, 7, 9 and 11.
10. Ask for help. What can they see? Something in its place.
11. Mark 2, 5 and 7.
12. `sed -i '/^Lantern Payroll/s/never$/2026-11-18/' ~/suppliers/list.csv`

## Further reading
- [NCSC: supply chain security guidance](https://www.ncsc.gov.uk/collection/supply-chain-security)
- [Cloud Security Alliance: Cloud Controls Matrix and CAIQ](https://cloudsecurityalliance.org/research/cloud-controls-matrix)
- [NIST SP 800-161: cybersecurity supply chain risk management](https://csrc.nist.gov/pubs/sp/800/161/r1/upd1/final)
