# What a page is made of

## What you'll learn
- What HTML, CSS and JavaScript each do
- How to read the skeleton that every page has
- The difference between an element, a tag, an attribute and text
- Why comments and forgotten files are the first thing that a tester looks for
- How to write a small page yourself

## Three languages in one page
| Language | Job | Where it stands |
|---|---|---|
| **HTML** | The content and its structure: headings, paragraphs, links, forms | The document itself |
| **CSS** | The look: colours, sizes, places | `<style>`, or a file with `<link rel="stylesheet">` |
| **JavaScript** | The behaviour: what happens when you click or type | `<script>`, or a file with `<script src>` |

All three are **text**. The server sends them to you, and your browser builds the page from them. That has a consequence for everything in this module: what the browser gets, the visitor can read. There is no secret part of a page.

HTML means Hypertext Markup Language. It is not a programming language. It has no conditions and no calculations. It marks pieces of text and says what they are.

## The skeleton of every page
```
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Notices | Harbourline</title>
</head>
<body>
  <h1>Good morning</h1>
  <p>Crane 2 is closed.</p>
</body>
</html>
```

| Part | Meaning |
|---|---|
| `<!DOCTYPE html>` | "This is modern HTML". Without it, browsers fall back to the habits of the 1990s |
| `<html lang="en">` | The root. Everything else is inside. `lang` helps screen readers and translators |
| `<head>` | Facts **about** the page: title, character set, files to load. Not shown in the page |
| `<body>` | Everything that you see |

In the head you often meet these:

| Element | Use |
|---|---|
| `<title>` | Text on the tab, and in the results of a search engine |
| `<meta name="..." content="...">` | Facts for machines: author, description, sometimes the program that made the page |
| `<link rel="stylesheet" href="...">` | Loads a style sheet |
| `<script src="..."></script>` | Loads a script |

## Elements, tags and attributes
```
<a href="/canteen.html" class="menu">Canteen</a>
```

- **Element**: the whole thing, from `<a` to `</a>`.
- **Tag**: the marks at the beginning and at the end. `<a ...>` is the start tag, `</a>` is the end tag.
- **Attribute**: a name with a value inside the start tag. Here `href` and `class`. Some have no value: `<p hidden>`.
- **Text**: what stands between the tags.

Elements stand **inside each other**, like boxes. The last one opened is the first one closed: `<p><strong>Now</strong></p>`.

Some elements have no content and no end tag. They are called **void elements**: `<br>`, `<hr>`, `<img>`, `<input>`, `<meta>`, `<link>`.

The elements that you will read every day:

| Element | What it is |
|---|---|
| `h1` to `h6` | Headings, from the most important to the least |
| `p` | Paragraph |
| `a` | Link |
| `img` | Picture |
| `ul`, `ol`, `li` | List with dots, list with numbers, one item |
| `table`, `tr`, `th`, `td` | Table, row, head cell, cell |
| `div`, `span` | A box and a piece of text without a meaning of their own, for style and scripts |
| `header`, `nav`, `main`, `footer`, `section` | Parts of a page, with names that say what they are |
| `strong`, `em`, `code` | Important, stressed, computer text |

These attributes can stand on every element: `id` (a name that is used once per page), `class` (one or more groups), `hidden`, `title`, `style`, and `data-something` for the page's own notes. Forms have more. They are the subject of the next lab.

## Links and pictures
```
<a href="https://notice.harbourline.lab/">Notice board</a>
<a href="/canteen.html">Canteen</a>
<a href="ship.html">Ship</a>
<a href="#rules">House rules</a>
<img src="ship.svg" alt="A ship with red containers">
```

| Address | Goes to |
|---|---|
| `https://...` | Exactly there. An **absolute** address |
| `/canteen.html` | From the root of the same site |
| `ship.html` | The same folder as this page. A **relative** address |
| `#rules` | The element with `id="rules"` on this page |

