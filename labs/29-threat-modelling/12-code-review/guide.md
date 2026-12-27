# Read
## done > When is it done?
A good reviewer does not begin with the code. He looks at the outside first: what is it for, how large is it, what is missing? Jason has written that he has tried it by hand. The list of the team says something about that.
? `cat docs/done.md` shows four points.
? How many files does the pull request change? Is there one below `tests/`?
? Point **3**: there are no tests.
~ ans 4: The checks are green. That is the reason why he wants the button pressed.
~ ans 2: That is what you are doing at this moment.
~ prog cat
## unused > Eight questions
The first question is always: who may do this? Follow the customer through the file. Where does he come in, and where does somebody look at him? A name that is never used is like a key that nobody turns.
? On Boatyard, `Files changed`. Or in the terminal: `git show origin/jason/photos:shop/photos.py`
? Two functions get `rights`. One of them uses it.
? It is **load**. It hands out the photo without a question.
~ ans may_see: This one asks the service. Which function should call it, and does not?
~ ans save: This one gets a form. Look for the function with `customer, rights` in brackets.
~ prog git
## c1 > A good comment
Jason is no bad programmer. Something came between, and he forgot it. Your comment decides whether he is annoyed or grateful. Say what can happen, and what he can write instead.
? On `Files changed`, press on the number of the line in the function `load`.
? What does somebody see who knows or guesses the name of a photo?
? For example: `Whoever knows the name of a photo gets it, also from other customers. Can we ask may_see() here?` Then `Add single comment`.
~ if hub-comment: This comment belongs to the whole pull request. Write it on the line, under `Files changed`: then everybody knows what you mean.
~ if hub-line-comment ~ /photos/: Your comment waits, because you have started a review. It is sent together with your verdict. Go on with the next two, and then use `Review changes`. Or write it with `Add single comment`.
## c2 > Eight questions
In the design review, this was paragraph 3, and you had agreed. In the code it is one word at the end of a function. Every `except` in a program is a door for the case that something goes wrong. Look where it leads.
? Question 3 on the list: what happens when something fails?
? The line below `except TimeoutError:`.
? For example: `When the service is slow, everybody may see everything. We said closed by default. return False?`
~ if noteLike(harbourline/chandlery, 1, shop/photos.py, /rights\.ask/): Nearly the right line. What does the function answer when this call takes too long?
## c3 > Eight questions
A log is read by many people and copied to many places. Whatever is in it is no longer a secret. Here the whole form goes in: the photo itself, the order, and everything that somebody adds to the form next year.
? Question 4 on the list. Which line writes into the log?
? What is really needed later, when somebody asks about a photo?
? For example: `The form contains the photo and more. The number of the order would be enough.`
## verdict > A good comment
Three comments that nobody has sent yet are three thoughts. With the verdict, they become a review. "Request changes" keeps the button to merge closed until you have looked again.
? On `Files changed`, there is a button `Review changes`.
? Choose `Request changes`. It also asks for a sentence about the whole, for example: `Three points, all of them small to repair.`
? Then `Submit review`.
~ if hub-comment: A comment alone stops nothing. Use `Review changes` on the page `Files changed`, and choose `Request changes`.
~ if pull(harbourline/chandlery, 1, review:approve): You have approved it! Send another review with `Request changes`, before somebody presses the button.
# Prove and repair
## red > A test for what must not happen
Before you repair anything, you build the alarm. The test from the lesson asks three things: does the owner see the photo, is a stranger refused, and does the door stay closed when the service is slow? Today, two of the three must fail.
? `git switch jason/photos` brings the branch to your computer.
? Write `tests/test_photos.py` in the editor. The lesson has the whole file. You can copy it.
? Then `./test.sh`. Somewhere in the output stands `FAILED`.
! git switch jason/photos
! printf '%s\n' 'import unittest' '' 'from shop.photos import load, may_see' '' '' 'class Rights:' '    def ask(self, customer, order):' '        return customer == "lily" and order == 4711' '' '' 'class TooSlow:' '    def ask(self, customer, order):' '        raise TimeoutError' '' '' 'class Photos(unittest.TestCase):' '    store = {"abc": (4711, b"photo")}' '' '    def test_owner_sees_the_photo(self):' '        self.assertEqual(load(self.store, "abc", "lily", Rights()), b"photo")' '' '    def test_stranger_is_refused(self):' '        with self.assertRaises(PermissionError):' '            load(self.store, "abc", "tyler", Rights())' '' '    def test_closed_when_the_service_is_slow(self):' '        self.assertFalse(may_see(TooSlow(), "lily", 4711))' > tests/test_photos.py
! ./test.sh
~ if exists(/home/learner/chandlery/tests/test_photos.py) && !exists(/home/learner/chandlery/shop/photos.py): The test is there, but the code is not. You are still on `main`: `git switch jason/photos`.
~ if exists(/home/learner/chandlery/tests/test_photos.py): The file is there. Run `./test.sh`, and read what fails.
~ prog git
## fix > A test for what must not happen
Now you know that the alarm works. Repair one after the other, and run the test in between: one failure must disappear each time. That is a good feeling, and it is also a proof.
? In `may_see()`, one word changes. In `load()`, two lines are added.
? `if not may_see(rights, customer, order):` and below it `raise PermissionError("not your photo")`.
? Both functions stand in the lesson. Then `./test.sh` once more: it ends with `OK`.
! sed -i 's/^        return True$/        return False/; s/^    order, photo = store\[name\]$/&\n    if not may_see(rights, customer, order):\n        raise PermissionError("not your photo")/' shop/photos.py
! ./test.sh
~ if has(/home/learner/chandlery/shop/photos.py, /except TimeoutError:\s*\n\s*return False/) && !has(/home/learner/chandlery/shop/photos.py, /PermissionError/): The door is closed when the service is slow. Now the stranger in `load()`.
~ if has(/home/learner/chandlery/shop/photos.py, /PermissionError/) && has(/home/learner/chandlery/shop/photos.py, /return True/): The stranger is refused. But not when the service is slow: look at `may_see()`.
~ prog python3
## log > Eight questions
For this one, there is no red test. You could write one, but the change is a single line. Ask what somebody needs who reads the log in half a year: that something was uploaded, when, and for which order. Not the photo.
? The line with `log(` in the function `save()`.
? `form` is the whole form. `form["order"]` is only the number.
? `log("new photo for order", form["order"])`
! sed -i 's/log("new photo:", form)/log("new photo for order", form["order"])/' shop/photos.py
~ if has(/home/learner/chandlery/shop/photos.py, /log\([^\n]*photo"\]/): This writes the photo itself into the log. The number of the order is enough.
## push > When is it done?
Two files belong to this change: the repair and its test. They go into the same commit, on Jason's branch. The pull request takes the new commit by itself, and the checks run once more.
? `git status` shows a changed file and a new one. Both must be added.
? `git add shop tests`, then a commit with a sentence that says why.
? `git commit -m "Refuse strangers, also when the service is slow"`, then `git push`.
! git add shop tests
! git commit -m "Refuse strangers, also when the service is slow"
! git push
~ if fileLike(hub:harbourline/chandlery, jason/photos, shop/photos.py, /return False/) && !fileLike(hub:harbourline/chandlery, jason/photos, tests/test_photos.py, /./): The repair is on the server, the test is not. A new file must be added first: `git add tests`.
~ if pull(harbourline/chandlery, 1, red): The run is red. Open it on Boatyard and look at the step that failed.
~ prog git
## merge > A good comment
You have stopped this change, so you must also set it free again. Look at the files once more, as if somebody else had written them. In a larger team, another person would do this now, because a part of it is yours.
? `Files changed`, `Review changes`, and this time `Approve`.
? If the check is still running, wait a moment.
? Then `Merge pull request` on the first page of the pull request.
~ if pull(harbourline/chandlery, 1, green) && !pull(harbourline/chandlery, 1, approved): Your request for changes still stands. Send a new review with `Approve`.
~ if pull(harbourline/chandlery, 1, approved): Approved. Now press `Merge pull request`.
# Done means done
## rules > Files with an owner
What you have learned today should not depend on you. The list gets one more point, so that nobody forgets the drawing. And the payment gets a guardian: nobody changes that file any more without Mary knowing it.
? `git switch main`, `git pull`, `git switch -c rules`.
? Point 5, for example: `5. The threat model was looked at: does the picture change?` And in `.boatyard/CODEOWNERS` one line: `shop/pay.py @mary`.
? Add both files, commit, and `git push -u origin rules`.
! git switch main
! git pull
! git switch -c rules
! echo '5. The threat model was looked at: does the picture change?' >> docs/done.md
! echo 'shop/pay.py @mary' > .boatyard/CODEOWNERS
! git add docs .boatyard
! git commit -m "Look at the threat model, and name an owner for the payment"
! git push -u origin rules
~ if exists(/home/learner/chandlery/CODEOWNERS): The file belongs into the folder `.boatyard`.
~ if has(/home/learner/chandlery/.boatyard/CODEOWNERS, /pay\.py\s+mary/): The name needs an @ in front: `@mary`.
~ if branch(/home/learner/chandlery, rules) && !branch(hub:harbourline/chandlery, rules): The branch is only on your computer. Push it: `git push -u origin rules`.
## last > When is it done?
The rule for `main` holds for you as well, and that is good. Nobody is alone with a mistake. Nora gets a message, and she looks at it when the check is green. Then the new definition of done is in force, for everybody.
? On Boatyard: Pull requests, New, from `rules` into `main`.
? When the check is green, Nora approves by herself after a moment.
? Then press `Merge pull request`.
~ if pull(harbourline/chandlery, rules, open, approved): Nora has approved. Press `Merge pull request`.
~ if pull(harbourline/chandlery, rules, open, green): The check is green. Wait a moment for Nora.
