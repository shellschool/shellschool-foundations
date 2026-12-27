# What a form sends
## method > From form to request
The start tag of the form says where the data goes and how. Read these two attributes first, on every form that you test.
? In Elements, open `main`. The form has the id `book`.
? `<form id="book" class="box" action="/book" method="...">`
? The method is **post**.
~ ans /book: That is `action`, the address. The task asks for `method`.
~ ans get: Some forms use get, and you will meet one. This one has its own `method`. Read it again.
## send > From form to request
The page that comes back is honest: it shows every field that the server got, with its name and value. Compare it with what you have seen in the form.
? The name is required. The rest already has values.
? Press **Book it** at the end of the form.
~ if tide.form: You sent a form, but the server did not accept it. Is there a name in the first field?
## wire > From form to request
People see labels, the server sees names. For a test you need the names, because they stand in the request.
? Open DevTools and choose Network. If the list is empty, book once more.
? Click the row `book`, then the tab **Payload**. The weight is a number. Which name has it?
? The field is called **kg**.
~ ans weight: That would be a good name, but it is not the one in the request. Look at the tab Payload.
~ ans weight in kg: That is the label for people. The server gets a shorter name.
## tick > The kinds of fields
A box has only two states, and one of them is silence. The ticked box sends its value. Martin forgot to give it one, so the browser takes a standard word.
? Use Back, or click Book in the menu. Tick the box and send the form again.
? Read the line `insured` in the table.
? The value is **on**.
~ ans true: Programs would say true. Browsers use an older word. Look at the table after a booking with the tick.
~ ans yes: That could be the value if Martin had written `value="yes"`. Look at the table after a booking with the tick.
## hidden > Hidden fields
Three facts travel with every booking, and the page never shows them. One of them is worth money.
? Look for `type="hidden"` at the beginning of the form.
? `price`, `customer` and `form`.
? There are **3** of them.
~ ans 1: The price is the one that hurts most. Two more stand next to it.
## note > Which fields are sent
You type into the field, you see your text, and it is not in the table of the server. The browser leaves such a field out without a word.
? Compare the `<textarea>` with the field above it.
? Every field that is sent has it. An `id` would not help.
? The attribute **name** is missing.
~ ans id: An `id` is for labels, styles and scripts. For sending, another attribute counts.
~ ans value: A `textarea` has its text between the tags. Another attribute is missing, the one that all other fields have.
# Change what you were not meant to change
## show > Hidden fields
Hidden is only a wish of the author. The field is in your browser, so you decide. When you change its type, the browser draws it at once.
? In Elements find `<input type="hidden" name="price" ...>`.
? Double-click the word `hidden`, type `text`, press Enter. A field with 12.50 appears at the top of the form.
~ if dev.edited == value: You changed the value. That works as well, and it is the next task. Now change the attribute `type`.
~ if dev.edited: Something has changed, but the field `price` still has the type hidden.
## price > Hidden fields
Now the interesting question: does the server believe you? It should know its own prices. This kind of test is called parameter tampering. You do it only where you may.
? Write 1 into the field that has just appeared, fill in a name, and book.
? Or change `value` in Elements. Or without a browser: `curl -d 'sender=Test&price=1' https://parcel.harbourline.lab/book`
~ if sentLike(/ POST https:\/\/parcel\.harbourline\.lab\/book 422/): The server wants a name. Fill in the first field.
~ if probe.seen == true: The field is visible. Put 1 into it, and press Book it.
## voucher > Which fields are sent
A grey field with a value in it: somebody switched a feature off in the page and forgot that the server still knows it. That happens more often than you would think.
? A field with `disabled` is not sent. Without this attribute it is an ordinary field.
? In Elements double-click the word `disabled` in the field `voucher`, delete it, and press Enter. Then book.
~ if dev.edited == disabled: The attribute is gone. Now fill in a name and press Book it.
## login > GET or POST
This form has no `method` at all, so the browser takes the old standard. Look where the password lands. It is now in the history of the browser and in the log of the server.
? Click Sign in at the top. Any name and any password will do. This page knows nobody.
? Look at the address after you have sent it: `/login?user=...&password=...`
? The method is **get**.
~ ans post: With post, the address would stay clean. Look at the address bar after you have sent the form.
# Build your own
## mine > A form that people can use
Three parts are enough: a form with an address, a field with a name, a button. The address `/echo` answers with what it received, so you can check your work.
? Open `~/site/index.html` in the editor. `<form action="/echo" method="post">` ... `</form>` belongs into the body.
? Inside: `<input name="visitor">` and `<button>Send</button>`.
? Save, load `https://dev.harbourline.lab/`, type something into the field, and press Send.
! sed -i 's|</body>|  <form action="/echo" method="post">\n    <input name="visitor">\n    <button>Send</button>\n  </form>\n</body>|' ~/site/index.html
~ if rawLike(/^GET \/echo/): Your form was sent with GET. It needs `method="post"`.
~ if rawLike(/^POST \/echo [\s\S]*visitor=(&|\s*=>)/): It works, but the field was empty. Type something before you send it.
~ if rawLike(/^POST \/echo/): The form was sent, but there is no field `visitor`. Does the input have `name="visitor"`?
~ if has(/home/learner/site/index.html, /<form/): The form is in the file. Load `https://dev.harbourline.lab/` and send it.
## label > A form that people can use
A label is not decoration. Click it, and the cursor jumps into the field. A screen reader reads it aloud. And `required` stops an honest visitor who forgot something. It does not stop you, as you know by now.
? Wrap the text and the field: `<label>Your name <input name="visitor"></label>`.
? Then `<label>Email <input type="email" name="mail" required></label>`. Save and reload.
! sed -i 's|<input name="visitor">|<label>Your name <input name="visitor"></label>\n    <label>Email <input type="email" name="mail" required></label>|' ~/site/index.html
~ if probe.label == true: The label works. The email field still needs `type="email"`, a `name` and `required`.
~ if probe.need == true: The email field is right. Now a `<label>` around a field, or with `for` and the `id` of the field.
~ if has(/home/learner/site/index.html, /<label/): There is a label in the file. Save and reload the page. Does it stand around the field, or point to it with `for`?
## page > Hidden fields
An honest use: the harbour has one address for all messages, and wants to know from which page they come. Nobody loses anything when a visitor changes this value.
? The field stands anywhere between `<form>` and `</form>`.
? `<input type="hidden" name="page" value="contact">`. Save, reload, fill in the form, send.
! sed -i 's|<button>Send|<input type="hidden" name="page" value="contact">\n    <button>Send|' ~/site/index.html
~ if has(/home/learner/site/index.html, /type="hidden"/): The field is in the file. Reload the page, fill in both fields, and send.
