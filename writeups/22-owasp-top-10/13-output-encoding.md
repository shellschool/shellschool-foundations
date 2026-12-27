# Output encoding

One greeting goes to six places, a paragraph, an attribute, a link, a script, a table, and a line that JavaScript writes. In each place other signs are dangerous. Put a marker into a pin, find all places, and use the right tool for each of them.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/22-owasp-top-10/13-output-encoding) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Where does it come out?

### 1. One pin on the wall is a tag, and not a greeting. Look into `data/pins.json`. Which **event** of the image starts the script?

The wall shows six pins. One of them seems to be empty, with a broken picture. This is a tag that somebody has typed into the form. The picture does not exist, so the browser runs what stands there for this case. This time it only changed the title of the tab.

- `cat data/pins.json`, and look at the pin of `Visitor`.
- The attribute for "the picture could not be loaded" begins with `on`.

**Answer:** `onerror`

### 2. Leave a pin with a marker: name `ZZname`, text `ZZtext`, page `https://zz.example`. Then look at the source of the wall. How many times does `ZZname` stand there?

Before you repair, find **all** places. Testers use a marker for it: a word that appears nowhere else. You send it in, and search for it in everything that comes out. Each place is a separate question, because each has other rules.

- Leave a pin with `ZZname`, `ZZtext` and `https://zz.example`, in the browser or with curl.
- `curl -s https://pinwall.harbourline.lab/ | grep -n ZZname` shows the lines.

**Answer:** `3`

### 3. A name without any `<`: leave a pin with the name `x onmouseover=alert(1)`. In the source, the card has a new attribute

Many people look only for `<` and `>`. Inside of a tag, a space is enough. The template has no quotes around the name. So the name `x` ends at the space, and what follows is a new attribute: a script that runs when somebody moves the mouse over the card.

```
curl -s -o /dev/null --data-urlencode 'name=x onmouseover=alert(1)' -d 'text=hello' https://pinwall.harbourline.lab/pins
curl -s https://pinwall.harbourline.lab/ | grep onmouse
```

### 4. Now the address of the page: leave a pin with `javascript:alert(1)` as page. The link on the wall starts a script

There are addresses that lead nowhere. `javascript:` tells the browser to run the rest as a program, in this page, with all its rights. Every sign in it is harmless, so no encoding changes anything.

```
curl -s -o /dev/null -d 'name=Zoe&text=hello&site=javascript:alert(1)' https://pinwall.harbourline.lab/pins
curl -s https://pinwall.harbourline.lab/ | grep javascript
```

### 5. Even a table can be code. Leave a pin with the text `=1+1`, and open `/pins.csv`. A spreadsheet would calculate this cell

The office opens the table in a spreadsheet. There, a cell that begins with `=` is a formula. `=1+1` becomes 2. Other formulas can load things from the internet, and carry the content of other cells with them. The page was safe, and the file is not.

```
curl -s -o /dev/null --data-urlencode 'text==1+1' -d 'name=Zoe' https://pinwall.harbourline.lab/pins
curl -s https://pinwall.harbourline.lab/pins.csv | tail -2
```

## The right tool for each place

### 6. Repair 1, text: the text of a pin is shown as it was typed. Look for `|safe` in `templates/wall.html`

Jinja encodes every value by itself. Somebody has switched it off for this one with `|safe`, perhaps because the `&` of Tim looked strange once. The word promises something that is not true: this text comes from strangers.

```
patch -p0 <<'EOF'
--- templates/wall.html
+++ templates/wall.html
@@ -7,3 +7,3 @@
   <b>{{ p.name }}</b> <span class="dim">{{ p.day }}</span><br>
-  {{ p.text|safe }}
+  {{ p.text }}
   {% if p.site %}<br><a href="{{ p.site }}">My page</a>{% endif %}
EOF
sudo systemctl restart pinwall
```

### 7. Repair 2, attribute: the name in `title=` cannot leave its place

Two signs, and the hole is closed. Inside of quotes, a space is only a space. And if the name itself contains a quote, Jinja turns it into `&#34;`. You bring the quotes, Jinja brings the encoding, and only together are they safe.

