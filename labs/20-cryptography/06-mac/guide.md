# Why a hash is not enough
## sums > A hash is not enough
Marcus trusts the checksums. Look at them yourself. Everything fits. That proves only one thing: the list belongs to these files. It does not prove that nobody touched **both**.
? You know this command from lab 4. The list has only names, so go into the folder first.
? `cd orders`, then `sha256sum -c SHA256SUMS`.
? All three say OK. Go back with `cd ..`.
! cd orders
! sha256sum -c SHA256SUMS
! cd ..
~ cmd /^sha256sum -c orders\//: The names in the list have no folder. First `cd orders`.
~ prog sha256sum
## attack > With a key
Now sit in the attacker's chair. You can read the message, change it, and calculate every hash in the world. The one thing that you do not have is the key.
? Open the Hash Viewer, tab **With a key**. The lower text box is the message on its way.
? Change something in it, for example another company or another number.
? As soon as the text is different, the green box shows why the HMAC protects and the plain hash does not.
~ if hash.tab == mac && !hash.mac: Change the text in the lower box, not the message at the top.
~ if app(avalanche) && hash.tab != mac: Choose the tab **With a key**.
# Tags for the orders
## tag > HMAC in the terminal
**HMAC** mixes the key into the hash. The result is called a tag. Only somebody with the key can calculate it, and only somebody with the key can check it.
? The command is `openssl dgst -sha256`, with an option for the key.
? The option is `-hmac`. `"$(cat orders/key.txt)"` puts the content of the key file there.
? `openssl dgst -sha256 -hmac "$(cat orders/key.txt)" orders/order-1.txt` prints a tag that starts with **f392ee88**.
! openssl dgst -sha256 -hmac "$(cat orders/key.txt)" orders/order-1.txt
~ cmd /-hmac orders\/key\.txt/: Now the name of the file is the key. You need its content: `"$(cat orders/key.txt)"`.
~ cmd /^sha256sum orders/: That is the plain hash. It has no key in it. Use `openssl dgst -sha256 -hmac`.
~ prog openssl
## forged > HMAC in the terminal
Lena kept the tags from the day when the orders were written. The attacker could not make new ones. So now you see what the checksums did not tell you.
? Calculate the tag for each order, and look for it in `orders/tags.txt`.
? You can give several files at once: `openssl dgst -sha256 -hmac "$(cat orders/key.txt)" orders/order-?.txt`.
? The tag of **order-3.txt** is not in the list. The container should have gone to somebody else.
! cat orders/tags.txt; openssl dgst -sha256 -hmac "$(cat orders/key.txt)" orders/order-1.txt orders/order-2.txt orders/order-3.txt
~ ans order-4.txt: That one is new and has no tag yet. Compare the first three.
## newtag > HMAC in the terminal
Order 4 is waiting. Give it a tag, so that nobody can change it on the way to the crane. In real life, the program does this for every message.
? The same command as before, for `order-4.txt`. Then save the output.
? `> orders/order-4.tag` at the end writes it into the file.
? `openssl dgst -sha256 -hmac "$(cat orders/key.txt)" orders/order-4.txt > orders/order-4.tag`
! openssl dgst -sha256 -hmac "$(cat orders/key.txt)" orders/order-4.txt > orders/order-4.tag
~ if exists(/home/learner/mac/orders/order-4.tag): The file is there, but the tag is wrong. Is the key the content of `orders/key.txt`, and the message `order-4.txt`?
# Messages from the internet
## hook > Webhooks
The address of a **webhook** is public. Anybody can send "invoice paid" to it. The payment service and Harbourline share a secret, and each real message has a tag. Without this check, everybody could pay with a lie.
? The headers are in `hook/headers.txt`, the secret is in `hook/secret.txt`.
? Calculate the HMAC of all three bodies: `openssl dgst -sha256 -hmac "$(cat hook/secret.txt)" hook/*.json`.
? Only the tag of **b.json** is the same as in its header.
! cat hook/headers.txt; openssl dgst -sha256 -hmac "$(cat hook/secret.txt)" hook/a.json hook/b.json hook/c.json
~ ans a.json: Compare the tags again. Somebody changed the amount in this one.
~ ans c.json: Compare the tags again. Somebody changed something in this one.
## replay > The same message again
The tag check says OK in each line, and it is right. Every message was really written by the payment service. But one of them was recorded and sent again. That is a **replay attack**, and no tag can see it.
? Every event has its own number, and should come only once.
? Take the second column, sort it, and show what comes twice.
? `cut -d' ' -f2 hook/requests.log | sort | uniq -d` shows **evt_7703**.
! cut -d' ' -f2 hook/requests.log | sort | uniq -d
~ ans evt_7707: That one comes once. Which number comes twice?
## jwt > Login tokens
In lab 1, you read such a token. Now you check it, as the server has to do. The third part must be the HMAC of the first two parts. If somebody changed the content, it does not fit.
? The long command is in the lesson, under "Login tokens". Use it for both files.
? Read the third part with `cut -d. -f3 tokens/token-a.txt`, and compare it with your result.
? For token-a.txt they are equal. For **token-b.txt** they are not.
! for f in a b; do printf %s "$(cut -d. -f1,2 tokens/token-$f.txt)" | openssl dgst -sha256 -hmac "$(cat tokens/jwt.key)" -binary | base64 | tr '+/' '-_' | tr -d '='; echo; cut -d. -f3 tokens/token-$f.txt; done
~ ans token-a.txt: Calculate again. For this one, your result and the third part are equal.
~ cmd /hmac tokens\/jwt\.key/: That uses the name of the file as the key. Write `"$(cat tokens/jwt.key)"`.
## role > Login tokens
Reading works without a key, as you know. So you can see what the forger had in mind. A server that only reads the token and forgets to check the signature would believe it.
? The content is the second part.
? `cut -d. -f2 tokens/token-b.txt | base64 -d`
? tom wants to be **admin**.
! cut -d. -f2 tokens/token-b.txt | base64 -d
~ ans guest: Perhaps that is what he really was. What does the token say?
~ ans planner: That is the token of zoe. Look at `token-b.txt`.
# A good key
## weak > The key
HMAC is only as strong as its key. Whoever sees one message with its tag can try keys at home, and nobody notices. A word is found as fast as a password. Do it with the ten words that the last admin liked.
? A loop takes one word after the other: `for k in $(cat gate/words.txt); do ...; done`.
? In the loop, calculate the HMAC with `$k`, and let `grep -q $(cat gate/tag.txt)` compare. If it fits, print `$k`.
? `for k in $(cat gate/words.txt); do openssl dgst -sha256 -hmac $k gate/message.txt | grep -q $(cat gate/tag.txt) && echo $k; done` prints **compass**.
! for k in $(cat gate/words.txt); do openssl dgst -sha256 -hmac $k gate/message.txt | grep -q $(cat gate/tag.txt) && echo $k; done
~ cmd /-hmac k /: `k` alone is the letter k. Write `$k`, so that the shell puts in the word.
~ cmd /-hmac \$\(?cat \S*words\.txt/: This uses the whole list as one key. A loop takes the words one after the other: `for k in $(cat gate/words.txt); do`.
## key > The key
A key does not have to be remembered, so it does not have to be a word. Take 32 random bytes. And keep other users out of the file. You know both steps from earlier labs.
? `openssl rand` makes the key, `chmod` protects it.
? `openssl rand -hex 32 > gate/new.key`
? Then `chmod 600 gate/new.key`.
! openssl rand -hex 32 > gate/new.key
! chmod 600 gate/new.key
~ if has(/home/learner/mac/gate/new.key, /^[0-9a-f]{64}/) && !mode(/home/learner/mac/gate/new.key, 600): The key is good. Now keep the others out: `chmod 600 gate/new.key`.
~ if has(/home/learner/mac/gate/new.key, /^[0-9a-f]{32}\n?$/): That is 16 bytes. Take 32.
## use > The key
Change the lock. With the new key, all old tags are worthless, and the word from the list opens nothing any more. This is called **key rotation**. In real systems it is planned, so that it does not hurt when it is urgent.
? The same command as always, with the new key file.
? The key is `"$(cat gate/new.key)"`, the message is `gate/message.txt`.
? `openssl dgst -sha256 -hmac "$(cat gate/new.key)" gate/message.txt > gate/new.tag`
! openssl dgst -sha256 -hmac "$(cat gate/new.key)" gate/message.txt > gate/new.tag
~ if exists(/home/learner/mac/gate/new.tag): The tag does not fit the new key. If you made the key again, make the tag again too.