`alt` describes a picture in words. Screen readers read it aloud, and it appears when the picture cannot be loaded. A picture without `alt` is a mistake.

A link with `target="_blank"` opens a new tab. `rel="noopener"` next to it says that the new page may not control the old one. Modern browsers do that by themselves.

## Comments and forgotten files
```
<!-- TODO martin: delete /old/staff.html -->
```

A **comment** is a note for other authors. The browser does not show it, but **it is sent to everybody**. Testers read the comments of every page, because they contain names, version numbers, addresses of test servers, and now and then a password. The OWASP testing guide has a chapter only for this (WSTG-INFO-05), and the weakness has a number: CWE-615.

The cure is easy to say: write such notes into the program on the server or into the ticket, not into the page. And delete old files instead of taking away the link. A file without a link is **not** hidden. It only waits for somebody to guess its name.

## Characters with a meaning
`<` begins a tag, and `&` begins an **entity**. If you want to show them as text, write an entity:

| You write | The reader sees |
|---|---|
| `&lt;` | `<` |
| `&gt;` | `>` |
| `&amp;` | `&` |
| `&quot;` | `"` |
| `&nbsp;` | A space at which the line does not break |
| `&copy;` | The copyright sign |

This small table is more important than it looks. When a program writes the words of a visitor into a page and forgets it, the visitor can write elements. That mistake is called cross-site scripting. Lab 12 is about it.

## Styles and scripts
```
<head>
  <link rel="stylesheet" href="hello.css">
</head>
<body>
  ...
  <script src="hello.js"></script>
</body>
```

A browser reads the page from top to bottom. When it meets a `<script>`, it stops and runs it. A script in the head would look for elements that do not exist yet. So scripts stand at the end of the body, or in the head with the word `defer`: "load it now, run it when the page has been read".

`<script>` needs its end tag, also when there is nothing inside.

## Two ways to look inside
| | View page source | DevTools, Elements |
|---|---|---|
| Shows | The text as the server sent it | The page as it is **now**, after scripts have changed it |
| Can be changed | No | Yes, in your own browser only |
| Good for | Comments, the original text | Finding the element behind something that you see |

**DevTools** open with F12. The panel **Elements** shows the page as a tree. Double-click a text or an attribute to change it. The panel **Sources** lists every file that the page has loaded.

A change in Elements lives in the memory of your browser. Reload the page, and it is gone. Nobody else ever sees it.

The tools in this lab follow Chrome and Edge. In Firefox, Elements is called Inspector, Sources is called Debugger, and Application is called Storage.

## Walkthrough
1. In Tidebrowser open the menu with the three dots and choose View page source.
2. Read line 7 of the source: the title.
3. Read the line `<meta name="author" ...>`.
4. Look for `<!--` below `<body>`. It names a path.
5. Type `https://notice.harbourline.lab/old/staff.html` into the address bar.
6. Open the notice board, press F12, choose Sources and count the files that end in .js or .css.
7. In Elements open `main`, and double-click the text of `h1`.
8. Open `~/site/index.html` in the editor, write `<h1>My page</h1>` into the body, save, and load `https://dev.harbourline.lab/`.
9. Add `<a href="https://notice.harbourline.lab/">Notice board</a>`, save, reload.
10. Add `<img src="ship.svg" alt="A ship with containers">`.
11. Add `<p>I used the element &lt;h1&gt;.</p>`.
12. Add `<link rel="stylesheet" href="hello.css">` to the head.
13. Add `<script src="hello.js"></script>` before `</body>`.

## Further reading
- [MDN: Structuring content with HTML](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content)
- [The HTML standard](https://html.spec.whatwg.org/multipage/)
- [OWASP: Review web page content for information leakage](https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/01-Information_Gathering/05-Review_Web_Page_Content_for_Information_Leakage)
- [CWE-615: Inclusion of sensitive information in source code comments](https://cwe.mitre.org/data/definitions/615.html)
