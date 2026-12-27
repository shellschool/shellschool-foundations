# Files and object storage

Customers hand in papers, and half of the time the papers are gone again. Move them from the disks of the servers into an object storage, give out links that end by themselves, and close a bucket that the whole world can read.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/17-web-architecture/10-files-and-storage) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Two disks

### 1. Sign in as `nora` with `curl`, and ask for her paper `/documents/1` four times. Sometimes it is there, sometimes not

Nora is right, it is like playing dice. You can repeat it with a small loop. The number of a paper is the same each time, only the answer changes.

```
curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login
for i in 1 2 3 4 5 6; do curl -s -o /dev/null -w '%{http_code}\n' -b jar.txt https://moorings.harbourline.lab/documents/1; done
```

### 2. Look into the two folders below `/srv/moorings`. In which of them do the papers lie?

The two copies of Moorings share the database, but not the disk. In this lab they run on one computer with two folders. In a real company they would run on two computers, and you would search much longer.

- `ls /srv/moorings/files-1 /srv/moorings/files-2`
- One of the two is empty.

**Answer:** `files-1`

## One place for all

### 3. Meet the object storage. The command `barrel ls` lists the **buckets**. How many are there?

The company has an object storage already. It is a service of its own, on another server. Programs speak to it over HTTP, and for people there is a command.

- `barrel ls`
- Each line is one bucket.

**Answer:** `3`

### 4. Copy both papers into the bucket `papers`, with the same names

Bring the two old papers to the new place. The names must stay the same, because the database knows them. Your user may not read this folder by himself, and `sudo` does not know your key for the storage.

```
sudo cp /srv/moorings/files-1/* ~/
sudo chown learner ~/0001-packing-list.txt ~/0002-tea-certificate.txt
barrel cp ~/0001-packing-list.txt barrel://papers/
barrel cp ~/0002-tea-certificate.txt barrel://papers/
```

### 5. The database remembers where each paper lies, in `documents`, column `place`: `disk:0001-packing-list.txt`. Change `disk:` to `barrel:` in both rows

The files are there, but Moorings still looks on the disk. For each paper, the database knows the place. Two rows have to change. `replace` exchanges a part of a text.

```
psql harbour -c "UPDATE documents SET place = replace(place, 'disk:', 'barrel:')"
```

### 6. Let Moorings store new papers there, too: `FILES=barrel`, and restart both copies

The old papers are safe. New ones would still go to the disk of one of the copies. Change this setting, too. The address and the key of the storage are in the file already.

```
sudo sed -i 's/^FILES=.*/FILES=barrel/' /etc/moorings/moorings.env
sudo systemctl restart moorings-1 moorings-2
```

### 7. Hand in a new paper as Nora, and get it back **from both copies** of Moorings

Repeat what Nora did: hand in a paper, then ask for it several times. It must not matter any more which copy answers.

```
echo 'Packing list, second page' > page2.txt
curl -i -b jar.txt -F file=@page2.txt https://moorings.harbourline.lab/documents
for i in 1 2 3 4; do curl -s -b jar.txt https://moorings.harbourline.lab/documents/3; done
```

## Who gets in?

### 8. Is it safe there? Ask the storage directly, like a stranger: `https://barrel.harbourline.lab/papers/0001-packing-list.txt`. Which `Code` has the error?

The storage has an address that everybody in the network can reach. So you ask the question of every tester: what do I get without a key?

- `curl https://barrel.harbourline.lab/papers/0001-packing-list.txt`
- The answer is XML. The word stands between `<Code>` and `</Code>`.

**Answer:** `AccessDenied`

### 9. The captain needs the packing list, and he has no account. Make a link that works for **10 minutes**, and open it without any key

The captain is waiting at the ship. He gets a link for this one file, and in ten minutes it is worthless. You need no account for him, and no public bucket.

```
barrel presign barrel://papers/0001-packing-list.txt --expires-in 600
curl "$(barrel presign barrel://papers/0001-packing-list.txt --expires-in 600)"
```

### 10. Could he use his link for the paper of Northwind Tea, too? Change the name in the link to `0002-tea-certificate.txt`. Which `Code` do you get?

Test the link like a curious captain. The name of the file stands in it, readable for everybody. What if he writes another name?

- Take the link, replace `0001-packing-list.txt` by `0002-tea-certificate.txt`, and ask again.
- `curl "$(barrel presign barrel://papers/0001-packing-list.txt | sed 's/0001-packing-list/0002-tea-certificate/')"`

**Answer:** `SignatureDoesNotMatch`

### 11. Make a link that lives for one second, wait, then try it. What does the `Message` say?

The second promise of the link was its end. Do not wait ten minutes for the test. Make one with a very short life.

- `barrel presign barrel://papers/0001-packing-list.txt --expires-in 1`
- `L=$(barrel presign barrel://papers/0001-packing-list.txt --expires-in 1); sleep 3; curl "$L"`

**Answer:** `Request has expired`

## The open door

### 12. Now look at the storage like an attacker. One bucket shows its list to everybody: open `https://barrel.harbourline.lab/old-exports/` without a key. Which file contains customers?

There was a third bucket. Its name sounds old, and old things are often forgotten. Look at it without a key, like somebody who has guessed the name.

- `curl https://barrel.harbourline.lab/old-exports/`
- You get a list of names. One of them is a table with customers.

**Answer:** `2025/customers-march.csv`

### 13. Close the bucket `old-exports` for strangers, and prove it

Close it first, then think about the rest. In a real company the next steps would be: look into the log, who has read it, tell the person who is responsible for data protection, and delete what nobody needs.

```
barrel policy set old-exports private
curl https://barrel.harbourline.lab/old-exports/
```
