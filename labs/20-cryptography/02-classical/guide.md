# Caesar
## shift > The Caesar cipher
Every letter was moved by the same number of places. The number is the whole key. Turn the wheel: when the inner ring stands right, the text below becomes English.
? Choose `ciphers/friendly.txt` under "Open a file...". Then drag the wheel, or use the slider.
? Watch the first word. A letter often starts with "Dear".
? The text is readable at **7**.
~ ans 19: You counted the other way round. How far did the writer move the letters? Read the number next to "Shift".
~ if classic.shift == 7: That is it. Type the number next to "Shift".
## brute > The Caesar cipher
Without any idea of the key, you try them all. That is **brute force**. It works here because there are only 25. Remember this number when you see how many keys AES has.
? Open `ciphers/unknown.txt`. There is a button that does all the work.
? Press **Show all 25** and read the list. Only one line is English.
? Line 18 says: "Ask **Marcus** for it."
~ ans lena: That was the other letter. Open `unknown.txt`.
## tr > The Caesar cipher
The terminal can do it too. `tr` replaces each character of the first list by the one at the same place in the second list. The second list begins where A lands.
? With a move of 3, A becomes D. So the second list starts at D, goes to Z, and continues with A to C.
? The lists are `'A-Za-z'` and `'D-ZA-Cd-za-c'`. `tr` reads from a file with `<`.
? `tr 'A-Za-z' 'D-ZA-Cd-za-c' < menu.txt > menu.enc`
! tr 'A-Za-z' 'D-ZA-Cd-za-c' < menu.txt > menu.enc
~ cmd /^tr .*menu\.txt *$/: Good. Save the result with `> menu.enc`.
~ if has(/home/learner/ciphers/menu.enc, /^Cfpe/): You moved the letters backwards. A has to become D, so the second list is `'D-ZA-Cd-za-c'`.
~ if exists(/home/learner/ciphers/menu.enc): The file exists, but the text is not moved by 3. "Fish" should become "Ilvk".
# Counting letters
## freq > Substitution
Here every letter was replaced with the help of a table. 25 tries do not help. But e is still the most common letter in English, only under a new name. Find that name.
? Cut the text into single letters with `grep -o '[a-z]'`. Then count as in Linux 101.
? `sort | uniq -c | sort -rn` counts and puts the biggest number first.
? `grep -o '[a-z]' intercepted.txt | sort | uniq -c | sort -rn | head` shows **m** at the top. So m probably means e.
! grep -o '[a-z]' intercepted.txt | sort | uniq -c | sort -rn | head
~ ans e: In normal English, yes. In this text, another letter has taken its place.
~ ans 74: That is how often it comes. Which letter is it?
## solve > Substitution
Now the puzzle itself, as people solved it in Baghdad more than 1000 years ago. Start with the most common letter and with short words. After five or six letters, the words begin to guess themselves.
? Tab **Substitution**, open `ciphers/intercepted.txt`. Write e under **M** and t under **E**. The word "exm" comes again and again. What could X be?
? X is h, because "exm" is **the**. The single letter "q" is **a**. Then look at words where only one letter is missing.
? The whole table: Q=a H=b V=c Z=d M=e G=f R=g X=h P=i B=k Y=l W=m S=n N=o K=p O=r T=s E=t A=u U=v L=w F=x I=y.
~ if classic.sub ~ /^the ·/: "the" is there. Next, look for the single letter: it is a or I.
~ if classic.sub ~ /^the st/: Good. "the st·r·" could be a story, or a storm.
## ship > Substitution
You read a message whose key you never had. That is **cryptanalysis**. The writer felt safe, because the table has 4 × 10^26 possibilities. The pattern in the language gave it away.
? Look at the second sentence, after "a line from the northern pier".
? Two words, and the second one gives light.
? The ship is the **Sea Lantern**.
~ ans tug: The tug has no name in this text. Which ship began to drift?
# A cipher with a key word
## vig > The Vigenère cipher
With a key word, the shift is another one for every letter. The two t in "berth twelve" become different letters now. Counting single letters does not work any more.
? Change the direction to **Encrypt** first.
? Text: `berth twelve`. Key word: `lantern`. Type both, small letters, one space.
? The result is `meeml kjplix`.
~ if classic.vkey == lantern && classic.vig != meeml kjplix: The key is right. Is the direction **Encrypt**, and the text `berth twelve`?
## len > The Vigenère cipher
The key word is short and starts again and again. So letters at the same distance were moved by the same amount. When you guess the length right, each group looks like normal language, and the bar jumps up.
? Change the direction to **Decrypt** and open `ciphers/diary.txt`. Look at the first chart.
? The orange line is normal English. Which bar is the first to reach it?
? It is the bar **5**. The bar 10 is high as well, because it is a multiple.
~ ans 10: Every multiple of the right length works too. Take the first bar that reaches the line.
## key > The Vigenère cipher
Five small Caesar ciphers are left. For each one, choose the letter where the blue bars fit the orange lines. This method was first published in 1863, by Friedrich Kasiski, after centuries of trust in this cipher.
? Set the key length to 5. Five small charts appear, one for each letter of the key.
? Change the letters by hand to see how the bars move, or press **Fit** in each box.
? The key word is **tides**. Then the diary becomes readable above.
~ if classic.vkey ~ /^t/: The first letter is right. Go on with the next chart.
# Moving, and a perfect cipher
## rod > Moving letters
Count the letters of this strip, and you find the normal ones: e and t are common. No letter was replaced. They were only moved. The key is the thickness of the rod.
? Tab **Rod**, open `ciphers/strip.txt`, and move the slider.
? Look at the first row. At the right thickness it starts with THE TUG.
? With 5 letters around the rod: THE TUG LEAVES WITHOUT LIGHTS AT MIDNIGHT. So the answer is **midnight**.
~ if classic.rod == 5: Now read the rows one after the other, and put in the spaces yourself.
## pad > The one-time pad
**XOR** combines every byte of the message with one byte of the key. The key here is random and as long as the message. No counting helps, because every byte is moved by another random amount.
? In the Galley, you need two steps. The message is written in hex, so what comes first?
? **From Hex**, then **XOR**. Copy the key from the terminal (`cat pad/pad-a.hex`) into the box of XOR, and leave "Key is" on Hex.
? It says **ARRIVE AT 0900**.
~ if galley.ops == From Hex: Good. Now add XOR, from the group Encryption, and put in the key.
~ if galley.ops == XOR: XOR needs the bytes, not the hex digits. Put From Hex before it.
## padb > The one-time pad
Both keys fit the same ciphertext, and both results make sense. That is why a one-time pad is perfect: for every possible message, there is a key that leads to it. Somebody who tries all keys learns nothing.
? Leave the recipe as it is. Only the key changes.
? `cat pad/pad-b.hex` shows the other key.
? Now it says **LEAVE AT 23:15**.
~ ans arrive at 0900: That is still the first key. Take the one from `pad-b.hex`.
