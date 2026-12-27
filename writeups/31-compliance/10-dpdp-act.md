# India's DPDP Act

Harbourline opens an office in Mumbai, and a new law comes with it. Much looks like the GDPR, and that is the trap: other words, no legitimate interests, eighteen instead of thirteen, and no breach that is too small. Prepare everything for 13 May 2027.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/31-compliance/10-dpdp-act) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A new law

### 1. Open **Two dictionaries**. Which word of the GDPR is nearest to each word of the Indian Act?

A new law has new words, and behind most of them stands somebody that you know already. Find him, and you understand half of the Act in five minutes. For one of the five there is no counterpart in Europe. Read the notes: what does this person or office do?

- Fiduciary `Controller`, Principal `Data subject`, Processor `Processor`, Board `Supervisory authority`, Consent Manager `Nothing like it`.

### 2. The Act comes in three waves. In **Does it count, and since when?**, answer the first three questions

"The Act is in force" and "the Act is not in force yet" are both half true. It comes in three waves, and it is worth knowing which part has arrived. Many websites still show old dates. The three answers stand in the timetable of the lesson.

- Board: `Since 13 November 2025`.
- Consent Managers: `Since 13 November 2026`.
- Consent, rights, breaches: `Only from 13 May 2027`.

### 3. How many **days** are left from today, 18 November 2026, until 13 May 2027?

Our lawyer says that we have time until May. How much is that? Put a number behind it. For notices in several languages, new consents and a tested process for breaches, it is less than it sounds. Let the computer count.

- `date -u -d DAY +%s` gives the seconds since 1970. The difference divided by 86400 is a number of days.
- `echo $(( ($(date -u -d 2027-05-13 +%s) - $(date -u -d 2026-11-18 +%s)) / 86400 ))`

**Answer:** `176`

### 4. And for whom does it count? Answer the last two questions in the same window

Two questions from the office. Martin thinks that a law ends at the border. And Sarah wonders about a sheet of paper at the gate. Read the first section of the lesson about this: where are the people, and in which form is the data?

- ShipSync: `Yes`.
- Paper list: `No`.

## Yes means yes

### 5. Simon has written a notice for the drivers. Read it with two pens

Simon has written the notice for drivers with much good will. Five lines are exactly what rule 3 wants. Three lines spoil everything, because a consent that hides a second purpose or takes away a right is not worth anything. Two lines are only friendly.

- `Demanded by the Rules`: 2, 3, 5, 7, 9.
- `Must not be in it`: 4, 6, 8.
- Then `Check my marks`.

### 6. Now the consents that we have, in the table `consents`. How many of the ten were given by a box that was **ticked in advance** (`preselected`)?

ShipSync has run in a test since October, and ten people have "agreed". But how? The table says it for each of them. A box that was already ticked is no clear action of the person: she has only not noticed it. Count these first.

- `psql india -c "SELECT * FROM consents"` shows all ten.
- `psql india -c "SELECT how, count(*) FROM consents GROUP BY how"`

**Answer:** `2`

### 7. In India, a child is everybody **under 18**. How many of the ten were under 18 on 18 November 2026, and have no confirmation of a parent?

Sixteen-year-olds drive no lorries, but some help in the family firm and use the app. In Europe, many of them could agree themselves. In India, the limit is 18, without exception for clever ones. Who was born after 18 November 2008, and has no parent who agreed?

- The column is `born`. Under 18 means: born after `2008-11-18`.
- `psql india -c "SELECT person, born, how FROM consents WHERE born > DATE '2008-11-18'"` shows three. Look at the last column.

**Answer:** `2`

### 8. The table `advert_list` is used for advertising. Delete everybody from it whose consent is **not valid**: ticked in advance, taken back, or a child

Now the result of it. Four people get advertising calls. Compare each of them with the consents: ticked in advance, taken back, or a child? Then take them off the list. But leave the table of the consents as it is. It is the proof.

```
psql india -c "DELETE FROM advert_list WHERE person IN ('Emily Ross', 'Irene Moss', 'Stella Grant')"
```

## Ready for May

### 9. Three settings in `~/india/shipsync.conf` do not fit to the Rules: how long logs are kept, how long a grievance may take, and the box. Correct them

Three numbers and one box decide whether the program keeps the Rules by itself. 90 days for logs was enough in Europe. Here it is too short: one year at least. And 120 days for an answer is too long. Change only what is wrong. The other settings are fine.

```
sed -i -e 's/^log_retention_days = .*/log_retention_days = 365/' -e 's/^grievance_answer_days = .*/grievance_answer_days = 90/' -e 's/^consent_box_preselected = .*/consent_box_preselected = no/' ~/india/shipsync.conf
```

### 10. Compare the draft `~/india/breach-message.txt` with `~/india/rule7.txt`. Two points are missing. Add two lines, `What you can do: ...` and `Contact: ...`

A message that you write in the night of the breach is a bad message. So write it now. The draft is honest and short, but the person who reads it asks at once: "And what shall I do? And whom can I call?" Rule 7 wants exactly these two answers.

```
echo 'What you can do: hang up if somebody asks for a password, and tell us.' >> ~/india/breach-message.txt
echo 'Contact: Sarah Shaw, privacy@harbourline.example' >> ~/india/breach-message.txt
```

### 11. Besides the DPDP Act, CERT-In wants to hear about security incidents within **6 hours**, already today. You notice one on 12 January 2027 at 21:15. When is the time over?

Not everything waits for May. CERT-In wants to hear about security incidents within six hours, and this rule is four years old. It does not ask whether personal data was touched. Six hours are over before the office opens. So somebody needs this telephone number at home.

- `date` can add hours. Write no plus sign after the time.
- `date -d '2027-01-12 21:15 6 hours' '+%F %R'`

**Answer:** `2027-01-13 03:15`

### 12. Mary and Sarah make a plan. Open **The plan until May**

Sarah wants to take the European papers and change the flag. Four questions show whether this works. In each of them, Europe and India go different ways. Think of what you have learned in this lab, and forget for a moment what you know from the last two.

- `Look at each activity again`, `Tell the person and the Board`, `Nothing extra`, `Repair the consents`.
