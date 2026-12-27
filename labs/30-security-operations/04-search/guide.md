# Time and boxes
## first > Fields
One box, one day. You see bars for the time, a list of fields on the left, and the lines. That is the view in which an analyst spends half of the day.
? Type into the large field at the top.
? `index=vpn`, and press Enter. The time range is already right.
~ if search.err: Read the red sentence. It says what Watchroom did not understand.
~ if search.n > 0: Did you write `index=vpn` with an equals sign, and without spaces?
## yday > Time first
"Yesterday" is a fixed piece of time, from midnight to midnight. If you tell a colleague a number, always say for which time it counts.
? Beside the search field is a list with time ranges.
? Choose Yesterday. The search runs again by itself.
? There are **23** events.
~ ans 16: Is the range "Yesterday"? "Last 24 hours" is something else.
## fail > Fields
You go from the big box to the small one, one condition at a time. Watch the number: 23 becomes less. If it becomes 0, the last condition was wrong.
? The field is called `action`. Click on it on the left to see its values.
? `index=vpn action=failure`, Yesterday.
? There are **19**.
~ ans 4: These are the successful ones. Look for `action=failure`.
~ ans 0: Look at the values of `action` on the left. It is `failure`, not `failed`.
# Words and conditions
## star > Words and phrases
A computer does what you say, not what you mean. `fail` is a word, and in no line does it stand alone. This is one of the most common reasons for wrong reports that say "nothing found".
? A certain sign stands for any letters.
? Put a star behind the word: `index=linux fail*`, Yesterday.
? There are **54**.
~ ans 0: That is the search without the star.
~ ans 102: Did you leave out `index=linux`? Then mail, VPN and Windows are counted as well.
## or > Several conditions
Two people, one condition. Without the brackets, different SIEMs understand different things. With them, all agree.
? You need three things: the index, the action, and one of two users.
? `index=vpn action=success (user=ruth OR user=simon)`, Last 7 days. OR in capital letters.
? There are **5**.
~ ans 2: Is the range "Last 7 days"?
~ ans 0: `user=ruth user=simon` would mean both at once, and no event has two users. Use OR.
## side > Fields
You did not have to read a single line for this. The list on the left counts for you. A field with few values is good for sorting, one with many values is good for finding.
? Search `index=web`, Yesterday.
? The number to the right of each field says how many different values it has.
? Beside `src` stands **58**.
~ ans 991: That is the number of events. Look at the number beside `src`.
~ ans 17: That is `uri_path`, the number of different pages.
## not > Several conditions
Attackers ask for hundreds of `.php` pages that do not exist here. Without them you see the rest: customers who really ran into an error.
? Begin with `index=web status=404`, Yesterday. Then exclude something.
? The field with the page is `uri_path`. A star stands for anything in front of `.php`.
? `index=web status=404 NOT uri_path=*.php` finds **27**.
~ ans 10: These are the .php pages. The task asks for the others.
~ ans 37: That is all of them. NOT must be written in capital letters.
## num > Numbers and networks
Three hundred million bytes, 300 megabytes, in one request: that is no normal web page. Sizes are one of the best signs for data that leaves the house.
? Fields with numbers can be compared with `>` and `<`.
? `sourcetype=proxy:web bytes_out>300000000`, Last 7 days. Write the number without commas.
? All six events belong to **ruth**.
~ ans svc-backup: The backup goes through the firewall, not through the web proxy. Add `sourcetype=proxy:web`.
# Exactly
## net > Numbers and networks
A wrong password from an inside address is a typing error, or an attacker who is already in the house. So "from inside?" is one of the first questions, and the network answers it.
? `EventID=4625` is a failed Windows sign-in.
? `EventID=4625 src=10.20.4.0/24`, Yesterday. Then look at the field `user` on the left.
? Simon and **peter**, two each.
~ ans grace: That was on Monday. The task asks for yesterday, Tuesday 17 November.
## window > Time first
When you know the minute, take the minute. Five minutes of firewall are easy to read. And here the bars and the list on the left show it at first sight.
? In the list of time ranges, the last entry is "Choose a time...".
? From `2026-11-12 22:00` to `2026-11-12 22:05`, search `sourcetype=fw:traffic`, and click on the field `src`.
? All 137 come from **10.20.4.50**. That is sec01, the scanner of Harbourline.
~ ans 198.51.100.23: That one knocked on other days. Which address has almost all of the events here?
## miss > NOT and != are not the same
A mail without an attachment has no field `attachment`. `!=` leaves it out, NOT keeps it. More than one attack has been overlooked because of this small difference.
? Try both, Yesterday, and look at the number of events.
? `index=mail NOT attachment=papers.pdf`
? There are **69**.
~ ans 11: That is the one with `!=`.
~ ans 58: These are the mails without any attachment. Add the ones with another attachment.
# Keep it
## save > Keep it
In a team, a good saved search is a gift. Somebody else finds it at three in the morning and does not have to think.
? Search first: `index=vpn action=failure`.
? Above the bars on the right there is "Save as...".
? Choose "Saved search", give it the name `Failed VPN sign-ins`, and press Save.
~ if saved.n > 0: Something is saved, but it is another search. It needs `index=vpn` and `action=failure`.
## term > Keep it
Sometimes you want to go on with `grep`, `sort` or a script of your own. Then you take the lines with you. The option `-e` is the beginning, `-l` the end.
? `wsearch` shows the last 24 hours if you say nothing. Yesterday goes from `-1d@d` to `@d`.
? The search stands in single quotes, and `>` sends the output into a file.
? `wsearch -e -1d@d -l @d 'index=vpn action=failure' > ~/vpn.txt`
! wsearch -e -1d@d -l @d 'index=vpn action=failure' > ~/vpn.txt
~ if exists(/home/learner/vpn.txt): The file is there. Look into it with `cat ~/vpn.txt`: only failures, and only from yesterday?
~ cmd /^wsearch [^'"]*index/: Put the search into single quotes.
~ prog wsearch
