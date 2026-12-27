# Patterns
## see > ECB: every block alone
Every block of this picture was encrypted with real AES and a random key. No mistake in the cipher. And still, everybody can see what it shows. Encryption can be strong and useless at the same time.
? Look at the picture in the middle.
? It has the same shape as the one on the left, only in wild colours.
? You see a **ship**.
~ ans penguin: That is the famous example from the textbooks. What is it here?
~ ans noise: Look at the picture in the middle once more, a little from the side.
## cbc > CBC: a chain
In **CBC**, each block depends on all blocks before it. The first one depends on the **IV**, a random start value. Press "New IV" a few times: the same picture, the same key, and always another result.
? The modes are the buttons at the top.
? Press **CBC**. The ship disappears in the noise.
? Then press **New IV**.
~ if modes.cbc && !modes.newiv: Now make a new IV with the button at the top.
## equal > CBC: a chain
The viewer counts the blocks that look like an earlier one. In ECB, most of them do. That is exactly what your eye saw. Good encryption leaves nothing to count.
? The number stands under the pictures, next to "Blocks".
? Make sure that CBC is chosen.
? There are **0** equal blocks.
~ ans 4800: That is the number of all blocks. How many of them are equal to an earlier one?
## count > ECB: every block alone
The same in a file, without any picture. You do not have the key. But you can count, as with the letters in lab 2. One block comes again and again, so somebody who knows a little about the company can guess what it means.
? Print one block on each line: `xxd -p -c16 list.ecb`.
? Then count the lines, as always: `sort | uniq -c | sort -rn`.
? The most common block comes **31** times. It is probably "CONTAINER EMPTY".
! xxd -p -c16 list.ecb | sort | uniq -c | sort -rn | head -4
~ ans 40: That is the number of all blocks. How often does the most common one come?
~ ans 6: That is the second one. Look at the first line.
## fix > CBC: a chain
Now do better. Take the same list in CBC mode, and look for patterns again. This is a good test that you can do with every tool that promises encryption.
? The command from the last lab, with `-aes-128-cbc`. Any password.
? `openssl enc -aes-128-cbc -pbkdf2 -in list.txt -out list.cbc`
? Then `xxd -p -c16 list.cbc | sort | uniq -c | sort -rn | head`. Every block comes once.
! openssl enc -aes-128-cbc -pbkdf2 -in list.txt -out list.cbc
! xxd -p -c16 list.cbc | sort | uniq -c | sort -rn | head -4
~ if made(/home/learner/modes/list.cbc, cipher, aes-128-cbc): Encrypted. Now count the blocks: `xxd -p -c16 list.cbc | sort | uniq -c | sort -rn | head`.
~ if made(/home/learner/modes/list.cbc) && !made(/home/learner/modes/list.cbc, cipher, aes-128-cbc): That was another method. Take `-aes-128-cbc`.
## iv > CBC: a chain
The program that made these reports always uses the same IV. So two reports that begin with the same words also begin with the same encrypted blocks. The observer reads nothing, but learns something.
? Print both files, one block on each line, and compare from the top.
? `xxd -p -c16 report-1.cbc | head -4`, and the same for report-2.cbc.
? The first **2** blocks are equal. So the first 32 letters are the same in both reports.
! xxd -p -c16 report-1.cbc | head -4; echo; xxd -p -c16 report-2.cbc | head -4
~ ans 32: That is the number of bytes. One block has 16.
# An attacker on the way
## flipcbc > Encryption does not stop changes
Until now, the attacker only looked. Now they change something on the way. They do not have the key. Click anywhere in the encrypted picture: that changes one single bit. Look closely at the decrypted picture.
? Choose CBC, and click in the middle of the encrypted picture.
? A small line of four dots is broken in the decrypted picture. That is one block.
? A click into the picture is enough. The numbers below say how many bytes are wrong.
~ if modes.flip.ecb && modes.mode == ecb: That was ECB. Choose CBC and click again.
## flipctr > CTR: a stream
CBC at least left some rubbish behind. In **CTR**, the damage is exactly as small as the change. For a payment, this is not good news. It means that an attacker can aim.
? Press **CTR**, and click once into the encrypted picture.
? Read "Wrong bytes after decryption".
? Only **1** byte is wrong: the one that you changed.
~ ans 0: Did you click into the encrypted picture? One bit must be changed.
~ ans 17: That was CBC. Choose CTR and click once.
## pay > Encryption does not stop changes
Now aim. You know what the message looks like, but you do not have the key. The digit 0 is the byte 30, and 9 is 39. The difference is 09. Combine the encrypted byte with 09 by XOR, and the bank reads a 9. The lesson has the three lines that you need.
? Read byte 4: `b=$(xxd -s 4 -l 1 -p payment.ctr)`. Calculate the new one: `n=$(printf %02x $((0x$b ^ 0x09)))`.
? Write it back to the same place: `printf "\x$n" | dd of=payment.ctr bs=1 seek=4 conv=notrunc`.
? Type the three lines one after the other. Then `./bank.sh` reads PAY 9100 EUR TO TIDEWATER TOOLS.
! b=$(xxd -s 4 -l 1 -p payment.ctr)
! n=$(printf %02x $((0x$b ^ 0x09)))
! printf "\x$n" | dd of=payment.ctr bs=1 seek=4 conv=notrunc
! ./bank.sh
~ if size(/home/learner/modes/payment.ctr, 5): `dd` cut the file off. Without `conv=notrunc`, everything after your byte is lost. Press Reset at the top to get the file back.
~ if openLike(/home/learner/modes/payment.ctr aes-128-ctr 8f1d6c40a2b97e530c4e21d7fa3b6895 0f1e2d3c4b5a69788796a5b4c3d2e1f0, /^PAY 0100/) && tried(/dd .*payment/): The bank still reads 0100. If you did the step twice, the second XOR took the first one back.
~ if openLike(/home/learner/modes/payment.ctr aes-128-ctr 8f1d6c40a2b97e530c4e21d7fa3b6895 0f1e2d3c4b5a69788796a5b4c3d2e1f0, /^PAY(?! )|^PAY \D/): Another place was changed. Count from 0: P is 0, A is 1, Y is 2, the space is 3.
# Notice the change
## gcm > GCM: secrecy and a check
**GCM** calculates a tag over the whole encrypted message. You can still change a bit. But you cannot calculate the new tag without the key. The receiver notices, and shows nothing at all.
? Press **GCM**, and click into the encrypted picture.
? The right side is empty now, and says why.
? One click is enough. Compare it with what happened in CTR.
~ if modes.mode == gcm && !modes.flip.gcm: GCM is chosen. Now click into the encrypted picture.
## gpg > In the terminal
`openssl enc` cannot do this. For files, take a tool that encrypts and checks in one step. `gpg` does it without being asked. `-c` means: with a passphrase, no key pair needed.
? The command is short: the program, the option, the file.
? `gpg -c contract.txt`. It asks for a passphrase twice.
? The result is `contract.txt.gpg`. Remember the passphrase for the next task.
! gpg -c contract.txt
~ prog gpg
## broken > In the terminal
Play the attacker once more, and damage the file. A tool with a good check does not shrug. It says loudly that somebody touched the message.
? `printf X | dd of=contract.txt.gpg bs=1 seek=60 conv=notrunc` writes one X into the middle.
? Then open it: `gpg -d contract.txt.gpg`, with the right passphrase.
? gpg says: encrypted message has been manipulated.
! printf X | dd of=contract.txt.gpg bs=1 seek=60 conv=notrunc
! gpg -d contract.txt.gpg
~ if gpg.fail == key: That was a wrong passphrase. Use the one from the last task.
~ cmd /^dd .*contract(?!.*notrunc)|\| *dd .*contract(?!.*notrunc)/: Add `conv=notrunc`, or `dd` cuts the file off.
## conf > GCM: secrecy and a check
Now the answer for Priya. ShipSync did use AES, as the maker said. Only the mode was wrong, and one line repairs it. Every connected system must get the same setting, and old data must be encrypted again.
? Open the settings: `nano shipsync.conf`. Which word in the line `cipher` is the problem?
? A mode with a tag is needed. The table in the lesson shows two good ones.
? Change the line to `cipher = aes-256-gcm`.
! sed -i 's/aes-128-ecb/aes-256-gcm/' shipsync.conf
~ if has(/home/learner/modes/shipsync.conf, /cipher *= *aes-\d+-(cbc|ctr)/): This hides the patterns, but does not notice changes. You have just changed a payment in CTR yourself.
