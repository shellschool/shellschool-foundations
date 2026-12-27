# The way in
## open > One address, many programs
You know what a browser does with an address. Today you look at the other side: at the server that has to answer. Moorings is a small portal, but it is built like the large ones.
? The browser shows the page about Moorings. Go to its start page.
? Click `Sailings` in the menu, or change the address.
? Type `https://moorings.harbourline.lab/` into the address bar and press Enter.
~ if tide.error == dns: The browser does not know this name. Check the spelling.
## dns > The way of one click
Before anything else, the name has to become an address. The browser did this without telling you. In the terminal you can ask the same question yourself.
? You know a command that asks DNS from the modules about networks.
? `dig +short moorings.harbourline.lab`
? The answer is **10.20.4.20**. It is the server on which your terminal runs.
~ prog dig
~ ans 127.0.0.1: That would be your own computer. Ask with `dig +short` and the full name.
## door > Who listens where?
Several programs run on this server. Only one of them waits for visitors at the door for https. All the others hide behind it.
? List all programs that wait for connections.
? `sudo ss -tlnp`, and look for `:443`. Without `sudo` the names of the programs are missing.
? The program at port 443 is **nginx**.
~ ans gunicorn: This one waits at port 8001, only for programs on this server. Look at the line with 443.
~ ans postgres: This is the database at port 5432. Look at the line with 443.
~ cmd /^ss\b/: That works. With `sudo` in front you also see the names of the programs.
# Through the house
## count > The way of one click
The first answer is only the HTML. It names more files, and the browser fetches them, too. So one click makes several requests. The server has to answer each of them.
? Press F12 in Tidebrowser, choose the panel Network, then reload.
? The line at the bottom of the list counts them.
? It says **4**: the page, a style sheet, a script and a picture.
~ ans 1: That is only the document. Reload while the DevTools are open, and count all lines.
~ ans 3: The page itself is a request, too.
## trace > Following one request with a trace
A trace shows one request on its way through all programs. Wake collects them by itself, whether you use the browser or `curl`. Newest traces are at the top.
? Open Wake from the desktop or the menu.
? Look for the line `nginx: GET /`. It is the one with three services.
? Click this line. If it is not there, reload the start page in the browser.
~ if wake.trace ~ /static/: This is one of the small files. Go back to the list, and choose `GET /`.
~ if wake.trace ~ /about/: This page needed only nginx. Go back to the list, and choose `GET /`.
## chain > Following one request with a trace
Each line in the timeline is a step. A step that stands further to the right was called by the step above it. So you can read the chain from top to bottom.
? Read the names on the left, from top to bottom.
? nginx called moorings, and moorings called one more.
? At the end stands **postgresql**. The page is made of its data.
~ ans moorings: It stands in the middle. Whom did it call?
~ ans nginx: It stands at the beginning. Its bar is the longest, because it contains all the others.
## rows > Following one request with a trace
A span knows more than its length. The tags of a database span contain the query and the number of rows. This is how you find out what a page really asks for.
? Click the line `postgresql` in the timeline.
? A small table opens below it. Look for `rows`.
? The tag `rows` says **24**, one for each sailing.
~ ans 1: That is the number of queries. The tag is called `rows`.
## alone > One address, many programs
Not every request needs the whole house. A style sheet is the same for everybody, so nobody has to make it. It lies on the disk, and the web server gives it out.
? Press `Back to the list`, and look for `GET /static/app.css`.
? The line shows the services that took part. There is only one.
? It was **nginx**. The tag `file` even shows the place on the disk.
~ ans moorings: Look at the coloured names in the line of `/static/app.css`. Is Moorings there?
# In the logs
## who > The same request in the logs
Wake is comfortable, but many servers have nothing like it. A log is always there. nginx writes one line for each request, and the visitor's address stands at the beginning.
? The newest lines are at the end of the file.
? `tail /var/log/nginx/moorings.access.log`, and look for a line with `Mozilla`. That is your browser.
? Your browser came from **10.20.4.31**.
~ ans 10.20.4.20: This is the server itself. You come from there when you use `curl` in this terminal. Look for the line with `Mozilla`.
## app > The same request in the logs
The application writes its own log, with other facts: how long it needed, and how often it asked the database. The log goes into the journal of the system, under the name of the unit.
? `curl 'https://moorings.harbourline.lab/track?ref=HB-26-0147'`, with quotes.
? `journalctl -u moorings -n 3`. Look at the line with `/track`.
? The line ends with `queries=`**1**.
~ cmd /curl .*track\?ref/: Good. Now read `journalctl -u moorings -n 3`.
## data > One address, many programs
Everything you saw on the page comes from tables. You know the database client from the module about databases. If the page shows something wrong, this is how you find out whether the data or the page is at fault.
? Open the client: `psql harbour`
? `SELECT ref, status FROM shipments WHERE ref = 'HB-26-0147';`
? In one line: `psql harbour -c "SELECT ref, status FROM shipments WHERE ref = 'HB-26-0147'"`
! psql harbour -c "SELECT ref, status FROM shipments WHERE ref = 'HB-26-0147'"
~ if failedLike(/HB-26-0147/): The database did not understand this. The number needs single quotes: `'HB-26-0147'`.
~ prog psql
# One part is missing
## broken > Which part is broken?
Now you learn what happens when one part fails. Stop the database, and look at the page with the eyes of a visitor. The status tells you which kind of problem it is.
? First `sudo systemctl stop postgresql`, then `curl -I https://moorings.harbourline.lab/`.
? The number is in the first line of the answer. Numbers that begin with 5 mean: the server has a problem.
? It is **503**, Service Unavailable. Moorings runs, but it cannot work.
~ ans 200: Is the database really off? Try `systemctl status postgresql`.
~ ans 502: That comes from nginx when the application itself is off. Did you stop `moorings`? Only the database should be off now.
## half > Which part is broken?
A site is seldom completely down. Some pages still work, and they tell you where the problem is not. Leave the database off, and try a page that needs no data.
? Which address did the browser show when you came?
? `curl -I https://moorings.harbourline.lab/about.html`
! curl -I https://moorings.harbourline.lab/about.html
~ if active(postgresql): The database is running again. For this task it has to be off.
~ prog curl
## back > Which part is broken?
Repair it. Moorings opens a new connection to the database at the next request, so you do not have to restart the application. Not every program is so patient.
? The opposite of `stop` is `start`.
? `sudo systemctl start postgresql`, then load the start page once more.
! sudo systemctl start postgresql
! curl -I https://moorings.harbourline.lab/
~ if active(postgresql): The database runs. Now ask for `https://moorings.harbourline.lab/`, to see that the page works, too.
~ prog systemctl
