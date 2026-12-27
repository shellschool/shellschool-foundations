# Case file: the wrong account

## What you'll learn
- How to trace something wrong on a page back to its origin
- How several small mistakes together become a large one
- In which order to close holes
- What belongs into a report

## The way of a number
A number on the screen has come a long way. At each station it can be changed, and at each station you have a tool to look at it:

| Station | How you look |
|---|---|
| The file on the server | The folder of the site, `grep` |
| What the server sends | `curl`, View page source |
| The data that is loaded afterwards | Network, Response |
| The program in the page | Sources, search, breakpoints |
| The living page | Elements |

Work from **both ends**: what does the visitor see, and what does the server send? If they are different, the change happens in between. Then go through the stations until you have the first one at which it is wrong.

## Traces of a program that does not belong here
- A request that nobody can explain, or that **fails**. Attackers often use a picture that does not exist, because its error handler starts their program.
- Data with a `<` in it, where only text belongs.
- Texts that are packed: `atob('...')` unpacks Base64. In the console you can run exactly this part and see what comes out: `atob('SGVsbG8=')`. Run only the unpacking, not the whole program.
- Handlers in attributes: `onerror`, `onload`, `onclick`.

## A chain of small mistakes
Each of them looks harmless alone:

| Mistake | "It is not so bad, because..." |
|---|---|
| The source map is public, with comments | "nobody reads it" |
| The form has no link, but also no check | "nobody knows the address" |
| The server believes the role in the request | "only our form sends it" |
| The page writes the notice with `innerHTML` | "only the crew writes notices" |
| No Content Security Policy | "there are no foreign scripts" |

Each excuse leans on another station. When the first one falls, all of them fall. The good news: **every single repair breaks the chain.** That is why you repair all of them, and do not stop after the first.

## In which order?
1. **Save the evidence.** Copy the bad entry and the log before you change anything. In this lab `~/ferry` is already a copy.
2. **Stop the damage.** The visitors must see the right number.
3. **Close the cause.** First who may write, then how it is shown.
4. **Clean up** the data.
5. **Add the second belt**, and take down what helps attackers.
6. **Test** with the old attack, in a harmless form.
7. **Tell the people** who are affected, and write it down.

In a real case, steps 2 and 3 are often done at the same time by different people. Never begin with step 4: without the cause, the data is dirty again a minute later, and your evidence is gone.

## Names prove little
In the notice stands "by Tyler". This text was typed into a field. Everybody can type it. What the **server** has written down by itself is worth more: the time, the address, the session. In the log, the line of notice 3 has no session at all. The others have one.

And an address is a connection, not a person. "The request came from 203.0.113.77" is a fact. "The thief lives there" is not.

## The report
Write it so that somebody who was not there understands it in two minutes: what happened, since when, who is affected, how it was possible, what has been done, what still has to be done. Facts and guesses are kept apart. No blame: the report is about the mistake, not about Lily.

## Walkthrough
1. Read the number in the page.
2. `curl -s https://ferry.harbourline.lab/ | grep account`
3. DevTools, Console: the red line.
4. Network, `notices`, Response. Look for the name of the picture.
5. Sources, folder `src`: which file has `innerHTML`?
6. Read the comments in the same folder.
7. Open this path, write a text with the word test, and press Publish.
8. `cat ~/ferry/server/notices.log`
9. `return who?.role === 'crew';`, then `rules-test`, then publish again.
10. `sed -i 's/innerHTML/textContent/' ~/ferry/public/js/ferry.min.js`, then reload.
11. Delete the whole line with `"id": 3` in the editor. Then reload the page.
12. Add the policy to `headers.txt`, and load a page.
13. Open Incident Report.

## Further reading
- [OWASP Cross Site Scripting Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
- [NIST SP 800-61 Rev. 3: Incident Response Recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [MDN: Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
- [CWE-862: Missing authorization](https://cwe.mitre.org/data/definitions/862.html)
