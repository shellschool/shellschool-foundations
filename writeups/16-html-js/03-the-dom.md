# The DOM, the living page

The text that arrives and the page that you see are not the same. In between, the browser repairs mistakes and scripts add, move and hide things. You learn to look at the living page, and to change it with a few words in the console.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/16-html-js/03-the-dom) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Two versions of one page

### 1. In the terminal, ask for `https://duty.harbourline.lab/` with `curl`. Which single word stands in the list `<ul id="list">`?

curl gets the text and stops there. It runs no script. So you see the page as it was before anything happened to it.

- `curl -s https://duty.harbourline.lab/`
- Read the line that begins with `<li>`.

**Answer:** `Loading`

### 2. Now look at the same list in the panel **Elements**. How many `<li>` are there?

The browser has run `duty.js`. This script emptied the list and filled it with people. The panel Elements shows the result. That is why Martin's saved copies are empty.

- Press F12, choose Elements, open `main`, then `ul`.
- Count them, or ask the console: `document.querySelectorAll('#list li').length`.

**Answer:** `6`

### 3. The browser also repaired careless HTML. Which element stands in the tree between `<table>` and `<tr>`, and is not in the source?

Nobody wrote this element. The HTML standard says that rows stand inside it, so the browser puts it there. Knowing this helps when your selector `table > tr` finds nothing.

- In Elements open `<table id="phones">`.
- The element groups the rows. Its name means table body.

**Answer:** `tbody`

## Ask the page

### 4. In the **Console**, read the text of the hidden paragraph: `document.querySelector('#handover').textContent`. Where is the key?

Hidden for the eye does not mean hidden for the console. It reads the tree, and the tree has everything.

- Choose the panel Console, click into the last line, and type the expression from the task. Then press Enter.
- The answer is a whole sentence. The key of crane 3 is in the ...

**Answer:** `blue box`

### 5. How many elements of the page have the class `late`? Let the console count

A class is written with a dot in a selector. `querySelectorAll` gives a list, and every list knows its length.

- `document.querySelectorAll('.late')`
- Add `.length` at the end.

**Answer:** `3`

### 6. The phone number of Martin is not on the page, but his `<li>` knows it. Which number is it?

Pages carry a lot of data that nobody sees. `data-` attributes are notes of the page to itself. Everybody can read them.

- In Elements look at the `li` of Martin. It has an attribute that begins with `data-`.
- `data-phone`. In the console: `document.querySelectorAll('#list li')[1].dataset.phone`.

**Answer:** `131`

### 7. Select the button **Swap** in Elements, then use `$0` in the console to find the `className` of its **parent**

`$0` is the bridge between the two panels. You click on an element, and the console has it in its hand.

- Choose Elements and click the line with the button `swap`. You can also use the arrow at the left end of the DevTools.
- Then in the console: `$0.parentElement.className`

**Answer:** `left`

### 8. Type your name into the search field of the page. Then compare in the console: `document.querySelector('#q').value` and `document.querySelector('#q').getAttribute('value')`. What does the second one say?

The attribute is how it began. The property is how it is now. When a test tool reads the attribute, it sees old values.

- First click into the field in the page and type something.
- Then run both lines in the console, one after the other.

**Answer:** `Quay 1`

## Change the page

### 9. From the console, give the heading `#day` a new text

An assignment with `=` puts a new value into a property. The page follows in the same moment.

- `document.querySelector('#day').textContent = 'Thursday'`

### 10. Take the storm banner `#banner` out of the page, from the console

An element can be told to leave the tree. This is also how people get rid of the grey layers that some sites put over an article.

- `document.querySelector('#banner').remove()`

### 11. Make the paragraph `#handover` visible, by changing its property `hidden`

The attribute `hidden` in the HTML and the property `hidden` of the element are connected. `true` hides, `false` shows.

- `document.querySelector('#handover').hidden = false`

### 12. Add yourself to the roster: make a new `<li>` in the console and put it into `#list`

Three steps: make it, fill it, put it into the tree. After the first two steps nothing is visible, because the element is nowhere yet.

- `document.querySelector('#list').append(li)`.
- All three lines, one after the other.

### 13. Finish `~/site/list.js`: for every text in `things`, one `<li>` in the list. See it at `https://dev.harbourline.lab/`

Now the same as a program. The page `index.html` is ready and loads your script. The script has the texts and the list. The loop is missing.

```
cat >> ~/site/list.js << 'EOF'
for (const t of things) {
  const li = document.createElement('li');
  li.textContent = t;
  mine.append(li);
}
EOF
```
