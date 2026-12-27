# Annex A: from risks to controls

The standard offers 93 controls. You do not need all of them, but you must decide about every single one, and say why. Treat four risks, build the most important document of ISO 27001, and defend it against questions.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/31-compliance/03-controls-and-soa) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## From the risk to the control

### 1. First the risks. Open the **Risk Register**: choose a treatment for R1, R2, R5 and R6, and for the first three also **how**

Before you look at any control, look at the risks. What do we do about each of them? The answers in the register name the control in brackets, so you see how a treatment leads to a number in Annex A. Pay attention to the score that is left afterwards.

- R1: `Reduce`, `A second factor for everybody`.
- R2: `Reduce`, `One copy of the backup offline`.
- R5: `Avoid`, `Move server and paper`.
- R6: `Accept`.

## Decide about controls

### 2. Now the controls. In the **Statement of Applicability**, decide the five controls of theme 5: do they apply, why, and are they in place?

Five controls about the organisation. For each: does it apply, why do we need it, and is it really there? Read the facts slowly. "There is a paper" is not the same as "it works", and "Partly" is an honest word that auditors like to read.

- 5.1 `Partly`, 5.15 `Yes`, 5.19 `Partly`, 5.23 `Not yet`, 5.24 `Yes`.
- For all five, `Contract with Northgate` is a good reason.

### 3. Theme 6, people: three controls

Technology does not click on false sign-in pages, people do. So the standard has a theme of its own for them: before, during and after their time in the company. Which of our risks begins with a person who left, and which one with a person who was tricked?

- 6.3: `R1 stolen password`, `Not yet`. 6.5: `R4 former colleague`, `Yes`. 6.7: `R1 stolen password`, `Partly`.

### 4. Theme 7, places: four controls. One of them does not apply to us

Doors, cameras, disks. One of these four controls has nothing to protect in our building. Leaving it out is not laziness, it is correct, as long as the reason is written beside it. Another one is needed badly, and it lies in a drawer.

- 7.2 `Yes`, 7.4 `Yes`, both `Good practice for everybody`. 7.6: `No, leave it out`, `We do not have this activity`. 7.10: `Law: UK GDPR`, `Not yet`.

### 5. Theme 8, technology: ten controls. One of them does not apply to us

Ten technical controls. Here it is tempting to write "Yes" everywhere, because some tool is always running. Ask harder: for everybody? Tested? In time? And for the reason: which risk becomes smaller because of this control?

- 8.5 R1 `Partly`, 8.7 R2 `Yes`, 8.8 R3 `Partly`, 8.10 UK GDPR `Partly`, 8.13 R2 `Partly`, 8.15 Contract `Yes`, 8.23 R1 `Yes`, 8.24 UK GDPR `Yes`, 8.28 R3 `Not yet`, 8.30 `No, leave it out`, `We do not have this activity`.

### 6. Press **Check the statement**. It has to be complete, without a single gap

The button does what an auditor does with a ruler: line by line, is there a decision, a reason, a state? And do they fit to the facts? Click on an entry of the list below to jump to the control.

- Repair every line, then press `Check the statement` again, until it says `Complete`.

### 7. Four themes, 93 controls. Eleven of them were new in 2022. How many of these new ones are among your 22?

Eleven controls came into the list in 2022, because the world had changed: cloud, data that nobody deletes, home-made software. A company that shows a list without them works with the old edition. Look through your 22 and count.

- Each new one says "New in 2022" in its description. There is also a list in the lesson.
- There is one in theme 5, one in theme 7, and the rest are in theme 8.

**Answer:** `5`

## Look for what is missing

### 8. The tool has written the statement to `~/isms/soa.csv`. Which **two** controls are left out? Give their numbers

Your decisions stand in a file now, and a file can be searched. What was left out is what an auditor asks about first, so you should be able to name it without looking for long. The third column says yes or no.

- `cat ~/isms/soa.csv` shows the columns: control, name, applies, reason, status.
- `grep ',no,' ~/isms/soa.csv`

**Answer:** `7.6 and 8.30`

### 9. Compare the list of reasons in the window with `~/isms/risks.csv`. One risk with 10 points or more is offered as a reason for **none** of the 22 controls, because none of them treats it. Which one?

Now the other direction. Every risk above the limit needs at least one control that points to it. If there is none, the statement and the register do not fit together. This is the most valuable check of all, and hardly anybody does it.

- `cat ~/isms/risks.csv` has six risks. One of them has only 2 points, and it was accepted.
- Open any control in the window, and look at the list of reasons. Which number between R1 and R5 is not in it?

**Answer:** `R5`

### 10. The auditor will ask what is still missing. Write all lines with `Partly` or `Not yet` from the statement into `~/isms/plan.csv`

What applies and is not finished becomes the plan of the next months. You do not have to type it: the statement has all lines already. Take only those that end with one of the two words. Later, a name and a date are added to every line.

```
grep -E ',(Partly|Not yet)$' ~/isms/soa.csv > ~/isms/plan.csv
```

### 11. Somebody must accept what is left of a risk. Open **The owner of the risk**

A control makes a risk smaller, never zero. Somebody has to say: with the rest I can live. It must be the right person, and you must be able to show it in a year. Three short questions, and none of them is about technology.

- `Paige, because she is the owner`.
- `With her name, the date and the score`.
- `Yes.
- Annex A is a checklist`.

### 12. Freeze this version: copy the statement to `~/isms/soa-1.0.csv`, and take away the right to write from everybody

Next month the statement will look different. But the certificate will name a version, and in two years somebody may ask what it said. Give this one a number, and protect it from a wrong key press.

```
cp ~/isms/soa.csv ~/isms/soa-1.0.csv
chmod 444 ~/isms/soa-1.0.csv
```
