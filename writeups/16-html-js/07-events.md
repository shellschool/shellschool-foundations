# Events: how a page listens

A click, a key, a pasted word. A page can listen to everything that you do in it, and it does not have to tell you. You find every listener on a busy page, discover one that sends your words before you press the button, and write listeners of your own.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/16-html-js/07-events) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Who is listening?

### 1. The button **Horn** has its listener directly in the HTML, in the attribute `onclick`. Which function does it call?

The old way is easy to find, because it stands in the HTML. The text in the attribute is a small program. It runs when somebody clicks.

- In Elements, search for `horn` in the field below the tree.
- The attribute `onclick` holds a call. The name stands before the bracket.

**Answer:** `blow`

### 2. Select the form `#send` in Elements and open **Event Listeners**. In which line of `signal.js` does the listener for `submit` begin?

The modern way leaves no trace in the HTML. The DevTools know the listeners all the same, and lead you to the line.

- Select `<form id="send" ...>` in the tree. On the right, choose **Event Listeners**.
- Look below `submit`. The link on the element `form#send` names file and line.

**Answer:** `15`

### 3. The buttons **Done** have no listener of their own. Click one and it works anyway. On which element does the listener sit?

Three buttons, no listener on any of them, and still they work. The click goes up through the elements around the button, and one of these is listening.

- Select a button with the class `done`. In Event Listeners the box **Ancestors** must be ticked.
- Look below `click`: which element is named there?

**Answer:** `ul#signals`

## What the page notices

### 4. Type something into **Message to all ships**, wait a second, and look at the panel **Network**. You did not press the button. To which path was a request sent?

This is Lily's question. Nobody pressed Send, and the words are on the server. Watch it happen.

- Open DevTools, Network. Then type a few words into the first field of the form.
- Wait one second. A new line appears in the list. Click it and read the address.

**Answer:** `/drafts/keep`

### 5. So deleting does not help. Which **event** of the field does `drafts.js` listen to?

Two events could tell a script that somebody types. One is about keys, the other about the content of the field. The second also notices pasted text.

- Select the field `#msg` in Elements, then Event Listeners. Untick Ancestors to see only its own.
- Or open `drafts.js` in Sources.

**Answer:** `input`

### 6. The field **Your email again** refuses to be pasted into. Get an address into it from the console

The listener calls `preventDefault`, so the browser drops the pasted text. Your console is stronger than any listener.

- `document.querySelector('#mail2').value = 'lily@harbourline.lab'`

### 7. The page listens to a key on the whole `document`. Read the code: which key, together with **Alt**?

A shortcut that nobody told you about. Hidden panels for the staff are found exactly like this: by reading the listeners for keys.

- In Sources open `signal.js` and look for `keydown`.
- `event.altKey && event.key === ...`

**Answer:** `m`

### 8. Open the service panel with it. Click into the page first, so that the page gets the key

The page only gets keys when it has the focus. That is why you click into it first.

- From the console: `document.dispatchEvent(new KeyboardEvent('keydown', { key: 'm', altKey: true }))`

### 9. In the console, press all **Done** buttons at once with one line

A list of elements, and the same action for each. This is how testers click through hundreds of buttons.

- `document.querySelectorAll('.done').forEach((b) => b.click())`

## Write your own

### 10. Now you. In `~/site/app.js` write listener 1: a click on `#plus` counts the boxes. Try it at `https://dev.harbourline.lab/`

The first listener that you write from nothing. The button is `#plus`, the number stands in `#count`, and the variable `boxes` is already there.

```
sed -i "s|^// 1\..*|\$id('plus').addEventListener('click', () => {\n  boxes += 1;\n  \$id('count').textContent = boxes;\n});|" ~/site/app.js
```

### 11. Listener 2: while people type into `#text`, show how many of the 20 characters are left. Type something

Now the same event that `drafts.js` uses. Here it helps the visitor, and nothing leaves the page.

```
sed -i "s|^// 2\..*|\$id('text').addEventListener('input', () => {\n  \$id('left').textContent = 20 - \$id('text').value.length;\n});|" ~/site/app.js
```

### 12. Listener 3: when the form is sent, stay on the page and put the text into the list. Send one

If the page is left when you press the button, the browser has sent the form itself. The first line of the listener has to stop that.

```
sed -i "s|^// 3\..*|\$id('note').addEventListener('submit', (event) => {\n  event.preventDefault();\n  const li = document.createElement('li');\n  li.textContent = \$id('text').value;\n  \$id('notes').append(li);\n});|" ~/site/app.js
```
