# Design review: eight old principles

Jason has written three pages about version 2. Read them like a friend with sharp eyes, name the principle that each weak point breaks, and recommend something that Nora can build.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/29-threat-modelling/09-design-review) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Read it like a friend

### 1. Read the design. Which new kind of data comes to us from strangers?

Before you look for mistakes, understand what is really new. Something comes into the house that was not there before. Whoever sends it is unknown to you, and it is not only text any more.

- Read paragraph 1 in `Design Review`.
- What can a customer upload?

**Answer:** `photos`

### 2. Paragraph 2: comment on it. Which principle is broken, and what do you recommend?

Jason is right: one check less is faster. But the address of the photo has a number at the end. You know this story from lab 2. It shows why one check at the entrance is not enough, if there are other doors behind it.

- `Check every time`, and `Check for each photo, with every request`.

### 3. Paragraph 3: what happens when something breaks?

Nobody notices this sentence on a normal day. Now imagine that you want to see the photos of others. You do not need to break the service that says no. It is enough to keep it busy for two seconds.

- `Closed by default`, and `Refuse the request, with a friendly message`.

### 4. Paragraph 4: the account that can do everything

"We never have to think about rights again." This sentence is a promise to an attacker as well. A program that opens files of strangers is the most likely place for a hole. So it should have the fewest keys in its pocket.

- `Least privilege`, and `Give it an account of its own, with only the rights that it needs`.

### 5. Carry it out. Change `grants.sql`: the photo program gets only what `tables.txt` says

Now your comment becomes real. Jason has written the rights for the new account already, but with the word `ALL`. The table in `tables.txt` says what the program needs. What is not in the file stays forbidden by itself.

```
printf -- '-- Rights of the new photo program in the database\nCREATE ROLE photo_app LOGIN;\nGRANT SELECT, INSERT ON photos TO photo_app;\nGRANT SELECT ON orders TO photo_app;\n' > grants.sql
```

## Eight weak points

### 6. Two paragraphs trust in the wrong thing: number 6 in silence, number 7 in one person. Comment on both

One door is protected by silence, and one by a second click. Both work until the first person who means harm. Ask both times: what does somebody need who wants to get through? If the answer is "nothing that he does not have", there is no lock.

- Paragraph 6: `No secret design`, a key for the partner.
- Paragraph 7: `Two keys`, another person must confirm.

### 7. Paragraph 8: files of strangers beside our own programs

A disk costs 60 pounds. For this, files of unknown people would lie in the one folder from which the server starts programs. Then only one single check stands between a "photo" and a program that runs.

- `Share little`, and `Keep the photos in a place of their own, from which nothing is ever started`.

### 8. Paragraph 9: Jason wants to write it himself

This one is hard to see, because it looks like diligence. Programs that open pictures belong to the most attacked pieces of code in the world, and ciphers that somebody has invented alone are broken again and again. Less code in your house is better.

- `Keep it simple`, and `Take a library that many people use and maintain`.

### 9. Paragraph 11 is "very safe". For whom?

On paper this is the safest paragraph of all. Now imagine Lily with forty photos on a Friday afternoon, and a list of codes on the desk. What will she do? She is not careless. She wants to finish her work.

- `Easy to do right`, and `Sign in once in the morning, with a security key`.

### 10. A good review also says what is good. How many of the twelve paragraphs need no comment?

Four paragraphs are good. A reviewer who finds something in every line is read once, and never again. So look over your comments: eight, each one with a principle and with a recommendation that really changes something.

- The end of the window counts your comments. It should say 8.
- If a remark below a comment is red, choose again. If a comment stands on a fine paragraph, press `Remove the comment`.

**Answer:** `4`

## Decide and remember

### 11. Send your review: approve the design, or request changes?

Jason wanted a quick look, and he is proud of his work. Still, you say what is true: not like this. "Request changes" is not a refusal. It says: with these eight points it will be good, and then I will gladly look again.

- `Request changes`.

### 12. In a year, somebody will ask why the photos lie in a place of their own. Complete `decisions/0007-photo-storage.md`: status `accepted`, one sentence for the decision, one for the reason

The document will be forgotten. The folder with the decisions stays beside the code. One file, one question, one answer and its reason. Write it for a person who comes to the team in two years.

```
sed -i 's/^Status: proposed/Status: accepted/; s/^## Decision$/&\nThe photos go to a place of their own, from which nothing is ever started./; s/^## Reason$/&\nA file that slips through our check must not become a program./' decisions/0007-photo-storage.md
```
