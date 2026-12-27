# Is it true?
## mfa > Answering truthfully
Simon has a second factor, so he thinks that everybody has one. The question says "all employees". Martin keeps a small table. Count before you believe, and count both: those with a yes, and all together. You will need both numbers for the answer.
? `cat /srv/it/mfa.csv` shows the table.
? `grep -c ',yes$' /srv/it/mfa.csv` counts the lines that end with yes.
? There are **8**, of fourteen people.
~ ans 14: These are all people in the table. How many of them have a yes?
~ ans 6: These are the ones without it.
~ prog grep
## rotate > Answering truthfully
"I think so" is no answer to a question about twelve months. The program that looks after old logs has a small file with rules. Two lines count: how often a new file begins, and how many old ones are kept. Multiply them, and you have the time.
? `cat /etc/logrotate.d/harbour`
? `monthly` means one file for each month. The number stands behind `rotate`.
? It keeps **12** old files: twelve months. So this yes is true.
~ prog cat
## left > At the end
Question eight is about suppliers whose contract has ended. One has, three weeks ago. He looked after the printers, and he could sign in from his own office. Does this door still exist? Ask the server for his name.
? `cat ~/suppliers/ended.txt` names the supplier.
? `getent passwd` prints all accounts with their description. Search in it.
? `getent passwd | grep -i skerry`: the login is **skerry**.
~ prog getent
## sheet > Answering truthfully
Now you know enough. Go through the eight questions, look at the evidence that each note names, and choose the answer that you could defend in front of a judge. Three of Simon's answers may stay. Five may not. Behind a "no" there will be a date and a plan, not a full stop.
? Yes is only for what you can show today. A planned test and an audit in January are not there yet.
? Three times `Yes`: passwords, logs, restore. For the question about software of others, there is nothing to check.
? Passwords `Yes`, second factor `Partly`, logs `Yes`, restore `Yes`, penetration test `No`, certificate `No`, software `Not applicable`, access of suppliers `No`.
~ if ans.iso.a == Yes: The certificate belongs to Tidewater, and covers its data centre. Ours is still to come.
~ if ans.rem.a == Yes: The contract ended on 31 October. You have just found the account.
~ if ans.dev.a == No: No sounds like a gap. There is no such software, so the question does not apply.
## lock > At the end
You have written "no". Now make sure that it can be a yes next week. The account was used for a good reason, but nobody needs it any more. Lock it completely: the password, and the account itself, so that a forgotten key does not work either.
? Changing accounts needs `sudo`, and the command is `usermod`.
? `-L` locks the password, `-e 1` lets the account expire.
? `sudo usermod -L -e 1 skerry`
! sudo usermod -L -e 1 skerry
~ if typed(/usermod .*-L|passwd -l/) && !expired(skerry): The password is locked. But somebody with an SSH key could still get in. Let the account expire, too: `-e 1`.
~ if tried(/userdel/): Deleting takes the name away from the old files and logs. Reset the lab, and let the account expire instead.
~ if tried(/^usermod/): This needs the rights of root: put `sudo` before it.
~ prog usermod
## simon > Answering truthfully
Simon sells, and to him a "no" sounds like a closed door. He is a good colleague, he only sees it from the other side. Explain to him what a false yes can cost, and then give him something better: a sentence that a customer likes to read.
? The answers become a part of the contract.
? A number, a date, and what protects the customer until then.
? `"A no with a date and a plan`, and then `"Eight of fourteen people.`
~ if fol.simon.miss >= 2: Read the table with the four answers in the lesson.
# Our own suppliers
## never > Which supplier needs a closer look?
Turn around. Seven companies work for us, and our list has a column for the last check. Four times it says "never". That is no problem for the coffee. For which of the four is it one? Look at the column with the data.
? The third column says whether the supplier gets data, the sixth one when he was checked.
? `awk -F, '$3=="yes" && $6=="never" {print $1}' ~/suppliers/list.csv`
? It is **Lantern Payroll**.
~ ans Skerry Print Service: No data, and the contract has ended. You have just locked its account.
~ prog awk
## tiers > Which supplier needs a closer look?
If you ask everybody everything, nobody reads the answers. So sort. The question is not what a supplier costs, but what he could cost us. Think of data, of access, also through the door, and of the morning on which he does not come.
? The price of the coffee says nothing about the risk.
? Salaries and days of illness of all colleagues: how bad would it be, if a stranger read this?
? Tidewater `High`, Bean and Barrel `Low`, Lantern `High`, Gull Cleaning `Medium`.
~ if case.t4.v ~ /Low/: Three people with a key, alone in the office, every evening.
~ if case.t3.v ~ /Medium/: It has the most sensitive data that we have.
## read > Reading the answers
Lantern was quick: twelve answers in an hour. Each one sounds good. Read them again, but now as a story about one company. How many people work there? Who does what? Which answer belongs to another question? Good answers are short, concrete, and sometimes a bit embarrassing.
? Compare answer 1 with answer 3, and look at both halves of answer 9.
? One answer is only advertising. One is about a test that nobody independent has done. And look at the date of the certificate.
? Mark 3, 5, 7, 9 and 11. Then `Check my marks`.
~ if doc.lantern.wrong >= 1: One mark is too much. An incident that somebody admits is a good sign, not a bad one.
## keith > Reading the answers
Do not send Lantern away. Your colleagues want their salary on Friday, and strange answers often have a harmless reason. Call, be friendly, and be exact. At the end you should know who sees our data, and what you get in the place of the certificate.
? Ask for help instead of accusing somebody.
? The question about Manila: what can they see? For the certificate: what else can show the same thing?
? `"Some of your answers`, `"What can they see?`, `"We need something in its place`.
~ if fol.keith.miss >= 2: Neither "all is well" nor "we stop at once" helps you. What do you need to know?
## clauses > In the contract
Keith has sent a draft with seven clauses. Four are good, and you can keep them for other contracts. In three of them, something is missing, or a right goes away. Read slowly: the dangerous words are small and polite.
? When exactly do they tell you about an incident?
? Who may change the contract, and how? And who pays, if something is lost?
? Mark 2, 5 and 7. Then `Check my marks`.
~ if doc.clauses.wrong >= 1: One mark is too much. The clause about giving back the data is a good one.
## note > Which supplier needs a closer look?
A check that nobody has written down has never happened. In a year, somebody will look for this date, perhaps an auditor, perhaps you. Change only the line of Lantern. The coffee may stay at "never" with a good conscience.
? `sed` can change something only in lines that match: `/^Lantern Payroll/s/never$/.../`
? `sed -i '/^Lantern Payroll/s/never$/2026-11-18/' ~/suppliers/list.csv`
! sed -i '/^Lantern Payroll/s/never$/2026-11-18/' ~/suppliers/list.csv
~ if has(/home/learner/suppliers/list.csv, /^Bean and Barrel,.*2026-11-18$/m): Now the coffee was checked, too, and nobody has done that. Limit the change to one line. Reset the lab, or repair it with `nano`.
~ prog sed
