# Find the door
## start > How to explore an unknown API
You have an address and no manual. That is a normal day for a tester, and for a programmer, too. Begin at the root, and see whether the API tells you something about itself.
? `curl https://moorings.harbourline.lab/api/v1`
? You get a small list of links.
? The sailings are at **/api/v1/sailings**.
~ prog curl
## type > A door for programs
How does a program know that this is data and not a page? The header tells it. You know this header from the module about HTTP.
? Ask for the headers only: `curl -I https://moorings.harbourline.lab/api/v1/sailings`
? It is **application/json**.
~ ans text/html: That is a page for people. Ask for the address with `/api/v1/` in it.
~ ans json: Write the complete value, with the part in front of the slash.
# Read the list
## total > Lists, pages, filters
The answer is an object with several fields. One of them contains the list. Another one says how many sailings there are.
? `curl -s https://moorings.harbourline.lab/api/v1/sailings`, and look at the end.
? Or only this field: `curl -s https://moorings.harbourline.lab/api/v1/sailings | jq .total`
? There are **24**.
~ ans 10: That is how many you got. How many does the field `total` name?
## page > Cutting out values with jq
Counting by hand is dangerous when you are tired. `jq` can count. The entries are in the field `data`.
? In `jq`, `length` gives the number of entries of a list.
? `curl -s https://moorings.harbourline.lab/api/v1/sailings | jq '.data | length'`
? You got **10**. The others are on the next pages.
~ ans 24: That is `total`. How many stand in `data`?
~ cmd /jq .*\.length/: `length` is a step of its own: `'.data | length'`.
## next > Lists, pages, filters
Many programs have worked with ten entries for years, because nobody noticed that there is a second page. This API gives you the address of the next one.
? Look at the field `next`. Put the name of the server in front of it.
? The second page: `curl -s 'https://moorings.harbourline.lab/api/v1/sailings?limit=10&offset=10'`
? For the third page, `offset` is 20.
! curl -s 'https://moorings.harbourline.lab/api/v1/sailings?limit=10&offset=20'
~ cmd /curl [^'"]*\?[^'"]*&/: Put the address into quotes. For the shell, `&` has a meaning of its own.
~ if sentLike(/sailings\?.*offset=10.* 200/): This is the second page. Its field `next` leads to the third.
~ prog curl
## one > Resources and methods
A list has an address, and each thing in it has one as well. This is the heart of REST: the address names the thing.
? Put the number at the end of the path.
? `curl -s https://moorings.harbourline.lab/api/v1/sailings/14`
? The field `ship` says **Curlew**.
~ cmd /sailings\?id=14/: The number belongs to the path: `/sailings/14`.
## kind > JSON
JSON has only six types. For a program the difference between a text and a number is large: with a text it cannot calculate. Look at the quotes.
? Compare `free_kg` with `berth` in the answer of the last task. One has quotes, the other has not.
? Or let `jq` say it: `... | jq '.free_kg | type'`
? It is a **number**.
~ ans string: A string has quotes. Look again.
~ ans integer: JSON does not know this word. It has only one type for all of them.
## filter > Lists, pages, filters
You could load all sailings and search in them. It is better to let the server do it. It asks the database only for what you need.
? The filter stands behind a question mark.
? `curl -s 'https://moorings.harbourline.lab/api/v1/sailings?from=GBLON' | jq .total`
? There are **6**.
~ ans 24: Then the filter did not work. It is called `from`, and the address needs quotes.
~ ans 10: Look at the field `total`.
## pick > Cutting out values with jq
Now a list without a filter of its own. Here `jq` has to do the work: open the list, keep only the right entry, take one field.
? The three steps are `.data[]`, `select(...)` and `.code`.
? `curl -s https://moorings.harbourline.lab/api/v1/ports | jq -r '.data[] | select(.name == "Lisbon") | .code'`
? The code is **PTLIS**.
~ cmd /select\(.*[^=!<>]=[^=]/: To compare, `jq` needs two signs: `==`.
~ prog jq
# When it says no
## lost > Errors
Good programs are made by people who have read the errors, too. Ask for something that does not exist, and look at the headers as well as at the body.
? `curl -i https://moorings.harbourline.lab/api/v1/sailings/99`
? The status is 404, but the content is still JSON, with a special name.
? It is **application/problem+json**.
~ ans application/json: Almost. Look at the answer for number 99, not for a good one.
## wrong > Errors
A 404 says: this thing is not here. What if you ask in a way that makes no sense? For the program of a customer this difference is important: asking again later will not help.
? `curl -i 'https://moorings.harbourline.lab/api/v1/sailings?limit=ten'`
? The status is **400**, Bad Request. The field `detail` explains it.
~ ans 404: That is for things that do not exist. Look at the first line of the answer.
~ ans 200: Did you write `limit=ten`, with a word?
## method > Resources and methods
You may read sailings, but you may not delete them here. The API does not only say no. It also says what is possible.
? `curl -i -X DELETE https://moorings.harbourline.lab/api/v1/sailings/14`
? The status is 405, Method Not Allowed. One header contains names of methods.
? The header is **Allow**.
~ ans 405: That is the status. Which header contains the names of the methods?
# The job for Tyler
## list > Cutting out values with jq
Everything together: a list with several pages, a filter that the API does not have, one field, and a file. Check the result, because Tyler's program will not ask questions.
? Get all in one go: `limit=100`.
? `select(.free_kg > 10000)`, and then `.id`. The result goes into the file with `>`.
? `curl -s 'https://moorings.harbourline.lab/api/v1/sailings?limit=100' | jq '.data[] | select(.free_kg > 10000) | .id' > ~/space.txt`
! curl -s 'https://moorings.harbourline.lab/api/v1/sailings?limit=100' | jq '.data[] | select(.free_kg > 10000) | .id' > ~/space.txt
! cat ~/space.txt
~ if has(/home/learner/space.txt, /^\s*6\s*$/): Only one? Then you have read only the first page. Use `limit=100`.
~ if has(/home/learner/space.txt, /[{:]/): There is more than the number in this file. Take only the field `.id`.
~ if exists(/home/learner/space.txt): The file is there, but the numbers are not right yet. More than 10000, all pages, one id in each line.
~ prog jq
