# Data about people

Behind every line in a table is a person. Find out where Harbourline keeps data about people, sort it, throw away what is too old, answer a customer who wants to know everything, and watch the 72 hours after a breach.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/19-security-concepts/11-privacy) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Where are the people?

### 1. Where are people in our files? How many files below `~/share` contain mail addresses?

Before you can protect data about people, you must know where it is. A mail address is a good trace, because it nearly always belongs to a person. Let the computer search through all files, and print only the names of those in which it finds one.

- `grep -r` goes through all folders below, `-l` prints only the names of files, and `-E` allows patterns.
- `grep -rlE '[a-z.]+@[a-z.-]+' ~/share`

**Answer:** `3`

### 2. Open the **Data Map**, and give each of the six entries its class

Now sort. Four classes, and for each of them a question: what happens if a stranger reads it, to us and to the people in it? Do not give everything the highest class. If everything is important, nobody pays attention any more.

- Price list `Public`, berths `Internal`, customers and visitor book `Confidential`, sick notes and bank accounts `Restricted`.

### 3. The GDPR protects some kinds of data more than others, for example health. In which file below `~/share` is such data?

Some data can hurt a person for a whole life: an illness, a religion, a political opinion. The GDPR calls them special categories, and it is forbidden to use them without a very good reason. Which file is it?

- Look at the names of the files: `ls ~/share`
- Which of them tells something about the health of colleagues?

**Answer:** `sick-notes.csv`

### 4. Everybody on this server can read this file. Change that: only its owner

You have just given this file the highest class. But a class is only a word, if nobody acts on it. Look at the rights of the file, and compare them with the sentence "only Lily may read it". In this lab, you are its owner.

```
chmod 600 ~/share/sick-notes.csv
```

## Keep less

### 5. Three colleagues have a question. Open **Questions of the week**, and find the principle that answers it (the first three entries)

Three colleagues have an honest question. None of them wants to do harm. You do not need a lawyer for the answer, only the principles from the lesson. Ask each time: why did we get this data, do we need it, and for how long?

- Advertising: `Purpose limitation`.
- Form: `Data minimisation`.
- Applications: `Storage limitation`.

### 6. The visitor book is kept for 90 days. Delete all files in `~/share/visitors` that are older, and only those

The rule says 90 days, and there are visitors from April in the folder. Old data is a present for every thief, and it helps nobody. Let `find` do the work. But look first, and delete afterwards, because `-delete` does not ask.

```
find ~/share/visitors -name '*.csv' -mtime +90
find ~/share/visitors -name '*.csv' -mtime +90 -delete
```

### 7. A university wants to count containers. It needs only container, weight and country. Make `~/stats.csv` from `~/share/orders.csv`, without any person in it

The university is a good partner, and its question is a good one. But for counting containers it needs no names. Give it exactly the columns that it needs. Then nobody can lose something there that it should never have had.

```
cut -d, -f1,4,5 ~/share/orders.csv > ~/stats.csv
```

## What do you know about me?

### 8. Tom Ellis asks what we know about him. How many lines below `~/share` contain his name?

Everybody may ask a company what it knows about him, and normally it has one month for the answer. A company that does not know where its data is has a problem now. You have cleaned up, so it takes you a minute. A search by name does not find everything: the newsletter list knows him only by his mail address. In a real request, search for the address, too.

- Search in all folders, and do not care about capital letters: `grep -ri`.
- `grep -ri 'tom ellis' ~/share`

**Answer:** `5`

### 9. Now answer his mail in the **Mailbox**

He wants everything to be deleted. And he wants his containers on the ship on Friday. Both together do not work, and he probably does not know that. Go through the kinds of data: what must you keep, what do you need, and what can go?

- `Here is what we have, and what we delete`

## The clock

### 10. Read the mail about the laptop of Jason. When do the 72 hours end?

In Martin's mail there are four times. The laptop was lost on Friday. On Monday morning Jason had a bad feeling. But when did the **company** know that it is really gone? From this moment on the clock runs, day and night.

- It counts when Jason told Martin: Monday, 16 November, 14:20.
- 72 hours are exactly three days, so the end is at the same time of the day.

**Answer:** `2026-11-19 14:20`

### 11. Three breaches wait in **Questions of the week**. Decide for each: who has to know?

Not every breach has to be reported, and not every one may stay a secret. The question is always the same: what can happen to the **people** in the data? Unlikely, possible, or high: that decides who must be told.

- Laptop: `Only write it down in our own list`.
- List: `Tell the authority within 72 hours`.
- Sick notes: `Tell the authority within 72 hours, and also the people`.

### 12. Mary needs a text for the authority. Choose it in the **Mailbox**

The authority does not expect a novel, and also no perfect investigation. It wants to know in time what happened, whom it concerns, and what you do about it. Compare the three drafts with the list in the lesson.

- `What we know now, and the rest will follow`
