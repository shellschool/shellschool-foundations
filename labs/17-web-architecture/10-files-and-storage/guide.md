# Two disks
## dice > Three kinds of files
Nora is right, it is like playing dice. You can repeat it with a small loop. The number of a paper is the same each time, only the answer changes.
? Sign in first: `curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login`
? `for i in 1 2 3 4; do curl -s -o /dev/null -w '%{http_code}\n' -b jar.txt https://moorings.harbourline.lab/documents/1; done`
? You need to see 200 and 404.
! curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login
! for i in 1 2 3 4 5 6; do curl -s -o /dev/null -w '%{http_code}\n' -b jar.txt https://moorings.harbourline.lab/documents/1; done
~ if rawLike(/ \/documents\/1 [\s\S]*=>\nHTTP\/\S+ 302/): 302 means that you are not signed in. Send the cookie with `-b jar.txt`.
~ prog curl
## disk > Three kinds of files
The two copies of Moorings share the database, but not the disk. In this lab they run on one computer with two folders. In a real company they would run on two computers, and you would search much longer.
? `ls /srv/moorings/files-1 /srv/moorings/files-2`
? One of the two is empty.
? Everything lies in **files-1**, the folder of the first copy.
~ prog ls
# One place for all
## list > Object storage
The company has an object storage already. It is a service of its own, on another server. Programs speak to it over HTTP, and for people there is a command.
? `barrel ls`
? Each line is one bucket.
? There are **3**: papers, web-assets and old-exports.
~ cmd /^ls\b/: That lists the files on this computer. The command for the storage is `barrel ls`.
## move > Object storage
Bring the two old papers to the new place. The names must stay the same, because the database knows them. Your user may not read this folder by himself, and `sudo` does not know your key for the storage.
? Get a copy that belongs to you: `sudo cp /srv/moorings/files-1/* ~/` and `sudo chown learner ~/000*`
? Then `barrel cp 0001-packing-list.txt barrel://papers/`, and the same for the other one.
! sudo cp /srv/moorings/files-1/* ~/
! sudo chown learner ~/0001-packing-list.txt ~/0002-tea-certificate.txt
! barrel cp ~/0001-packing-list.txt barrel://papers/
! barrel cp ~/0002-tea-certificate.txt barrel://papers/
~ cmd /^sudo barrel/: With `sudo` you are root, and root has no key in `/root/.barrel/config`. Copy the files to your own folder first.
~ if inbarrel(papers/0001-packing-list.txt): One is there. Now the other one: `0002-tea-certificate.txt`.
~ prog barrel
## place > Object storage
The files are there, but Moorings still looks on the disk. For each paper, the database knows the place. Two rows have to change. `replace` exchanges a part of a text.
? Look first: `psql harbour -c "SELECT id, name, place FROM documents"`
? `psql harbour -c "UPDATE documents SET place = replace(place, 'disk:', 'barrel:')"`
! psql harbour -c "UPDATE documents SET place = replace(place, 'disk:', 'barrel:')"
~ if sql(SELECT count(*) = 1 FROM documents WHERE place LIKE 'barrel:%'): One row is done. The other one, too.
~ if sql(SELECT count(*) > 0 FROM documents WHERE place LIKE '%barrel:disk%' OR place = 'barrel:'): The place must look like `barrel:0001-packing-list.txt`. Set it again.
~ prog psql
## switch > Object storage
The old papers are safe. New ones would still go to the disk of one of the copies. Change this setting, too. The address and the key of the storage are in the file already.
? The setting is `FILES`.
? `sudo sed -i 's/^FILES=.*/FILES=barrel/' /etc/moorings/moorings.env`, then `sudo systemctl restart moorings-1 moorings-2`
! sudo sed -i 's/^FILES=.*/FILES=barrel/' /etc/moorings/moorings.env
! sudo systemctl restart moorings-1 moorings-2
~ if has(/etc/moorings/moorings.env, /^FILES=barrel/m): The file is right. Restart **both** copies.
~ prog systemctl
## upload > Object storage
Repeat what Nora did: hand in a paper, then ask for it several times. It must not matter any more which copy answers.
? `echo 'Packing list, second page' > page2.txt`, then `curl -i -b jar.txt -F file=@page2.txt https://moorings.harbourline.lab/documents`
? The answer names its number, probably 3. Ask for `/documents/3` four times.
! echo 'Packing list, second page' > page2.txt
! curl -i -b jar.txt -F file=@page2.txt https://moorings.harbourline.lab/documents
! for i in 1 2 3 4; do curl -s -b jar.txt https://moorings.harbourline.lab/documents/3; done
~ if sinceRawLike(switch, /^POST \/documents [\s\S]*=>\nHTTP\/\S+ 201/): The paper is in. Now fetch it several times, until both copies have answered.
~ if sinceRawLike(switch, /^POST \/documents [\s\S]*=>\nHTTP\/\S+ 303/): You are not signed in. Send the cookie with `-b jar.txt`.
~ prog curl
# Who gets in?
## closed > Who may read it?
The storage has an address that everybody in the network can reach. So you ask the question of every tester: what do I get without a key?
? `curl https://barrel.harbourline.lab/papers/0001-packing-list.txt`
? The answer is XML. The word stands between `<Code>` and `</Code>`.
? The code is **AccessDenied**.
~ ans 403: That is the status. The XML has a word for it.
## link > A link with an end
The captain is waiting at the ship. He gets a link for this one file, and in ten minutes it is worthless. You need no account for him, and no public bucket.
? The command is `barrel presign`, with `--expires-in` in seconds.
? `barrel presign barrel://papers/0001-packing-list.txt --expires-in 600`, then `curl 'THE LINK'`, in single quotes.
? In one line: `curl "$(barrel presign barrel://papers/0001-packing-list.txt --expires-in 600)"`
! barrel presign barrel://papers/0001-packing-list.txt --expires-in 600
! curl "$(barrel presign barrel://papers/0001-packing-list.txt --expires-in 600)"
~ cmd /^curl https:\/\/barrel[^'"]*&/: Without quotes the shell cuts the link at the first `&`. Put it into single quotes.
~ cmd /presign .*--expires-in 10\b/: The number counts seconds. Ten minutes are 600.
~ prog barrel
## bend > A link with an end
Test the link like a curious captain. The name of the file stands in it, readable for everybody. What if he writes another name?
? Take the link, replace `0001-packing-list.txt` by `0002-tea-certificate.txt`, and ask again.
? `curl "$(barrel presign barrel://papers/0001-packing-list.txt | sed 's/0001-packing-list/0002-tea-certificate/')"`
? The code is **SignatureDoesNotMatch**. The signature was made for the other name.
~ ans AccessDenied: Is the rest of the link complete, up to the end of the signature? It needs quotes.
## late > A link with an end
The second promise of the link was its end. Do not wait ten minutes for the test. Make one with a very short life.
? `barrel presign barrel://papers/0001-packing-list.txt --expires-in 1`
? `L=$(barrel presign barrel://papers/0001-packing-list.txt --expires-in 1); sleep 3; curl "$L"`
? The message is **Request has expired**.
~ ans AccessDenied: That is the code. What stands between `<Message>` and `</Message>`?
# The open door
## open > How buckets become public
There was a third bucket. Its name sounds old, and old things are often forgotten. Look at it without a key, like somebody who has guessed the name.
? `curl https://barrel.harbourline.lab/old-exports/`
? You get a list of names. One of them is a table with customers.
? It is **2025/customers-march.csv**, with addresses and credit limits. Everybody could read it.
~ ans 2025/readme.txt: This one says that all of it should have been deleted long ago. Which file contains customers?
## close > How buckets become public
Close it first, then think about the rest. In a real company the next steps would be: look into the log, who has read it, tell the person who is responsible for data protection, and delete what nobody needs.
? The command is `barrel policy`, with `set`, the bucket and the policy.
? `barrel policy set old-exports private`, then ask with `curl` again.
! barrel policy set old-exports private
! curl https://barrel.harbourline.lab/old-exports/
~ if barrelis(old-exports == public-read): Now the list is hidden, but whoever knows a name can still read the file. Use `private`.
~ if barrelis(old-exports == private): Closed. Now prove it: ask again without a key.
~ prog barrel
