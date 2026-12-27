# What is in there?
## mails > What is in your logs?
You cannot hide what you have not found. Mail addresses are easy to recognise: some characters, an `@`, some more characters. `grep -o` prints only the matches, and then you count each one once.
? Which characters can stand before and behind the `@`?
? `[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+` with `-oE`. Then each one only once.
? `grep -oE '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+' app.log | sort -u | wc -l` prints **6**.
~ cmd /^grep -c @/: That counts lines. Print only the addresses with `-o`, and then each one once.
## secret > What is in your logs?
An old form sent the password in the address of the page. So it landed in the log, in the history of the browser, and perhaps in ten other places. Search for the usual words: password, passwd, token, key, secret.
? Search for the word password.
? `grep password app.log` shows one line. The value stands behind the equals sign.
? The password is **Sail-Away-77**. It ends before the `&`.
~ ans Sail-Away-77&next=/: The `&` begins the next part of the address. The password ends before it.
# Rules for the log
## email > A file with rules
Begin a file with rules, `~/mask.sed`. You always run it on the original, and the result goes into the folder that will be sent. So you can add a rule at any time and simply run it again.
? The rule is `s/PATTERN/<email>/g`, with the pattern that you know from grep.
? Write it into `~/mask.sed`. Then `sed -E -f ~/mask.sed app.log > ~/share/app.log`.
? `echo 's/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/<email>/g' > ~/mask.sed`, and then the sed command.
! echo 's/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/<email>/g' > ~/mask.sed
! sed -E -f ~/mask.sed app.log > ~/share/app.log
~ if exists(/home/learner/share/app.log) && has(/home/learner/share/app.log, /<email>@|\S<email>/) && has(/home/learner/share/app.log, /@/): A part of the addresses is left. Which characters are missing in your pattern?
~ if lines(/home/learner/share/app.log, 161) && has(/home/learner/share/app.log, /@/): There are still mail addresses in it. Did you use `-E`?
~ if exists(/home/learner/share/app.log) && !lines(/home/learner/share/app.log, 161): Lines are missing. Replace the addresses, do not delete the lines.
## token > A file with rules
Whoever has a valid token is this user, without a password. The support needs to see that there was a token, but not which one. Group 1 keeps the name, and everything up to the next `&` or space disappears.
? The value goes on until an `&` or a space: `[^& ]+`.
? `s/((token|password)=)[^& ]+/\1***/g`
? Add the line to `~/mask.sed`: `echo 's/((token|password)=)[^& ]+/\1***/g' >> ~/mask.sed`. Then run the sed command again.
! echo 's/((token|password)=)[^& ]+/\1***/g' >> ~/mask.sed
! sed -E -f ~/mask.sed app.log > ~/share/app.log
~ if has(/home/learner/share/app.log, /password=\*\*\*/) && !has(/home/learner/share/app.log, /&next=/): You removed too much. The value ends before the `&`: `[^& ]+`.
~ if has(/home/learner/share/app.log, /token=\*\*\*/) && has(/home/learner/share/app.log, /@/): The tokens are hidden, but the mail addresses are back. Run all rules together on the original.
~ if has(/home/learner/mask.sed, /token/) && has(/home/learner/share/app.log, /token=[0-9a-f]/): The rule is in the file. Now run the sed command again.
## card > A file with rules
The last four digits help a customer to recognise the card, and they are useless for a thief. More should never have been in this log at all: the rules of the card companies forbid it. That is another sentence for your report.
? Keep `card=` as group 1 and the last four digits as group 2.
? `s/(card=)[0-9]+([0-9]{4})/\1****\2/`
? `echo 's/(card=)[0-9]+([0-9]{4})/\1****\2/' >> ~/mask.sed`, and run the sed command again.
! echo 's/(card=)[0-9]+([0-9]{4})/\1****\2/' >> ~/mask.sed
! sed -E -f ~/mask.sed app.log > ~/share/app.log
~ if has(/home/learner/share/app.log, /card=\*+[ \n]/): Now the last four digits are gone too. Keep them in a second group.
~ if has(/home/learner/mask.sed, /card/) && has(/home/learner/share/app.log, /card=\d{5}/): The rule is in the file. Now run the sed command again.
## ip > A file with rules
Rounded to the network, an address still says from which area a request came, but no longer from whom. Phone numbers are of no use to the support, so they go completely. Look at "4 of 4 in use" afterwards: your rules must not damage the error message.
? The first three numbers with their dots are group 1. Behind it comes a 0.
? `s/\b(([0-9]{1,3}\.){3})[0-9]{1,3}\b/\10/g` and `s/phone="[^"]*"/phone="***"/`
? Add both lines to `~/mask.sed` with an editor or with `echo`, and run the sed command again.
! echo 's/\b(([0-9]{1,3}\.){3})[0-9]{1,3}\b/\10/g' >> ~/mask.sed
! echo 's/phone="[^"]*"/phone="***"/' >> ~/mask.sed
! sed -E -f ~/mask.sed app.log > ~/share/app.log
~ if has(/home/learner/share/app.log, /ip=192\.0\.2\.0/) && has(/home/learner/share/app.log, /phone="\+/): The addresses are round. Now the phone numbers.
~ if has(/home/learner/share/app.log, /phone="\*/) && has(/home/learner/share/app.log, /ip=\d+\.\d+\.\d+\.[1-9]/): The phone numbers are hidden. Now the last number of the addresses.
# Names and numbers
## users > The same name, the same number
The support wants to see that one person failed five times in a row. So the replacement has to be the same each time. awk gives out numbers at the first meeting and remembers them. And the column with the address would give everybody away, so it is rounded too.
? An array `m` keeps the new name for each old one.
? `!($2 in m) {m[$2] = sprintf("user-%02d", ++n)}`, and then `{$2 = m[$2]; $3 = "10.20.4.0"; print}`.
? `awk -F, -v OFS=, 'NR == 1 {print; next} !($2 in m) {m[$2] = sprintf("user-%02d", ++n); print m[$2] "," $2 > "map.csv"} {$2 = m[$2]; $3 = "10.20.4.0"; print}' logins.csv > ~/share/logins.csv`
! awk -F, -v OFS=, 'NR == 1 {print; next} !($2 in m) {m[$2] = sprintf("user-%02d", ++n); print m[$2] "," $2 > "map.csv"} {$2 = m[$2]; $3 = "10.20.4.0"; print}' logins.csv > ~/share/logins.csv
~ if has(/home/learner/share/logins.csv, /user-0\d,10\.20\.4\.[1-9]/): The names are hidden, but every person has an own address. Round the third column as well.
~ if has(/home/learner/share/logins.csv, /user-08/): There are only seven people. A name must get the same number each time.
~ if has(/home/learner/share/logins.csv, /^time user/): The commas are gone. Set the separator for the output: `-v OFS=,`.
## map > The same name, the same number
If the support finds something about user-05, you need to know who that is. This small list is the key to the whole file. It never goes into the shared folder, and only you may read it.
? The awk program can write it on the way: `print m[$2] "," $2 > "map.csv"`.
? Then set the rights: only you, read and write.
? `chmod 600 ~/map.csv`
! chmod 600 ~/map.csv
~ if exists(/home/learner/share/map.csv): Not into the shared folder! With this list, everything is open again. Move it: `mv ~/share/map.csv ~/`.
~ if lines(/home/learner/map.csv, 7) && !mode(/home/learner/map.csv, 600): The list is right. Now nobody else should read it: `chmod 600 ~/map.csv`.
## hash > Why a hash is not a hiding place
Marcus is right that nobody can calculate a hash backwards. But you can go forwards: calculate the hash of all 200 badges, and compare. For a computer that is nothing. The badge even turns out to be his own.
? A loop over all numbers: `for n in $(seq 4400 4599)`.
? In the loop: `printf %s $n | sha256sum` gives the hash. Compare the first 64 characters with the file.
? `for n in $(seq 4400 4599); do h=$(printf %s $n | sha256sum | cut -d' ' -f1); grep -q $h badge.txt && echo $n; done` prints **4431**.
~ cmd /echo \$n \| sha256sum/: `echo` adds a line end, and then the hash is another one. Use `printf %s $n`.
# Tables without names
## alone > Anonymous is harder than it looks
No names, so everything is fine? Count how many people share the same three values. If there is only one, everybody in this department knows whose answer it is. In this small table, that is nearly everyone.
? Build one name from three columns: `$1 "," $2 "," $3`, and count.
? At the end, count the drawers in which the number is 1.
? `awk -F, 'NR > 1 {c[$1 "," $2 "," $3]++} END {for (k in c) if (c[k] == 1) n++; print n}' survey.csv` prints **27** of 35.
~ cmd /uniq -u/: Good idea. Take only the first three columns, with `cut -d, -f1-3`, and sort before it.
## coarse > Anonymous is harder than it looks
Rounding the age and leaving out the site makes the groups bigger. Now nobody is alone, and the survey still answers the question which department is unhappy. The other company never needed more.
? The group of an age: `int($1 / 10) * 10` gives 20, 30 or 40.
? Print `d "-" d + 9`, then the department and the answer. The header changes too.
? `awk -F, 'NR == 1 {print "age_group,department,answer"; next} {d = int($1 / 10) * 10; print d "-" d + 9 "," $2 "," $4}' survey.csv > ~/share/survey.csv`
! awk -F, 'NR == 1 {print "age_group,department,answer"; next} {d = int($1 / 10) * 10; print d "-" d + 9 "," $2 "," $4}' survey.csv > ~/share/survey.csv
~ if has(/home/learner/share/survey.csv, /north|south/): The site is still in it, and makes small groups again. Leave it out.
~ if has(/home/learner/share/survey.csv, /^\d0-\d9/): The first line should be the header: `age_group,department,answer`.
~ if has(/home/learner/share/survey.csv, /^age,department/): The columns have changed, so change the header too: `age_group,department,answer`.
## left > Check before you send
You have cleaned your own files. But the folder is sent as a whole. So at the end, search the folder, and not your memory. A friendly note from a colleague is the classic mistake.
? Search all files in the folder for the beginning of a phone number.
? `grep -rnE '\+[0-9]' ~/share`
? It finds the home number of Lena Brandt in **case.txt**. Remove the line before you send anything.
~ ans app.log: You have hidden the numbers there. Look at the files that you did not write.
~ cmd /^grep (?!.*-\w*r).*share$/: For a whole folder, grep needs `-r`.
