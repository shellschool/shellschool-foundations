# Functions
## tax > Functions
The function calculates the right number and throws it away. Nobody outside ever hears of it. One word hands the result over.
? The word is `return`. It stands in front of what goes back.
? `return price * 1.2;`
~ if pad.said ~ /undefined/: `undefined` is the answer of a function that gives nothing back.
## label > Functions
A small function in the arrow form. The desk is often missing, so the parameter gets a value for that case. You write it into the brackets with `=`.
? `(name, desk = 'Gate') => ...`
? The result is a template string with backticks.
? ``const label = (name, desk = 'Gate') => `${name} (${desk})`;``
~ if pad.said ~ /undefined/: Without a second value, `desk` is undefined. Give it one in the brackets: `desk = 'Gate'`.
## scope > Where a name is known
`let` in the function makes a second name `code`. It lives between the curly brackets and disappears with them. In long scripts this is a common reason why a change "does nothing".
? How many different variables called `code` are there?
? The last line stands outside the function, so it sees the outer one.
? It prints **red**.
~ ans green: That is the value inside the function. The last line cannot see it.
~ ans undefined: The outer `code` has a value from the first line. Which one?
# Objects and arrays
## sku > Arrays
Answers of servers look like this: objects in arrays in objects. Go step by step, and print each step if you are lost.
? `booking.items` is the array. Counting begins with 0, so the third item has the number 2.
? `console.log(booking.items[2].sku);`
? `booking.items.at(-1).sku` works for every length.
~ if pad.said ~ /undefined/: One step does not exist. Three items have the numbers 0, 1 and 2.
~ if pad.said ~ /COAT-M|ROPE-10/: This is another item. Counting begins with 0.
## note > Objects
`booking.internal-note` would mean: `booking.internal` minus `note`. Names with odd characters need square brackets. By the way: should a server send such a note to a browser at all?
? Square brackets with the name in quotes.
? `console.log(booking['internal-note']);`
~ if pad.error ~ /note is not defined/: JavaScript read a minus. Use `booking['internal-note']`.
~ if pad.said ~ /NaN/: JavaScript calculated. Use `booking['internal-note']`.
## phone > Objects
The second customer has no `contact`. The program asks "nothing" for a phone number, and stops. This is the most common error message on the web.
? `customer.contact?.phone` gives undefined instead of an error.
? For the second part: `??` takes the right side when the left one is undefined or null.
? `return customer.contact?.phone ?? 'no phone';`
~ if pad.error ~ /reading 'phone'/: `contact` does not exist there. Put a question mark in front of the dot: `contact?.phone`.
~ if pad.said ~ /undefined/: The crash is gone. Now replace undefined by a text, with `??`.
## heavy > Lists the short way
Two steps. First keep the boxes that fit, then take only the id of each. You will read this pattern in almost every script.
? `boxes.filter((b) => b.kg > 30)` gives the heavy boxes.
? Behind it: `.map((b) => b.id)`
? `const heavy = boxes.filter((b) => b.kg > 30).map((b) => b.id);`
~ if pad.said ~ /true|false/: `map` gave you true and false. `filter` comes first and picks the boxes.
~ if pad.said ~ /kg. 45/: The right boxes. Now only their ids: `.map((b) => b.id)`.
~ if pad.error ~ /is not a function/: `filter` and `map` belong to arrays. After `find` there is only one element.
## total > Lists the short way
Two pieces at 14.50 are 29 pounds. So each line is pieces times price, and all lines are added. A loop is fine, `reduce` is shorter.
? With a loop: `let sum = 0;`, then `for (const x of list) sum += x.pieces * x.price;`, then `return sum;`.
? With reduce: `return list.reduce((sum, x) => sum + x.pieces * x.price, 0);`
~ if pad.said ~ /^85\.5$/: You added the prices only. Each one must be multiplied by `pieces`.
~ if pad.said ~ /NaN/: The start value of `reduce` is missing: the `0` at the end.
~ if pad.said ~ /undefined/: The function gives nothing back. Is there a `return`?
## json > JSON
What arrives over the network is a text. `'{"ship": ...}'.crew` does not exist. First it has to become an object.
? `JSON.parse(text)` gives the object. The crew is an array, and arrays have a length.
? The other way round is `JSON.stringify({ ... })`.
? `const crew = JSON.parse(text).crew.length;` and `const answer = JSON.stringify({ ship: 'Grey Heron', berth: 2 });`
~ if pad.said ~ /object Object/: An object was turned into a text by force. `JSON.stringify` does it properly.
~ if pad.error ~ /not valid JSON|JSON at position|Unexpected token/: `JSON.parse` wants the text as it is: `JSON.parse(text)`.
# Read what others write
## same > Two names, one object
There are three names, but only two objects. Draw them: which names point to which box?
? `yours = mine` makes no copy. `{ ...mine }` does.
? So `mine.role` was changed through the name `yours`. The desk of `mine` was not touched.
? It prints **admin 4**.
~ ans guest 4: `yours` is not a copy. It is a second name for the same object.
~ ans admin 9: The 9 went into the copy. `{ ...mine }` is an object of its own.
## counter > Where a name is known
Each counter has an `n` of its own, and nobody else can reach it. The function that comes back remembers it.
? `gate` begins at 100. The call of `crane()` does not concern it.
? `gate()` has been called twice before the last line.
? The third call gives **103**.
~ ans 102: That is the value after two calls. The call in the last line adds one more.
~ ans 104: `crane()` counts for itself. Only the calls of `gate` matter.
## short > Short forms that you will read
Take it apart from left to right. First the filter keeps the entries that failed. Then `reduce` begins with an empty object, and for each name it adds 1.
? `{ u }` takes the name out of the entry. `[u]: ...` writes under this name.
? `(a[u] ?? 0) + 1`: what has been counted so far, or 0, plus 1. So `r` holds the number of failed sign-ins for each user.
? For root it is **2**.
~ ans 3: Root appears three times, but once it worked. The filter only keeps the failed ones.
## access > Objects
A function that decides about access must have an answer for every case: the wrong role, a person who has left, a name that does not exist. A crash is not an answer.
? `find` gives undefined when nobody fits. `p?.role` does not crash then.
? Both must be true: the role, and `active`. That is `&&`.
? `return p?.role === 'lead' && p.active;`
~ if pad.said ~ /true false true/: Jason has left, `active` is false. Both conditions must be true: `&&`.
~ if pad.said ~ /true false false/: These three are right. The fourth check asks for a name that nobody has. Use `p?.role`.
