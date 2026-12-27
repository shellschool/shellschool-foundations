# Events: how a page listens

## What you'll learn
- How a script waits for something to happen
- Why one listener can serve a hundred buttons
- How to find every listener of an element
- What a page can notice about you
- How to write listeners for clicks, typing and forms

## Listeners
Most scripts run for a moment, and then they wait. They have told the browser: "call this function when something happens".

```
const button = document.querySelector('#plus');
button.addEventListener('click', () => {
  console.log('clicked');
});
```

| Part | Meaning |
|---|---|
| `button` | Who listens. Every element can, and also `document` and `window` |
| `'click'` | The **event** |
| `() => { ... }` | The **listener** or handler: a function that the browser calls |

You hand the function over, you do not call it. `addEventListener('click', save)` is right, `addEventListener('click', save())` runs `save` at once.

There is an older way, an attribute in the HTML: `<button onclick="blow(2)">`. It mixes text and program, it only allows one listener, and a good Content Security Policy forbids it. You still meet it in many pages.

## The events you will see
| Event | When |
|---|---|
| `click` | A click, a tap, or Enter on a button |
| `input` | Every single change in a field |
| `change` | A field has a new value and has been left, a box was ticked |
| `keydown`, `keyup` | A key goes down, comes up |
| `submit` | A form is about to be sent |
| `focus`, `blur` | A field is entered, is left |
| `paste`, `copy` | Something is pasted, copied |
| `mousemove`, `scroll` | Movement. Fires very often |
| `DOMContentLoaded` | On `document`: the HTML has been read |
| `load` | On `window`: pictures and all the rest have arrived, too |

The listener gets an **event object** with the details:

| | |
|---|---|
| `event.target` | The element where it happened |
| `event.key`, `event.altKey`, `event.ctrlKey` | Which key, with which helper key |
| `event.preventDefault()` | The browser shall not do what it normally does: follow the link, send the form, insert the pasted text |
| `event.stopPropagation()` | The event shall not go on to the elements around |

## Bubbling
A click on a button is also a click on the list around it, on the page, on the document. After the element itself, the event goes **up** through all its ancestors. This is called **bubbling**.

Programs use it: one listener sits on the list, and asks `event.target` which button it was.

```
list.addEventListener('click', (event) => {
  if (!event.target.matches('.done')) return;
  event.target.closest('li').remove();
});
```

This is called **event delegation**. For you it means: a button without a listener can still do something. Look at its ancestors, too.

## Find the listeners
**Elements, Event Listeners** shows for the selected element: the event, the element on which the listener sits, and a link to the file and the line. With **Ancestors** ticked, you also see the elements around it, up to `document` and `window`.

In the console, `getEventListeners($0)` gives the same as an object, and `monitorEvents($0)` writes each event of the element to the console. Both exist only in the console.

If nothing helps: Sources, **Event Listener Breakpoints**. Lab 9 uses them.

You can also make events yourself:

```
document.querySelector('#horn').click();
document.querySelectorAll('.done').forEach((b) => b.click());
```

A script that clicks looks almost the same to the page as a person. Only `event.isTrusted` is false then. If a site allows something "only by a click of the button", that is not a protection.

## What a page can notice
Inside its own page, a script sees all that you do: each key, each movement of the mouse, how far you scroll, how long you wait, what you type **and delete again**. It does not need the button Send for that. `fetch` and `navigator.sendBeacon` send data at any moment.

There are honest uses, such as suggestions while you type, or drafts. And there are services that record whole visits like a film, for the marketing department. In 2017, researchers of Princeton University showed that such recorders had also collected passwords and other private data. In Europe a site must tell its visitors about it.

How to notice: open **Network**, type into the field, and watch whether requests appear. Then look at the listeners for `input`, `keydown` and `mousemove`.

A script can only listen in its own page. It does not hear what you type in another tab or in another program.

## Forms and preventDefault
Many forms today are not sent by the browser. A script takes the `submit` event, stops the browser, and sends the data itself:

```
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const li = document.createElement('li');
  li.textContent = input.value;
  list.append(li);
});
```

Without `preventDefault()` the page would be left, and everything that the script has shown would be gone.

Some sites use `preventDefault` against their visitors: no pasting into the field for the password, no right mouse button. Against pasting there is even advice from the experts: the British NCSC and NIST both say that pasting must be allowed, because password managers need it. And as a protection it is worth nothing. The console sets any value.

## Walkthrough
1. Find the button Horn in the tree and read `onclick`.
2. Search for `#send` in Elements, then Event Listeners, `submit`.
3. Select a button Done, then Event Listeners with Ancestors: `click`.
4. Open Network, type into the first field, wait half a second.
5. Follow the listener of the field `#msg`, or open `drafts.js` in Sources.
6. `document.querySelector('#mail2').value = 'lily@harbourline.lab'`
7. In `signal.js` read the listener for `keydown`.
8. Click into the page, then press Alt and the key. From the console: `document.dispatchEvent(new KeyboardEvent('keydown', { key: 'm', altKey: true }))`
9. `document.querySelectorAll('.done').forEach((b) => b.click())`
10. In `app.js`: `$id('plus').addEventListener('click', () => { boxes += 1; $id('count').textContent = boxes; });`
11. `$id('text').addEventListener('input', () => { $id('left').textContent = 20 - $id('text').value.length; });`
12. The listener from "Forms and preventDefault", with `$id('note')`, `$id('text')` and `$id('notes')`.

## Further reading
- [MDN: Introduction to events](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Events)
- [DOM standard: Events](https://dom.spec.whatwg.org/#events)
- [Freedom to Tinker: No boundaries, exfiltration of personal data by session-replay scripts](https://freedom-to-tinker.com/2017/11/15/no-boundaries-exfiltration-of-personal-data-by-session-replay-scripts/)
- [NCSC: Let them paste passwords](https://www.ncsc.gov.uk/blog-post/let-them-paste-passwords)
