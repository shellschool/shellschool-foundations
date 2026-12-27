# Annex A: from risks to controls

## What you'll learn
- The way from a risk to a control
- The four themes of Annex A, with 93 controls
- To write a **Statement of Applicability** that survives questions
- What belongs into a treatment plan

The names and descriptions of the controls in this lab are in our own words. For real work you need the text of ISO/IEC 27001 and 27002. This is no legal advice.

## From the risk to the control
You know the risk register from module 19: likelihood, impact, treatment, owner. ISO/IEC 27001 asks for the same steps, in clause 6.1:

1. Rate the risks with a method that gives similar results when you repeat it (6.1.2).
2. For each risk above your limit: reduce it, avoid it, share it, or accept it (6.1.3).
3. Choose the **controls** that you need for this treatment.
4. Compare them with **Annex A**, so that nothing is forgotten.
5. Write the **Statement of Applicability**.
6. Make a **treatment plan**, and let the owners of the risks approve it, together with what is left of each risk.

The order matters. Who begins with the list of controls buys things and looks for a reason afterwards.

| Risk | Treatment | Control |
|---|---|---|
| R1, a stolen password | Reduce: a thief needs a second thing | 8.5, 6.3 |
| R2, ransomware | Reduce the damage: a copy that nobody reaches | 8.13 |
| R5, water in the cellar | Avoid: nothing stands there any more | 7.5 |
| R6, a lost berth plan | Accept: 2 points | none |

## The four themes
Annex A of the edition of 2022 has **93 controls** in four themes. Their numbers begin with 5, because they are the chapters of ISO/IEC 27002.

| Theme | Number | Controls | Examples |
|---|---|---|---|
| Organisational | 5.1 to 5.37 | 37 | Rules, access, suppliers, incidents |
| People | 6.1 to 6.8 | 8 | Contracts, training, working at home |
| Physical | 7.1 to 7.14 | 14 | Doors, cameras, disks |
| Technological | 8.1 to 8.34 | 34 | Sign-in, backup, logs, secure coding |

**Eleven were new in 2022**: threat intelligence (5.7), cloud services (5.23), readiness of IT for a crisis (5.30), watching the premises (7.4), configuration (8.9), deletion (8.10), masking of data (8.11), prevention of data leaks (8.12), monitoring (8.16), web filtering (8.23) and secure coding (8.28).

The edition of 2013 had 114 controls in 14 groups. If somebody shows you numbers such as A.9.2.3, the document is old.

## The Statement of Applicability
The **Statement of Applicability**, short **SoA**, is one table. For every control it says

- whether it is needed, and **why**
- whether it is **in place**
- if it was left out: **why**

An auditor reads it first, because it shows in ten minutes how you think. The certificate names its version.

**Good reasons to include a control**: a risk that it treats, a law, a contract. Good practice is a reason, too, but a weak one: it is true for nearly everything. Look for the closest reason.

**Good reasons to leave one out**: there is nothing here for it. Nobody else writes programs for us, so there is nothing to watch over (8.30).

**Bad reasons**: too expensive, nobody likes it, we have never needed it. If a control is needed and not there yet, the honest entry is "applies, not yet".

Annex A is a checklist, not a fence. You may use controls from other places. You only have to compare.

## How to find gaps
The tool of this lab writes the statement into a table. The terminal finds what the eye misses:

```
grep ',no,' ~/isms/soa.csv                        what is left out?
cut -d, -f4 ~/isms/soa.csv | sort | uniq -c       which reasons are used, and how often?
grep -E ',(Partly|Not yet)$' ~/isms/soa.csv       what is still open?
```

The most dangerous gap is a risk above the limit to which no control points. It means: we have seen it, and we do nothing. Go through the numbers of the risks, and look for each of them among the reasons.

## The treatment plan
What applies and is not finished goes into the **risk treatment plan**: what, who, until when, with which money. Open points are allowed. Open points without a name and a date are not.

The **owner of a risk** approves the plan and accepts what is left, the **residual risk**. The owner is the person who can decide about it and who has to live with the result. This is hardly ever the IT.

## Freeze a version
A statement changes several times a year. The auditor needs the version that was in force on a certain day. So give it a number, and make sure that nobody changes the old file by accident:

```
cp ~/isms/soa.csv ~/isms/soa-1.0.csv
chmod 444 ~/isms/soa-1.0.csv
```

`444` means: everybody may read, nobody may write.

## Walkthrough
1. R1: Reduce, a second factor. R2: Reduce, one copy offline. R5: Avoid or Reduce. R6: Accept.
2. 5.1 Partly, 5.15 Yes, 5.19 Partly, 5.23 Not yet, 5.24 Yes. The reasons: a contract, a law, or a risk that fits.
3. 6.3 Not yet, 6.5 Yes, 6.7 Partly.
4. 7.2 Yes, 7.4 Yes, 7.6 does not apply, 7.10 Not yet.
5. 8.5 Partly, 8.7 Yes, 8.8 Partly, 8.10 Partly, 8.13 Partly, 8.15 Yes, 8.23 Yes, 8.24 Yes, 8.28 Not yet, 8.30 does not apply.
6. `Check the statement`: no gaps.
7. Five new ones: 5.23, 7.4, 8.10, 8.23 and 8.28.
8. `grep ',no,' ~/isms/soa.csv`: 7.6 and 8.30.
9. R5 has no control in this list. 7.5, protection against nature, is missing.
10. `grep -E ',(Partly|Not yet)$' ~/isms/soa.csv > ~/isms/plan.csv`
11. Paige is the owner. Name, date and score in the register. Yes, Annex A is a checklist.
12. `cp ~/isms/soa.csv ~/isms/soa-1.0.csv; chmod 444 ~/isms/soa-1.0.csv`

## Further reading
- [ISO: ISO/IEC 27002, information security controls](https://www.iso.org/standard/75652.html)
- [NIST SP 800-30: guide for conducting risk assessments](https://csrc.nist.gov/pubs/sp/800/30/r1/final)
- [CIS Controls: another list, free to read](https://www.cisecurity.org/controls)
