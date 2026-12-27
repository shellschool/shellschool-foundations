# What is really there
## count > Reading a compose file
People describe a system from the front. The file describes it from behind. Each service has one line with `image`, the packed program that it starts. Count them before you believe any number.
? `cat compose.yaml`. The services stand two spaces further in.
? `grep image: compose.yaml` shows one line for each of them.
? web, shop, db and dbdesk: **4**.
~ ans 3: That is what Grace says. What does the file say?
~ ans 5: `volumes` at the end is no service. It is the place where the data rests.
~ prog grep
## forgot > Two sources
She has not lied. For her it is no program, it is "that thing in the browser". Things like this are installed for one afternoon and stay for years. Compare her list with yours.
? `cat interview.txt`. She names the web server, the shop and the database.
? The names in the file are web, shop, db and one more.
? It is **dbdesk**.
~ ans db: The database is on her list. Look for the tool with which she opens the table.
~ prog cat
## port > Reading a compose file
Under `ports`, the first number is the port outside. If an address stands in front of it, only this address can be used. If there is none, every network card listens, also the one towards the internet.
? Compare the lines under `ports` of `db` and `dbdesk`.
? `127.0.0.1` means: only this computer. Which line has no address in front?
? `"8081:80"`: from outside, it is port **8081**.
~ ans 80: This is the port inside the container. From outside, you use the first number.
~ ans 5432: There, `127.0.0.1` stands in front. So only the server itself can reach it.
# From the empty page
## core > From the empty page
Begin with what earns the money. Two services are in the circle `Shop`: the web server and the program behind it. Between them, trust does not change. Give each arrow a name that says what moves.
? Three shapes: `External entity`, `Process`, `Data store`.
? Four arrows: from the visitor to the shop and back, from the shop to the database and back.
? Names, for example: `order`, `sails and prices`, `order`, `articles`.
~ if el(actor, Visitor) && el(process, Shop) && el(store, Database): The shapes are right. Now the four arrows: there, and back.
~ if el(process, Database): The database rests, it does not act. Take the shape with the two lines.
## tool > How fine do you draw?
This tool has a door of its own and can do everything with the data. So it is a circle of its own. Grace is outside of the system, although she owns it: the program sees only somebody with a password.
? A process `DB desk` and an external entity `Grace`.
? Grace sends corrections and sees orders. The tool reads and writes in the database.
? Four arrows: Grace to DB desk, DB desk to Grace, DB desk to Database, Database to DB desk.
~ if link(Grace > Database): People do not reach into the store directly. The tool stands in between.
~ if el(process, DB desk) && el(actor, Grace): The shapes are there. Which data goes there, and which comes back?
## night > From the empty page
What runs by itself in the night is easily forgotten, because nobody sees it. Read the script line by line: where does it read, where does it send? Boxroom belongs to somebody else.
? `cat backup.sh`. `pg_dump` reads the whole database.
? Boxroom is not ours. Which shape does it get?
? Process `Backup`, external entity `Boxroom`, arrows `Database` to `Backup` and `Backup` to `Boxroom`.
~ if el(store, Boxroom): It stores something, that is true. But somebody else runs it, and we see only what goes in. That is an external entity.
~ if link(Database > Boxroom): The data does not walk there by itself. A script carries it.
~ prog cat
## bound > From the empty page
What runs on her machine is under her control. Everything else is not. Look at the arrows that cross the line now. Four of them have nothing to do with visitors, and nobody has spoken about them.
? Add a `Trust boundary`, name it `Server`, and bring the four parts inside.
? Inside: Shop, Database, DB desk and Backup. Outside: Visitor, Grace and Boxroom.
? Then press `Check the diagram`, and correct what the list says.
~ if inside(Boxroom, Server) || inside(Grace, Server): Somebody is inside who does not run on this machine.
~ if inside(Shop, Server) && inside(Backup, Server) && !clean(diagram): The boundary is right. `Check the diagram` shows what is still missing, perhaps the name of an arrow.
## since > A story in a log
Grace believes that nothing can be lost. The script has written down every night how large the copy was. Nobody has read it. A log that nobody reads is a diary.
? `cat backup.log` and look at the numbers.
? A database with 1,900 customers does not fit into 20 bytes. That is the size of an empty file, packed with gzip.
? The first line with 20 bytes is from **2026-10-30**.
~ ans 2026-10-29: On this day, the copy was still good.
~ prog cat
~ prog grep
# What can go wrong
## file > The five threats of small shops
You know the letters. This time all five are new, and the drawing is yours. If the remark below the type is red, read the sentence once more: who does what, and which property is lost?
? A factory password and somebody else who uses it: Spoofing at `DB desk`. Somebody reads what we sent to Boxroom: Information disclosure at the arrow `Backup > Boxroom`. An external entity itself has only S and R.
? The changed price: Tampering at `Shop`. The empty copies: the data is not there, so Denial of service at `Backup`.
? The last one is about proof: Repudiation at `Grace`.
~ if card(desk) && card(price): Some are in place. The list on the left shows which notes are missing, and the remark in each threat says whether it fits.
## rate > A story in a log
Each threat has facts now, and some of them come from her own logs. Take the number that follows from the facts, not from the feeling. Two of these threats have the same score, and quite different numbers.
? Open each threat and read `What we know`.
? The database tool: 5 and 4. Boxroom: 2 and 3. The price: 4 and 2.
? The empty copies: 2 and 4. The deleted orders: 3 and 2.
~ if card(desk, rated): The worst one is rated. Go on with the others.
## answer > The five threats of small shops
Ask for each measure: does the attacker still get what he wants? And for the copies: would she notice it the next time? The wrong measures are all from real life, and somebody has been proud of each of them.
? All five can be mitigated. For the tool, eliminating is right, too: remove it.
? Look for the measure that works also when nobody pays attention.
? Only on the server itself. Encrypt before it leaves. The server looks up the price. Stop at an error and restore once a month. An account for each person.
~ if card(desk, m) && card(price, m): Two are answered. Look at the other three.
# Do something
## shut > Do something
The tool may stay, Grace needs it. But only somebody who is already on the server may reach it, for example through SSH. Two lines of the file change. Compare with the database: there, her nephew has done it right.
? Look at the line under `ports` of `db`. Do the same for `dbdesk`.
? The line becomes `- "127.0.0.1:8081:80"`. And the password: anything that is not in a list.
? Use the editor, or `sed -i 's/"8081:80"/"127.0.0.1:8081:80"/; s/PASSWORD: admin/PASSWORD: tide-lamp-quiet-7204/' compose.yaml`.
! sed -i 's/"8081:80"/"127.0.0.1:8081:80"/; s/PASSWORD: admin/PASSWORD: tide-lamp-quiet-7204/' compose.yaml
~ if has(/home/learner/brightsails/compose.yaml, /"127\.0\.0\.1:8081:80"/): The door is closed. Now the password, which is still in every list of the world.
~ if !has(/home/learner/brightsails/compose.yaml, /PASSWORD:\s*admin/): The password is new. Now the port: whom does it let in?
~ prog sed
## pipe > A story in a log
`pg_dump` failed, because the password of the database was changed on 29 October. `gzip` packed the nothing that came out, without a complaint. With one more option, the whole pipe fails, the script stops, and no wrong line gets into the log.
? The third line of the script is `set -e`.
? The option is called `pipefail`, and `set` needs an `-o` for it.
? `set -eo pipefail`. For example: `sed -i 's/^set -e$/set -eo pipefail/' backup.sh`.
! sed -i 's/^set -e$/set -eo pipefail/' backup.sh
~ if has(/home/learner/brightsails/backup.sh, /set -e pipefail/): `set` needs `-o` in front of the word: `set -eo pipefail`.
~ prog sed
