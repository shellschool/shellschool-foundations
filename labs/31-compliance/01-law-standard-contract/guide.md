# Which rules are there?
## shall > Shall, should, may
A standard is a list of requirements with explanations around them. In between are recommendations and permissions, and all of them look alike. The small word decides: only "shall" is a requirement. Count them, and you know how much work this document really is.
? `grep` finds lines with a word. One of its options counts them, so that you do not have to.
? `grep -c shall ~/library/has-7.txt`
? The answer is **5**.
~ ans 8: This is shall and should together. Should is only a recommendation.
~ ans 10: Not all of these lines are requirements. Which word makes one?
~ prog grep
## kinds > Four kinds of rules
Who has written the rule? That is the whole trick. A parliament writes laws. Experts of an organisation write standards, for everybody who wants them. Two parties write a contract. And your own management writes policies. Click on a row, read the note, and choose.
? Look at the column "Written by". Parliament and Congress are easy.
? A bank and a customer appear beside "us": these are contracts. ISO, the PCI council and the Harbour Association publish for a whole trade.
? UK GDPR and HIPAA: `Law`. Harbour Bank and Northgate: `Contract`. PCI DSS, ISO/IEC 27001 and HAS-7: `Standard`. Password rules: `Policy`.
~ if rule.pci.kind == Law: Many people think so. But no parliament has decided it. Who is the PCI Security Standards Council?
~ if rule.has.kind == Policy: Mary follows it, but she has not written it. The Harbour Association has published it for everybody.
## binds > The register of obligations
The same standard can be a strict duty for one company and a hobby for another. What makes the difference is a law or a signature. Go through the eight rules again, and ask each time: what would happen today, if we did not care about it?
? PCI DSS has no police. But the agreement with Harbour Bank points to it, and Mary has signed this one.
? A draft is not signed. Health data from the USA does not exist here. ISO/IEC 27001 is voluntary until somebody signs something.
? UK GDPR: `A law says so`. Card agreement, PCI DSS: `We signed a contract`. Password rules, HAS-7: `We decided it ourselves`. ISO/IEC 27001, Northgate, HIPAA: `It does not count for us`.
~ if rule.north.binds ~ /signed/: Read the note: it is a draft, and nobody has signed it.
~ if rule.pci.binds ~ /law/: No law in this country says "keep PCI DSS". Which paper does?
# Read what you sign
## contract > Shall, should, may
Security duties hide in contracts between prices and friendly words. Read each line with three questions: is it a duty, is it a duty for us, and is it about security or proof? Click on a line to mark it. "Check my marks" tells you how many are still missing.
? Look for "Harbourline shall". There are lines on both pages.
? A line that gives Northgate a right can contain a duty for us in its second half.
? Mark 4.1, 4.2, 4.3 and 4.5 on the first page, 5.1 and 5.2 on the second. Then press `Check my marks`.
~ if doc.north.wrong >= 1: At least one mark is too much. Who has to do it, we or Northgate? Is it about security?
~ if doc.north.found == 5: One is missing. Read the line about the yearly audit to its end.
## date > Shall, should, may
A duty without a date is a wish. This one has a date, and it is closer than it looks: a certificate needs a working management system, some months of records, an internal audit, and two visits of an auditor.
? It is on the second page of the contract, "Proof and payment".
? Line 5.1 names the day.
? The answer is **2027-06-30**.
~ ans 2027-01-30: Read line 5.1 once more.
## day > When two rules disagree
The contract gives 24 hours, counted from the moment when we become aware of it. Not from the moment when it happened, and not from the next working day. `date` can calculate with times, so that nobody has to do it in the head at night.
? `date -d` understands a day, a time and "24 hours" together. Do not write a plus sign after the time.
? `date -d '2026-11-18 16:30 24 hours' '+%F %R'`
? One day later at the same time: **2026-11-19 16:30**.
~ ans 2026-11-21 16:30: This is the time limit of the law, for the authority. The contract with the customer is faster.
~ ans 2026-11-17 17:30: This is earlier than the incident. A plus sign after a time means a time zone. Leave it out.
~ prog date
## wins > When two rules disagree
Our policy says that logs are deleted after 30 days. The contract wants 12 months. If both are signed, somebody who obeys our own policy breaks the contract, every single day. The policy has to give way. Change it, but leave the other rules as they are.
? You can use the editor `nano`, or let `sed` replace the text.
? `sed -i 's/OLD/NEW/' file` changes a file in place.
? `sed -i 's/30 days/12 months/' ~/policies/logging.txt`
! sed -i 's/30 days/12 months/' ~/policies/logging.txt
~ if has(/home/learner/policies/logging.txt, /365 days/): Nearly the same, but contracts are read word by word. Write 12 months.
~ prog sed
# One control, many rules
## topic > One control, many rules
Seventeen lines from four rule books. Read them by topic and not by book, and they shrink to six subjects. The one with the most lines is where good work pays off best. Cut out the third column, sort it, and count.
? `cut -d, -f3` prints only the third column. `sort | uniq -c` counts equal lines.
? `cut -d, -f3 ~/register/requirements.csv | sort | uniq -c | sort -rn`
? With five lines it is **access control**.
~ ans logging: Three rules ask for it. One topic has more.
~ ans suppliers: Four rules. One topic has more.
~ prog cut
## once > One control, many rules
Martin will build one log server. Who is happy with it? Give him the list of all rules that ask for logging, so that he sees the strictest number, and so that you can show the same evidence to all of them later. This is called mapping.
? `grep` finds the lines, and `>` writes them into a file.
? Search for the word at the end of the line, so that nothing else slips in: `',logging$'`
? `grep ',logging$' ~/register/requirements.csv > ~/register/logging.csv`
! grep ',logging$' ~/register/requirements.csv > ~/register/logging.csv
~ if exists(/home/learner/register/logging.csv) && !has(/home/learner/register/logging.csv, /4.2,logging/): The file is there, but a line is missing. Look at it with `cat`.
~ prog grep
## old > The register of obligations
Whoever works with an old edition works on the wrong list. Certificates for the edition of 2013 have been worthless since the end of October 2025. So check your library once a year, and write down when you did it. The index shows who has forgotten it.
? `cat ~/library/index.csv` and look for the oldest date in the last column.
? It is ISO/IEC 27001 in the edition of 2013. The lesson names the current one.
? The current edition is from **2022**.
~ ans 2013: This is the old edition, which stands in our index. Which one replaced it?
# Tell the truth
## claims > What you may claim
Sales people love short sentences. Your job is not to forbid them, but to make them true. Three questions help: who has checked it, against what, and for which part of the company? If one answer is missing, the sentence is not finished.
? Nobody can certify that a whole company keeps the GDPR.
? The certificate for the data centre is real, but it belongs to the provider, and it has a scope.
? GDPR: `No, nobody has certified that`. Data centre: `Only with the scope beside it`. HAS-7: `Yes, this is true`.
~ if case.c2.v ~ /Yes/: A customer would think that Harbourline has a certificate. Whose is it?
~ if case.c3.v ~ /No/: The sentence says "ourselves". It claims no certificate.
## website > What you may claim
This sentence has been on our website for a month. Nobody meant harm: somebody thought that the certificate of the provider is ours. For a customer who relies on it, this makes no difference. Correct it today, not after the audit.
? Look at the file: `cat ~/website/trust.html`. You can change it with `nano`, or with `sed`.
? In `sed`, a slash inside the text needs a backslash: `ISO\/IEC`
? `sed -i 's/Harbourline is ISO 27001 certified/Harbourline is working towards ISO\/IEC 27001/' ~/website/trust.html`
! sed -i 's/Harbourline is ISO 27001 certified/Harbourline is working towards ISO\/IEC 27001/' ~/website/trust.html
~ prog sed
~ if has(/home/learner/website/trust.html, /27001 compliant/): Compliant, says who? Write what is true: working towards ISO/IEC 27001.
