# Addresses and other names
## aaaa > One name, many records
A name can have an IPv4 address and an IPv6 address. They are different types, so each needs its own question. Many people check only the first one, and forget that the second leads to the same server, perhaps past the firewall.
? The type stands behind the name.
? `dig harbourline.lab aaaa +short`
? **2001:db8:113::20**
~ ans 203.0.113.20: That is the A record, the IPv4 address. Ask for `aaaa`.
~ cmd /^dig aaaa\.|^dig .*\bipv6\b/i: The type is called `aaaa`, four times the letter A.
## cname > Another name: CNAME
www is only a nickname here. The advantage: if the server moves, only one record has to be changed, and all nicknames follow.
? Ask for the type `cname`, or look at the first line of the answer to a normal question.
? `dig www.harbourline.lab cname +short`
? **harbourline.lab**, the domain itself
~ ans 203.0.113.20: That is the address at the end. The question is about the name in between.
## tickets > Another name: CNAME
A nickname may also lead into another company. This one shows that Harbourline does not run its ticket system itself. A stranger now knows which provider it is.
? The same question for `tickets.harbourline.lab`.
? `dig tickets.harbourline.lab cname +short`
? It leads to harbourline.**deskly.example**
~ ans 198.51.100.90: That is the address of the provider. The name is in the CNAME record.
# Mail and responsibility
## mx > Mail: MX
Mail does not go to the address of the domain. The sender asks for the MX record. The number is no rating, it is an order: lowest first.
? `dig harbourline.lab mx +short`
? There are two lines. Which has the smaller number?
? 10 is less than 20: **mail.harbourline.lab**
~ ans backup-mx.northpier.example: 20 is the higher number. That server is only asked when the other one does not answer.
## ns > Who is responsible: NS and SOA
Harbourline does not run its public name servers itself, either. The type NS shows who does it. For an attacker this is interesting: who controls these servers controls every name of the company.
? The type is `ns`.
? `dig harbourline.lab ns`
! dig harbourline.lab ns
~ cmd /^dig ns harbourline *$/: Write the whole domain: harbourline.lab
## serial > Who is responsible: NS and SOA
Each zone begins with one SOA record. It holds the version of the zone and the times for its copies. In the lab about zones you will write one yourself.
? `dig harbourline.lab soa +short`, or with `+multiline` to see what each number means.
? The serial is the first of the five numbers.
? **2026111701**, so version 01 of 17 November 2026
~ ans 7200: That is the refresh time. The serial stands before it.
~ ans 300: That is the last number, the time for "no such name". The serial is the first.
## contact > Who is responsible: NS and SOA
If something is wrong with a domain, somebody must be reachable. The mail address stands in the SOA record. A @ has another meaning in a zone file, so a dot stands in its place.
? It is the second word of the SOA record.
? The first dot becomes a @, and the last dot falls away.
? **hostmaster@harbourline.lab**
~ ans hostmaster.harbourline.lab: Almost. Turn the first dot into a @.
~ ans hostmaster.harbourline.lab.: Almost. Turn the first dot into a @, and leave out the last one.
# What strangers learn
## txt > Text for machines: TXT
A TXT record can hold any text. Often it proves to a service that the domain is really yours. Such notes are forgotten quickly, and remain readable for the whole world.
? `dig harbourline.lab txt +short`
? One line is about mail. The other one ends with a code.
? **DocWriter**: docwriter-site-verification=...
~ ans v=spf1: That line says who may send mail. Look at the other one.
~ ans spf: That line says who may send mail. Look at the other one.
## srv > Services and ports: SRV
Telephones find their server with an SRV record. It is the only one of these types that also names a port. The name begins with two parts with an underscore: the service and the protocol.
? `dig _sip._tcp.harbourline.lab srv +short`
? The four values are priority, weight, port, host.
? 10 60 **5060** pbx.harbourline.lab.
~ ans 10: That is the priority. The port is the third value.
~ ans 60: That is the weight. The port is the third value.
## caa > Certificates: CAA
There are many authorities that can issue certificates. With a CAA record, the owner of a domain says: only this one. It makes it harder for others to get a false certificate for your name.
? `dig harbourline.lab caa +short`
? The name stands in quotes, behind the word `issue`.
? **tideca.example**
~ ans issue: That is what is allowed. To whom? Look at the text in quotes.
~ ans 0: That is a flag. The name stands in quotes.
## ptr > Backwards: PTR
dig hides a trick from you. It turns the address round and adds an ending, because the tree of names becomes more exact to the left, and addresses become more exact to the right.
? `dig -x 198.51.100.62`, this time without `+short`.
? Look at the line below QUESTION SECTION, without the `;` in front.
? **62.100.51.198.in-addr.arpa**
~ ans mail.ferryline.example: That is the answer. For which name did dig ask?
~ ans 198.51.100.62: dig does not ask for the address like this. Look at the QUESTION SECTION.
## wild > Everything else: the wildcard
Developers need new names every day, so somebody made a record with a star. It fits every name that does not exist otherwise. If you test which names a company has, such a star gives you a yes to everything.
? Ask for the name, as usual.
? `dig banana.preview.harbourline.lab +short`
? **203.0.113.40**. Try another fruit, the answer stays the same.
~ if typed(/banana\.harbourline/): There is a `preview` in the name: banana.preview.harbourline.lab
## report > What records give away
Now collect what you have found for the insurance. One question for each type is a lot of typing, so let a loop do it. This way nothing is forgotten, and you can repeat it next year and compare.
? `dig +noall +answer NAME TYPE` prints only the records. With `>>` you add to a file.
? A loop over the four types: `for t in ns mx txt caa; do ...; done > ~/records.txt`
? `for t in ns mx txt caa; do dig +noall +answer harbourline.lab $t; done > ~/records.txt`
! for t in ns mx txt caa; do dig +noall +answer harbourline.lab $t; done > ~/records.txt
~ if exists(/home/learner/records.txt) && !has(/home/learner/records.txt, /issue/): A type is missing. Is caa in your loop? With `>` inside the loop, each round overwrites the file.