```
patch -p0 <<'EOF'
--- templates/wall.html
+++ templates/wall.html
@@ -5,3 +5,3 @@
 {% for p in pins %}
-<div class="card" title={{ p.name }}>
+<div class="card" title="{{ p.name }}">
   <b>{{ p.name }}</b> <span class="dim">{{ p.day }}</span><br>
EOF
sudo systemctl restart pinwall
```

### 8. Repair 3, address: only `http://` and `https://` become a link

Encoding cannot help here, so you need a check: which kinds of address do you want? Two. Do it in the program, when the pin arrives, and also when it is shown, because there are old pins already. A small function for both places is enough.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -4,2 +4,3 @@
 from pathlib import Path
+from urllib.parse import urlsplit
 
@@ -11,4 +12,13 @@
 
+def web(address):
+    """Only http and https are addresses of a page. javascript: is a program."""
+    return urlsplit(address.strip()).scheme in ("http", "https")
+
+
 def load():
-    return json.loads(PINS.read_text())
+    pins = json.loads(PINS.read_text())
+    for p in pins:
+        if not web(p["site"]):  # old pins, too
+            p["site"] = ""
+    return pins
 
EOF
sudo systemctl restart pinwall
```

### 9. Repair 4, script block: hand the list to JavaScript with `tojson`

Here two languages meet. For the HTML parser, the block ends at the first `</script>`, wherever it stands, even inside of a text in quotes. `tojson` writes `<` as `\u003c`. For JavaScript this is the same sign. For the HTML parser it is nothing.

```
patch -p0 <<'EOF'
--- templates/wall.html
+++ templates/wall.html
@@ -18,3 +18,3 @@
 </form>
-<script>const PINS = {{ pins_json|safe }};</script>
+<script>const PINS = {{ pins|tojson }};</script>
 <script src="/static/pinwall.js"></script>
EOF
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -28,3 +28,3 @@
     pins = load()
-    return render_template("wall.html", pins=pins, pins_json=json.dumps(pins))
+    return render_template("wall.html", pins=pins)
 
EOF
sudo systemctl restart pinwall
```

### 10. Repair 5, browser: `static/pinwall.js` writes names and texts without `innerHTML`

The server is clean now. But the line at the top is made in the browser, from a JSON answer. JSON is right and complete there, with all tags. `innerHTML` hands them to the HTML parser. `textContent` never does.

```
patch -p0 <<'EOF'
--- static/pinwall.js
+++ static/pinwall.js
@@ -3,3 +3,5 @@
   const pin = await (await fetch('/api/last')).json();
-  document.getElementById('last').innerHTML = 'The newest pin is from <b>' + pin.name + '</b>: ' + pin.text;
+  const who = document.createElement('b');
+  who.textContent = pin.name; // text, whatever stands in it
+  document.getElementById('last').replaceChildren('The newest pin is from ', who, ': ' + pin.text);
 }
EOF
sudo systemctl restart pinwall
```

### 11. Repair 6, table: a cell that begins with `=`, `+`, `-` or `@` gets an apostrophe in front

Quotes in CSV only keep the commas together. They do not stop a formula. An apostrophe at the beginning tells the spreadsheet: this is a text. It is not beautiful, and it is the usual way. If other programs read the same file, make two files.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -55,2 +55,3 @@
         cells = [str(p["number"]), p["name"], p["text"]]
+        cells = ["'" + c if c[:1] in tuple("=+-@\t\r") else c for c in cells]  # no formulas
         lines.append(",".join('"' + c.replace('"', '""') + '"' for c in cells))
EOF
sudo systemctl restart pinwall
```

### 12. Look at the wall in Tidebrowser again. Lily likes soup, O'Neil has his name, and the tag of the visitor is only a line of text. Then run `retest`: 14 cases

Look at the wall. Nothing was lost: the heart of Lily, the ampersand of Tim, and even the tag of the stranger, as a line that everybody can read. He has written it, and now it is only what it always should have been: a text.

```
curl -s https://pinwall.harbourline.lab/ | grep -A3 card
retest
```
