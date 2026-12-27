# One box, one key
## master > The password manager
The vault is encrypted with a key that is made from this password. It is the only one that Mary must remember from now on. So it must be new and long, and words are easier than signs.
? Type five words that do not belong together. The bar shows how strong they are.
? For example `quarter camel actress kitten canvas`. Then press `Make the vault`.
? If it says too weak: more words, and none that belong together, such as `one two three four five`.
~ if vault.wrong >= 1: The vault exists already. Type the master password that you have chosen.
## twin > One password for each door
The thieves now have the name and the password of Mary from the rope shop. They will try both at many other places, by program, in the same night. The check compares all entries with each other.
? Open the tab `Check` in Strongroom.
? Look at the group `Used more than once`.
? The rope shop has the same password as **Canteen**.
~ ans rope shop: This one was broken into. Which other one has the same password?
~ ans football club: That one is weak and leaked, but no other entry has the same password.
~ ans harbour id: This password is used only there. Look at the group `Used more than once`.
## bits > Strength is the number of guesses
The generator uses chance and nothing else. So it can say exactly how strong the result is. Each character is one of 66 signs, and that is worth about six bits.
? The tab `Generator`, with `Random characters`.
? Set the length to 20, and leave both boxes ticked.
? It says **121** bits.
~ ans 117: One of the two boxes is off.
~ ans 112: Both boxes are off.
~ ans 20: That is the length. The strength is in bits, one line below.
## words > Strength is the number of guesses
Words chosen by chance are strong too, if there are enough of them. An attacker may know the list of words, and it does not help him: he does not know which ones the dice have chosen.
? Choose `Words`, and move the slider.
? Each word of this list is worth 10 bits.
? For 60 bits you need **6** words.
~ ans 5: Five words have 50 bits here. That is good for many things, but not 60.
~ ans 60: Those are the bits. How many words does the slider show?
## canteen > The password manager
One password for each door. Mary will never see this one again, and she does not have to. The manager types it for her.
? Tab `Passwords`, the entry `Canteen`, then `Change`.
? The button `Generate` writes a new one into the field. Then `Save`.
? `Canteen`, `Change`, `Generate`, `Save`. In real life, change it on the website first, and then store it.
~ if vault(Canteen, kind == fine): It is not used twice any more. But it needs 80 bits: let the generator make it.
~ if vault.generated: You have made one. Press `Save`, so that it is stored.
# Rules from another time
## silly > Rules that help, rules that harm
Mary did everything right this time: five words, 26 characters. Attackers would need years. The page says no, and it would happily accept `Summer2026!`. That is what bad rules do.
? Sign in at `https://id.harbourline.lab/login` with `Lantern-Quay-7`, then `Security`.
? At the bottom: the old password, and as the new one `grey otter paints the shed`.
? Press `Change it`. The answer: it needs a capital letter, a digit and a sign.
~ if rawLike(/POST \/security\/password [\s\S]*old password is wrong/): The old password is `Lantern-Quay-7`.
~ if proof(mary, pwd): You are signed in. Click `Security` at the top of the page.
## rules > Rules that help, rules that harm
Now repair the rules themselves. Four lines, and hundreds of people choose better passwords from tomorrow on. The numbers come from the standard, so you do not have to argue about them.
? `sudo nano /srv/harbour-id/settings.py`. The lines begin with `PASSWORD_`.
? 15, `False`, `None` and `True`, in this order. Then `sudo systemctl restart harbour-id`.
? `sudo sed -i 's/^PASSWORD_MIN_LENGTH.*/PASSWORD_MIN_LENGTH = 15/; s/^PASSWORD_MUST_MIX.*/PASSWORD_MUST_MIX = False/; s/^PASSWORD_MAX_AGE_DAYS.*/PASSWORD_MAX_AGE_DAYS = None/; s/^PASSWORD_BLOCKLIST.*/PASSWORD_BLOCKLIST = True/' /srv/harbour-id/settings.py`, then the restart.
! sudo sed -i 's/^PASSWORD_MIN_LENGTH.*/PASSWORD_MIN_LENGTH = 15/; s/^PASSWORD_MUST_MIX.*/PASSWORD_MUST_MIX = False/; s/^PASSWORD_MAX_AGE_DAYS.*/PASSWORD_MAX_AGE_DAYS = None/; s/^PASSWORD_BLOCKLIST.*/PASSWORD_BLOCKLIST = True/' /srv/harbour-id/settings.py
! sudo systemctl restart harbour-id
~ if has(/srv/harbour-id/settings.py, /^PASSWORD_MIN_LENGTH\s*=\s*15/m) && !idset(PASSWORD_MIN_LENGTH == 15): The file has changed. The service reads it only when it starts: `sudo systemctl restart harbour-id`.
~ if idset(PASSWORD_MIN_LENGTH == 15): The length is right. Look at the other three: `False`, `None`, `True`.
~ if has(/srv/harbour-id/settings.py, /=\s*(true|false|none)\b/m): Python writes these words with a capital: `True`, `False`, `None`.
## list > Rules that help, rules that harm
Sixteen characters, long enough for the new rule. But every attacker knows this one, too. For such cases there is the list. It is compared at the moment when somebody chooses a password.
? `Security` again. The old password is still `Lantern-Quay-7`.
? As the new one: `passwordpassword`.
? The answer: this password is in the lists of the attackers.
~ if rawLike(/new=passwordpassword[\s\S]*capital letter/): The old rules still work. Restart the service first.
~ if rawLike(/POST \/security\/password [\s\S]*old password is wrong/): The old password is `Lantern-Quay-7`, if you have not changed it.
## change > Rules that help, rules that harm
Try the passphrase from before, or let Strongroom make a password. Nothing stands in the way now, and nobody has to think about capitals.
? `Security`, the old password, and a new one with 15 characters or more.
? `grey otter paints the shed` works now. A better one is your own.
? Old: `Lantern-Quay-7`. New: `grey otter paints the shed`. Then `Change it`.
~ if rawLike(/=>\nHTTP\/\S+ 422[\s\S]*Too short/): 15 characters or more.
~ if rawLike(/=>\nHTTP\/\S+ 422[\s\S]*the old one/): That is the password that she has already.
## store > The password manager
A password that is only in Harbour ID is lost by tomorrow. Real managers notice the change and offer to store it. Here you do it by hand.
? Strongroom, the entry `Harbour ID`, then `Change`.
? Replace the old password by the new one, letter by letter, and press `Save`.
? If you forgot what you chose: change it once more on the page `Security`, and store that one.
~ if !vault(Harbour ID, pass == Lantern-Quay-7): The entry has another password than Harbour ID now. Look for a typing error or a space at the end.
# The honest box
## trap > The password manager
Look at this page. The colours, the words and the form are the same as on the real one. Somebody rented the name `id-harbourline.example` yesterday. A person sees what he expects. The manager sees only the address.
? Open `https://id-harbourline.example/login` in Tidebrowser.
? Then in Strongroom, press `Fill in Tidebrowser`.
? Nothing is filled in. Read the message below the button.
~ if vault.fits == id.harbourline.lab: That was the real page. Open the false one first: `https://id-harbourline.example/login`.
~ if tide.url ~ /id-harbourline/: You are on the false page. Now go to Strongroom and press `Fill in Tidebrowser`.
## real > The password manager
And here the address fits, letter by letter. You type nothing, so nobody can read over your shoulder, and you cannot type it into the wrong page.
? If you are still signed in: `Account`, `Sign out`. Then open `https://id.harbourline.lab/login`.
? In Strongroom choose `Harbour ID`, and press `Fill in Tidebrowser`. Then `Sign in` on the page.
? If the page says that the password is wrong, the entry in Strongroom is not up to date.
~ if vault.filled == id.harbourline.lab: The fields are filled. Press `Sign in` on the page.
~ if tide.url ~ /id-harbourline/: This is still the false page. Look at the address.
## leak > Has it leaked?
Tyler does not have to tell his password to anybody. Not even to a service that wants to help. Five digits of the hash are enough, and the rest you compare yourself.
? `printf lighthouse | sha1sum` gives 40 digits. The first five go into the address.
? `curl -s https://leaks.example/range/0EBE5`, and look for the other 35 digits with `grep -i`.
? `curl -s https://leaks.example/range/0EBE5 | grep -i 3fc820a544798000188d39bfda94f53fe37` shows **105233**.
~ cmd /echo\s+(?!-n).*lighthouse.*sha1/: `echo` adds the end of the line, and that changes the hash. Use `printf lighthouse`.
~ cmd /range\/[0-9A-Fa-f]{6,}/: Only the first five digits. The service must not learn more.
~ prog curl
## clean > One password for each door
Two entries are left. The rope shop was broken into, so its password is known to thieves now. And `football` has been in every list for twenty years.
? Tab `Check` shows what is left.
? `Rope shop` and `Football club`: `Change`, `Generate`, `Save`.
? If `Harbour ID` is in the list, too: take a longer passphrase, on the page and in Strongroom.
~ if vault(Rope shop, kind == fine): The rope shop is fine. What about the football club?
~ if vault(Football club, kind == fine): The football club is fine. What about the rope shop?
