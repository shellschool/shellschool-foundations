# Who is listening?
## inline > Listeners
The old way is easy to find, because it stands in the HTML. The text in the attribute is a small program. It runs when somebody clicks.
? In Elements, search for `horn` in the field below the tree.
? The attribute `onclick` holds a call. The name stands before the bracket.
? The function is **blow**.
~ ans horn: That is the id of the button. The function stands in the attribute `onclick`.
~ ans onclick: That is the name of the attribute. Which function stands in its value?
## submit > Find the listeners
The modern way leaves no trace in the HTML. The DevTools know the listeners all the same, and lead you to the line.
? Select `<form id="send" ...>` in the tree. On the right, choose **Event Listeners**.
? Look below `submit`. The link on the element `form#send` names file and line.
? It is line **15**.
~ ans 27: That is the end of the program for the form or the next listener. Look at the link below `submit`.
~ ans 16: Close. The listener begins one line above `event.preventDefault()`.
## bubble > Bubbling
Three buttons, no listener on any of them, and still they work. The click goes up through the elements around the button, and one of these is listening.
? Select a button with the class `done`. In Event Listeners the box **Ancestors** must be ticked.
? Look below `click`: which element is named there?
? It is **ul#signals**, the list around the buttons.
~ ans li: The `li` is directly around the button, but the listener sits one step further out.
~ ans document: There is a listener on document, but it hears keys. Look below `click`.
# What the page notices
## types > What a page can notice
This is Lily's question. Nobody pressed Send, and the words are on the server. Watch it happen.
? Open DevTools, Network. Then type a few words into the first field of the form.
? Wait one second. A new line appears in the list. Click it and read the address.
? The path is **/drafts/keep**.
~ ans /api/signals: This is what the button does. Watch the list while you only type.
~ if tide.devtools: Keep the panel Network open, then type into the field "Message to all ships", and wait a second.
## draft > The events you will see
Two events could tell a script that somebody types. One is about keys, the other about the content of the field. The second also notices pasted text.
? Select the field `#msg` in Elements, then Event Listeners. Untick Ancestors to see only its own.
? Or open `drafts.js` in Sources.
? The event is **input**.
~ ans keydown: This one exists in the page, but on `document` and for something else. Look into `drafts.js`.
~ ans change: `change` would only come when the field is left. Here every change counts. Look into `drafts.js`.
## paste > Forms and preventDefault
The listener calls `preventDefault`, so the browser drops the pasted text. Your console is stronger than any listener.
? A field has the property `value`.
? `document.querySelector('#mail2').value = 'lily@harbourline.lab'`
~ if console.ran ~ /mail'/: That is the first of the two fields. The one that refuses is `#mail2`.
## key > The events you will see
A shortcut that nobody told you about. Hidden panels for the staff are found exactly like this: by reading the listeners for keys.
? In Sources open `signal.js` and look for `keydown`.
? `event.altKey && event.key === ...`
? The key is **m**.
~ ans alt: Alt is the helper key. Which key must be pressed with it?
## service > The events you will see
The page only gets keys when it has the focus. That is why you click into it first.
? Click on an empty place in the page, then hold Alt and press m.
? From the console: `document.dispatchEvent(new KeyboardEvent('keydown', { key: 'm', altKey: true }))`
~ if con.done: The panel is still hidden. An event from the console needs both: `key: 'm'` and `altKey: true`.
## clean > Find the listeners
A list of elements, and the same action for each. This is how testers click through hundreds of buttons.
? `document.querySelectorAll('.done')` gives the buttons. `.forEach(...)` does something with each.
? `document.querySelectorAll('.done').forEach((b) => b.click())`
~ if console.ran ~ /querySelector\('\.done'\)/: `querySelector` gives only the first one. For all of them it is `querySelectorAll`.
~ if console.ran ~ /remove\(\)/: The entries are gone, but the counter does not know it. Press the buttons: `b.click()`.
# Write your own
## click > Listeners
The first listener that you write from nothing. The button is `#plus`, the number stands in `#count`, and the variable `boxes` is already there.
? `$id('plus').addEventListener('click', () => { ... });`
? Inside: `boxes += 1;` and `$id('count').textContent = boxes;`
? Save, load `https://dev.harbourline.lab/`, and click twice. If nothing happens, look into the console.
! sed -i "s|^// 1\..*|\$id('plus').addEventListener('click', () => {\n  boxes += 1;\n  \$id('count').textContent = boxes;\n});|" ~/site/app.js
~ if probe.count == 1: It counts. Click once more.
~ if has(/home/learner/site/app.js, /addEventListener\('click', \w+\(\)/): You call the function at once. Hand it over without brackets, or write an arrow function.
~ if has(/home/learner/site/app.js, /addEventListener/): The listener is in the file. Save, reload the page and click. An error would stand in the console.
## input > The events you will see
Now the same event that `drafts.js` uses. Here it helps the visitor, and nothing leaves the page.
? The event is `input`. The text is in `$id('text').value`, and a text has a `length`.
? `$id('left').textContent = 20 - $id('text').value.length;`
? Save, reload, and type into the field.
! sed -i "s|^// 2\..*|\$id('text').addEventListener('input', () => {\n  \$id('left').textContent = 20 - \$id('text').value.length;\n});|" ~/site/app.js
~ if has(/home/learner/site/app.js, /'(change|keydown)'/): `change` waits until the field is left, and `keydown` comes before the letter is in the field. `input` is the right one.
~ if has(/home/learner/site/app.js, /'input'/): The listener is in the file. Save, reload, and type into the field.
## stay > Forms and preventDefault
If the page is left when you press the button, the browser has sent the form itself. The first line of the listener has to stop that.
? The event is `submit`, on the **form** `#note`, not on the button.
? `event.preventDefault();`, then make an `li` with the text and append it to `$id('notes')`.
? Save, reload, type a note, press Keep it.
! sed -i "s|^// 3\..*|\$id('note').addEventListener('submit', (event) => {\n  event.preventDefault();\n  const li = document.createElement('li');\n  li.textContent = \$id('text').value;\n  \$id('notes').append(li);\n});|" ~/site/app.js
~ if sentLike(/^browser\S* POST https:\/\/dev\.harbourline\.lab\/echo/): The browser left the page. `event.preventDefault()` is missing, or the listener is not on the form.
~ if has(/home/learner/site/app.js, /'submit'/): The listener is in the file. Reload, write a note, and press the button.
