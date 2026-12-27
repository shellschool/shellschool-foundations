# In whose hands?
## hands > In whose hands?
All parts of the drawing are right, but it looks as if everything stood in one room. Begin with the part that is farthest away. It has no guard, no door and no camera, and everybody who walks by can put it into his pocket.
? Add a `Trust boundary` and name it `On the container`.
? Only the tag belongs inside.
? Choose `Tag`, and in the field `Inside the boundary` choose the new one.
~ if el(zone, On the container) && !inside(Tag, On the container): The boundary is there. Now bring the tag inside.
~ if inside(Gateway, On the container): The gateway stands on a mast in the harbour. Only the tag travels.
## pocket > In whose hands?
Many teams draw the app beside the server, because the same people have written both. But it runs on a telephone that belongs to the customer. He can read its files, change it, lose it and sell it.
? Another boundary, with the name `Phone of the customer`.
? Two parts live there: the program, and the place where it stores things.
? Bring `App` and `Phone storage` inside. The customer himself stays outside.
~ if inside(App, Phone of the customer): The app is inside. Where does it keep its files?
~ if inside(Customer, Phone of the customer): He carries the telephone, not the other way round. Put him outside.
## cloud > In whose hands?
"In the cloud" means: on the computers of somebody else. Norlight promises a lot in its offer. For the drawing, it only matters who decides there, and that is not Harbourline.
? The third boundary is called `Cloud of Norlight`.
? The program that answers the app, and the store behind it.
? Bring `Service` and `Positions` inside.
~ if inside(Service, Cloud of Norlight): The service is inside. Where do the positions rest?
~ if inside(Gateway, Cloud of Norlight): The gateway hangs on our own mast.
# The tag
## key > Weak point 1: the same key everywhere
You have taken two of your own tags apart, and that is allowed. A program is full of readable texts, and among them are things that nobody should read. One tag tells you little. Two tags together tell you how the factory works.
? `cat strings-0417.txt`, and then the other one.
? `diff strings-0417.txt strings-0988.txt` shows what is different. What is the same?
? The line with `key=`. Its value is **9f3c71aa04be55d2** in both.
~ ans 115200: This is the speed of the console, and no secret. Look for a key.
~ ans 900: That is how long the tag sleeps, in seconds.
~ prog grep
~ prog diff
## same > Weak point 1: the same key everywhere
A key proves who is speaking. If everybody has the same one, it proves nothing. For the service, all 5,000 tags look alike, and so does a laptop that knows the key. Think about what is imitated here.
? Tab `Threats`, `New threat`. Look for the note about one opened tag.
? He speaks in the name of all others. Which letter is this?
? Element `Tag`, type `Spoofing`.
~ if threat(Tag, I): He reads the key, that is true. But the sentence goes on: what does he do with it?
## plain > Weak point 2: who may change the program?
The memory also tells how the tag gets a new program, step by step. Read the lines that begin with `update`. In one of them the tag says that something is in order. What exactly has it checked?
? `grep update strings-0417.txt`
? Between downloading and `writing` stands what it has checked.
? "**size** ok, writing". Nothing about a signature.
~ ans signature: It would be good. But the word does not appear in the text.
~ ans http: This is the way, and it is not good either. What does the tag check when the file has arrived?
~ prog grep
## firm > Weak point 2: who may change the program?
The way is `http`, without the s, and the check is the size. So everybody on the way can hand over a file of the right size. After that, the tag does what he wants, and still looks like a tag of ours.
? Which arrow brings the new program?
? Something on the way is replaced by something else.
? Element `Update server > Tag`, type `Tampering`.
~ if threat(Update server, S): He could also play the update server. But the note says: on the way. Take the arrow.
# The app and the people
## manifest > The app in the pocket
Every Android app brings a file along that tells the system what it is and what it wants. For a threat model, it is a quick look through the keyhole. One of the lines is good, one is the reason for the next threat.
? `cat AndroidManifest.xml`, and read the lines below `<application`.
? One word in it is about backups.
? **allowBackup** is `true`.
~ ans usesCleartextTraffic: This one is about connections without encryption, and it is switched off. That is good.
~ ans debuggable: This is `false`, and that is good. Look for the backup.
~ prog cat
~ prog grep
## rest > Denial of service for a battery
Three quick ones. For each of them, ask first which part does the wrong thing, or which part suffers. For the third one there is a proof: somebody has tried it with two of our own accounts, on the test system.
? The token rests in a store on the telephone, and somebody reads it.
? The tag is silent, because its battery is empty. Which property is lost?
? `Phone storage` with Information disclosure, `Tag` with Denial of service, `Service` with Elevation of privilege.
~ if card(token) && card(tired): Two are done. Now the containers of others: which program should have said no?
~ if card(other): This one is done. Go on with the other two.
## driver > Threats for people
No secret of the company is in danger here. But a man can lose his job, because somebody sees where he was. Nobody has planned this. It follows from exact data that is kept for ever.
? Where do the positions of two years rest?
? Somebody at Norlight learns something that is not for him.
? Element `Positions`, type `Information disclosure`.
~ if threat(Customer, R): This is not about proof. Somebody reads something about a person.
## answers > Threats for people
For each measure, take the thing into your hands in your mind. Is the attacker still able to do it when he has a screwdriver, a telephone and a free weekend? For the driver, ask what we need the data for, and for how long.
? One opened tag must not open the others. An update must prove where it comes from.
? The token belongs into the protected store. The tag ignores strangers. The service checks for each request.
? The last one: delete the exact positions after 30 days. All of them can be `Mitigate`.
~ if card(same, m) && card(firm, m): The tag itself is done. Look at the app, the service and the driver.
# Before Mary signs
## base > The basic rules
You do not have to argue with the supplier about each threat. For things like this, there is a list of the least that everybody should do. Lily has gone through it with the test pieces. This is a language that a buyer understands.
? `cat baseline.csv`. The last column says whether the rule is fulfilled.
? `grep -c ',no$' baseline.csv` counts the lines that end with no.
? It breaks **8** of 13.
~ ans 5: This is the number of the rules that it fulfils.
~ prog grep
## years > Weak point 3: a long life
Two numbers stand in the offer, two lines apart, and nobody has put them beside each other. In the time between them, every new hole stays open. And the tags hang on containers all over the world.
? `cat offer.txt`. How long does the battery last? How long are there updates?
? Six years of use, two years of updates.
? For **4** years.
~ ans 6: This is the life of the battery. For the first years there are updates.
~ ans 2: These are the years with updates. And after that?
~ prog cat
