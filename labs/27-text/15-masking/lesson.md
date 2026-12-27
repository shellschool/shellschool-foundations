# Clean before you share

## What you'll learn
- Which things in a log point to a person
- How to hide them and keep the log useful
- How to replace names so that events still belong together
- Why "without names" and "hashed" are not the same as anonymous

## What is in your logs?
**Personal data** is everything that can point to a person, directly or together with something else. You will find more of it than you think:

| Kind | Examples |
|---|---|
| Direct | Name, mail address, phone number, photo |
| Indirect | IP address, badge number, customer number, licence plate |
| Together | Age, department and site |
| Not personal, but secret | Passwords, tokens, keys, card numbers |

The last row is the worst one. A **token** in a log lets anybody act as this user until it expires. If you find a password in a log, it is not enough to hide it in the copy: it has to be changed, and the program must stop writing it.

Before you share data, ask in this order:

1. **Do they need it at all?** What you do not send cannot leak. This is the principle of **data minimisation**.
2. Can it be shorter: fewer days, fewer columns, only the errors?
3. What is left: hide, round or replace it.

In many countries this is the law. In the European Union it is the GDPR.

## Three ways to hide a value
| Way | Example | The reader still sees |
|---|---|---|
| Mask | `card=****4444`, `<email>` | That there was a value |
| Round | `192.0.2.0`, `20-29` | The area, the group |
| Replace | `user-07` | Which events belong together |

Choose by what the reader needs. To find a bug in the memory of a server, nobody needs an address of a customer. To find out why one user is logged out again and again, you need to see that it is always the same one, but not who.

## A file with rules
Write your rules into a file, one per line, and run them all in one go: `sed -E -f mask.sed app.log > share/app.log`. Always start from the **original**. If you find something new, add a rule and run it again.

```
# mask.sed
s/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]+/<email>/g
s/((token|password)=)[^& ]+/\1***/g
s/(card=)[0-9]+([0-9]{4})/\1****\2/
s/\b(([0-9]{1,3}\.){3})[0-9]{1,3}\b/\10/g
s/phone="[^"]*"/phone="***"/
```

| Rule | Idea |
|---|---|
| Mail | Everything around an `@` that may be a part of an address |
| Token | Group 1 is the name with the equals sign. Then everything up to `&` or a space |
| Card | The first digits disappear, the last four stay. This is what card companies allow you to show |
| Address | Group 1 is the first three numbers. `\1` and then a `0` |

`\10` looks strange. sed knows only `\1` to `\9`, so this is group 1 and then a zero.

Test every rule twice: does it catch everything, and does it leave the rest alone? `diff original copy | head` shows what has changed.

## The same name, the same number
A **pseudonym** is a replacement that is always the same for the same person. awk does it with an array: at the first meeting, a name gets the next number, and later it is looked up.

```
awk -F, -v OFS=, '
    NR == 1 {print; next}
    !($2 in m) {m[$2] = sprintf("user-%02d", ++n); print m[$2] "," $2 > "map.csv"}
    {$2 = m[$2]; $3 = "10.20.4.0"; print}' logins.csv
```

`print ... > "map.csv"` inside of awk writes into another file. This list is the key to everything. It stays with you, with `chmod 600`, or you delete it if nobody will need it.

Watch the other columns. If each person has an own computer, the address is as good as the name.

## Why a hash is not a hiding place
A **hash** such as SHA-256 is a fingerprint of a value: you cannot calculate it backwards. So people think that it hides the value. But nobody has to go backwards. If there are only 200 badges, you calculate 200 fingerprints and compare. There are fewer than ten billion phone numbers, which a normal computer tries within minutes. The same is true for mail addresses, birthdays and licence plates.

A secret value that is mixed in, a **key**, helps: without the key, nobody can calculate the list. The method is called HMAC. But for a small table, plain numbers with a list in the safe are simpler.

## Anonymous is harder than it looks
In the 1990s, a researcher showed that date of birth, sex and postal code are enough to name most people in the United States. Each of the three is harmless. The **combination** is unique.

Even what people do can give them away. In 2006, AOL published 20 million searches for researchers, with numbers instead of names. Reporters read what number 4417749 had searched for, and found the woman behind it within days.

So count the combinations. In awk, `c[$1 "," $2 "," $3]++` counts how many people share the same three values. If the answer is 1, this person can be found by everybody who knows the department.

| Remedy | Example |
|---|---|
| Leave a column out | No site |
| Round | Age 34 becomes 30-39 |
| Join small groups | "IT and office" |
| Leave out rare rows | The only director |

If every combination stands for at least *k* people, the table is called **k-anonymous**. Here you will reach k = 3. For health data, that would be far too small. And even then, if all three gave the same answer, you know the answer of each one.

| Word | Means |
|---|---|
| Pseudonymous | Somebody with the list can go back. Still personal data |
| Anonymous | Nobody can go back, not even you. Hard to reach |

## Check before you send
Search the **finished** folder, not the files that you think you have changed:

```
grep -rnE '@|password|token=[^*]|\+[0-9]{2} ' share/
```

Files have more than their content: the name of a file, its owner, and for pictures and documents the author and the place. And ask a second person to look. You know too well what should be in there.

## Walkthrough
1. `grep -oE '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+' app.log | sort -u | wc -l`
2. `grep password app.log`
3. The rule for mail in `~/mask.sed`, then `sed -E -f ~/mask.sed app.log > ~/share/app.log`
4. The rule for tokens, run it again
5. The rule for cards, run it again
6. The rules for addresses and phones, run it again
7. The awk program from this lesson, with `> ~/share/logins.csv`
8. `chmod 600 ~/map.csv`
9. A loop over all badges, compared with the hash
10. Count the combinations of `survey.csv`
11. Groups of ten years, no site
12. `grep -rE '\+[0-9]' ~/share`

## Further reading
- [NIST SP 800-122: protecting personally identifiable information](https://csrc.nist.gov/pubs/sp/800/122/final)
- [NIST SP 800-188: de-identifying government datasets](https://csrc.nist.gov/pubs/sp/800/188/final)
- [The AOL search log release](https://en.wikipedia.org/wiki/AOL_search_log_release)
- [Simple demographics often identify people uniquely, by Latanya Sweeney](https://dataprivacylab.org/projects/identifiability/)
