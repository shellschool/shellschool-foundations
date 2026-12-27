# Block modes, or the ship you can still see

Encrypt a picture and still see the ship, change a payment without knowing the key, and choose a mode that prevents both.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/20-cryptography/08-modes) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Patterns

### 1. The Mode Viewer encrypts a picture with AES, in the mode ECB. What can you still see in the encrypted one?

Every block of this picture was encrypted with real AES and a random key. No mistake in the cipher. And still, everybody can see what it shows. Encryption can be strong and useless at the same time.

- Look at the picture in the middle.
- It has the same shape as the one on the left, only in wild colours.

**Answer:** `ship`

### 2. Change the mode to CBC, and make a new IV. The key stays the same

In **CBC**, each block depends on all blocks before it. The first one depends on the **IV**, a random start value. Press "New IV" a few times: the same picture, the same key, and always another result.

- Then press **New IV**.

### 3. How many blocks are now equal to an earlier one?

The viewer counts the blocks that look like an earlier one. In ECB, most of them do. That is exactly what your eye saw. Good encryption leaves nothing to count.

- The number stands under the pictures, next to "Blocks".
- Make sure that CBC is chosen.

**Answer:** `0`

### 4. `list.ecb` is a file in ECB mode. Without the key: how often does its most common block come?

The same in a file, without any picture. You do not have the key. But you can count, as with the letters in lab 2. One block comes again and again, so somebody who knows a little about the company can guess what it means.

- Print one block on each line: `xxd -p -c16 list.ecb`.
- Then count the lines, as always: `sort | uniq -c | sort -rn`.

**Answer:** `31`

### 5. Encrypt `list.txt` yourself with `-aes-128-cbc` as `list.cbc`, and count its blocks in the same way

Now do better. Take the same list in CBC mode, and look for patterns again. This is a good test that you can do with every tool that promises encryption.

```
openssl enc -aes-128-cbc -pbkdf2 -in list.txt -out list.cbc
xxd -p -c16 list.cbc | sort | uniq -c | sort -rn | head -4
```

### 6. `report-1.cbc` and `report-2.cbc` were made with the same key **and the same IV**. How many of their first blocks are equal?

The program that made these reports always uses the same IV. So two reports that begin with the same words also begin with the same encrypted blocks. The observer reads nothing, but learns something.

- Print both files, one block on each line, and compare from the top.
- `xxd -p -c16 report-1.cbc | head -4`, and the same for report-2.cbc.

**Answer:** `2`

## An attacker on the way

### 7. Mode Viewer, CBC: click into the encrypted picture, as an attacker on the way would do. Look at the decrypted one

Until now, the attacker only looked. Now they change something on the way. They do not have the key. Click anywhere in the encrypted picture: that changes one single bit. Look closely at the decrypted picture.

- A click into the picture is enough.
- The numbers below say how many bytes are wrong.

### 8. Do the same in CTR. How many bytes are wrong after decryption?

CBC at least left some rubbish behind. In **CTR**, the damage is exactly as small as the change. For a payment, this is not good news. It means that an attacker can aim.

- Press **CTR**, and click once into the encrypted picture.
- Read "Wrong bytes after decryption".

**Answer:** `1`

### 9. `payment.ctr` says PAY 0100 EUR. Make it 9100, without the key. `./bank.sh` shows what the bank reads

Now aim. You know what the message looks like, but you do not have the key. The digit 0 is the byte 30, and 9 is 39. The difference is 09. Combine the encrypted byte with 09 by XOR, and the bank reads a 9. The lesson has the three lines that you need.

```
b=$(xxd -s 4 -l 1 -p payment.ctr)
n=$(printf %02x $((0x$b ^ 0x09)))
printf "\x$n" | dd of=payment.ctr bs=1 seek=4 conv=notrunc
./bank.sh
```

## Notice the change

### 10. Try the same attack in the Mode Viewer against GCM

**GCM** calculates a tag over the whole encrypted message. You can still change a bit. But you cannot calculate the new tag without the key. The receiver notices, and shows nothing at all.

- One click is enough.
- Compare it with what happened in CTR.

### 11. Lock `contract.txt` with `gpg -c`. gpg adds a check against changes by itself

`openssl enc` cannot do this. For files, take a tool that encrypts and checks in one step. `gpg` does it without being asked. `-c` means: with a passphrase, no key pair needed.

```
gpg -c contract.txt
```

### 12. Change one byte near the end of `contract.txt.gpg`, and try to open it

Play the attacker once more, and damage the file. A tool with a good check does not shrug. It says loudly that somebody touched the message.

```
printf X | dd of=contract.txt.gpg bs=1 seek=165 conv=notrunc
gpg -d contract.txt.gpg
```

### 13. Repair `shipsync.conf`: choose a mode that hides patterns **and** notices changes

Now the answer for Paige. ShipSync did use AES, as the maker said. Only the mode was wrong, and one line repairs it. Every connected system must get the same setting, and old data must be encrypted again.

```
sed -i 's/aes-128-ecb/aes-256-gcm/' shipsync.conf
```
