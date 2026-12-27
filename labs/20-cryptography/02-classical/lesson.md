# Two thousand years of secrets

## What you'll learn
- How the oldest ciphers work, and how each of them falls
- How counting letters breaks a cipher with a huge number of keys
- How to find the key of a Vigenère cipher
- What a perfect cipher looks like, and why nobody uses it every day

## A few words first
| Word | Means |
|---|---|
| **Plaintext** | The message that everybody could read |
| **Ciphertext** | The message after encryption |
| **Cipher** | The method that turns one into the other |
| **Key** | The secret that you need for it |
| **Brute force** | Trying every possible key |
| **Cryptanalysis** | Breaking a cipher without the key |

None of the ciphers in this lab protects anything today. You learn them because every idea in modern cryptography answers a weakness that you will find here with your own hands.

## The Caesar cipher
Julius Caesar moved every letter three places: A became D, B became E, and after Z it started again at A. The key is the number of places.

There are only 25 useful keys. In the **Cipher Wheel**, turn the inner ring until the text makes sense, or press **Show all 25**. A computer needs no time for this at all.

In the terminal, `tr` replaces letters. The second list starts at the letter that A turns into:

```
tr 'A-Za-z' 'D-ZA-Cd-za-c' < plain.txt > secret.txt
tr 'D-ZA-Cd-za-c' 'A-Za-z' < secret.txt
```

The first line moves by 3, the second one moves back. A move by 13 is called **ROT13**. Doing it twice gives the original again.

## Substitution
Why move all letters by the same amount? With a **substitution**, every letter gets any other letter, from a table. That gives about 4 × 10^26 possible tables. Nobody can try them all.

But nobody has to. In English, some letters are much more common than others.

| Most common | Rare |
|---|---|
| e 12.7%, t 9.1%, a 8.2%, o 7.5%, i 7.0%, n 6.7% | v 1.0%, k 0.8%, j, x, q, z under 0.2% |

If E is always written as M, then M is now the most common letter. The table hides the names of the letters, not how often they come. This is **frequency analysis**. The scholar al-Kindi wrote it down in Baghdad in the 9th century.

How to solve one:

1. Count. The most common letter is probably **e**, the second one is often **t**.
2. Look for short words. A single letter is **a** or **I**. The most common word with three letters is **the**.
3. Fill in what you know, and guess words that are almost complete.
4. Two of the same letter side by side are often ll, ee, ss, oo or tt.

To count in the terminal:

```
grep -o '[a-z]' text.txt | sort | uniq -c | sort -rn | head
```

## The Vigenère cipher
What if the shift changes with every letter? The **Vigenère cipher** uses a key word. Each letter of the word is one shift: a = 0, b = 1, c = 2 and so on. The word is repeated over the whole text.

```
plaintext    b e r t h
key          l a n t e
shift        11 0 13 19 4
ciphertext   m e e m l
```

Now the same letter becomes different letters. The frequencies look flat. For 300 years, people called it the cipher that cannot be broken.

It has one weakness: the key repeats. If the key has 5 letters, then the letters number 1, 6, 11, 16... were all moved by the same amount. That is a simple Caesar cipher again, five of them side by side.

1. **Find the length.** For each length, measure how uneven the letters in one group are. The number is called the **index of coincidence**. Normal English has about 0.066, random letters about 0.038. The right length jumps up, and so do its multiples.
2. **Solve each group** as a Caesar cipher, by comparing it with the letters of English.

The tab **Vigenère** draws both charts for you.

## Moving letters
The Spartans did not replace letters. They wound a strip of leather around a rod, the **scytale**, and wrote along it. Unwound, the letters are in the wrong order. A cipher that only moves letters is a **transposition**. You recognise it at once: the frequencies are those of normal English, because all letters are still there.

Modern ciphers combine both ideas, many times over. In AES, one step replaces bytes and another one moves them.

## The one-time pad
There is a cipher that cannot be broken, not even with endless time. The **one-time pad** combines every byte of the message with one byte of the key, with **XOR**. XOR compares two bits: equal gives 0, different gives 1. Doing it twice with the same key gives the original back.

| | |
|---|---|
| Message `A` | 0100 0001 |
| Key | 1011 0110 |
| XOR | 1111 0111 |
| XOR with the key again | 0100 0001, the `A` |

It is perfect if the key is truly random, as long as the message, secret, and never used again. Then every message of this length is equally possible, and each one has a key that leads to it. An attacker who tries all keys finds all messages, and does not know which one is right. You will see that with your own eyes.

And that is also why nobody uses it every day: you would need to bring a key as long as all your messages to the other side, in secret.

## Kerckhoffs' principle
In 1883, Auguste Kerckhoffs wrote rules for military ciphers. The most famous one says: the system must stay safe even if the enemy knows everything about it, except the key.

So a secret method is not a good sign. Real ciphers are public, and hundreds of experts have tried to break them. Be careful with anybody who says "our own encryption, and we do not tell how it works".

## Walkthrough
1. Cipher Wheel, open friendly.txt, turn to 7
2. Open unknown.txt, Show all 25: shift 18, ask Marcus
3. `tr 'A-Za-z' 'D-ZA-Cd-za-c' < menu.txt > menu.enc`
4. `grep -o '[a-z]' intercepted.txt | sort | uniq -c | sort -rn | head`: m
5. Tab Substitution: m = e, e = t, x = h, then guess words
6. The ship is the Sea Lantern
7. Tab Vigenère: Encrypt, `berth twelve`, key `lantern`
8. Open diary.txt, Decrypt: the bars jump up at 5
9. Press Fit for each of the five letters: tides
10. Tab Rod, strip.txt, 5 letters around: at midnight
11. Galley: From Hex, then XOR with the key of pad-a.hex
12. The same with pad-b.hex

## Further reading
- [Letter frequency](https://en.wikipedia.org/wiki/Letter_frequency)
- [Kerckhoffs's principle](https://en.wikipedia.org/wiki/Kerckhoffs%27s_principle)
- [One-time pad](https://en.wikipedia.org/wiki/One-time_pad)
