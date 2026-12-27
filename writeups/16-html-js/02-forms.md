# Forms and hidden fields

A form is the place where a visitor talks to a server. You see what really goes over the wire, find fields that nobody shows you, change a price that was never meant to be changed, and build a form of your own.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/16-html-js/02-forms) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What a form sends

### 1. Look at the form of `https://parcel.harbourline.lab/` in Elements. Which **method** does it use?

The start tag of the form says where the data goes and how. Read these two attributes first, on every form that you test.

- In Elements, open `main`. The form has the id `book`.
- `<form id="book" class="box" action="/book" method="...">`

**Answer:** `post`

### 2. Fill the form in and send it. Read the table of what the server received

The page that comes back is honest: it shows every field that the server got, with its name and value. Compare it with what you have seen in the form.

- Press **Book it** at the end of the form.

### 3. Panel **Network**, request `book`, tab **Payload**. Under which name does `Weight in kg` travel?

People see labels, the server sees names. For a test you need the names, because they stand in the request.

- Open DevTools and choose Network. If the list is empty, book once more.
- Click the row `book`, then the tab **Payload**. The weight is a number. Which name has it?

**Answer:** `kg`

### 4. Go back, tick **Insure the parcel**, and send it again. Which value does the ticked box send?

A box has only two states, and one of them is silence. The ticked box sends its value. Martin forgot to give it one, so the browser takes a standard word.

- Use Back, or click Book in the menu. Tick the box and send the form again.
- Read the line `insured` in the table.

**Answer:** `on`

### 5. How many **hidden** fields does the form have?

Three facts travel with every booking, and the page never shows them. One of them is worth money.

- Look for `type="hidden"` at the beginning of the form.
- `price`, `customer` and `form`.

**Answer:** `3`

### 6. Your gift note never reaches the server. Which attribute is missing on its `<textarea>`?

You type into the field, you see your text, and it is not in the table of the server. The browser leaves such a field out without a word.

- Compare the `<textarea>` with the field above it.
- Every field that is sent has it. An `id` would not help.

**Answer:** `name`

## Change what you were not meant to change

### 7. In Elements, change the type of the field `price` from `hidden` to `text`. The field appears in the page

Hidden is only a wish of the author. The field is in your browser, so you decide. When you change its type, the browser draws it at once.

- Double-click the word `hidden`, type `text`, press Enter.
- A field with 12.50 appears at the top of the form.

### 8. Now send a booking for a price of **1**

Now the interesting question: does the server believe you? It should know its own prices. This kind of test is called parameter tampering. You do it only where you may.

- Or change `value` in Elements.
- Or without a browser: `curl -d 'sender=Test&price=1' https://parcel.harbourline.lab/book`

### 9. The field **Voucher** is grey, so it is not sent. Make it work, and book with the voucher

A grey field with a value in it: somebody switched a feature off in the page and forgot that the server still knows it. That happens more often than you would think.

- In Elements double-click the word `disabled` in the field `voucher`, delete it, and press Enter.
- Then book.

### 10. Open **Sign in**, type any name and any password, and send it. Then look at the address bar. Which method did this form use?

This form has no `method` at all, so the browser takes the old standard. Look where the password lands. It is now in the history of the browser and in the log of the server.

- Click Sign in at the top. Any name and any password will do. This page knows nobody.
- Look at the address after you have sent it: `/login?user=...&password=...`

**Answer:** `get`

## Build your own

### 11. Your own form: in `~/site/index.html`, build one that sends a field `visitor` with **POST** to `/echo`. Send it at `https://dev.harbourline.lab/`

Three parts are enough: a form with an address, a field with a name, a button. The address `/echo` answers with what it received, so you can check your work.

```
sed -i 's|</body>|  <form action="/echo" method="post">\n    <input name="visitor">\n    <button>Send</button>\n  </form>\n</body>|' ~/site/index.html
```

### 12. Give the field a real `<label>`, and add an email field that must be filled in

A label is not decoration. Click it, and the cursor jumps into the field. A screen reader reads it aloud. And `required` stops an honest visitor who forgot something. It does not stop you, as you know by now.

```
sed -i 's|<input name="visitor">|<label>Your name <input name="visitor"></label>\n    <label>Email <input type="email" name="mail" required></label>|' ~/site/index.html
```

### 13. Add a hidden field `page` with the value `contact`, and send the form once more

An honest use: the harbour has one address for all messages, and wants to know from which page they come. Nobody loses anything when a visitor changes this value.

```
sed -i 's|<button>Send|<input type="hidden" name="page" value="contact">\n    <button>Send|' ~/site/index.html
```
