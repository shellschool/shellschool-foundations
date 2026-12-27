# Input validation

The berth book accepts a ship of minus five metres that arrives "tomorrow", hands out its own source code, turns uploads into web pages, and thinks for seconds about a mail address. Say what is right, for values, paths, files and patterns.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/22-owasp-top-10/12-input-validation) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What comes in

### 1. Ask for a berth in Tidebrowser, for a ship that could be real. Fill in all four fields, and send

First the normal case. The page helps: the length is a number field from 3 to 400, the date has a calendar. Look at these limits. Somebody has thought about what makes sense. Only the server does not know about it.

- Press `Send`.
- The page says: Request 1 is with us.

### 2. The page does not let you type `-5` metres. Send it with curl: a ship of **-5** metres. The server accepts it

Everything in the page belongs to the visitor, also its limits. With curl, there is no page. The server writes down what it gets, and later a person plans a berth for a ship of minus five metres, or a program falls over it.

```
curl -s --json '{"ship": "Tern", "length": -5, "arrives": "tomorrow", "mail": "captain@tern.example"}' https://berthbook.harbourline.lab/api/berths
```

### 3. The address `/forms?name=berth.txt` reads a file. Let it read `../data/harbour.json`. Which code opens the **gate**?

`..` means "one folder up", on every computer. The program puts the folder and the name together, and does not ask where the result lies. So a visitor walks through your disk: your source code, your settings, the files of other programs. This is called **path traversal**.

- Change the address: `https://berthbook.harbourline.lab/forms?name=../data/harbour.json`
- With curl, put the address in quotes.

**Answer:** `7715`

### 4. Upload a list of the crew that is none: a file `hello.html` with a headline in it, to `/api/crew?file=hello.html`. Then open it under `/uploads/hello.html`

The upload keeps the name of the visitor, and lies in the folder that the web server shows to the world. So the visitor has a page on your site now, with your name in the address bar. His script would run as if it were yours.

```
echo '<h1>You have won</h1>' > hello.html
curl -s -H 'Content-Type: text/html' --data-binary @hello.html 'https://berthbook.harbourline.lab/api/crew?file=hello.html'
curl -s https://berthbook.harbourline.lab/uploads/hello.html
```

### 5. Send a request with the mail `aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa!` (30 letters and a `!`), and measure the time with `-w '%{time_total}\n'`. For seconds, nobody else gets an answer

The check for mail addresses is a regular expression. For normal addresses it is quick. For this one, it tries every way to cut 30 letters into groups, and there are more than a hundred million. Node.js does one thing at a time. While it thinks, the site stands still for everybody. With 35 letters it would be a minute.

```
curl -s -w '%{time_total}\n' --json '{"ship": "Tern", "length": 24, "arrives": "2026-12-01", "mail": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa!"}' https://berthbook.harbourline.lab/api/berths
```

### 6. Who was it last night? Which address tried to leave the folder with `..`, according to `/var/log/nginx/berthbook.access.log`?

Two dots in an address are no accident. Nobody types them by mistake. In the log they stand as `..`, sometimes with `%2F` in place of `/`, because some checks do not know this form. One visitor tried five files in one minute.

- `grep 'name=\.\.' /var/log/nginx/berthbook.access.log`. In a pattern, a dot needs a backslash.
- The lines of today are your own. Look at 17 November.

**Answer:** `198.51.100.61`

## Say what is right

### 7. Repair 1: check `ship`, `length` and `arrives` on the server. The answer `400` names each field that is wrong

Do not collect wrong values. Describe the right ones, one line for each field: type, range, length, form. Collect the mistakes in a list, so that the visitor sees all of them at once. For the name of a ship, allow letters of all languages: `\p{L}` with the flag `u`.

```
patch -p0 <<'EOF'
--- server.js
+++ server.js
@@ -14,5 +14,16 @@
 
+function isDay(text) {
+  if (typeof text !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
+  const day = new Date(text + 'T00:00:00Z');
+  return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === text; // no 30 February
+}
+
 app.post('/api/berths', (req, res) => {
   const { ship, length, arrives, mail } = req.body ?? {};
-  if (!MAIL.test(mail)) return res.status(400).json({ errors: ['mail: this is not an address'] });
+  const errors = [];
+  if (typeof ship !== 'string' || !/^[\p{L}\p{N}][\p{L}\p{N} .'-]{0,39}$/u.test(ship)) errors.push('ship: a name with 40 signs at most');
+  if (typeof length !== 'number' || !(length >= 3 && length <= 400)) errors.push('length: a number from 3 to 400');
+  if (!isDay(arrives)) errors.push('arrives: a day like 2026-12-01');
+  if (typeof mail !== 'string' || !MAIL.test(mail)) errors.push('mail: this is not an address');
+  if (errors.length) return res.status(400).json({ errors });
   const entry = { number: requests.length + 1, ship, length, arrives, mail };
EOF
sudo systemctl restart berthbook
```

