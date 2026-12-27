# Where does it come out?
## who > One text, many places
The wall shows six pins. One of them seems to be empty, with a broken picture. This is a tag that somebody has typed into the form. The picture does not exist, so the browser runs what stands there for this case. This time it only changed the title of the tab.
? `cat data/pins.json`, and look at the pin of `Visitor`.
? The attribute for "the picture could not be loaded" begins with `on`.
? It is **onerror**.
~ ans src: That is the address of the picture. Which attribute holds the script?
~ ans document.title: That is what the script changes. In which attribute does it stand?
~ prog grep
## marker > One text, many places
Before you repair, find **all** places. Testers use a marker for it: a word that appears nowhere else. You send it in, and search for it in everything that comes out. Each place is a separate question, because each has other rules.
? Leave a pin with `ZZname`, `ZZtext` and `https://zz.example`, in the browser or with curl.
? `curl -s https://pinwall.harbourline.lab/ | grep -n ZZname` shows the lines.
? **3** times: in the attribute `title`, as text in `<b>`, and in the script block at the end. A script writes a fourth one later, and the table is a fifth.
~ ans 1: Look at the whole source, up to the end. `| grep -o ZZname | wc -l` counts.
~ ans 2: Do not forget the block `<script>` at the end of the page.
~ prog curl
## attribute > Inside of a tag
Many people look only for `<` and `>`. Inside of a tag, a space is enough. The template has no quotes around the name. So the name `x` ends at the space, and what follows is a new attribute: a script that runs when somebody moves the mouse over the card.
? Name `x onmouseover=alert(1)`, any text.
? Then load the wall, and look at the source: `title=x onmouseover=alert(1)`.
? With curl: `curl -s -o /dev/null --data-urlencode 'name=x onmouseover=alert(1)' -d 'text=hello' https://pinwall.harbourline.lab/pins`, then `curl -s https://pinwall.harbourline.lab/ | grep onmouse`
! curl -s -o /dev/null --data-urlencode 'name=x onmouseover=alert(1)' -d 'text=hello' https://pinwall.harbourline.lab/pins
! curl -s https://pinwall.harbourline.lab/ | grep onmouse
~ if sentLike(/POST \S+\/pins 400/): Name and text are both needed.
~ if sentLike(/POST \S+\/pins 302/): The pin is there. Now load the wall again.
~ prog curl
## link > An address can be a program
There are addresses that lead nowhere. `javascript:` tells the browser to run the rest as a program, in this page, with all its rights. Every sign in it is harmless, so no encoding changes anything.
? Name and text as you like, page `javascript:alert(1)`.
? On the wall, your pin has a link `My page`. A click on it opens the window of `alert`.
? With curl: `curl -s -o /dev/null -d 'name=Zoe&text=hello&site=javascript:alert(1)' https://pinwall.harbourline.lab/pins`, then load the wall.
! curl -s -o /dev/null -d 'name=Zoe&text=hello&site=javascript:alert(1)' https://pinwall.harbourline.lab/pins
! curl -s https://pinwall.harbourline.lab/ | grep javascript
~ if sentLike(/POST \S+\/pins 302/): The pin is there. Load the wall, and look at the link.
~ prog curl
## sheet > A table can calculate
The office opens the table in a spreadsheet. There, a cell that begins with `=` is a formula. `=1+1` becomes 2. Other formulas can load things from the internet, and carry the content of other cells with them. The page was safe, and the file is not.
? Text `=1+1`, any name.
? Open `https://pinwall.harbourline.lab/pins.csv`.
? The last line contains `"=1+1"`.
! curl -s -o /dev/null --data-urlencode 'text==1+1' -d 'name=Zoe' https://pinwall.harbourline.lab/pins
! curl -s https://pinwall.harbourline.lab/pins.csv | tail -2
~ if sentLike(/GET \S+pins\.csv 200/) && !has(/home/learner/pinwall/data/pins.json, /"=1\+1"/): There is no pin with this text yet. In a form, `+` means a space. Use `--data-urlencode 'text==1+1'`.
~ prog curl
# The right tool for each place
## text > Text between tags
Jinja encodes every value by itself. Somebody has switched it off for this one with `|safe`, perhaps because the `&` of Tim looked strange once. The word promises something that is not true: this text comes from strangers.
? Search for `safe` in `templates/wall.html`. There are two places. Here it is the one of the text.
? `{{ p.text|safe }}` becomes `{{ p.text }}`.
? Then `sudo systemctl restart pinwall`.
! patch -p0 <<'EOF'
! --- templates/wall.html
! +++ templates/wall.html
! @@ -7,3 +7,3 @@
!    <b>{{ p.name }}</b> <span class="dim">{{ p.day }}</span><br>
! -  {{ p.text|safe }}
! +  {{ p.text }}
!    {% if p.site %}<br><a href="{{ p.site }}">My page</a>{% endif %}
! EOF
! sudo systemctl restart pinwall
~ if srcLike(pinwall, app.py, /escape\(/): Then the table and `/api/last` say `I &lt;3 soup` too. They are no HTML. Take `escape` out, and take `|safe` out of the template.
~ if srcLike(pinwall, app.py, /escape\(/) && open(pinwall, F1): If you encode on arrival, and the template does it again, people see `&amp;lt;`. Store the text as it was typed, and encode only at the output.
~ if srcLike(pinwall, templates/wall.html, /striptags/): This throws away what Lily has written: `I <3 soup` loses its heart. Show the text as it is.
~ if srcLike(pinwall, app.py, /replace\("<", ""\)/): Lily still wants to write `I <3 soup`. Do not delete anything.
## quotes > Inside of a tag
Two signs, and the hole is closed. Inside of quotes, a space is only a space. And if the name itself contains a quote, Jinja turns it into `&#34;`. You bring the quotes, Jinja brings the encoding, and only together are they safe.
? `title={{ p.name }}` becomes `title="{{ p.name }}"`.
? This holds for every attribute in every template, always.
? Restart, and look at the card of Tim O'Neil.
! patch -p0 <<'EOF'
! --- templates/wall.html
! +++ templates/wall.html
! @@ -5,3 +5,3 @@
!  {% for p in pins %}
! -<div class="card" title={{ p.name }}>
! +<div class="card" title="{{ p.name }}">
!    <b>{{ p.name }}</b> <span class="dim">{{ p.day }}</span><br>
! EOF
! sudo systemctl restart pinwall
~ if srcLike(pinwall, templates/wall.html, /title="\{\{ p\.name\s*\|\s*safe/): With `|safe`, a quote in the name ends the attribute. Leave it away.
## scheme > An address can be a program
Encoding cannot help here, so you need a check: which kinds of address do you want? Two. Do it in the program, when the pin arrives, and also when it is shown, because there are old pins already. A small function for both places is enough.
? A function: `def web(address): return urlsplit(address.strip()).scheme in ("http", "https")`, with `from urllib.parse import urlsplit`.
? In `pin()`: `if site and not web(site): abort(400, "Please give an address with https://")`. In `load()` or in the template, leave out what does not fit.
? In the template alone it also works: `{% if p.site.startswith(("https://", "http://")) %}`.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -4,2 +4,3 @@
!  from pathlib import Path
! +from urllib.parse import urlsplit
!  
! @@ -11,4 +12,13 @@
!  
! +def web(address):
! +    """Only http and https are addresses of a page. javascript: is a program."""
! +    return urlsplit(address.strip()).scheme in ("http", "https")
! +
! +
!  def load():
! -    return json.loads(PINS.read_text())
! +    pins = json.loads(PINS.read_text())
! +    for p in pins:
! +        if not web(p["site"]):  # old pins, too
! +            p["site"] = ""
! +    return pins
!  
! EOF
! sudo systemctl restart pinwall
~ if srcLike(pinwall, templates/wall.html, /"http"\s*in\s*p\.site|"https?:\/\/"\s*in/) && open(pinwall, F3): `javascript:alert(1)//http://x` contains `http` too. The address must **begin** with it: `p.site.startswith(("https://", "http://"))`.
~ if srcLike(pinwall, app.py, /["']javascript:?["']/) && open(pinwall, F3): Think of `JavaScript:`, of a space in front, and of `data:`. Do not list what is bad. Say that it must be http or https.
~ if srcLike(pinwall, app.py, /"http"\s*in\s*site|startswith\("http"\)/) && open(pinwall, F3): `http` alone is not enough. Compare the whole scheme with `urlsplit(...).scheme`.
## block > Data in a script block
Here two languages meet. For the HTML parser, the block ends at the first `</script>`, wherever it stands, even inside of a text in quotes. `tojson` writes `<` as `\u003c`. For JavaScript this is the same sign. For the HTML parser it is nothing.
? In the template: `const PINS = {{ pins|tojson }};`
? In `app.py`, the argument `pins_json=json.dumps(pins)` is not needed any more.
? Without `|safe`: `tojson` tells Jinja by itself that its result is ready.
! patch -p0 <<'EOF'
! --- templates/wall.html
! +++ templates/wall.html
! @@ -18,3 +18,3 @@
!  </form>
! -<script>const PINS = {{ pins_json|safe }};</script>
! +<script>const PINS = {{ pins|tojson }};</script>
!  <script src="/static/pinwall.js"></script>
! EOF
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -28,3 +28,3 @@
!      pins = load()
! -    return render_template("wall.html", pins=pins, pins_json=json.dumps(pins))
! +    return render_template("wall.html", pins=pins)
!  
! EOF
! sudo systemctl restart pinwall
~ if srcLike(pinwall, app.py, /replace\(["']<\/script/) && open(pinwall, F4): The browser does not care about large and small letters: `</SCRIPT>` ends the block too. `tojson` changes every `<`.
~ if srcLike(pinwall, templates/wall.html, /PINS = \{\{ pins_json \}\}/): Now the quotes are written as `&#34;`, and JavaScript does not understand that. This place needs the encoding for scripts: `{{ pins|tojson }}`.
~ if srcLike(pinwall, templates/wall.html, /pins_json\|tojson/): This encodes twice, and `PINS` becomes one long text. Hand over the list itself: `{{ pins|tojson }}`.
## dom > What the browser script writes
The server is clean now. But the line at the top is made in the browser, from a JSON answer. JSON is right and complete there, with all tags. `innerHTML` hands them to the HTML parser. `textContent` never does.
? Take an element for the name: `const who = document.createElement('b');` and `who.textContent = pin.name;`
? Then `line.replaceChildren('The newest pin is from ', who, ': ' + pin.text);`. Texts in it are taken as text.
? The browser loads this file directly, but a restart does no harm: `retest` looks at the running version.
! patch -p0 <<'EOF'
! --- static/pinwall.js
! +++ static/pinwall.js
! @@ -3,3 +3,5 @@
!    const pin = await (await fetch('/api/last')).json();
! -  document.getElementById('last').innerHTML = 'The newest pin is from <b>' + pin.name + '</b>: ' + pin.text;
! +  const who = document.createElement('b');
! +  who.textContent = pin.name; // text, whatever stands in it
! +  document.getElementById('last').replaceChildren('The newest pin is from ', who, ': ' + pin.text);
!  }
! EOF
! sudo systemctl restart pinwall
~ if srcLike(pinwall, static/pinwall.js, /replace\([^\n]*(<|&lt;)/): An encoding of your own is easily incomplete. `textContent` needs none.
~ if srcLike(pinwall, static/pinwall.js, /innerHTML/) && open(pinwall, F5): There is still an `innerHTML`. Build the element, and set its text.
~ if srcLike(pinwall, static/pinwall.js, /textContent/) && open(pinwall, F5): `retest pinwall F5` says what is missing. Did you restart the service?
## csv > A table can calculate
Quotes in CSV only keep the commas together. They do not stop a formula. An apostrophe at the beginning tells the spreadsheet: this is a text. It is not beautiful, and it is the usual way. If other programs read the same file, make two files.
? In `table()`, before the line with `lines.append`: go through the cells.
? `cells = ["'" + c if c[:1] in ("=", "+", "-", "@", "\t") and c else c for c in cells]`
? The number of the pin comes from you, and never begins like this.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -55,2 +55,3 @@
!          cells = [str(p["number"]), p["name"], p["text"]]
! +        cells = ["'" + c if c[:1] in tuple("=+-@\t\r") else c for c in cells]  # no formulas
!          lines.append(",".join('"' + c.replace('"', '""') + '"' for c in cells))
! EOF
! sudo systemctl restart pinwall
~ if srcLike(pinwall, app.py, /startswith\("="\)/) && open(pinwall, F6): Formulas can also begin with `+`, `-` and `@`.
~ if srcLike(pinwall, app.py, /lstrip\("=/): This changes what people have written. Put an apostrophe in front, and leave the text as it is.
## soup > Encode at the way out
Look at the wall. Nothing was lost: the heart of Lily, the ampersand of Tim, and even the tag of the stranger, as a line that everybody can read. He has written it, and now it is only what it always should have been: a text.
? Load `https://pinwall.harbourline.lab/` in Tidebrowser.
? Then type `retest` in the terminal.
? For one finding: `retest pinwall F4`.
! curl -s https://pinwall.harbourline.lab/ | grep -A3 card
! retest
~ if retested(pinwall) && open(pinwall, F2): F2 fails. Look for quotes around every attribute.
~ if retested(pinwall) && open(pinwall, F5): F5 fails. Look at `static/pinwall.js`.
~ if retested(pinwall): The list has run. Now look at the wall once more, and run it again if a case has failed.
