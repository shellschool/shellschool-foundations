# Wait for it
## order > Later
Zero milliseconds sounds like now. But the function goes into the queue, and the queue has to wait until the program has come to its end.
? A comes first, that is safe. What runs next: the line below, or the timer?
? Run the file and look.
? The order is **ACB**.
~ ans ABC: That is the order in the file. The timer puts its function into the queue, and the last line runs before it.
## wait > Promises
The program has a promise in its hand and asks it for a ship. A promise has no ship. It has to wait until the value is there.
? The function is already `async`, so the word `await` is allowed in it.
? `const answer = await ask();`
~ if pad.said ~ /undefined/: `answer` is still the promise. Write `await` in front of `ask()`.
~ if pad.error ~ /await/: `await` belongs in front of `ask()`, inside of the async function.
## catch > Promises
Lines die, servers restart. A page that says nothing is worse than one that says "No answer". When `await` throws an error, `catch` takes it.
? `try { ... } catch (problem) { ... }` around the lines in `load`.
? In the `catch` part: `return 'No answer';`
~ if pad.error ~ /line is dead/: Nobody has caught the error yet. The line with `await` must stand inside `try { }`.
~ if pad.said ~ /Result. undefined/: The error was caught, but `load` gives nothing back. `return 'No answer';`
## together > Promises
Nobody has to wait for the tides before asking for the ships. `Promise.all` takes a list of promises, and gives a list of values when all are there.
? Call `ask` three times inside of the square brackets, without `await` in front of each.
? `const [a, b, c] = await Promise.all([ask('berths', 300), ask('tides', 300), ask('ships', 300)]);`
~ if pad.said ~ /slow/: It still takes three times as long. Is there an `await` in front of a single `ask`?
~ if pad.said ~ /undefined/: `Promise.all` gives one list. Take it apart: `const [a, b, c] = await ...`
# Talk to the API
## fetch > Ask a server
The console may use `await` directly. You ask with the same rights as the page, because you are in the page.
? Open the berth page in Tidebrowser, then DevTools, Console. Run the two lines one after the other.
? Did you read the body twice? It can be read only once. Run the first line again.
? There are **5** berths.
~ ans 3: That is what the page shows. The answer of the server has more.
## hidden > The API behind the page
Compare the page with the answer. The page leaves out what is taken. That is only cosmetics: the names have already been sent to your browser.
? Panel Network, request `berths`, tab Response. Or `await (await fetch('/api/berths/4')).json()`.
? Look for the object with `"id": 4` and read `ship`.
? It is the **Northern Lark**.
~ ans Grey Heron: She lies at berth 2. Look for the id 4.
## miss > Ask a server
fetch is content: it asked and got an answer. That the answer is "there is no such thing" does not bother it. Programs that forget to look at `ok` show strange things.
? `const x = await fetch('/api/berths/99')`
? Then `x.status` and `x.ok`.
? `ok` is **false**, and `status` is 404.
~ ans 404: That is the `status`. The task asks for `ok`.
~ ans true: `ok` is only true for a status from 200 to 299.
## book > Ask a server
No button is needed. The page would send the same request. Read the answer of the server when it refuses: it says what it wants.
? You need `method`, `headers` and `body`. The body is `JSON.stringify({ berth: 3, ship: 'Mary Celestine' })`.
? `await fetch('/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ berth: 3, ship: 'Mary Celestine' }) })`
~ if sentLike(/ POST \S*\/api\/bookings 415/): 415 means: wrong type of body. Say with the header `Content-Type: application/json` what you send.
~ if sentLike(/ POST \S*\/api\/bookings 400/): 400 means that the body is not valid JSON. Use `JSON.stringify` on the object.
~ if sentLike(/ POST \S*\/api\/bookings 422/): 422 means that a value is missing. The names are `berth` and `ship`.
~ if sentLike(/ POST \S*\/api\/bookings 409/): 409 means that this berth is taken. The task is about berth 3.
# Modules
## files > Modules
The HTML names only one script. This one imports two others. In Network you see how the browser finds them step by step: first `main.js`, then the rest.
? Reload the page with Network open, and click the filter **JS**.
? Or count them in Sources, folder `js`.
? There are **3**.
~ ans 1: Only one stands in the HTML. It imports others. Look into Network.
~ ans 2: `main.js` counts as well.
## private > Modules
The names of a module are only known inside its file. The console stands outside. That is tidiness, not protection.
? Type it and press Enter. The word before the colon is the kind of the error.
? It is a **ReferenceError**: perNight is not defined.
~ ans TypeError: That would be a value of the wrong kind. Here the name does not exist at all. Read the red line again.
## import > Modules
What the page can load, you can load. `import()` with brackets gets a module while the program runs, and gives you everything that it exports.
? Run the line from the task. Then `m` holds the functions. Type `m` to see them.
? `m.perNight(100)`
? It costs **190** pounds: 40, plus 100 times 1.5.
~ ans 150: That is only the part for the metres. Let the function calculate: `m.perNight(100)`.
## write > Ask a server
Your script is a module, so `await` works at the top level. Two steps: get the answer, then read its body.
? `const answer = await fetch('tides.json');` and `const tides = await answer.json();`
? `high.textContent = 'High water at ' + tides.high;`
? Save, then load `https://dev.harbourline.lab/`.
! cat >> ~/site/tides.js << 'EOF'
! const answer = await fetch('tides.json');
! const tides = await answer.json();
! high.textContent = `High water at ${tides.high}`;
! EOF
~ if sentLike(/^browser\S* GET https:\/\/dev\.harbourline\.lab\/tides\.json 200/): The file has arrived in the page. Now read it with `await answer.json()`, and write `high` into the page.
~ if has(/home/learner/site/tides.js, /fetch\(/): The call is in the file. Save and load the page. The console shows what went wrong.
