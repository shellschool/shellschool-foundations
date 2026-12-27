# Read a page from the inside
## source > Two ways to look inside
The source is the text that the server has sent, letter by letter. Your browser built the notice board from it. Every page on the web can be read like this.
? The menu is the button with three dots, at the right end of the address bar.
? Three dots, then **View page source**. A new tab with line numbers opens.
~ if tide.devtools: DevTools are good too, but this task is about the text as it was sent. Use the menu with the three dots.
## title > The skeleton of every page
The title stands in the head, so you do not find it in the page itself. The browser writes it on the tab. Search engines use it as the headline of a result.
? It is one of the first ten lines of the source.
? `curl -s https://notice.harbourline.lab/ | grep title` finds it, too.
? The title is **Notices | Harbourline**.
~ ans Good morning, Quayside: That is the large heading in the body. The title stands in the head, between `<title>` and `</title>`.
~ ans Quayside notices: That stands in the bar of the page. Look between `<title>` and `</title>`.
## author > The skeleton of every page
A `<meta>` element holds a fact about the page: a name and a content. Here it is harmless. On real sites, the meta element `generator` often names the program and its version, and an attacker likes to know both.
? Look for `<meta name="author"` in the head.
? The value stands in the attribute `content`.
? The author is **Lily Bright**.
~ ans author: This is the name of the fact. Its value stands in the attribute `content`.
~ ans Martin Olson: Martin is named in a comment. The author stands in a `meta` element.
## comment > Comments and forgotten files
Notes between `<!--` and `-->` do not appear on the page, so authors believe that nobody reads them. Testers read them first.
? Search the source for `<!--`. It stands right after `<body>`.
? Martin wants to delete something. The path begins with a slash.
? The path is **/old/staff.html**.
~ ans staff.html: Almost. Give the whole path, with the folder and the slash at the beginning.
## staff > Comments and forgotten files
Taking away the link does not take away the page. Whoever knows the address, or guesses it, gets the file. Real lists of names and codes have been found exactly like this.
? Put the path behind the name of the site, in the address bar.
? `https://notice.harbourline.lab/old/staff.html`. Then read the line of Tyler.
? The door code of Tyler is **7193**.
~ ans 4471: That is the code of Mary. Look at the line of Tyler.
~ ans 2806: That is the code of Martin. Look at the line of Tyler.
## files > Styles and scripts
The document names other files, and the browser fetches them one by one. The Sources panel shows them all, sorted by server and folder. It is the map of a page.
? Load `https://notice.harbourline.lab/` and press F12. Choose the panel **Sources**.
? Open the folders `css` and `js` as well, and count only the names that end in `.css` or `.js`.
? `style.css`, `notice.css` and `ships.js`. That makes **3**.
~ ans 5: The document and the picture do not count here. Only `.js` and `.css`.
~ ans 4: The document or the picture does not count here. Only `.js` and `.css`.
~ ans 2: There is one more. A style sheet can also lie at the root of the site.
# Change a page, and write one
## change > Two ways to look inside
Elements shows the page as a tree of boxes. You can change every text and every attribute, and the page follows at once. It is your own copy. Reload, and the old text is back.
? In Elements, open `main` with the small triangle. The heading is an `h1`.
? The arrow at the left end of the DevTools selects an element by a click in the page.
? Double-click the words `Good morning, Quayside` in the tree, type something else, and press Enter.
~ if dev.edited: You changed an attribute. This time double-click the text between `<h1 ...>` and `</h1>`.
~ if dev.panel == el: You are in the right panel. Double-click the text itself, not the word h1.
## heading > The skeleton of every page
The server of `dev.harbourline.lab` sends the files of your folder `~/site`. What you save, it sends. That is how pages have been made since the beginning of the web.
? Open the editor, then the file `~/site/index.html`. The heading belongs into the body.
? Write `<h1>My page</h1>` on a new line under `<body>`, and save with Ctrl+S.
? Then type `https://dev.harbourline.lab/` into the address bar of Tidebrowser. After every change: save, then reload.
! sed -i 's|<body>|<body>\n  <h1>My page</h1>|' ~/site/index.html
~ if has(/home/learner/site/index.html, /<h1/): The heading is in the file. Now load `https://dev.harbourline.lab/`, or reload it.
~ if tide.url ~ /dev\.harbour/: The page is there, but it has no `<h1>` yet. Did you save the file?
## link > Links and pictures
A link is an element `a`. The address stands in the attribute `href`, and the text between the tags is what people click. Without the text there is nothing to click.
? `<a href="...">...</a>`. The address is the one of the notice board, with `https://`.
? `<p><a href="https://notice.harbourline.lab/">Notice board</a></p>`, then save and reload.
! sed -i 's|</body>|  <p><a href="https://notice.harbourline.lab/">Notice board</a></p>\n</body>|' ~/site/index.html
~ if has(/home/learner/site/index.html, /notice\.harbourline/): The address is in the file. Reload `https://dev.harbourline.lab/`. Does the link have `href`, `https://` and a text between the tags?
## picture > Links and pictures
A picture is a file of its own. The page only holds its address. `img` is a void element, so it has no end tag.
? Two attributes: `src` with the name of the file, and `alt` with a description.
? `<img src="ship.svg" alt="A ship with containers">`, then save and reload.
! sed -i 's|</body>|  <img src="ship.svg" alt="A ship with containers">\n</body>|' ~/site/index.html
~ if has(/home/learner/site/index.html, /<img(?![^>]*alt=)/): The picture has no `alt`. Describe in a few words what one can see.
~ if has(/home/learner/site/index.html, /<img/): The element is in the file. Reload the page. If you see no picture, compare the name of the file: `ship.svg`.
## entity > Characters with a meaning
If you write `<h1>` into a sentence, the browser begins a heading there. You must say "I mean the character". That is what entities are for.
? `<` is written `&lt;`, and `>` is written `&gt;`.
? `<p>I used the element &lt;h1&gt;.</p>`, then save and reload.
! sed -i 's|</body>|  <p>I used the element \&lt;h1\&gt;.</p>\n</body>|' ~/site/index.html
~ if has(/home/learner/site/index.html, /&lt;h1/): The entity is in the file. Reload the page.
## style > Styles and scripts
The style sheet is ready. It only needs somebody who loads it. The line belongs into the head, so that the page never appears without its style.
? The element is `link`, with `rel="stylesheet"` and `href`.
? `<link rel="stylesheet" href="hello.css">` below the title. Save, reload, and the background changes.
! sed -i 's|</head>|  <link rel="stylesheet" href="hello.css">\n</head>|' ~/site/index.html
~ if has(/home/learner/site/index.html, /hello\.css/): The name is in the file. Reload the page. Is `rel="stylesheet"` there as well? Without it, the browser does not use the file.
## script > Styles and scripts
Now the third language. This script makes a new paragraph when it runs. You will understand each of its lines after lab 7.
? `<script src="hello.js"></script>`. The end tag is needed.
? Put it on the last line before `</body>`. Save and reload.
! sed -i 's|</body>|  <script src="hello.js"></script>\n</body>|' ~/site/index.html
~ if has(/home/learner/site/index.html, /<script(?![^>]*src)/): The script has no `src`. The name of the file stands in this attribute.
~ if has(/home/learner/site/index.html, /hello\.js/): The name is in the file. Reload, and look into the Console if nothing happens. If the script stands in the head, there is no body yet when it runs.
