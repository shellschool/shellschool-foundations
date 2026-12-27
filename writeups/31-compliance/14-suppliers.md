# Questions to and from suppliers

Northgate sends a questionnaire with ten questions, and Simon has already ticked "yes" ten times. Check every answer on the server before it goes out. Then turn around: find out which of your own suppliers could hurt you, and read their answers with a sharp eye.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/31-compliance/14-suppliers) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Is it true?

### 1. Check Simon's answers. How many of the people in `/srv/it/mfa.csv` have a second factor?

Simon has a second factor, so he thinks that everybody has one. The question says "all employees". Martin keeps a small table. Count before you believe, and count both: those with a yes, and all together. You will need both numbers for the answer.

- `cat /srv/it/mfa.csv` shows the table.
- `grep -c ',yes$' /srv/it/mfa.csv` counts the lines that end with yes.

**Answer:** `8`

### 2. How many old log files does `/etc/logrotate.d/harbour` keep, and one is made each month?

"I think so" is no answer to a question about twelve months. The program that looks after old logs has a small file with rules. Two lines count: how often a new file begins, and how many old ones are kept. Multiply them, and you have the time.

- `cat /etc/logrotate.d/harbour`
- `monthly` means one file for each month. The number stands behind `rotate`.

**Answer:** `12`

### 3. One contract with a supplier has ended. Which **login** does this supplier still have on this server?

Question eight is about suppliers whose contract has ended. One has, three weeks ago. He looked after the printers, and he could sign in from his own office. Does this door still exist? Ask the server for his name.

- `cat ~/suppliers/ended.txt` names the supplier.
- `getent passwd` prints all accounts with their description. Search in it.

**Answer:** `skerry`

### 4. Now correct the **Questionnaire of Northgate Foods**. Every one of the eight answers must be true

Now you know enough. Go through the eight questions, look at the evidence that each note names, and choose the answer that you could defend in front of a judge. Three of Simon's answers may stay. Five may not. Behind a "no" there will be a date and a plan, not a full stop.

- Passwords `Yes`, second factor `Partly`, logs `Yes`, restore `Yes`, penetration test `No`, certificate `No`, software `Not applicable`, access of suppliers `No`.

### 5. And repair what you have found: lock the account of the former supplier

You have written "no". Now make sure that it can be a yes next week. The account was used for a good reason, but nobody needs it any more. Lock it completely: the password, and the account itself, so that a forgotten key does not work either.

```
sudo usermod -L -e 1 skerry
```

### 6. Simon is afraid of the word no. Take his call in **Three telephone calls**

Simon sells, and to him a "no" sounds like a closed door. He is a good colleague, he only sees it from the other side. Explain to him what a false yes can cost, and then give him something better: a sentence that a customer likes to read.

- `"A no with a date and a plan`, and then `"Eight of fourteen people.`

## Our own suppliers

### 7. Now our own suppliers. In `~/suppliers/list.csv`: which supplier gets **data of customers or colleagues** and was **never** checked?

Turn around. Seven companies work for us, and our list has a column for the last check. Four times it says "never". That is no problem for the coffee. For which of the four is it one? Look at the column with the data.

- The third column says whether the supplier gets data, the sixth one when he was checked.
- `awk -F, '$3=="yes" && $6=="never" {print $1}' ~/suppliers/list.csv`

**Answer:** `Lantern Payroll`

### 8. Not everybody needs forty questions. Sort four suppliers in **How closely do we look?**

If you ask everybody everything, nobody reads the answers. So sort. The question is not what a supplier costs, but what he could cost us. Think of data, of access, also through the door, and of the morning on which he does not come.

- Tidewater `High`, Bean and Barrel `Low`, Lantern `High`, Gull Cleaning `Medium`.

### 9. Lantern has answered within an hour. Read its twelve answers, and mark what does not fit together

Lantern was quick: twelve answers in an hour. Each one sounds good. Read them again, but now as a story about one company. How many people work there? Who does what? Which answer belongs to another question? Good answers are short, concrete, and sometimes a bit embarrassing.

- Mark 3, 5, 7, 9 and 11.
- Then `Check my marks`.

### 10. Call Keith Hurst about these answers

Do not send Lantern away. Your colleagues want their salary on Friday, and strange answers often have a harmless reason. Call, be friendly, and be exact. At the end you should know who sees our data, and what you get in the place of the certificate.

- `"Some of your answers`, `"What can they see?`, `"We need something in its place`.

### 11. Lantern sends a new contract. Mark the clauses with a problem

Keith has sent a draft with seven clauses. Four are good, and you can keep them for other contracts. In three of them, something is missing, or a right goes away. Read slowly: the dangerous words are small and polite.

- Mark 2, 5 and 7.
- Then `Check my marks`.

### 12. Write down that Lantern was checked today: change `never` to `2026-11-18` in its line of `~/suppliers/list.csv`

A check that nobody has written down has never happened. In a year, somebody will look for this date, perhaps an auditor, perhaps you. Change only the line of Lantern. The coffee may stay at "never" with a good conscience.

```
sed -i '/^Lantern Payroll/s/never$/2026-11-18/' ~/suppliers/list.csv
```
