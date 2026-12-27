# Read the rules
## wins > Which rule wins
The style sheet has a rule for `button`, one for `.btn`, one for `.btn.danger` and one for the id. In Styles, the losers are struck through. The order in the file does not matter here, the weight does.
? In Elements, use the search field below the tree: `#release`.
? In Styles, look for the only `background` without a line through it.
? The winner is **#release**.
~ ans .btn.danger: Two classes are strong, but one id is stronger. Its `background` is struck through.
~ ans button: It stands last in the file, but it has the smallest weight. Its `background` is struck through.
## held > Selectors
Square brackets ask for an attribute. This is how you pick rows by their state, without reading them one by one.
? `[data-state="held"]` finds everything with this attribute and value.
? In the console: `$$('tr[data-state="held"]').length`
? There are **2**.
~ ans 0: Look at the quotes. If the outer ones are single, the inner ones must be double.
## pdf > Selectors
`$=` means "ends with". It is one of three little signs that make attribute selectors so useful. The other two are `^=` for the beginning and `*=` for "contains".
? `a[href$=".pdf"]`
? In the console: `$$('a[href$=".pdf"]').length`. The menu counts, too.
? There are **4**.
~ ans 3: Three in the table, and one more in the menu at the top.
~ ans 5: One of the lists is not a file with this ending. Let the selector decide.
## upper > Work with the Styles pane
The word in the source is `free`, in small letters. The style sheet only paints it large. When you search a page for a text, remember that the source can look different.
? Select one of the cells with the class `st`. In Styles, find the rule `.st`.
? Untick the box in front of `text-transform: uppercase`.
~ if dev.style: You changed something. The property for this task is `text-transform`, in the rule `.st`.
# Lift the paint
## layer > Layers
The words "Only for the shift leader" stand on an element of their own. It lies exactly over the button, because its number is higher.
? The arrow at the left end of the DevTools lets you select an element by a click in the page. Click the grey layer.
? The class is `veil`. Read `z-index` in Styles.
? It is **40**.
~ ans 9999: That is the number of pixels in another rule. Select the grey layer, and read `z-index`.
## lift > Layers
Any of the seven ways to hide something works in your favour, too. Or you delete the element.
? In the rule `.veil`, click the value `grid` behind `display`, type `none`, and press Enter.
? Or select the element in the tree and press the key Delete.
~ if probe.veil == false: The layer still catches the clicks. `display: none` in the rule `.veil` makes it disappear.
## release > Hidden is not protected
This is the real test. The page wanted to stop you. What does the server want? Only its answer counts in a report.
? The button is free now. Press it.
? The answer is a page with the word Released.
~ if probe.veil == true: The layer is gone. Press **Release** in the page. If you have reloaded, the layer is back.
## gate > Hidden is not protected
This button is visible, but the mouse goes through it. One declaration does that. Switch it off, and ask the server again.
? Go back to the yard page and select `#gate`. The rule `.off` has two declarations.
? Untick `pointer-events: none`, press the button, and read the status in the panel Network.
? The server answers **403**.
~ ans 200: That was the other button. Press Open gate 3, and look at its line in Network.
~ ans 404: That would mean that the page does not exist. Look at the line `gate` in Network.
# Out of sight
## staff > Seven ways to hide something
Somebody wanted to keep a note at hand and switched it off for visitors. It is sent to every one of them.
? In the tree, look for a paragraph with the class `staff`. Or search for `radio` in the field below the tree.
? The text ends with a bird and a number.
? The code is **HERON 44**.
~ ans HERON: Almost. The number belongs to it.
## ghost > Seven ways to hide something
A transparent element takes space and can even be clicked. Move the mouse to the right of the word Plan, and the pointer changes.
? Look into the `<nav>` at the top of the tree. There are three links, and you see two.
? The class is `ghost`, and the address stands in `href`.
? It leads to **/yard/export.csv**.
~ ans /plan.pdf: This one you can see. Look for the link with the class `ghost`.
## trap > Seven ways to hide something
This is one of the honest uses. If you ever write a program that fills in forms, this field will give you away.
? The style sheet moves the class `trap` to `left: -9999px`.
? Find the label with this class in the form at the end of the page. Which `name` has the `input` in it?
? The name is **website**.
~ ans text: This one is visible. Look for the class `trap`.
~ ans trap: That is the class of the label. The task asks for the `name` of the field in it.
# Write some
## write > Selectors
A mark for links that leave the site is a good habit. Visitors see where they go before they click.
? The selector: an `a` whose `href` begins with `https://`.
? `a[href^="https://"] { color: crimson; }` on a new line of `~/site/links.css`. Save, then load `https://dev.harbourline.lab/`.
! echo 'a[href^="https://"] { color: crimson; }' >> ~/site/links.css
~ if has(/home/learner/site/links.css, /href\^?=/): The rule is in the file. Load `https://dev.harbourline.lab/`. The sign for "begins with" is `^=`.
~ if has(/home/learner/site/links.css, /a \{ color: (?!navy)/): Now all links have the new colour. Only those with `https://` should get it.
## hide > Seven ways to hide something
Now you hide something yourself, and you know what it is worth: it disappears for the eye, and stays in the page for everybody who looks.
? A class is written with a dot. The property is `display`.
? `.old { display: none; }`, save, reload.
! echo '.old { display: none; }' >> ~/site/links.css
~ if has(/home/learner/site/links.css, /^old/m): A class needs the dot: `.old`.
~ if has(/home/learner/site/links.css, /\.old/): The rule is in the file. Reload the page.
