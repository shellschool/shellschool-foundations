# The frame
## clauses > The clauses 4 to 10
Seven clauses, seven kinds of work. You do not have to know the text by heart, but you must know where to look: an auditor will say "show me 9.3", and he means the yearly review with Mary. Choose a row, read the note, and find the main word.
? The rows are already in the order of the standard.
? "Belongs to the system": context. "Mary signs": leadership. "Train and documents": support.
? From top to bottom: `4 Context`, `5 Leadership`, `6 Planning`, `7 Support`, `8 Operation`, `9 Checking`, `10 Improvement`.
~ if task.look.clause ~ /^10/: An audit finds mistakes. Repairing them comes after that, in the next clause.
~ if task.train.clause ~ /^5/: The management gives the money. But training and documents have a clause of their own.
## circle > The clauses 4 to 10
Plan, do, check, act: this is how you repair a bicycle, too. Most companies are good at the first two. An ISMS shows itself in the other two: does anybody look whether it works, and does anything change afterwards?
? Deciding and preparing is Plan. Carrying it out is Do.
? The audit is Check. Repairing the cause is Act.
? The first three rows `Plan`, training `Plan` or `Do`, carrying out `Do`, audit and review `Check`, repair `Act`.
~ if task.fix.pdca == Do: You act on something that a check has found. That is the last part of the circle.
## drafts > The scope
Everybody has an idea of what "our ISO" should cover. The scope decides how much work it is, how much it costs, and what it is worth. Open each draft, look at the facts in the second tab, and ask yourself: could a stranger draw a line around it?
? Martin promises everything. Does he also run the crane?
? Simon's scope is clear. But what does the customer want to see on the certificate?
? Martin: `Too vague`. Simon: `Too small`. Lily: `Good`.
~ if case.s2.v ~ /Too vague/: It is very clear: two computers. What is missing in it?
## scope > The scope
Now write it. Four lines are enough for the beginning: what, where, the interfaces, and what is not included. The template keeps the words at the start of each line, so that the auditor finds them. Facts only, no advertising.
? First `cp ~/isms/scope-template.txt ~/isms/scope.txt`, then open the copy with `nano` or in the editor.
? The facts are in `~/isms/facts.txt`. The servers stand somewhere else, and the crane belongs to somebody else.
? Write: `Covers: the booking service`, `Location: Harbour Road 4`, `Interfaces: Tidewater Hosting`, `Not included: the crane, run by Quayside Cranes`.
! cp ~/isms/scope-template.txt ~/isms/scope.txt
! sed -i -e 's/^Covers: .*/Covers: development, operation and support of the booking service/' -e 's/^Location: .*/Location: Harbour Road 4/' -e 's/^Interfaces: .*/Interfaces: servers at Tidewater Hosting/' -e 's/^Not included: .*/Not included: crane and yard, run by Quayside Cranes/' ~/isms/scope.txt
~ if has(/home/learner/isms/scope-template.txt, /booking/): You have changed the template. Copy it to `scope.txt`, so that the next colleague finds an empty one.
~ if exists(/home/learner/isms/scope.txt) && !has(/home/learner/isms/scope.txt, /Tidewater/): Who runs the servers? That is an interface, and it belongs into the third line.
## mary > The part of the management
Without the management, an ISMS is a hobby of the IT team. Mary has little time and good questions. Give her true answers: what she must do herself, how long it takes, and what she gets for it. A wrong answer only costs you a raised eyebrow.
? Clause 5 speaks to the management, not to the IT.
? She approves, gives time and money, and looks at the results once a year. The certificate needs about half a year.
? Choose: clause 5 is about you. Approve and look at the results. It is real, since 2024. In about half a year.
~ if fol.mary.miss >= 2: The section "The part of the management" in the lesson has all answers.
# Documents
## missing > Documents under control
Before the auditor arrives, compare what is demanded with what exists. By hand this is boring, and people make mistakes with boring things. Two sorted lists and one command do it in a second. The standard asks for proof of the yearly review: is it there?
? `ls ~/isms/docs` is one list, `~/isms/required.txt` is the other one.
? `comm -13 <(ls ~/isms/docs) ~/isms/required.txt` shows the lines that are only in the second list.
? The missing file is **management-review.txt**. No wonder: the review has never taken place.
~ ans password-rules-v1.txt: This one is there, but not demanded by name. Look for the opposite.
~ prog comm
## unsigned > Documents under control
A document that nobody has approved is a draft. That matters here, because the whole rating of risks stands on this one. `grep` normally shows lines that it finds. With a capital `-L` it shows the files in which it finds nothing.
? Go into the folder first: `cd ~/isms/docs`
? `grep -L '^Approved:' *`
? The answer is **risk-method.txt**, still at version 0.9.
~ cmd /grep -l /: A small `-l` shows the files that have such a line. You want the others: a capital `-L`.
~ prog grep
## sign > Documents under control
Mary has read the method, asked two questions, and agreed. Write it down now, with name and date. In half a year nobody will remember this morning, but the line will still be there. Leave the text below as it is.
? You can do both with `nano ~/isms/docs/risk-method.txt`.
? The second line becomes `Version: 1.0`, and below it comes the new line.
? `sed -i 's/^Version: 0.9/Version: 1.0\nApproved: Mary Oakley, 2026-11-18/' ~/isms/docs/risk-method.txt`
! sed -i 's/^Version: 0.9/Version: 1.0\nApproved: Mary Oakley, 2026-11-18/' ~/isms/docs/risk-method.txt
~ if has(/home/learner/isms/docs/risk-method.txt, /^Approved: Mary/m) && has(/home/learner/isms/docs/risk-method.txt, /0\.9/): The approval is there. Now the version: an approved document is not 0.9 any more.
~ prog sed
## overdue > Documents under control
Every document has a line that says when somebody should look at it again. A date in the past is an easy finding for an auditor, and it is always the same one: the document that everybody knows and nobody reads. Show all these lines at once.
? `cd ~/isms/docs; grep '^Next review' *`
? Today is 18 November 2026. Which dates are before that? One of the two files has been replaced.
? It is **security-policy.txt**, due since 16 June 2026.
~ ans password-rules-v1.txt: Overdue as well, but it was replaced by version 2.0. Nobody has to review it any more.
~ prog grep
## archive > Documents under control
The old rules say: eight characters, and a new password every 30 days. If a new colleague finds this file first, he follows it, and he has done nothing wrong. Do not delete it: somebody may ask next year what was in force in 2025.
? `mv` moves a file. The folder `~/isms/archive` exists already.
? `mv ~/isms/docs/password-rules-v1.txt ~/isms/archive/`
! mv ~/isms/docs/password-rules-v1.txt ~/isms/archive/
~ if gone(/home/learner/isms/docs/password-rules-v1.txt) && gone(/home/learner/isms/archive/password-rules-v1.txt): Now it is gone for good. Reset the lab, and move it to the archive.
~ prog mv
# Goals with a number
## goals > Objectives that can be measured
Read each line and imagine the last day of the year. Two colleagues stand in front of it. If they can argue whether it was reached, it is a wish. If they only have to look at a list, it is an objective. Choose the pen first, then click on the lines.
? Look for numbers and dates.
? "Much more", "aware" and "seriously" cannot be measured like this.
? `Can be measured`: 2, 4 and 5. `Only a wish`: 1, 3 and 6. Then `Check my marks`.
~ if doc.goals.wrong >= 1: At least one line has the wrong colour. Is there a number in it, and a time?
## measure > Objectives that can be measured
Now measure an objective that runs already. It is easy to say "nearly all". The file has twenty updates and the days they took. Count those with 14 days or less, and divide. And do not be afraid of the result: this is what clause 9 is made for.
? The days are in the fifth column. `awk -F,` splits at the comma, and `$5` is the fifth column.
? `awk -F, 'NR>1 && $5>14' ~/isms/measure/updates.csv` shows those that took too long. How many of 20 are left?
? 17 of 20 are in time: **85** per cent. The objective of 95 was missed, and all three late ones are on files01.
~ ans 17: This is the number of updates in time. How many per cent of 20 is it?
~ ans 15: That is the part which came too late. The objective counts the others.
~ prog awk
