# Four eyes, and what done means

## What you'll learn
- What a reviewer sees that no scan sees
- A short list of questions for every change
- How to write a test for something that must not happen
- What a definition of done is, and what code owners are

## Green is not enough
The pipeline of lab 10 finds patterns. It cannot find something that is **missing**. Look at these lines:

```python
def load(store, name, customer, rights):
    order, photo = store[name]
    return photo
```

No scan complains. The function gets the customer and the rights, and does not use them. The person who wrote it meant to add the check later. Then the telephone rang.

A **code review** means: another person reads each change before it goes into `main`. How a pull request works, you know from module 26. Here it is about what to look for.

## Eight questions
Take a list, because the eye sees only what it looks for. These eight questions fit to most changes:

1. **Who may do this?** Where is the check, and is it on the server?
2. **What comes from outside?** Is it checked: kind, size, range?
3. **What happens when something fails?** Look at every `except` and every `else`.
4. **What goes into the log, and into error messages?** No passwords, no tokens, no whole forms.
5. **Are there secrets or addresses in the code?**
6. **What is new?** A new part of others, a new door, a new right?
7. **Is there a test for the bad case?**
8. **Does the picture of the threat model change?**

A trick for the first question: look for **names that are never used**. If a function gets `customer` and never looks at it, something is missing.

## How much, how long
- **Small changes.** Up to about 400 lines can be read with care. For more, ask for pieces.
- **Not longer than an hour** in one go. After that, you only turn pages.
- **Soon.** A review that comes after a week disturbs two people.
- **Machines first.** Let the pipeline look for patterns and formats. Your time is for meaning.

## A good comment
| Not like this | Like this |
|---|---|
| "This is insecure." | "Whoever knows the name of a photo gets it, also when it belongs to another customer. Can we ask `may_see()` here, and raise `PermissionError` if the answer is no?" |
| "Wrong." | "When the service is slow, everybody may see everything. In the design review we said: closed by default. `return False`?" |
| "Why do you log this?" | "The form contains the photo and perhaps a token. The number of the order would be enough." |

What can happen, what you suggest, and if possible a question. On Boatyard, press on the line number in `Files changed` and write. `Add single comment` sends it at once. With `Start a review`, your comments wait until you have finished, and are sent together: that is kinder when there are many. With `Review changes` you give your verdict: `Comment`, `Approve` or `Request changes`.

## A test for what must not happen
Most tests ask: does it work? Security needs the other question: **is a stranger refused?** Write such a test for each rule about rights. It then guards the rule for ever, also when somebody tidies up the code in two years.

This is `tests/test_photos.py`:

```python
import unittest

from shop.photos import load, may_see


class Rights:
    def ask(self, customer, order):
        return customer == "lily" and order == 4711


class TooSlow:
    def ask(self, customer, order):
        raise TimeoutError


class Photos(unittest.TestCase):
    store = {"abc": (4711, b"photo")}

    def test_owner_sees_the_photo(self):
        self.assertEqual(load(self.store, "abc", "lily", Rights()), b"photo")

    def test_stranger_is_refused(self):
        with self.assertRaises(PermissionError):
            load(self.store, "abc", "tyler", Rights())

    def test_closed_when_the_service_is_slow(self):
        self.assertFalse(may_see(TooSlow(), "lily", 4711))
```

`Rights` and `TooSlow` are stand-ins for the real service. With them you can test in a thousandth of a second what happens when it says no, or nothing.

**Run the test before you repair the code.** It must fail. If it is green now, it does not test what you think. Then repair, and see it turn green:

```python
def may_see(rights, customer, order):
    """Asks the service for rights whether this customer may see this order."""
    try:
        return rights.ask(customer, order)
    except TimeoutError:
        return False
```

```python
def load(store, name, customer, rights):
    order, photo = store[name]
    if not may_see(rights, customer, order):
        raise PermissionError("not your photo")
    return photo
```

## When is it done?
Ask three developers when something is done, and you get three answers. *When it runs on my computer. When it is merged. When the customer is happy.* So the team writes it down once: the **definition of done**. It is a short list that holds for every change. Five to eight points are enough, or nobody reads them.

A security requirement that belongs to a story must be in its acceptance. What holds for **every** change belongs into the definition of done, for example: *another person has read it, there is a test for the bad case, all checks are green, the threat model was looked at.*

## Files with an owner
Some files are more dangerous than others: the sign-in, the payment, the workflows of the pipeline. In a file `CODEOWNERS` you name who must look at them:

```
shop/pay.py             @mary
shop/signin.py          @mary
.boatyard/workflows/    @martin
```

When such a file is changed, these people are asked for a review by themselves. A branch rule can make their approval a duty. Name few files and more than one person, or everything waits when somebody has a cold.

## Walkthrough
1. One file, no test: point **3** is missing.
2. **load** gets `customer` and `rights`, and uses neither.
3. Comments on `load`, on `return True`, and on the line with `log`.
4. `Review changes`, `Request changes`.
5. `git switch jason/photos`, write the test, `./test.sh`: failures.
6. `return False` in `may_see()`, and the check in `load()`. The test is green.
7. `log("new photo for order", form["order"])`
8. `git add`, `git commit`, `git push`.
9. `Approve`, and then `Merge pull request`.
10. `git switch main`, `git pull`, `git switch -c rules`. Point 5 and the file `CODEOWNERS`.
11. Open the pull request. Nora approves. Merge.

## Further reading
- [OWASP Code Review Guide](https://owasp.org/www-project-code-review-guide/)
- [Google: How to do a code review](https://google.github.io/eng-practices/review/reviewer/)
- [GitHub: About code owners](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners)
