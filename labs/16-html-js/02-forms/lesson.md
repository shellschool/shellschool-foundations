# Forms and hidden fields

## What you'll learn
- How a form becomes a request
- Which fields are sent, and which are silently left out
- What GET and POST mean for a form
- Why hidden, disabled and readonly fields protect nothing
- How to build a form that people can use

## From form to request
```
<form action="/book" method="post">
  <input type="text" name="sender">
  <input type="number" name="kg" value="5">
  <button type="submit">Book it</button>
</form>
```

When you press the button, the browser collects the fields, writes them in one line and sends them to the address in `action`:

```
POST /book HTTP/1.1
Host: parcel.harbourline.lab
Content-Type: application/x-www-form-urlencoded

sender=Lily+Bright&kg=5
```

| Attribute of `<form>` | Meaning | Without it |
|---|---|---|
| `action` | Where the data goes | To the address of the page itself |
| `method` | `get` or `post` | `get` |
| `enctype` | How the body is written. `multipart/form-data` is needed for files | `application/x-www-form-urlencoded` |

Each field becomes `name=value`. A space becomes `+`, and special characters become `%` codes. You know this from the module about HTTP.

## The kinds of fields
| HTML | What you see | What is sent |
|---|---|---|
| `<input type="text">` | One line | The text |
| `<input type="password">` | Dots | **The text, as it is.** The dots only help against people behind you |
| `<input type="email">`, `number`, `date`, `url` | A line with help and a check | The text |
| `<input type="checkbox" name="a" value="yes">` | A box | `a=yes` when ticked, otherwise **nothing**. Without `value` it sends `on` |
| `<input type="radio" name="size" value="s">` | One of several | The value of the chosen one |
| `<select name="x"><option value="std">` | A list | The `value` of the option, not its text |
| `<textarea name="t"></textarea>` | Several lines | The text |
| `<input type="file" name="f">` | A file | The file, with `multipart/form-data` |
| `<input type="hidden" name="price" value="12.50">` | **Nothing** | `price=12.50` |
| `<button name="do" value="book">` | A button | `do=book`, only if this button was pressed |

## Which fields are sent
A field travels only if all of this is true:

1. It has a **`name`**. The `id` does not count.
2. It is not **`disabled`**.
3. If it is a box or a radio button, it is ticked.
4. It stands inside the form, or points to it with `form="id"`.

A field with **`readonly`** cannot be typed into, but it is sent. That is the difference to `disabled`.

A field without a name is a common mistake. The visitor types, everything looks fine, and the text never arrives.

## GET or POST
| | `method="get"` | `method="post"` |
|---|---|---|
| Fields travel | In the address: `/track?ref=7001` | In the body of the request |
| Seen in | Address bar, history, bookmarks, server log, Referer | Not in these places |
| Good for | Searching, filtering: things that change nothing | Ordering, signing in, changing |
| Reload | Harmless | The browser asks whether it may send again |

A form without `method` uses GET. For a sign-in form that is a real mistake: the password ends up in the address. It is so common that it has a number, CWE-598.

POST is **not** a protection of its own. Whoever can see the request sees the body, too. Encryption on the way comes from https.

## Hidden fields
Hidden means "not drawn". The field stands in the page, in the Elements panel and in the request. Honest uses:

- the number of the record that is being edited
- a random token against forged requests (the module about cookies explains it)
- from which page the visitor came

It goes wrong when the server **believes** the value. The parcel form sends the price. Change it, and the server says thank you. Testers call that **parameter tampering**, and the weakness is CWE-472: external control of a parameter that was assumed to be unchangeable.

| In the page | What it does | What a visitor can do |
|---|---|---|
| `type="hidden"` | Not drawn | Change the type or the value |
| `disabled` | Grey, not sent | Delete the attribute |
| `readonly` | Cannot be typed into | Delete the attribute |
| `maxlength`, `min`, `max`, `required`, `pattern` | The browser checks | Delete the attribute, or send without a browser |

These attributes are good **help** for honest visitors. They are not a check. The rule for the whole module: **the server decides, the page only asks**.

How to change them for a test on a system that you may test:
- **Elements**: double-click the attribute, change it, and send the form
- An intercepting proxy: change the request on its way
- `curl -d 'sender=Test&price=1' https://...`: no page at all

## A form that people can use
```
<form action="/echo" method="post">
  <label for="v">Your name</label>
  <input id="v" name="visitor" autocomplete="name">

  <label>Email <input type="email" name="mail" required></label>

  <input type="hidden" name="page" value="contact">
  <button type="submit">Send</button>
</form>
```

- Every field has a **label**. Either with `for` and the `id` of the field, or wrapped around it. A click on the label then goes to the field, and a screen reader says what the field is for. A `placeholder` is not a label: it disappears when you type.
- `autocomplete` tells the browser and password managers what belongs there: `username`, `current-password`, `new-password`, `one-time-code`. Do not switch it off for passwords. That punishes people with good, long passwords.
- `<button>` inside a form sends it. A button that should not do so needs `type="button"`.

## Walkthrough
1. In Elements, find `<form id="book" ...>` and read `method`.
2. Type a name, press Book it. The answer lists every field.
3. In Network click `book`, then Payload.
4. Go back, tick the box, book again, read the line `insured`.
5. Count `type="hidden"` in the form.
6. Compare the `<textarea>` with the other fields.
7. In Elements double-click `hidden` in the field `price`, type `text`, press Enter.
8. Write 1 into the new field in the page, and book.
9. Go back. In Elements double-click the word `disabled`, delete it, press Enter. Then book.
10. Open Sign in, send anything, read the address.
11. Write a form with `method="post"`, `action="/echo"`, a field `name="visitor"` and a button. Save, load the page, send it.
12. Add a label and `<input type="email" name="mail" required>`, save, reload.
13. Add `<input type="hidden" name="page" value="contact">`, save, reload, send.

## Further reading
- [MDN: Sending form data](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Sending_and_retrieving_form_data)
- [HTML standard: Form submission](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#form-submission-2)
- [CWE-472: External control of assumed-immutable web parameter](https://cwe.mitre.org/data/definitions/472.html)
- [CWE-598: Use of GET request method with sensitive query strings](https://cwe.mitre.org/data/definitions/598.html)
