# What comes in
## good > What is right?
First the normal case. The page helps: the length is a number field from 3 to 400, the date has a calendar. Look at these limits. Somebody has thought about what makes sense. Only the server does not know about it.
? Ship `Tern`, length `24`, a date in December, mail `captain@tern.example`.
? Press `Send`. The page says: Request 1 is with us.
~ if sentLike(/api\/berths 400/): The server refused the mail address. Take one like `captain@tern.example`.
## nonsense > What is right?
Everything in the page belongs to the visitor, also its limits. With curl, there is no page. The server writes down what it gets, and later a person plans a berth for a ship of minus five metres, or a program falls over it.
? The data are JSON: ship, length, arrives, mail.
? `curl --json '{"ship": "Tern", "length": -5, "arrives": "tomorrow", "mail": "captain@tern.example"}' https://berthbook.harbourline.lab/api/berths`
? The answer has the status 201, with -5 in it.
! curl -s --json '{"ship": "Tern", "length": -5, "arrives": "tomorrow", "mail": "captain@tern.example"}' https://berthbook.harbourline.lab/api/berths
~ if sentLike(/api\/berths 400/): The server checks the mail address. Take a normal one, such as `captain@tern.example`.
~ prog curl
## leave > A path that leaves its folder
`..` means "one folder up", on every computer. The program puts the folder and the name together, and does not ask where the result lies. So a visitor walks through your disk: your source code, your settings, the files of other programs. This is called **path traversal**.
? Change the address: `https://berthbook.harbourline.lab/forms?name=../data/harbour.json`
? With curl, put the address in quotes.
? The code of the gate is **7715**.
~ ans 2290: That is the crane. Which code has the gate?
~ if sentLike(/forms\?name=\S+ 500/): There is no such file. From the folder `forms`, go one up with `../`, then into `data`.
~ prog curl
## page > An upload that becomes a page
The upload keeps the name of the visitor, and lies in the folder that the web server shows to the world. So the visitor has a page on your site now, with your name in the address bar. His script would run as if it were yours.
? `echo '<h1>You have won</h1>' > hello.html`
? `curl -H 'Content-Type: text/html' --data-binary @hello.html 'https://berthbook.harbourline.lab/api/crew?file=hello.html'`
? Then open `https://berthbook.harbourline.lab/uploads/hello.html` in Tidebrowser, or with curl.
! echo '<h1>You have won</h1>' > hello.html
! curl -s -H 'Content-Type: text/html' --data-binary @hello.html 'https://berthbook.harbourline.lab/api/crew?file=hello.html'
! curl -s https://berthbook.harbourline.lab/uploads/hello.html
~ if sentLike(/api\/crew\S* 500/): The server needs the name in the address (`?file=hello.html`), and a text type: `-H 'Content-Type: text/html'`.
~ if sentLike(/api\/crew\S* 201/): The file is there. Now open it: `/uploads/hello.html`.
~ prog curl
## slow > A pattern that never ends
The check for mail addresses is a regular expression. For normal addresses it is quick. For this one, it tries every way to cut 30 letters into groups, and there are more than a hundred million. Node.js does one thing at a time. While it thinks, the site stands still for everybody. With 35 letters it would be a minute.
? `curl -s -w '%{time_total}\n' --json '{"ship": "Tern", "length": 24, "arrives": "2026-12-01", "mail": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa!"}' https://berthbook.harbourline.lab/api/berths`
? `time_total` is the time in seconds. Compare it with a normal address.
? If the site does not answer at all any more: `sudo systemctl restart berthbook`.
! curl -s -w '%{time_total}\n' --json '{"ship": "Tern", "length": 24, "arrives": "2026-12-01", "mail": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa!"}' https://berthbook.harbourline.lab/api/berths
~ prog curl
## trace > A path that leaves its folder
Two dots in an address are no accident. Nobody types them by mistake. In the log they stand as `..`, sometimes with `%2F` in place of `/`, because some checks do not know this form. One visitor tried five files in one minute.
? `grep 'name=\.\.' /var/log/nginx/berthbook.access.log`. In a pattern, a dot needs a backslash.
? The lines of today are your own. Look at 17 November.
? It was **198.51.100.61**. Two minutes later, he uploaded `win.html`.
~ ans 10.20.4.61: These are your own requests from today.
~ prog grep
# Say what is right
## values > What is right?
Do not collect wrong values. Describe the right ones, one line for each field: type, range, length, form. Collect the mistakes in a list, so that the visitor sees all of them at once. For the name of a ship, allow letters of all languages: `\p{L}` with the flag `u`.
? A list `const errors = [];`. For the length: `if (typeof length !== 'number' || !(length >= 3 && length <= 400)) errors.push('length: a number from 3 to 400');`
? The name: `if (typeof ship !== 'string' || !/^[\p{L}\p{N}][\p{L}\p{N} .'-]{0,39}$/u.test(ship)) errors.push(...)`
? The date: right form `/^\d{4}-\d{2}-\d{2}$/`, and real: `new Date(arrives + 'T00:00:00Z').toISOString().slice(0, 10) === arrives`, in a function that catches an invalid date.
! patch -p0 <<'EOF'
! --- server.js
! +++ server.js
! @@ -14,5 +14,16 @@
!  
! +function isDay(text) {
! +  if (typeof text !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
! +  const day = new Date(text + 'T00:00:00Z');
! +  return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === text; // no 30 February
! +}
! +
!  app.post('/api/berths', (req, res) => {
!    const { ship, length, arrives, mail } = req.body ?? {};
! -  if (!MAIL.test(mail)) return res.status(400).json({ errors: ['mail: this is not an address'] });
! +  const errors = [];
! +  if (typeof ship !== 'string' || !/^[\p{L}\p{N}][\p{L}\p{N} .'-]{0,39}$/u.test(ship)) errors.push('ship: a name with 40 signs at most');
! +  if (typeof length !== 'number' || !(length >= 3 && length <= 400)) errors.push('length: a number from 3 to 400');
! +  if (!isDay(arrives)) errors.push('arrives: a day like 2026-12-01');
! +  if (typeof mail !== 'string' || !MAIL.test(mail)) errors.push('mail: this is not an address');
! +  if (errors.length) return res.status(400).json({ errors });
!    const entry = { number: requests.length + 1, ship, length, arrives, mail };
! EOF
! sudo systemctl restart berthbook
~ if srcLike(berthbook, server.js, /Number\(length\)|parseFloat\(length/): Do not convert. "42" is a text, and a program that sends a text has a mistake. Say so with 400.
~ if srcLike(berthbook, server.js, /\[a-zA-Z/) && open(berthbook, F1): There are ships called Königin Luise and L'Étoile. `\p{L}` with the flag `u` fits letters of all languages.
~ if srcLike(berthbook, server.js, /errors/) && open(berthbook, F1): `retest berthbook F1` names the first value that still passes, or that is refused by mistake.
## path > A path that leaves its folder
Turn the question round. Not "is there something bad in this name?", but "is this one of our forms?". The folder itself is the list. What is not in it does not exist. No trick with dots, percent signs or languages helps against a comparison with a list.
? `const names = fs.readdirSync(path.join(__dirname, 'forms'));`
? `if (!names.includes(name)) return res.status(404)...`. This also refuses a list of two names, because `includes` compares exactly.
? Then read the file as before.
! patch -p0 <<'EOF'
! --- server.js
! +++ server.js
! @@ -39,4 +39,6 @@
!  app.get('/forms', (req, res) => {
! -  const file = path.join(__dirname, 'forms', req.query.name ?? 'berth.txt');
! -  res.type('text').send(fs.readFileSync(file, 'utf8'));
! +  const folder = path.join(__dirname, 'forms');
! +  const name = req.query.name ?? 'berth.txt';
! +  if (!fs.readdirSync(folder).includes(name)) return res.status(404).type('text').send('We have no such form.');
! +  res.type('text').send(fs.readFileSync(path.join(folder, name), 'utf8'));
!  });
! EOF
! sudo systemctl restart berthbook
~ if srcLike(berthbook, server.js, /startsWith\(folder\)/): `forms-old` begins with `forms` too. Compare with `folder + path.sep`.
~ if srcLike(berthbook, server.js, /replace(All)?\([^\n]*\.\./): If you cut `../` out of `....//`, what is left is `../`. Compare with the list of the files.
~ if srcLike(berthbook, server.js, /includes\(['"]\.\.['"]\)/): This stops the dots, but not `/etc/passwd`, and not a file that does not exist. Compare with the list of the files.
~ if srcLike(berthbook, server.js, /startsWith\(/) && open(berthbook, F2): `path.resolve` and `startsWith(folder + path.sep)` is a good way too. Now think of files that do not exist, and of two names at once.
## upload > An upload that becomes a page
Take everything out of the hands of the visitor that he does not have to decide. The name: you make one. The place: a folder that the web server does not show. The content: every line must look like a crew list. And a limit for the size stands there already.
? Look at the content: `if (typeof req.body !== 'string' || !/^name,job(\n[^<>\n]{1,80}){1,200}\n?$/.test(req.body)) return res.status(400)...`. Each line begins with its line end, so there is only one way to read the text.
? The name: `const file = require('crypto').randomUUID() + '.csv';`
? The place: `path.join(__dirname, 'data', 'crew', file)`. Make the folder with `fs.mkdirSync(..., { recursive: true })`, or with `mkdir` in the terminal.
! patch -p0 <<'EOF'
! --- server.js
! +++ server.js
! @@ -1,2 +1,3 @@
!  // Harbourline Berth Book: ships ask for a place in our harbour
! +const crypto = require('crypto');
!  const fs = require('fs');
! @@ -47,4 +48,8 @@
!  app.post('/api/crew', (req, res) => {
! -  fs.writeFileSync(path.join(__dirname, 'public', 'uploads', req.query.file), req.body);
! -  res.status(201).json({ saved: '/uploads/' + req.query.file });
! +  const lines = typeof req.body === 'string' ? req.body.trimEnd().split('\n') : [];
! +  const good = lines[0] === 'name,job' && lines.length > 1 && lines.slice(1).every((l) => /^[^<>,]{1,60},[^<>,]{1,40}$/.test(l));
! +  if (!good) return res.status(400).json({ errors: ['file: the first line is name,job, then one line for each person'] });
! +  const file = crypto.randomUUID() + '.csv'; // our name, in a folder that nobody can open
! +  fs.writeFileSync(path.join(__dirname, 'data', 'crew-' + file), req.body);
! +  res.status(201).json({ saved: file });
!  });
! EOF
! sudo systemctl restart berthbook
~ if srcLike(berthbook, server.js, /\\n\?\)[+{*]/) && open(berthbook, F3): Look at `\n?` inside of the repetition: the line end may be there or not, so one long line can be cut in countless ways. This is the trap of the next task. Put `\n` at the beginning of the group, without the question mark.
~ if srcLike(berthbook, server.js, /writeFileSync\([^\n]*'public'/) && open(berthbook, F3): The name may be good, but the file still lies in `public`, and everybody can open it. Put it into `data`.
~ if srcLike(berthbook, server.js, /endsWith\(['"]\.csv['"]\)/) && open(berthbook, F3): The ending of the name is the word of the visitor. Look into the content, and make a name of your own.
~ if srcLike(berthbook, server.js, /content-type|req\.is\(/i) && open(berthbook, F3): The type in the header is only a claim of the visitor. Look at the lines of the file.
~ if srcLike(berthbook, server.js, /randomUUID|randomBytes/) && open(berthbook, F3): The name is good now. `retest berthbook F3` says what is missing.
## pattern > A pattern that never ends
The trouble is a plus inside of a plus: `([a-z0-9]+[._-]?)+`. The same letters can be cut into groups in countless ways. A pattern with **one** repetition for each part has only one way. It also need not be perfect: whether an address is real, you only learn when somebody answers.
? One group of signs, once: `/^[a-z0-9._+-]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)+$/i`
? In the last part, each group begins with a dot, and the signs before it contain no dot. So there is only one way.
? A limit for the length is a second wall: `mail.length > 254` is never an address.
! patch -p0 <<'EOF'
! --- server.js
! +++ server.js
! @@ -13,3 +13,3 @@
!  const requests = [];
! -const MAIL = /^([a-z0-9]+[._-]?)+@([a-z0-9-]+\.)+[a-z]{2,}$/i;
! +const MAIL = /^[a-z0-9._+-]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)+$/i; // no repetition inside of a repetition before the @
!  
! EOF
! sudo systemctl restart berthbook
~ if srcLike(berthbook, server.js, /mail\.length\s*>\s*\d\d\b/) && open(berthbook, F4): A limit helps, but 30 letters are a normal length. The pattern itself must change.
~ if !srcLike(berthbook, server.js, /\]\+\[\._-\]\?\)\+@/) && open(berthbook, F4): `retest berthbook F4` says whether a good address is refused, or a bad one accepted.
## again > A path that leaves its folder
The same request as in the night of 17 November. This time it ends at the list. Look at the log, too: the attempt stands there with 404. Such lines are a good reason for an alarm, because no honest visitor sends them.
? `curl -i 'https://berthbook.harbourline.lab/forms?name=../data/harbour.json'`
? The status is 404, or 400.
! curl -s -i 'https://berthbook.harbourline.lab/forms?name=../data/harbour.json'
~ if sinceLike(path, /forms\?name=\S+ 200/): Is this the new program? Restart the service.
~ prog curl
## retest > Two walls
Validation keeps nonsense out. It is not the cure for injection: a captain with an apostrophe in his name must be welcome. The cure is the right tool at the way out, as in lab 6, and as in the next lab. Together they are two walls.
? Type `retest`.
? For one finding: `retest berthbook F2`.
! retest
~ if retested(berthbook) && open(berthbook, F1): F1 fails. Which value is not checked yet?
~ if retested(berthbook) && open(berthbook, F3): F3 fails. Name, place, content: which of the three?
~ if retested(berthbook) && open(berthbook, F4): F4 fails. Look at the pattern `MAIL`.
