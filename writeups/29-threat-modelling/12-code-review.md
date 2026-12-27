# Four eyes, and what done means

The pull request is green, and three things in it are wrong. Read it like a reviewer, ask for changes, write the test that would have caught them, and make sure that done means done.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/29-threat-modelling/12-code-review) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Read

### 1. Before you read any code: `docs/done.md` says when a change is done. Which point is clearly missing in Jason's pull request?

A good reviewer does not begin with the code. He looks at the outside first: what is it for, how large is it, what is missing? Jason has written that he has tried it by hand. The list of the team says something about that.

- `cat docs/done.md` shows four points.
- How many files does the pull request change? Is there one below `tests/`?

**Answer:** `3`

### 2. Read `shop/photos.py` in the pull request. One function gets the customer and the rights, and uses neither of them. What is its name?

The first question is always: who may do this? Follow the customer through the file. Where does he come in, and where does somebody look at him? A name that is never used is like a key that nobody turns.

- On Boatyard, `Files changed`. Or in the terminal: `git show origin/jason/photos:shop/photos.py`
- Two functions get `rights`. One of them uses it.

**Answer:** `load`

### 3. Comment on this function: what can happen, and what do you suggest?

Jason is no bad programmer. Something came between, and he forgot it. Your comment decides whether he is annoyed or grateful. Say what can happen, and what he can write instead.

- For example: `Whoever knows the name of a photo gets it, also from other customers.
- Can we ask may_see() here?`Then`Add single comment`.

### 4. What does `may_see()` answer when the service for rights is too slow? Comment on that line

In the design review, this was paragraph 3, and you had agreed. In the code it is one word at the end of a function. Every `except` in a program is a door for the case that something goes wrong. Look where it leads.

- For example: `When the service is slow, everybody may see everything.
- We said closed by default. return False?`

### 5. What goes into the log, for each photo? Comment on that line, too

A log is read by many people and copied to many places. Whatever is in it is no longer a secret. Here the whole form goes in: the photo itself, the order, and everything that somebody adds to the form next year.

- For example: `The form contains the photo and more.
- The number of the order would be enough.`

### 6. Finish your review: request changes

Three comments that nobody has sent yet are three thoughts. With the verdict, they become a review. "Request changes" keeps the button to merge closed until you have looked again.

- Then `Submit review`.

## Prove and repair

### 7. Jason calls: "You are right. I am at the airport. Could you do it on my branch?" Get `jason/photos`, and begin with the test from the lesson. Run `./test.sh`: it must fail

Before you repair anything, you build the alarm. The test from the lesson asks three things: does the owner see the photo, is a stranger refused, and does the door stay closed when the service is slow? Today, two of the three must fail.

```
git switch jason/photos
printf '%s\n' 'import unittest' '' 'from shop.photos import load, may_see' '' '' 'class Rights:' '    def ask(self, customer, order):' '        return customer == "lily" and order == 4711' '' '' 'class TooSlow:' '    def ask(self, customer, order):' '        raise TimeoutError' '' '' 'class Photos(unittest.TestCase):' '    store = {"abc": (4711, b"photo")}' '' '    def test_owner_sees_the_photo(self):' '        self.assertEqual(load(self.store, "abc", "lily", Rights()), b"photo")' '' '    def test_stranger_is_refused(self):' '        with self.assertRaises(PermissionError):' '            load(self.store, "abc", "tyler", Rights())' '' '    def test_closed_when_the_service_is_slow(self):' '        self.assertFalse(may_see(TooSlow(), "lily", 4711))' > tests/test_photos.py
./test.sh
```

### 8. Now repair `load()` and `may_see()`, until the test is green

Now you know that the alarm works. Repair one after the other, and run the test in between: one failure must disappear each time. That is a good feeling, and it is also a proof.

```
sed -i 's/^        return True$/        return False/; s/^    order, photo = store\[name\]$/&\n    if not may_see(rights, customer, order):\n        raise PermissionError("not your photo")/' shop/photos.py
./test.sh
```

### 9. The log needs the number of the order, and nothing else from the form

For this one, there is no red test. You could write one, but the change is a single line. Ask what somebody needs who reads the log in half a year: that something was uploaded, when, and for which order. Not the photo.

```
sed -i 's/log("new photo:", form)/log("new photo for order", form["order"])/' shop/photos.py
```

### 10. Commit both files on `jason/photos` and push. The pull request must become green, with the new test in it

Two files belong to this change: the repair and its test. They go into the same commit, on Jason's branch. The pull request takes the new commit by itself, and the checks run once more.

```
git add shop tests
git commit -m "Refuse strangers, also when the service is slow"
git push
```

### 11. Look at the new version on Boatyard, approve it, and merge it

You have stopped this change, so you must also set it free again. Look at the files once more, as if somebody else had written them. In a larger team, another person would do this now, because a part of it is yours.

- Then `Merge pull request` on the first page of the pull request.

## Done means done

### 12. Two rules for the future. On a branch `rules`, made from the new `main`: add point 5 to `docs/done.md`, about the threat model. And write `.boatyard/CODEOWNERS`, so that Mary must see every change of `shop/pay.py`. Push it

What you have learned today should not depend on you. The list gets one more point, so that nobody forgets the drawing. And the payment gets a guardian: nobody changes that file any more without Mary knowing it.

```
git switch main
git pull
git switch -c rules
echo '5. The threat model was looked at: does the picture change?' >> docs/done.md
echo 'shop/pay.py @mary' > .boatyard/CODEOWNERS
git add docs .boatyard
git commit -m "Look at the threat model, and name an owner for the payment"
git push -u origin rules
```

### 13. You cannot approve your own change. Open the pull request, wait for Nora, and merge it

The rule for `main` holds for you as well, and that is good. Nobody is alone with a mistake. Nora gets a message, and she looks at it when the check is green. Then the new definition of done is in force, for everybody.

- Then press `Merge pull request`.
