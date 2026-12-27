# From a click to a page

You click, and a page appears. In between, four programs on two computers work for you. Follow one click through all of them, and see what is left of the page when one of them stops.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/17-web-architecture/01-click-to-page) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The way in

### 1. Open `https://moorings.harbourline.lab/` in Tidebrowser

You know what a browser does with an address. Today you look at the other side: at the server that has to answer. Moorings is a small portal, but it is built like the large ones.

- Type `https://moorings.harbourline.lab/` into the address bar and press Enter.

### 2. Which address belongs to the name `moorings.harbourline.lab`?

Before anything else, the name has to become an address. The browser did this without telling you. In the terminal you can ask the same question yourself.

- You know a command that asks DNS from the modules about networks.
- `dig +short moorings.harbourline.lab`

**Answer:** `10.20.4.20`

### 3. You are on this server now. Which program listens on port 443?

Several programs run on this server. Only one of them waits for visitors at the door for https. All the others hide behind it.

- List all programs that wait for connections.
- `sudo ss -tlnp`, and look for `:443`. Without `sudo` the names of the programs are missing.

**Answer:** `nginx`

## Through the house

### 4. Open the DevTools of Tidebrowser and reload the page. How many requests does this one page need?

The first answer is only the HTML. It names more files, and the browser fetches them, too. So one click makes several requests. The server has to answer each of them.

- Press F12 in Tidebrowser, choose the panel Network, then reload.
- The line at the bottom of the list counts them.

**Answer:** `4`

### 5. Open **Wake**, and in it the trace of `GET /`

A trace shows one request on its way through all programs. Wake collects them by itself, whether you use the browser or `curl`. Newest traces are at the top.

- Click this line.
- If it is not there, reload the start page in the browser.

### 6. Three services took part. Which one stands at the end of the chain?

Each line in the timeline is a step. A step that stands further to the right was called by the step above it. So you can read the chain from top to bottom.

- Read the names on the left, from top to bottom.
- nginx called moorings, and moorings called one more.

**Answer:** `postgresql`

### 7. Click the span of the database. How many rows did it give back?

A span knows more than its length. The tags of a database span contain the query and the number of rows. This is how you find out what a page really asks for.

- Click the line `postgresql` in the timeline.
- A small table opens below it. Look for `rows`.

**Answer:** `24`

### 8. Now the trace of `GET /static/app.css`. Which service answered it all alone?

Not every request needs the whole house. A style sheet is the same for everybody, so nobody has to make it. It lies on the disk, and the web server gives it out.

- Press `Back to the list`, and look for `GET /static/app.css`.
- The line shows the services that took part. There is only one.

**Answer:** `nginx`

## In the logs

### 9. nginx writes down every visitor. From which address did your browser come? Read `/var/log/nginx/moorings.access.log`

Wake is comfortable, but many servers have nothing like it. A log is always there. nginx writes one line for each request, and the visitor's address stands at the beginning.

- The newest lines are at the end of the file.
- `tail /var/log/nginx/moorings.access.log`, and look for a line with `Mozilla`. That is your browser.

**Answer:** `10.20.4.31`

### 10. The application has a log of its own. Ask for `/track?ref=HB-26-0147`, then read `journalctl -u moorings`. How many `queries` did this page need?

The application writes its own log, with other facts: how long it needed, and how often it asked the database. The log goes into the journal of the system, under the name of the unit.

- `curl 'https://moorings.harbourline.lab/track?ref=HB-26-0147'`, with quotes.
- `journalctl -u moorings -n 3`. Look at the line with `/track`.

**Answer:** `1`

### 11. Get the same answer without the website: ask the database `harbour` for the shipment `HB-26-0147`

Everything you saw on the page comes from tables. You know the database client from the module about databases. If the page shows something wrong, this is how you find out whether the data or the page is at fault.

```
psql harbour -c "SELECT ref, status FROM shipments WHERE ref = 'HB-26-0147'"
```

## One part is missing

### 12. Stop the database: `sudo systemctl stop postgresql`. Ask for `/` again. Which status comes back?

Now you learn what happens when one part fails. Stop the database, and look at the page with the eyes of a visitor. The status tells you which kind of problem it is.

- First `sudo systemctl stop postgresql`, then `curl -I https://moorings.harbourline.lab/`.
- The number is in the first line of the answer. Numbers that begin with 5 mean: the server has a problem.

**Answer:** `503`

### 13. The database is still off. Show that `/about.html` works without it

A site is seldom completely down. Some pages still work, and they tell you where the problem is not. Leave the database off, and try a page that needs no data.

```
curl -I https://moorings.harbourline.lab/about.html
```

### 14. Start the database again, and see the sailings come back

Repair it. Moorings opens a new connection to the database at the next request, so you do not have to restart the application. Not every program is so patient.

```
sudo systemctl start postgresql
curl -I https://moorings.harbourline.lab/
```
