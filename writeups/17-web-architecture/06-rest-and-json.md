# REST APIs and JSON

A page is made for people, an API for programs. Find your way through an API that you have never seen, read JSON, turn pages, filter, and cut out exactly the values that you need.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/17-web-architecture/06-rest-and-json) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Find the door

### 1. Good APIs explain themselves. Ask for `https://moorings.harbourline.lab/api/v1`. At which path are the sailings?

You have an address and no manual. That is a normal day for a tester, and for a programmer, too. Begin at the root, and see whether the API tells you something about itself.

- `curl https://moorings.harbourline.lab/api/v1`
- You get a small list of links.

**Answer:** `/api/v1/sailings`

### 2. Which `Content-Type` do the answers of this API have?

How does a program know that this is data and not a page? The header tells it. You know this header from the module about HTTP.

- Ask for the headers only: `curl -I https://moorings.harbourline.lab/api/v1/sailings`

**Answer:** `application/json`

## Read the list

### 3. Ask for the sailings. How many are there **in total**?

The answer is an object with several fields. One of them contains the list. Another one says how many sailings there are.

- `curl -s https://moorings.harbourline.lab/api/v1/sailings`, and look at the end.
- Or only this field: `curl -s https://moorings.harbourline.lab/api/v1/sailings | jq .total`

**Answer:** `24`

### 4. But how many did you get in this one answer? Let `jq` count them

Counting by hand is dangerous when you are tired. `jq` can count. The entries are in the field `data`.

- In `jq`, `length` gives the number of entries of a list.
- `curl -s https://moorings.harbourline.lab/api/v1/sailings | jq '.data | length'`

**Answer:** `10`

### 5. The field `next` leads to the following page. Follow it to the **third** page

Many programs have worked with ten entries for years, because nobody noticed that there is a second page. This API gives you the address of the next one.

```
curl -s 'https://moorings.harbourline.lab/api/v1/sailings?limit=10&offset=20'
```

### 6. One single sailing has an address of its own. Which ship makes sailing number 14?

A list has an address, and each thing in it has one as well. This is the heart of REST: the address names the thing.

- Put the number at the end of the path.
- `curl -s https://moorings.harbourline.lab/api/v1/sailings/14`

**Answer:** `Curlew`

### 7. JSON knows only a few types. Of which type is the value of `free_kg`?

JSON has only six types. For a program the difference between a text and a number is large: with a text it cannot calculate. Look at the quotes.

- Compare `free_kg` with `berth` in the answer of the last task. One has quotes, the other has not.
- Or let `jq` say it: `... | jq '.free_kg | type'`

**Answer:** `number`

### 8. Use a filter: how many sailings begin in London, port code `GBLON`?

You could load all sailings and search in them. It is better to let the server do it. It asks the database only for what you need.

- The filter stands behind a question mark.
- `curl -s 'https://moorings.harbourline.lab/api/v1/sailings?from=GBLON' | jq .total`

**Answer:** `6`

### 9. Read the list at `/api/v1/ports`. Which code has the port of Lisbon? Let `jq` find it

Now a list without a filter of its own. Here `jq` has to do the work: open the list, keep only the right entry, take one field.

- The three steps are `.data[]`, `select(...)` and `.code`.
- `curl -s https://moorings.harbourline.lab/api/v1/ports | jq -r '.data[] | select(.name == "Lisbon") | .code'`

**Answer:** `PTLIS`

## When it says no

### 10. Ask for sailing number 99, with the headers. Which `Content-Type` does an error of this API have?

Good programs are made by people who have read the errors, too. Ask for something that does not exist, and look at the headers as well as at the body.

- `curl -i https://moorings.harbourline.lab/api/v1/sailings/99`
- The status is 404, but the content is still JSON, with a special name.

**Answer:** `application/problem+json`

### 11. Ask for `?limit=ten`. Which status says that the request itself is wrong?

A 404 says: this thing is not here. What if you ask in a way that makes no sense? For the program of a customer this difference is important: asking again later will not help.

- `curl -i 'https://moorings.harbourline.lab/api/v1/sailings?limit=ten'`

**Answer:** `400`

### 12. Try to delete sailing 14: `curl -i -X DELETE .../sailings/14`. Which header tells you what is allowed instead?

You may read sailings, but you may not delete them here. The API does not only say no. It also says what is possible.

- `curl -i -X DELETE https://moorings.harbourline.lab/api/v1/sailings/14`
- The status is 405, Method Not Allowed. One header contains names of methods.

**Answer:** `allow`

## The job for Tyler

### 13. Now the job for Tyler: write the `id` of every sailing with **more than 10000 kg** free into the file `~/space.txt`, one in each line

Everything together: a list with several pages, a filter that the API does not have, one field, and a file. Check the result, because Tyler's program will not ask questions.

```
curl -s 'https://moorings.harbourline.lab/api/v1/sailings?limit=100' | jq '.data[] | select(.free_kg > 10000) | .id' > ~/space.txt
cat ~/space.txt
```
