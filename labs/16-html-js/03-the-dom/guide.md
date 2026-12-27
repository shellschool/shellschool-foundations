# Two versions of one page
## curl > Why source and page differ
curl gets the text and stops there. It runs no script. So you see the page as it was before anything happened to it.
? `curl -s https://duty.harbourline.lab/`
? Read the line that begins with `<li>`.
? The word is **Loading**.
! curl -s https://duty.harbourline.lab/
~ prog curl
## count > Why source and page differ
The browser has run `duty.js`. This script emptied the list and filled it with people. The panel Elements shows the result. That is why Martin's saved copies are empty.
? Press F12, choose Elements, open `main`, then `ul`.
? Count them, or ask the console: `document.querySelectorAll('#list li').length`.
? There are **6**.
~ ans 1: That is the list before the script has run. Look at Elements, not at the source.
## tbody > Why source and page differ
Nobody wrote this element. The HTML standard says that rows stand inside it, so the browser puts it there. Knowing this helps when your selector `table > tr` finds nothing.
? In Elements open `<table id="phones">`.
? The element groups the rows. Its name means table body.
? It is **tbody**.
~ ans thead: Close. This one would hold the head of a table, but the browser does not add it by itself.
~ ans th: A `th` is a cell. Look one step below `table`.
# Ask the page
## ask > The console
Hidden for the eye does not mean hidden for the console. It reads the tree, and the tree has everything.
? Choose the panel Console, click into the last line, and type the expression from the task. Then press Enter.
? The answer is a whole sentence. The key of crane 3 is in the ...
? In the **blue box**.
~ if con.error ~ /null/: `null` means: nothing fits. Is the `#` there, and the name spelled correctly?
## late > Find an element
A class is written with a dot in a selector. `querySelectorAll` gives a list, and every list knows its length.
? `document.querySelectorAll('.late')`
? Add `.length` at the end.
? There are **3**.
~ ans 6: That is everybody. Only elements with the class `late` count: `'.late'`, with the dot.
~ ans 0: Did you write the dot? `'late'` would look for an element with the name late.
## data > Read and change
Pages carry a lot of data that nobody sees. `data-` attributes are notes of the page to itself. Everybody can read them.
? In Elements look at the `li` of Martin. It has an attribute that begins with `data-`.
? `data-phone`. In the console: `document.querySelectorAll('#list li')[1].dataset.phone`.
? The number is **131**.
~ ans 118: That is Paige. Martin is the second one. Lists count from 0, so he is number 1.
## dollar > The console
`$0` is the bridge between the two panels. You click on an element, and the console has it in its hand.
? Choose Elements and click the line with the button `swap`. You can also use the arrow at the left end of the DevTools.
? Then in the console: `$0.parentElement.className`
? The class is **left**.
~ ans tools: That is the `id` of the next element further out. The parent is the `span` directly around the button.
~ ans span: That is the kind of element. The task asks for its class: `$0.parentElement.className`.
## value > Read and change
The attribute is how it began. The property is how it is now. When a test tool reads the attribute, it sees old values.
? First click into the field in the page and type something.
? Then run both lines in the console, one after the other.
? The attribute still says **Quay 1**.
~ if console.ran ~ /q'\)\.value/: That is the property, the state now. Run the second line, with `getAttribute`.
# Change the page
## write > Read and change
An assignment with `=` puts a new value into a property. The page follows in the same moment.
? `document.querySelector('#day')` is the heading.
? `document.querySelector('#day').textContent = 'Thursday'`
~ if con.error ~ /null/: Nothing fits that selector. It is `'#day'`, with the `#`.
~ if console.ran ~ /textContent\s*==/: One `=` changes a value, two compare. Use one.
## remove > Read and change
An element can be told to leave the tree. This is also how people get rid of the grey layers that some sites put over an article.
? Every element has the function `remove()`. The brackets make it run.
? `document.querySelector('#banner').remove()`
~ if console.ran ~ /remove\s*$/: Without the brackets you only look at the function. Write `remove()`.
~ if console.ran ~ /hidden|display/: Now it is hidden, but it is still in the tree. The task is to take it out: `remove()`.
## show > Read and change
The attribute `hidden` in the HTML and the property `hidden` of the element are connected. `true` hides, `false` shows.
? The property takes `true` or `false`, without quotes.
? `document.querySelector('#handover').hidden = false`
~ if console.ran ~ /hidden\s*=\s*['"]/: A text in quotes counts as true, even `'false'`. Write `false` without quotes.
## add > Build elements
Three steps: make it, fill it, put it into the tree. After the first two steps nothing is visible, because the element is nowhere yet.
? `const li = document.createElement('li')`
? `li.textContent = '08:00  Me'`
? `document.querySelector('#list').append(li)`. All three lines, one after the other.
~ if console.ran ~ /createElement/: You have made an element. Give it a text, then `append` it to `#list`.
~ if console.ran ~ /innerHTML/: That works, too, but it reads your text as HTML. Lab 12 shows why that is dangerous. Use `createElement` and `append`.
## build > Build elements
Now the same as a program. The page `index.html` is ready and loads your script. The script has the texts and the list. The loop is missing.
? `for (const t of things) { ... }` runs once for every text.
? Inside: `const li = document.createElement('li');`, `li.textContent = t;`, `mine.append(li);`
? Save the file, then load `https://dev.harbourline.lab/`. If nothing appears, the console names the line with the mistake.
! cat >> ~/site/list.js << 'EOF'
! for (const t of things) {
!   const li = document.createElement('li');
!   li.textContent = t;
!   mine.append(li);
! }
! EOF
~ if has(/home/learner/site/list.js, /createElement/): The program is there. Save it and reload the page. Does every `li` also get its text and its place in the list?
