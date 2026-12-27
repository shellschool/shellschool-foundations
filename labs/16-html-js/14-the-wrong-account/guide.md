# What do the passengers see?
## seen > The way of a number
Begin with the complaint, not with the code. Look at the page with the eyes of a passenger, and write the number down exactly.
? Open `https://ferry.harbourline.lab/` and read the table.
? Wait until the page has loaded completely. The number is the one that stands there at the end.
? It says **HARB-0091-3306**.
~ ans HARB-0042-7719: That is the number of the ferry company. Look at the page again when it has loaded completely.
## sent > The way of a number
Now the other end. Lily is right: the file is fine. So the change happens after the page has left the server.
? In the menu with the three dots choose View page source. Or use curl.
? `curl -s https://ferry.harbourline.lab/ | grep account`
? The server sends **HARB-0042-7719**.
~ ans HARB-0091-3306: That is what the browser shows. Look at the text that arrives, with curl.
## trace > Traces of a program that does not belong here
Somebody who works in the page leaves traces. A failed request that nobody can explain is one of the best.
? Open DevTools and reload the page. Then look into the Console or into Network.
? A picture answers with 404.
? It is **/img/lift.png**.
~ ans /img/ship.svg: This picture is there. Look for the one with the status 404.
## notice > Traces of a program that does not belong here
Nobody finds this name in `index.html`. So it must have come with data. The page loads two kinds: the ticket, and the notices.
? Network, request `notices`, tab Response.
? Search the answer for `lift.png`, and read the `id` of this entry. Do you see what stands behind `onerror`?
? It is notice **3**.
~ ans 2: That one is about bicycles. Look for the entry with `lift.png`.
~ ans 4: That one is about fog. Look for the entry with `lift.png`.
# How was it possible?
## file > The way of a number
Data is only data, until somebody turns it into a page. The minified file hides the place badly, and the source map shows it at once.
? In Sources open the folder `src`. Or search in all files for `innerHTML`.
? The file is about the notices of the harbour master.
? It is **banner.js**.
~ ans ferry.min.js: That is the minified file. Which of the original files does this line come from?
~ ans ticket.js: This one uses `textContent`, as it should. Look into the other one.
## form > A chain of small mistakes
"No link, so that passengers do not find it", says the comment. It stands in a file that everybody can download.
? Read the comments in `src/main.js`.
? The path begins with `/crew/`.
? It is **/crew/notice.html**.
~ ans /api/notices: That is the address that takes the notices. The comment names the page with the form.
## test > A chain of small mistakes
Prove it, with something that does nobody any harm. You are not signed in anywhere. If your notice appears, everybody can write one.
? Open the page from the last task and publish a short text with the word test.
? Or with curl: a POST to `/api/notices` with `text`, `by` and `role`, as `crew.js` does it.
! curl -s https://ferry.harbourline.lab/api/notices -H 'Content-Type: application/json' -d '{"text":"This is a test","by":"Test","role":"crew"}'
~ if sentLike(/POST \S*\/api\/notices 422/): The server says that `text` is missing.
~ if sentLike(/POST \S*\/api\/notices 201/): Your notice was published, but the word `test` is not in it. It is needed so that others know what it is.
~ prog curl
## log > Names prove little
The notice says Tyler. The log says something else: the server has written down the address and the session by itself. Look at the three lines before midnight. They tell the whole story.
? `cat ~/ferry/server/notices.log`
? The line with `id=3` has no session. The address stands behind the time.
? It came from **203.0.113.77**.
~ ans 10.20.4.31: That is Owen, signed in, in our own network. Look at the line with `id=3`.
# Close every door
## rule > In which order?
The first cause: the server asks the sender whether he is crew. It must ask its own session. Then prove it with the same request as before.
? In `~/ferry/server/rules.js`: `who` comes from the server, `notice` from the sender. Without a session, `who` is `null`.
? `return who?.role === 'crew';`, then `rules-test`.
? Then publish once more, with the form or with curl.
! sed -i "s/return notice.role === 'crew';/return who?.role === 'crew';/" ~/ferry/server/rules.js
! rules-test
! curl -s https://ferry.harbourline.lab/api/notices -H 'Content-Type: application/json' -d '{"text":"This is a test","by":"Test","role":"crew"}'
~ if rules(notice): The function is right. Now try to publish once more, so that you see the 403.
~ cmd /^rules-test/: Read the lines with FAIL. The field `notice.role` was written by the sender.
~ if sinceLike(test, /POST \S*\/api\/notices 500/): The rule crashes. When nobody is signed in, `who` is `null`: write `who?.role`.
## text > In which order?
The second cause: text becomes a program. The bad notice is still in the data. If the right number comes back now, you have proved that this repair works alone.
? One word in the minified file: `innerHTML` becomes `textContent`.
? `sed -i 's/innerHTML/textContent/' ~/ferry/public/js/ferry.min.js`, then reload the ticket page.
! sed -i 's/innerHTML/textContent/' ~/ferry/public/js/ferry.min.js
~ if !has(/home/learner/ferry/public/js/ferry.min.js, /innerHTML/): The file is repaired. Reload the ticket page, and read the account number.
## clean > In which order?
Now it is only an ugly text on the page. Take it out. In JSON, every entry but the last ends with a comma, so delete the whole line and nothing else.
? Open `~/ferry/server/notices.json` in the editor.
? Delete the complete line that contains `lift.png`. Save, and reload the ticket page.
! sed -i '/lift.png/d' ~/ferry/server/notices.json
~ if sinceLike(text, /\/api\/notices 500/): The file is not valid JSON any more. Is there a comma after each entry, but not after the last one?
~ if !has(/home/learner/ferry/server/notices.json, /onerror/): The entry is gone. Reload the ticket page: are the other notices still there?
## csp > In which order?
If somebody makes the same mistake next year, the browser itself shall say no. Event attributes such as `onerror` do not run with this line.
? One line in `~/ferry/server/headers.txt`.
? `Content-Security-Policy: default-src 'self'`, then load a page.
! echo "Content-Security-Policy: default-src 'self'" >> ~/ferry/server/headers.txt
! curl -I https://ferry.harbourline.lab/
~ if rawLike(/content-security-policy: ?[^\n]*unsafe-inline/i): `'unsafe-inline'` allows exactly what you want to stop.
~ if has(/home/learner/ferry/server/headers.txt, /Content-Security-Policy/i): The line is in the file. Load a page, so that the server sends it.
## rep > The report
Mary has to call the bank, and 31 people wait for an answer. Write down what you know, and nothing that you only believe.
? Open the app **Incident Report**. All values are in your answers or in the log.
? When a field turns red, it tells you where to look again.
? Thief: `HARB-0091-3306`, planted at `23:41` from `203.0.113.77`. Two causes: the server believed the role, and the page used the text as HTML.
~ if app(report): Fill in every field, and press **Submit report**. Wrong fields get a hint.
