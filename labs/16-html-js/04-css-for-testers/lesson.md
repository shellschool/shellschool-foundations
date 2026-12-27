# CSS as far as you need it

## What you'll learn
- How to read a rule and its selector
- Which rule wins when several want the same thing
- Seven ways to hide something, and how to find each of them
- Why layers and grey buttons are not protection

## A rule
```
.btn.danger {
  background: #c2412d;
  padding: 10px 18px;
}
```

The part before the bracket is the **selector**: which elements? The lines inside are **declarations**, each with a **property** and a **value**. CSS stands for Cascading Style Sheets.

You do not have to design pages. As a tester you need CSS for three things: to **find** elements with selectors, to understand **why something is not visible**, and to see whether a control is really blocked or only painted over.

## Selectors
| Selector | Finds |
|---|---|
| `a` | Every `a` |
| `.btn` | Everything with the class `btn` |
| `.btn.danger` | Has **both** classes |
| `#release` | The element with this `id` |
| `[data-state="held"]` | Has this attribute with this value |
| `[href]` | Has the attribute, with any value |
| `[href^="https://"]` | The value **begins** with this |
| `[href$=".pdf"]` | The value **ends** with this |
| `[href*="admin"]` | The value **contains** this |
| `table a` | An `a` anywhere **inside** a `table` |
| `ul > li` | An `li` **directly** under a `ul` |
| `h1 + p` | The `p` right after an `h1` |
| `h1, h2` | Both kinds |
| `li:first-child`, `li:nth-child(3)` | By position |
| `input:checked`, `a:hover` | By state |
| `:not(.old)` | Everything that is not this |

The same language works in `querySelectorAll`, in many test tools, and in programs that collect data from pages. In the console: `$$('a[href$=".pdf"]').length`.

## Which rule wins
Several rules can want to set the same property of one element. The browser decides in this order:

1. `!important` beats everything normal.
2. `style="..."` in the HTML beats the style sheets.
3. The **weight** of the selector, its **specificity**. Count three numbers: ids, then classes and attributes, then element names.
4. At the same weight, the rule that stands **further down**.

| Selector | Ids | Classes, attributes | Elements |
|---|---|---|---|
| `button` | 0 | 0 | 1 |
| `.btn` | 0 | 1 | 0 |
| `.btn.danger` | 0 | 2 | 0 |
| `#release` | 1 | 0 | 0 |

One id beats any number of classes. In the pane **Styles** you see all rules for the selected element. The strongest stands at the top, and everything that lost is **struck through**. Hold the pointer over a selector to see its three numbers.

Some properties are **inherited** from the elements around, mostly those about text: `color`, `font`, `visibility`. A border or a background is not.

## Work with the Styles pane
- Untick the box in front of a declaration: it is switched off.
- Click a value: change it, Enter keeps it.
- Click into an empty place of a rule: write a new declaration, for example `display: block`.
- The name on the right leads to the file and the line.

**Computed** shows the final values and the box around the element: content, padding, border, margin. As with everything in DevTools, the change lives only in your browser until you reload.

## Seven ways to hide something
| How | Takes space | Can be clicked | In the source and the tree |
|---|---|---|---|
| `display: none`, or the attribute `hidden` | No | No | **Yes** |
| `visibility: hidden` | Yes | No | **Yes** |
| `opacity: 0` | Yes | **Yes** | **Yes** |
| Moved out: `position: absolute; left: -9999px` | No | With the keyboard | **Yes** |
| Same colour as the background, or size 0 | Yes | Yes | **Yes** |
| Covered by another element with a higher `z-index` | Yes | No | **Yes** |
| `pointer-events: none` | Visible, but the mouse goes through | No | **Yes** |

The last column is the point. Hidden things are **sent**. If something must not be known, it must not be in the page.

There are honest reasons for hiding. A menu that opens on a click. A text only for screen readers. Or a **honeypot**: a form field that people never see. A simple robot fills in everything, and gives itself away.

And there are dishonest ones. In **clickjacking**, a stranger's page puts yours on top of its own, fully transparent. You think that you press his button, and you press yours. The cure, `frame-ancestors`, was in the module about HTTP.

## Layers
`position: absolute` takes an element out of the normal flow and puts it somewhere else. When elements overlap, the one with the higher **`z-index`** lies on top. The number only means something for elements that have a position.

A grey layer over a page is one such element. It is used for cookie questions, for "please subscribe", and by people who believe that it blocks a button. You take it away in one second: `display: none` in Styles, or the key Delete in the tree.

If you want to know what lies on top at a certain place, use the arrow at the left end of the DevTools, and click there.

## Hidden is not protected
The yard page has two buttons for the shift leader:

| Button | In the page | On the server |
|---|---|---|
| Release | A layer over it | Nobody checks. **Everybody can release containers** |
| Open gate 3 | `pointer-events: none` | Checks the sign-in and answers 403 |

From outside both look blocked. Only one of them is. You find out by asking the **server**: remove the paint, press the button, read the answer. This weakness is CWE-602, "client-side enforcement of server-side security". Lab 11 goes on with it.

## Walkthrough
1. Click the arrow of the DevTools, then the button (or find `#release` in the tree). In Styles read the top rule with `background`.
2. `$$('tr[data-state="held"]').length` in the console.
3. `$$('a[href$=".pdf"]').length`
4. Select a cell with the class `st`, and untick `text-transform`.
5. Click the arrow, then the grey layer. Styles shows `z-index`.
6. In the rule `.veil` change `display: grid` to `none`.
7. Press the button.
8. Go back. Select `#gate`, untick `pointer-events`, press the button, read the status in Network.
9. Find `.staff` in the tree.
10. Find the link with the class `ghost`.
11. Find the class `trap`.
12. `a[href^="https://"] { color: crimson; }`
13. `.old { display: none; }`

## Further reading
- [MDN: CSS selectors](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_selectors)
- [MDN: Specificity](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Specificity)
- [W3C: Selectors Level 4](https://www.w3.org/TR/selectors-4/)
- [CWE-602: Client-side enforcement of server-side security](https://cwe.mitre.org/data/definitions/602.html)
