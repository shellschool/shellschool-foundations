# What a page is made of

A web page is a text file. You read the one that every colleague opens in the morning, find what the author forgot in it, and write a page of your own with links, a picture, a style sheet and a script.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/16-html-js/01-what-a-page-is-made-of) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Read a page from the inside

### 1. Open the source of the notice board: the menu of Tidebrowser (three dots), **View page source**

The source is the text that the server has sent, letter by letter. Your browser built the notice board from it. Every page on the web can be read like this.

- Three dots, then **View page source**.
- A new tab with line numbers opens.

### 2. Which text stands between `<title>` and `</title>`?

The title stands in the head, so you do not find it in the page itself. The browser writes it on the tab. Search engines use it as the headline of a result.

- It is one of the first ten lines of the source.
- `curl -s https://notice.harbourline.lab/ | grep title` finds it, too.

**Answer:** `Notices | Harbourline`

### 3. The head also holds facts for machines, in `<meta>` elements. Who is the **author** of the page?

A `<meta>` element holds a fact about the page: a name and a content. Here it is harmless. On real sites, the meta element `generator` often names the program and its version, and an attacker likes to know both.

- Look for `<meta name="author"` in the head.
- The value stands in the attribute `content`.

**Answer:** `Lily Bright`

### 4. Somebody left a **comment** in the source. Which address does it give away?

Notes between `<!--` and `-->` do not appear on the page, so authors believe that nobody reads them. Testers read them first.

- Search the source for `<!--`. It stands right after `<body>`.
- Martin wants to delete something. The path begins with a slash.

**Answer:** `/old/staff.html`

### 5. Open this address. Nothing links to it, and still everybody can read it. Which door code has Tyler?

Taking away the link does not take away the page. Whoever knows the address, or guesses it, gets the file. Real lists of names and codes have been found exactly like this.

- Put the path behind the name of the site, in the address bar.
- `https://notice.harbourline.lab/old/staff.html`. Then read the line of Tyler.

**Answer:** `7193`

### 6. Back on the notice board, open **DevTools** (F12), panel **Sources**. How many `.js` and `.css` files did this page load?

The document names other files, and the browser fetches them one by one. The Sources panel shows them all, sorted by server and folder. It is the map of a page.

- Load `https://notice.harbourline.lab/` and press F12. Choose the panel **Sources**.
- Open the folders `css` and `js` as well, and count only the names that end in `.css` or `.js`.

**Answer:** `3`

## Change a page, and write one

### 7. Panel **Elements**: find the large heading and double-click its text. Write something of your own

Elements shows the page as a tree of boxes. You can change every text and every attribute, and the page follows at once. It is your own copy. Reload, and the old text is back.

- Double-click the words `Good morning, Quayside` in the tree, type something else, and press Enter.

### 8. Now your page. Open `~/site/index.html` in the editor and give it a heading `<h1>`. Look at it at `https://dev.harbourline.lab/`

The server of `dev.harbourline.lab` sends the files of your folder `~/site`. What you save, it sends. That is how pages have been made since the beginning of the web.

```
sed -i 's|<body>|<body>\n  <h1>My page</h1>|' ~/site/index.html
```

### 9. Add a **link** to the notice board, with a text that people can click

A link is an element `a`. The address stands in the attribute `href`, and the text between the tags is what people click. Without the text there is nothing to click.

```
sed -i 's|</body>|  <p><a href="https://notice.harbourline.lab/">Notice board</a></p>\n</body>|' ~/site/index.html
```

### 10. Add the **picture** `ship.svg` from the same folder. Describe it in words, in the attribute `alt`

A picture is a file of its own. The page only holds its address. `img` is a void element, so it has no end tag.

```
sed -i 's|</body>|  <img src="ship.svg" alt="A ship with containers">\n</body>|' ~/site/index.html
```

### 11. Write a sentence that shows the characters `<h1>` to the reader, as text

If you write `<h1>` into a sentence, the browser begins a heading there. You must say "I mean the character". That is what entities are for.

```
sed -i 's|</body>|  <p>I used the element \&lt;h1\&gt;.</p>\n</body>|' ~/site/index.html
```

### 12. Connect the style sheet `hello.css` in the head of the page

The style sheet is ready. It only needs somebody who loads it. The line belongs into the head, so that the page never appears without its style.

```
sed -i 's|</head>|  <link rel="stylesheet" href="hello.css">\n</head>|' ~/site/index.html
```

### 13. Connect the script `hello.js`, at the end of the body. It adds one more line to your page

Now the third language. This script makes a new paragraph when it runs. You will understand each of its lines after lab 7.

```
sed -i 's|</body>|  <script src="hello.js"></script>\n</body>|' ~/site/index.html
```
