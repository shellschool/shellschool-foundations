# A thing and its app: the TideTag

A small box on a container sends its position, and an app shows it on a map. Now a part of your system hangs on a lorry in another country, and another one lives in the pocket of a customer. What changes?

[Open the lab](https://shellschool.net/tracks/foundations/#/m/29-threat-modelling/08-tag-and-app) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## In whose hands?

### 1. The tag hangs on a container, for weeks, far away. Draw a boundary `On the container` around it

All parts of the drawing are right, but it looks as if everything stood in one room. Begin with the part that is farthest away. It has no guard, no door and no camera, and everybody who walks by can put it into his pocket.

- Choose `Tag`, and in the field `Inside the boundary` choose the new one.

### 2. The app and its storage live in a telephone that belongs to somebody else. Draw the boundary `Phone of the customer`

Many teams draw the app beside the server, because the same people have written both. But it runs on a telephone that belongs to the customer. He can read its files, change it, lose it and sell it.

- Bring `App` and `Phone storage` inside.
- The customer himself stays outside.

### 3. The service and the positions are run by Norlight. Draw the boundary `Cloud of Norlight`

"In the cloud" means: on the computers of somebody else. Norlight promises a lot in its offer. For the drawing, it only matters who decides there, and that is not Harbourline.

- Bring `Service` and `Positions` inside.

## The tag

### 4. We have opened two of our own test tags. Compare the texts from their memory. Which secret value is the same in both?

You have taken two of your own tags apart, and that is allowed. A program is full of readable texts, and among them are things that nobody should read. One tag tells you little. Two tags together tell you how the factory works.

- `cat strings-0417.txt`, and then the other one.
- `diff strings-0417.txt strings-0988.txt` shows what is different. What is the same?

**Answer:** `9f3c71aa04be55d2`

### 5. What can somebody do with this key? File the note that fits to it

A key proves who is speaking. If everybody has the same one, it proves nothing. For the service, all 5,000 tags look alike, and so does a laptop that knows the key. Think about what is imitated here.

- Element `Tag`, type `Spoofing`.

### 6. The same files show how the tag gets its updates. What does it check before it writes the new program?

The memory also tells how the tag gets a new program, step by step. Read the lines that begin with `update`. In one of them the tag says that something is in order. What exactly has it checked?

- `grep update strings-0417.txt`
- Between downloading and `writing` stands what it has checked.

**Answer:** `size`

### 7. File the note about the update

The way is `http`, without the s, and the check is the size. So everybody on the way can hand over a file of the right size. After that, the tag does what he wants, and still looks like a tag of ours.

- Element `Update server > Tag`, type `Tampering`.

## The app and the people

### 8. Now the app. Which setting in `AndroidManifest.xml` puts the files of the app into the backup of the telephone?

Every Android app brings a file along that tells the system what it is and what it wants. For a threat model, it is a quick look through the keyhole. One of the lines is good, one is the reason for the next threat.

- `cat AndroidManifest.xml`, and read the lines below `<application`.
- One word in it is about backups.

**Answer:** `allowBackup`

### 9. Three more notes: the token in the backup, the empty battery and the containers of others

Three quick ones. For each of them, ask first which part does the wrong thing, or which part suffers. For the third one there is a proof: somebody has tried it with two of our own accounts, on the test system.

- `Phone storage` with Information disclosure, `Tag` with Denial of service, `Service` with Elevation of privilege.

### 10. The last note is not about the company, but about a person. File it

No secret of the company is in danger here. But a man can lose his job, because somebody sees where he was. Nobody has planned this. It follows from exact data that is kept for ever.

- Element `Positions`, type `Information disclosure`.

### 11. Choose the response and a measure for all six threats

For each measure, take the thing into your hands in your mind. Is the attacker still able to do it when he has a screwdriver, a telephone and a free weekend? For the driver, ask what we need the data for, and for how long.

- The last one: delete the exact positions after 30 days.
- All of them can be `Mitigate`.

## Before Mary signs

### 12. There is a standard with 13 basic rules for such devices. Lily has checked them in `baseline.csv`. How many does the TideTag break?

You do not have to argue with the supplier about each threat. For things like this, there is a list of the least that everybody should do. Lily has gone through it with the test pieces. This is a language that a buyer understands.

- `cat baseline.csv`. The last column says whether the rule is fulfilled.
- `grep -c ',no$' baseline.csv` counts the lines that end with no.

**Answer:** `8`

### 13. Read `offer.txt`. For how many years will the tags be in use without any update?

Two numbers stand in the offer, two lines apart, and nobody has put them beside each other. In the time between them, every new hole stays open. And the tags hang on containers all over the world.

- `cat offer.txt`. How long does the battery last? How long are there updates?
- Six years of use, two years of updates.

**Answer:** `4`
