# The DOM, the living page

## What you'll learn
- What the DOM is, and why it differs from the source
- How the browser repairs careless HTML
- How to find any element with a selector
- How to read and change a page from the console
- How scripts build pages

## From text to tree
The browser reads the HTML and builds a **tree** of objects from it. This tree is called the **DOM**, the Document Object Model. What you see on the screen is drawn from the tree, not from the text.

```
document
└─ html
   ├─ head
   │  └─ title
   └─ body
      ├─ header
      └─ main
         ├─ h1
         └─ ul
            ├─ li
            └─ li
```

Every box in the tree is a **node**. Elements are nodes, and so are pieces of text and comments. The words of a family describe where they stand: `ul` is the **parent** of both `li`, they are its **children**, and they are **siblings** of each other. Everything below an element is a **descendant**.

The panel **Elements** shows this tree as it is now. View page source shows the text as it came.

## Why source and page differ
**1. The browser repairs.** HTML from people is full of small mistakes. The standard says exactly how each of them is repaired, so all browsers do the same:

| In the source | In the tree |
|---|---|
| No `<html>`, `<head>` or `<body>` | They are added |
| `<table><tr>` | `<table><tbody><tr>` |
| `<li>One<li>Two` | Two `li`, each closed properly |
| `<p>A<div>B</div>` | The `p` ends before the `div` begins |

This matters for security. A filter that looks for bad text sees the **source**. The browser acts on the **tree**. If the two understand a broken tag differently, something slips through.

**2. Scripts change the tree.** Many pages arrive almost empty, and a script asks for the data and builds the rest. curl and simple scanners never see that part.

**3. You change it**, in DevTools.

## Find an element
`document` is the object for the whole page. These two functions do nearly everything:

| Call | Gives |
|---|---|
| `document.querySelector('...')` | The **first** element that fits, or `null` |
| `document.querySelectorAll('...')` | **All** of them, as a list. `.length` is their number |
| `document.getElementById('list')` | The element with this id. An older way |

The text in quotes is a **selector**, the same language that CSS uses:

| Selector | Finds |
|---|---|
| `li` | All elements `li` |
| `#list` | The element with `id="list"` |
| `.late` | All with the class `late` |
| `input[name="price"]` | An `input` with this attribute |
| `#list li` | Every `li` somewhere inside `#list` |
| `ul > li` | An `li` directly under a `ul` |

The next lab has more of them.

## Read and change
```
const day = document.querySelector('#day');
day.textContent                      'Wednesday'
day.textContent = 'Thursday';        changes the page at once
day.id                               'day'
day.className                        the classes, as one text
day.getAttribute('data-phone')       an attribute, as it stands in the HTML
day.dataset.phone                    the same for data-phone
day.setAttribute('title', 'Hi');
day.hidden = true;                   disappears
day.remove();                        is gone from the tree
```

**Attribute and property are not always the same.** The attribute is what stood in the HTML. The property is the state now. For an `<input value="Quay 1">`, the property `value` follows your typing. The attribute stays `Quay 1`, because it is only the value for the beginning.

`textContent` treats everything as plain text. There is also `innerHTML`, which reads its text as HTML. It is the source of the most common mistake in this field, and lab 12 belongs to it.

To move around: `parentElement`, `children`, `firstElementChild`, `lastElementChild`, `nextElementSibling`, `closest('form')`.

## The console
In the panel **Console** you type JavaScript, and it runs inside the page. Each line answers with its value. The console has a few helpers that pages do not have:

| Helper | Meaning |
|---|---|
| `$0` | The element that is selected in Elements |
| `$('...')`, `$$('...')` | Short for querySelector, and for all of them as an array |
| `$_` | The last result |
| `copy(x)` | Puts x on the clipboard |
| `clear()` | Empties the console. Ctrl+L does it, too |

Arrow up brings the last line back. Shift+Enter makes a new line without running. While you type, the console offers names, and Tab takes the first one.

**A warning that every browser gives:** never paste code into the console that a stranger sends you. It runs as you, with your session. This trick is called **self-XSS**. Real browsers refuse the first paste until you type `allow pasting`.

## Build elements
```
const li = document.createElement('li');   make it, it is nowhere yet
li.textContent = '14:00  Owen';            fill it
document.querySelector('#list').append(li);   put it into the tree
```

`append` puts it at the end, `prepend` at the beginning. An element can only be in one place. If you append one that is already in the tree, it moves.

For many of them, a loop:

```
for (const text of ['one', 'two']) {
  const li = document.createElement('li');
  li.textContent = text;
  list.append(li);
}
```

`for ... of` takes one text after the other. You will meet it again in lab 5.

## Walkthrough
1. `curl -s https://duty.harbourline.lab/` and read the lines after `<ul id="list">`.
2. In Elements open `main` and then `ul`, and count.
3. Open `<table id="phones">` in the tree.
4. In the console run the line from the task.
5. `document.querySelectorAll('.late').length`
6. Look at the `li` of Martin in Elements, or `document.querySelectorAll('#list li')[1].dataset.phone`.
7. Select the button in the tree, then `$0.parentElement.className`.
8. Type into the field of the page, then run both lines.
9. `document.querySelector('#day').textContent = 'Thursday'`
10. `document.querySelector('#banner').remove()`
11. `document.querySelector('#handover').hidden = false`
12. Three lines: createElement, textContent, append.
13. The loop from "Build elements", with `things` and `mine`.

## Further reading
- [MDN: Introduction to the DOM](https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction)
- [The DOM standard](https://dom.spec.whatwg.org/)
- [HTML standard: how browsers repair HTML](https://html.spec.whatwg.org/multipage/parsing.html)
- [Chrome DevTools: Console utilities](https://developer.chrome.com/docs/devtools/console/utilities)
