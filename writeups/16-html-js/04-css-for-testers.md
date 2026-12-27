# CSS as far as you need it

Style sheets decide what you see, and that makes them interesting. You read selectors, find out which rule wins, lift a grey layer off a button, and learn which hidden things are protected and which are only out of sight.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/16-html-js/04-css-for-testers) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Read the rules

### 1. Select the button **Release** in Elements. Several rules want to set its background. Which selector wins?

The style sheet has a rule for `button`, one for `.btn`, one for `.btn.danger` and one for the id. In Styles, the losers are struck through. The order in the file does not matter here, the weight does.

- In Elements, use the search field below the tree: `#release`.
- In Styles, look for the only `background` without a line through it.

**Answer:** `#release`

### 2. In the console, count the rows whose attribute `data-state` is `held`

Square brackets ask for an attribute. This is how you pick rows by their state, without reading them one by one.

- `[data-state="held"]` finds everything with this attribute and value.
- In the console: `$$('tr[data-state="held"]').length`

**Answer:** `2`

### 3. How many links on the page **end** in `.pdf`? One selector can do it

`$=` means "ends with". It is one of three little signs that make attribute selectors so useful. The other two are `^=` for the beginning and `*=` for "contains".

- `a[href$=".pdf"]`
- In the console: `$$('a[href$=".pdf"]').length`. The menu counts, too.

**Answer:** `4`

### 4. The states are shown in capital letters. In **Styles**, untick the property that does it

The word in the source is `free`, in small letters. The style sheet only paints it large. When you search a page for a text, remember that the source can look different.

- Untick the box in front of `text-transform: uppercase`.

## Lift the paint

### 5. Something lies over the button **Release**. Which `z-index` does this layer have?

The words "Only for the shift leader" stand on an element of their own. It lies exactly over the button, because its number is higher.

- The arrow at the left end of the DevTools lets you select an element by a click in the page. Click the grey layer.
- The class is `veil`. Read `z-index` in Styles.

**Answer:** `40`

### 6. Take the layer away, in Styles or in the tree

Any of the seven ways to hide something works in your favour, too. Or you delete the element.

- Or select the element in the tree and press the key Delete.

### 7. Press **Release**. Does the server object?

This is the real test. The page wanted to stop you. What does the server want? Only its answer counts in a report.

- The answer is a page with the word Released.

### 8. Back on the page: the button **Open gate 3** does not react. Find out why, switch it on, and press it. Which status does the server answer?

This button is visible, but the mouse goes through it. One declaration does that. Switch it off, and ask the server again.

- Go back to the yard page and select `#gate`. The rule `.off` has two declarations.
- Untick `pointer-events: none`, press the button, and read the status in the panel Network.

**Answer:** `403`

## Out of sight

### 9. One paragraph is switched off with `display: none`. What is the code for the radio?

Somebody wanted to keep a note at hand and switched it off for visitors. It is sent to every one of them.

- In the tree, look for a paragraph with the class `staff`. Or search for `radio` in the field below the tree.
- The text ends with a bird and a number.

**Answer:** `HERON 44`

### 10. One link in the bar at the top is there, but fully transparent. Where does it lead?

A transparent element takes space and can even be clicked. Move the mouse to the right of the word Plan, and the pointer changes.

- Look into the `<nav>` at the top of the tree. There are three links, and you see two.
- The class is `ghost`, and the address stands in `href`.

**Answer:** `/yard/export.csv`

### 11. One field of the form is pushed out of the screen, 9999 pixels to the left. What is its `name`?

This is one of the honest uses. If you ever write a program that fills in forms, this field will give you away.

- The style sheet moves the class `trap` to `left: -9999px`.
- Find the label with this class in the form at the end of the page. Which `name` has the `input` in it?

**Answer:** `website`

## Write some

### 12. In `~/site/links.css`, give every link that begins with `https://` a colour of its own

A mark for links that leave the site is a good habit. Visitors see where they go before they click.

```
echo 'a[href^="https://"] { color: crimson; }' >> ~/site/links.css
```

### 13. In the same file, make everything with the class `old` disappear from the page

Now you hide something yourself, and you know what it is worth: it disappears for the eye, and stays in the page for everybody who looks.

```
echo '.old { display: none; }' >> ~/site/links.css
```
