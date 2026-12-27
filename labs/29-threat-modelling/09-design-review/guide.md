# Read it like a friend
## new > Before the first line of code
Before you look for mistakes, understand what is really new. Something comes into the house that was not there before. Whoever sends it is unknown to you, and it is not only text any more.
? Read paragraph 1 in `Design Review`.
? What can a customer upload?
? **photos**
~ ans orders: Orders have been coming in since the first day. What is new?
~ ans codes: Those are only for the office. What do strangers send?
## once > Eight principles
Jason is right: one check less is faster. But the address of the photo has a number at the end. You know this story from lab 2. It shows why one check at the entrance is not enough, if there are other doors behind it.
? Press `Comment` beside paragraph 2. First comes the principle, then the recommendation.
? The check happens once, on the page. Which principle says that each access counts?
? `Check every time`, and `Check for each photo, with every request`.
~ if rev.false > 0: One of your comments is on a paragraph that is fine. Open it and press `Remove the comment`.
## fail > How they look when they are broken
Nobody notices this sentence on a normal day. Now imagine that you want to see the photos of others. You do not need to break the service that says no. It is enough to keep it busy for two seconds.
? The service says yes, no or nothing. What does the shop do with nothing?
? When something breaks, the door should fall shut.
? `Closed by default`, and `Refuse the request, with a friendly message`.
## all > How they look when they are broken
"We never have to think about rights again." This sentence is a promise to an attacker as well. A program that opens files of strangers is the most likely place for a hole. So it should have the fewest keys in its pocket.
? What does the program need for its work?
? Which principle says that nobody gets more than that?
? `Least privilege`, and `Give it an account of its own, with only the rights that it needs`.
## grants > Least privilege, in a database
Now your comment becomes real. Jason has written the rights for the new account already, but with the word `ALL`. The table in `tables.txt` says what the program needs. What is not in the file stays forbidden by itself.
? `cat tables.txt grants.sql`. Two tables are needed, with different rights.
? Remove the line with `ALL`. Two new lines begin with `GRANT`.
? `GRANT SELECT, INSERT ON photos TO photo_app;` and `GRANT SELECT ON orders TO photo_app;`
! printf -- '-- Rights of the new photo program in the database\nCREATE ROLE photo_app LOGIN;\nGRANT SELECT, INSERT ON photos TO photo_app;\nGRANT SELECT ON orders TO photo_app;\n' > grants.sql
~ if has(/home/learner/review/grants.sql, /^GRANT ALL/m) && has(/home/learner/review/grants.sql, /photos TO/): The new line is there. But the old one with `ALL` still gives everything away. Remove it.
~ if has(/home/learner/review/grants.sql, /(customers|payments) TO/): The program needs nothing from this table. Leave it out.
~ prog nano
# Eight weak points
## secret > How they look when they are broken
One door is protected by silence, and one by a second click. Both work until the first person who means harm. Ask both times: what does somebody need who wants to get through? If the answer is "nothing that he does not have", there is no lock.
? Paragraph 6: only the address protects. Everybody who sees it once is in.
? Paragraph 7: the same person enters and confirms. How many keys are there?
? Paragraph 6: `No secret design`, a key for the partner. Paragraph 7: `Two keys`, another person must confirm.
~ if rev(p6): Paragraph 6 is done. Now the refunds in paragraph 7.
~ if rev(p7): Paragraph 7 is done. Now the address in paragraph 6.
## folder > Eight principles
A disk costs 60 pounds. For this, files of unknown people would lie in the one folder from which the server starts programs. Then only one single check stands between a "photo" and a program that runs.
? Who uses this folder, and who should have nothing to do with each other?
? The principle says: use as few things as possible together.
? `Share little`, and `Keep the photos in a place of their own, from which nothing is ever started`.
## own > How they look when they are broken
This one is hard to see, because it looks like diligence. Programs that open pictures belong to the most attacked pieces of code in the world, and ciphers that somebody has invented alone are broken again and again. Less code in your house is better.
? He writes "I write my own". How much is there to check afterwards?
? The principle is the first one in the table.
? `Keep it simple`, and `Take a library that many people use and maintain`.
## people > Easy to do right
On paper this is the safest paragraph of all. Now imagine Lily with forty photos on a Friday afternoon, and a list of codes on the desk. What will she do? She is not careless. She wants to finish her work.
? Which principle is about people and their daily work?
? The safe way must be the comfortable one.
? `Easy to do right`, and `Sign in once in the morning, with a security key`.
## fine > How to write a comment
Four paragraphs are good. A reviewer who finds something in every line is read once, and never again. So look over your comments: eight, each one with a principle and with a recommendation that really changes something.
? The end of the window counts your comments. It should say 8.
? If a remark below a comment is red, choose again. If a comment stands on a fine paragraph, press `Remove the comment`.
? The paragraphs 1, 5, 10 and 12 are fine: **4**.
~ ans 8: That is the number of the weak ones. How many are left?
~ if rev.false > 0: A comment stands on a paragraph that is fine. Open it and remove it.
~ if rev.found < 8 && rev.found > 4: Not all weak points are described yet. They are in the paragraphs 2, 3, 4, 6, 7, 8, 9 and 11.
# Decide and remember
## send > How to write a comment
Jason wanted a quick look, and he is proud of his work. Still, you say what is true: not like this. "Request changes" is not a refusal. It says: with these eight points it will be good, and then I will gladly look again.
? Two buttons stand at the end of the document.
? Would you like the design to be built as it stands today?
? `Request changes`.
~ if rev.verdict ~ /^approve/: Then Jason would begin on Monday, with all eight weak points. Use the other button.
## record > Decision records
The document will be forgotten. The folder with the decisions stays beside the code. One file, one question, one answer and its reason. Write it for a person who comes to the team in two years.
? Open `decisions/0007-photo-storage.md` in the editor. `proposed` becomes `accepted`.
? Below `Decision`: where do the photos go? Below `Reason`: what must not happen?
? Decision: `The photos go to a place of their own, from which nothing is ever started.` Reason: `A file that slips through our check must not become a program.`
! sed -i 's/^Status: proposed/Status: accepted/; s/^## Decision$/&\nThe photos go to a place of their own, from which nothing is ever started./; s/^## Reason$/&\nA file that slips through our check must not become a program./' decisions/0007-photo-storage.md
~ if has(/home/learner/review/decisions/0007-photo-storage.md, /Status:\s*accepted/): The status is right. Now one full sentence below `Decision`, and one below `Reason`.
~ if has(/home/learner/review/decisions/0007-photo-storage.md, /Status:\s*proposed/) && has(/home/learner/review/decisions/0007-photo-storage.md, /## Reason\s+(?!##)\S/): The text is there. The status still says `proposed`.
