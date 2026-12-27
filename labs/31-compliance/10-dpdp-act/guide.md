# A new law
## words > Two dictionaries
A new law has new words, and behind most of them stands somebody that you know already. Find him, and you understand half of the Act in five minutes. For one of the five there is no counterpart in Europe. Read the notes: what does this person or office do?
? Who decides why data is used? Whose data is it?
? A Board that examines and punishes is an authority.
? Fiduciary `Controller`, Principal `Data subject`, Processor `Processor`, Board `Supervisory authority`, Consent Manager `Nothing like it`.
~ if word.p.eu == Controller: "Principal" sounds like a boss. In this Act, it is the person to whom the data relates.
## waves > The Act and the Rules
"The Act is in force" and "the Act is not in force yet" are both half true. It comes in three waves, and it is worth knowing which part has arrived. Many websites still show old dates. The three answers stand in the timetable of the lesson.
? The first wave brought the definitions and the Board.
? The second one, exactly a year later, was only about Consent Managers. All the rest is still to come.
? Board: `Since 13 November 2025`. Consent Managers: `Since 13 November 2026`. Consent, rights, breaches: `Only from 13 May 2027`.
~ if case.t3.v ~ /2025/: The Rules were published then. But nearly all duties of companies got eighteen months of time.
## days > The Act and the Rules
Our lawyer says that we have time until May. How much is that? Put a number behind it. For notices in several languages, new consents and a tested process for breaches, it is less than it sounds. Let the computer count.
? `date -u -d DAY +%s` gives the seconds since 1970. The difference divided by 86400 is a number of days.
? `echo $(( ($(date -u -d 2027-05-13 +%s) - $(date -u -d 2026-11-18 +%s)) / 86400 ))`
? There are **176** days.
~ ans 546: This is the time from November 2025 on, eighteen months. Count from today.
~ prog date
## scope > For whom?
Two questions from the office. Martin thinks that a law ends at the border. And Sarah wonders about a sheet of paper at the gate. Read the first section of the lesson about this: where are the people, and in which form is the data?
? Our servers are in the UK. But where are the people to whom we offer the service?
? The name of the Act begins with "Digital".
? ShipSync: `Yes`. Paper list: `No`.
~ if case.s2.v == Yes: Nobody ever types it into a computer or scans it.
# Yes means yes
## notice > Two ways to process data
Simon has written the notice for drivers with much good will. Five lines are exactly what rule 3 wants. Three lines spoil everything, because a consent that hides a second purpose or takes away a right is not worth anything. Two lines are only friendly.
? Look for the list of the data, the purpose, the way back, the rights, and the language.
? What about advertising, giving up a right, and "see pages 14 to 31"?
? `Demanded by the Rules`: 2, 3, 5, 7, 9. `Must not be in it`: 4, 6, 8. Then `Check my marks`.
~ if doc.notice.found == 7: One is missing. Can somebody understand this notice without another document?
~ if doc.notice.wrong >= 1: One mark is wrong. A welcome and a good trip are neither demanded nor forbidden.
## pre > Two ways to process data
ShipSync has run in a test since October, and ten people have "agreed". But how? The table says it for each of them. A box that was already ticked is no clear action of the person: she has only not noticed it. Count these first.
? `psql india -c "SELECT * FROM consents"` shows all ten.
? `psql india -c "SELECT how, count(*) FROM consents GROUP BY how"`
? It is **2**: Harold and Emily.
~ ans 7: These were ticked by the people themselves.
~ prog psql
## child > Two ways to process data
Sixteen-year-olds drive no lorries, but some help in the family firm and use the app. In Europe, many of them could agree themselves. In India, the limit is 18, without exception for clever ones. Who was born after 18 November 2008, and has no parent who agreed?
? The column is `born`. Under 18 means: born after `2008-11-18`.
? `psql india -c "SELECT person, born, how FROM consents WHERE born > DATE '2008-11-18'"` shows three. Look at the last column.
? There are **2**: Dora and Stella. For Leon, a parent has confirmed.
~ ans 3: For one of the three, a parent has confirmed.
~ prog psql
## list > Checking consents in a table
Now the result of it. Four people get advertising calls. Compare each of them with the consents: ticked in advance, taken back, or a child? Then take them off the list. But leave the table of the consents as it is. It is the proof.
? `psql india -c "SELECT person, how, withdrawn_on, born FROM consents WHERE purpose = 'adverts'"`
? All three of them fail, each for another reason. Tom is not in this table, his consent is from the UK.
? `psql india -c "DELETE FROM advert_list WHERE person IN ('Emily Ross', 'Irene Moss', 'Stella Grant')"`
! psql india -c "DELETE FROM advert_list WHERE person IN ('Emily Ross', 'Irene Moss', 'Stella Grant')"
~ if sql(SELECT count(*) = 0 FROM advert_list): Tom is gone, too. The condition was missing. Reset the lab.
~ if sql(SELECT count(*) < 10 FROM consents): You have deleted a consent. This table is your proof, also for those that were taken back. Reset the lab.
~ prog psql
# Ready for May
## conf > Numbers to remember
Three numbers and one box decide whether the program keeps the Rules by itself. 90 days for logs was enough in Europe. Here it is too short: one year at least. And 120 days for an answer is too long. Change only what is wrong. The other settings are fine.
? One year is 365 days. The answer to a grievance may take 90 days at most.
? `nano ~/india/shipsync.conf`, or `sed -i` with three `-e`.
? `sed -i -e 's/^log_retention_days = .*/log_retention_days = 365/' -e 's/^grievance_answer_days = .*/grievance_answer_days = 90/' -e 's/^consent_box_preselected = .*/consent_box_preselected = no/' ~/india/shipsync.conf`
! sed -i -e 's/^log_retention_days = .*/log_retention_days = 365/' -e 's/^grievance_answer_days = .*/grievance_answer_days = 90/' -e 's/^consent_box_preselected = .*/consent_box_preselected = no/' ~/india/shipsync.conf
~ if has(/home/learner/india/shipsync.conf, /^log_retention_days = 90$/m): Logs must be kept for at least one year.
~ if has(/home/learner/india/shipsync.conf, /^grievance_answer_days = 120$/m): 120 days is more than the Rules allow.
~ prog sed
## message > Every breach counts
A message that you write in the night of the breach is a bad message. So write it now. The draft is honest and short, but the person who reads it asks at once: "And what shall I do? And whom can I call?" Rule 7 wants exactly these two answers.
? `cat ~/india/rule7.txt ~/india/breach-message.txt` shows both. Points 4 and 5 are missing.
? `echo 'What you can do: ...' >> ~/india/breach-message.txt` adds a line at the end.
? Add for example `What you can do: hang up if somebody asks for a password, and tell us.` and `Contact: Sarah Shaw, privacy@harbourline.example`
! echo 'What you can do: hang up if somebody asks for a password, and tell us.' >> ~/india/breach-message.txt
! echo 'Contact: Sarah Shaw, privacy@harbourline.example' >> ~/india/breach-message.txt
~ if !has(/home/learner/india/breach-message.txt, /^What happened:/m): The first lines are gone. Use `>>` to add something. Reset the lab.
~ prog echo
## six > The Act and the Rules
Not everything waits for May. CERT-In wants to hear about security incidents within six hours, and this rule is four years old. It does not ask whether personal data was touched. Six hours are over before the office opens. So somebody needs this telephone number at home.
? `date` can add hours. Write no plus sign after the time.
? `date -d '2027-01-12 21:15 6 hours' '+%F %R'`
? It is over on **2027-01-13 03:15**, in the middle of the night.
~ ans 2027-01-15 21:15: These are 72 hours, the time for the details to the Board. CERT-In is much faster.
~ prog date
## plan > Every breach counts
Sarah wants to take the European papers and change the flag. Four questions show whether this works. In each of them, Europe and India go different ways. Think of what you have learned in this lab, and forget for a moment what you know from the last two.
? There are only two ways to process data here, and no threshold for a breach.
? Transfers are allowed unless a country is restricted. And nobody has to register, except Consent Managers.
? `Look at each activity again`, `Tell the person and the Board`, `Nothing extra`, `Repair the consents`.
~ if fol.plan.miss >= 2: Look at the tables "Two dictionaries" and "Every breach counts" in the lesson.