### 8. Repair 2: `/forms` gives out only the files of the folder `forms`

Turn the question round. Not "is there something bad in this name?", but "is this one of our forms?". The folder itself is the list. What is not in it does not exist. No trick with dots, percent signs or languages helps against a comparison with a list.

```
patch -p0 <<'EOF'
--- server.js
+++ server.js
@@ -39,4 +39,6 @@
 app.get('/forms', (req, res) => {
-  const file = path.join(__dirname, 'forms', req.query.name ?? 'berth.txt');
-  res.type('text').send(fs.readFileSync(file, 'utf8'));
+  const folder = path.join(__dirname, 'forms');
+  const name = req.query.name ?? 'berth.txt';
+  if (!fs.readdirSync(folder).includes(name)) return res.status(404).type('text').send('We have no such form.');
+  res.type('text').send(fs.readFileSync(path.join(folder, name), 'utf8'));
 });
EOF
sudo systemctl restart berthbook
```

### 9. Repair 3: an upload must look like a crew list, gets a name from the **server**, and lies outside of `public`

Take everything out of the hands of the visitor that he does not have to decide. The name: you make one. The place: a folder that the web server does not show. The content: every line must look like a crew list. And a limit for the size stands there already.

```
patch -p0 <<'EOF'
--- server.js
+++ server.js
@@ -1,2 +1,3 @@
 // Harbourline Berth Book: ships ask for a place in our harbour
+const crypto = require('crypto');
 const fs = require('fs');
@@ -47,4 +48,8 @@
 app.post('/api/crew', (req, res) => {
-  fs.writeFileSync(path.join(__dirname, 'public', 'uploads', req.query.file), req.body);
-  res.status(201).json({ saved: '/uploads/' + req.query.file });
+  const lines = typeof req.body === 'string' ? req.body.trimEnd().split('\n') : [];
+  const good = lines[0] === 'name,job' && lines.length > 1 && lines.slice(1).every((l) => /^[^<>,]{1,60},[^<>,]{1,40}$/.test(l));
+  if (!good) return res.status(400).json({ errors: ['file: the first line is name,job, then one line for each person'] });
+  const file = crypto.randomUUID() + '.csv'; // our name, in a folder that nobody can open
+  fs.writeFileSync(path.join(__dirname, 'data', 'crew-' + file), req.body);
+  res.status(201).json({ saved: file });
 });
EOF
sudo systemctl restart berthbook
```

### 10. Repair 4: a pattern for mail addresses that can cut a text in only one way

The trouble is a plus inside of a plus: `([a-z0-9]+[._-]?)+`. The same letters can be cut into groups in countless ways. A pattern with **one** repetition for each part has only one way. It also need not be perfect: whether an address is real, you only learn when somebody answers.

```
patch -p0 <<'EOF'
--- server.js
+++ server.js
@@ -13,3 +13,3 @@
 const requests = [];
-const MAIL = /^([a-z0-9]+[._-]?)+@([a-z0-9-]+\.)+[a-z]{2,}$/i;
+const MAIL = /^[a-z0-9._+-]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)+$/i; // no repetition inside of a repetition before the @
 
EOF
sudo systemctl restart berthbook
```

### 11. Ask for `../data/harbour.json` once more. The server says no, with `400` or `404`

The same request as in the night of 17 November. This time it ends at the list. Look at the log, too: the attempt stands there with 404. Such lines are a good reason for an alarm, because no honest visitor sends them.

```
curl -s -i 'https://berthbook.harbourline.lab/forms?name=../data/harbour.json'
```

### 12. Run `retest`. All 22 cases must pass

Validation keeps nonsense out. It is not the cure for injection: a captain with an apostrophe in his name must be welcome. The cure is the right tool at the way out, as in lab 6, and as in the next lab. Together they are two walls.

```
retest
```
