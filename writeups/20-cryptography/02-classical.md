# Two thousand years of secrets

Break the ciphers of Caesar, of spies and of the Spartans, and learn why modern ciphers look nothing like them.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/20-cryptography/02-classical) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Caesar

### 1. Open `friendly.txt` in the Cipher Wheel and turn the wheel. By how many places are the letters moved?

Every letter was moved by the same number of places. The number is the whole key. Turn the wheel: when the inner ring stands right, the text below becomes English.

- Choose `ciphers/friendly.txt` under "Open a file...". Then drag the wheel, or use the slider.
- Watch the first word. A letter often starts with "Dear".

**Answer:** `7`

### 2. Read `unknown.txt` too. Whom do you ask for the door code?

Without any idea of the key, you try them all. That is **brute force**. It works here because there are only 25. Remember this number when you see how many keys AES has.

- Open `ciphers/unknown.txt`. There is a button that does all the work.
- Press **Show all 25** and read the list. Only one line is English.

**Answer:** `martin`

### 3. Now encrypt. In the terminal, move the letters of `menu.txt` by 3, as Caesar did, and save it in `menu.enc`

The terminal can do it too. `tr` replaces each character of the first list by the one at the same place in the second list. The second list begins where A lands.

```
tr 'A-Za-z' 'D-ZA-Cd-za-c' < menu.txt > menu.enc
```

## Counting letters

### 4. `intercepted.txt` is not a Caesar cipher. Count its letters: which one is the most common?

Here every letter was replaced with the help of a table. 25 tries do not help. But e is still the most common letter in English, only under a new name. Find that name.

- Cut the text into single letters with `grep -o '[a-z]'`. Then count as in Linux 101.
- `sort | uniq -c | sort -rn` counts and puts the biggest number first.

**Answer:** `m`

### 5. Solve it in the tab **Substitution**. Fill in the table until you can read the whole text

Now the puzzle itself, as people solved it in Baghdad more than 1000 years ago. Start with the most common letter and with short words. After five or six letters, the words begin to guess themselves.

- The whole table: Q=a H=b V=c Z=d M=e G=f R=g X=h P=i B=k Y=l W=m S=n N=o K=p O=r T=s E=t A=u U=v L=w F=x I=y.

### 6. What is the name of the ship in that letter?

You read a message whose key you never had. That is **cryptanalysis**. The writer felt safe, because the table has 4 × 10^26 possibilities. The pattern in the language gave it away.

- Look at the second sentence, after "a line from the northern pier".
- Two words, and the second one gives light.

**Answer:** `sea lantern`

## A cipher with a key word

### 7. Tab **Vigenère**: encrypt the words `berth twelve` with the key `lantern`

With a key word, the shift is another one for every letter. The two t in "berth twelve" become different letters now. Counting single letters does not work any more.

- The result is `meeml kjplix`.

### 8. `diary.txt` was written with a Vigenère cipher. How long is the key?

The key word is short and starts again and again. So letters at the same distance were moved by the same amount. When you guess the length right, each group looks like normal language, and the bar jumps up.

- Change the direction to **Decrypt** and open `ciphers/diary.txt`. Look at the first chart.
- The orange line is normal English. Which bar is the first to reach it?

**Answer:** `5`

### 9. Find the key word of the diary, letter by letter

Five small Caesar ciphers are left. For each one, choose the letter where the blue bars fit the orange lines. This method was first published in 1863, by Friedrich Kasiski, after centuries of trust in this cipher.

- Set the key length to 5. Five small charts appear, one for each letter of the key.
- Change the letters by hand to see how the bars move, or press **Fit** in each box.

**Answer:** `tides`

## Moving, and a perfect cipher

### 10. `strip.txt` was wound around a rod. Find the right thickness. When does the tug leave?

Count the letters of this strip, and you find the normal ones: e and t are common. No letter was replaced. They were only moved. The key is the thickness of the rod.

- Tab **Rod**, open `ciphers/strip.txt`, and move the slider.
- Look at the first row. At the right thickness it starts with THE TUG.

**Answer:** `midnight`

### 11. A one-time pad: in the Galley, open `pad/message.hex` with the key in `pad-a.hex`. What does it say?

**XOR** combines every byte of the message with one byte of the key. The key here is random and as long as the message. No counting helps, because every byte is moved by another random amount.

- In the Galley, you need two steps. The message is written in hex, so what comes first?
- **From Hex**, then **XOR**. Copy the key from the terminal (`cat pad/pad-a.hex`) into the box of XOR, and leave "Key is" on Hex.

**Answer:** `arrive at 0900`

### 12. Now try the same message with the key in `pad-b.hex`. What does it say now?

Both keys fit the same ciphertext, and both results make sense. That is why a one-time pad is perfect: for every possible message, there is a key that leads to it. Somebody who tries all keys learns nothing.

- Leave the recipe as it is. Only the key changes.
- `cat pad/pad-b.hex` shows the other key.

**Answer:** `leave at 23:15`
