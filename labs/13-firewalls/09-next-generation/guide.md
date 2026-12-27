# What really happens
## most > Start with the log
"We allow only web pages." Before you change anything, find out what goes through these ports. The dashboard adds up the last 90 minutes.
? Press `Dashboard` at the top.
? Look at the card `Applications by data`. The longest bar is the first one.
? It is **tidebox**, a file storage in the cloud
~ ans streamfin: Films need a lot, too, but there is one with a longer bar.
~ ans owen: That is a person. The task asks for the application, on the first card.
## who > Start with the log
A company of this size does not send this much to a cloud storage by accident. Find the person behind it. Click the bar, and the traffic log opens with a filter.
? Click `tidebox` on the dashboard. The filter says `( app eq tidebox )`.
? Compare the columns `User` and `Bytes`. Two people use it, and one of them moves about 50 MB each time.
? It is **owen**
~ ans lily: Lily uses it as well, with 2 or 3 MB. Look at the larger numbers.
~ ans tyler: He watches films with `streamfin`. Filter for `tidebox`.
## port > Ports are only a habit
The first data of a session shows what is really talking. An SSH server sends its version at once, whatever port it uses. So the firewall knows, even on port 443.
? `Monitor`, `Traffic`. Write the filter into the field at the top and press Enter.
? `( port.dst eq 443 ) and ( app eq ssh )`. Look at the column `User`.
? It is **jason**. He has an SSH server at home on port 443, and could send anything through it
~ ans martin: Martin uses SSH on port 22, to the server in the DMZ. That is his work. Who uses it on port 443?
## machine > People in rules
Every colleague has a name in the log. Machines have none. This one talks a language that the firewall does not know, and it does so again and again.
? Filter: `( app eq unknown-tcp )`.
? The column `User` is empty. Look at `Source`.
? It is **10.20.4.66**
~ ans 198.51.100.200: This is the other side, the destination. The task asks who begins.
# From ports to applications
## apps > Applications in rules
Now the rule changes from "port 443" to "web pages". Everything else that hides behind the port is out.
? `Policies`, `Security`, double click `office-web`.
? Take `web` out of the field `Service` and write `application-default`. In `Application`, write `web-browsing` and `ssl`, each with Enter.
? Application `web-browsing`, `ssl`, service `application-default`, `OK`, then `Commit`, `Commit`
~ if searule(office-web, app=web-browsing): `ssl` is missing. Most web pages are encrypted, and the firewall calls them `ssl`.
~ if searule(office-web, app=ssl): `web-browsing` is missing. That is the name for pages without encryption.
~ if searule(office-web, service=web) && seatest(src=10.20.4.26 dst=198.51.100.77 port=443 app=ssh, deny): The applications are right. Replace the service `web` with `application-default`, so that they are bound to their ports.
~ if nosearule(office-web): There is no rule `office-web` any more. Take `Revert`, or write it again: from `inside`, to `outside`.
## missing > Applications in rules
A good change always finds something that nobody has told you. Do not open everything again. Look what is missing.
? Wait a few seconds. Then write the filter `( user.src eq paige ) and ( action neq allow )`.
? Look at the column `Application`.
? She needs **shipsync**, the booking system
~ ans ssl: Nearly. The firewall knows the service by the name of the server. Look at the column `Application` in her denied sessions.
~ ans web-browsing: This works for her. Filter for what is not allowed: `( action neq allow )`.
## booking > People in rules
Only dispatch works with the booking system. You write the group, not the computers. Whoever joins the group tomorrow can work at once.
? Fields: source zone `inside`, source user `dispatch`, destination zone `outside`, application `shipsync`.
? The service `application-default` is already there. ShipSync uses 443 and 8443.
? Name `booking`, the fields as above, action Allow, `OK`, `Commit`
~ if seatest(src=10.20.4.24 dst=198.51.100.40 port=8443 tls=1 app=shipsync cat=business, allow): Tyler could use it, too. The field `Source user` must contain `dispatch`.
~ if searule(booking) && seatest(src=10.20.4.22 dst=198.51.100.40 port=8443 tls=1 app=shipsync cat=business, deny): The rule is there but does not fit for Paige. Check the zones, the application `shipsync` and the service `application-default`.
~ if seatest(src=10.20.4.22 dst=198.51.100.40 port=8443 tls=1 app=shipsync cat=business, allow) && seatest(src=10.20.4.26 dst=198.51.100.40 port=8443 tls=1 app=shipsync cat=business, deny): Paige can work, Jason cannot. Use the group `dispatch`, not a single name.
# Behind the encryption
## agency > Looking into encrypted traffic
Tidebox stays closed for the company. Lily gets an exception, and only in one direction: the firewall knows `tidebox-download` and `tidebox-upload` as two different applications.
? `Policies`, `Security`, `Add`. Source zone `inside`, source user `lily`, destination zone `outside`.
? Application `tidebox-download`. Then `OK` and `Commit`.
? Name `agency`, the fields as above, `Commit`
~ if searule(agency, app=tidebox): With `tidebox`, Lily could also send files. Use `tidebox-download`.
~ if searule(agency, app=tidebox-download) && !searule(agency, user=lily): Set the source user to `lily`, and nobody else.
## blind > Looking into encrypted traffic
The rule is right, and Lily still calls. Find out what the firewall knew when it decided.
? Filter: `( user.src eq lily ) and ( action neq allow )`. Take one that is newer than your rule.
? Click the line. Read what stands behind `Encrypted`.
? "Yes, the **content** was not visible." So the firewall only saw `tidebox`, not whether it was a download
~ ans tidebox: That is what the firewall could see. What did it not see?
~ ans file: You are close. Read the line `Encrypted` in the details and take the word from there.
## decrypt > Looking into encrypted traffic
The firewall steps into the middle of the connection. The computers of the company already trust its certificate authority. That is the condition for all of this.
? `Policies`, then `Decryption` in the second line, then `Add`.
? Source zone `inside`, the other fields empty, action `Decrypt`. Then `OK`.
? Do not forget `Commit`
~ if searule(agency, app=tidebox): Remove `tidebox` from the rule `agency`. Only `tidebox-download` should be there.
~ if searule(agency, app=tidebox-download) && seatest(src=10.20.4.23 dst=198.51.100.30 port=443 tls=1 app=tidebox-download cat=file-storage host=tidebox.example, closed): The traffic of Lily is still closed. Is the decryption rule committed? Does it say `inside`, and `Decrypt`?
## private > Looking into encrypted traffic
What is technically possible is not always right. At this moment, the firewall could read the bank account of Mary. Write the exception, and put it in the right place.
? `Decryption`, `Add`: URL category `finance` and `health`, action `Do not decrypt`.
? The first rule that fits decides. Click the new rule, then `Move up`.
? The rule with `Do not decrypt` must be number 1. Then `Commit`
~ if seatest(src=10.20.4.27 dst=198.51.100.70 port=443 tls=1 app=web-browsing cat=finance host=bank.example, closed) && seatest(src=10.20.4.27 dst=198.51.100.80 port=443 tls=1 app=web-browsing cat=health host=clinic.example, opened): The bank is private now, the doctor is not. Add the category `health`.
~ if seatest(src=10.20.4.27 dst=198.51.100.10 port=443 tls=1 app=web-browsing cat=news host=news.example, closed): Now nothing is inspected any more. The general rule `Decrypt` for `inside` must stay, below the exception.
~ if committed(5) && seatest(src=10.20.4.27 dst=198.51.100.70 port=443 tls=1 app=web-browsing cat=finance host=bank.example, opened): The bank is still opened. Is your exception above the general rule, and committed?
## profile > Security profiles
Now the firewall can read, so let it check what it reads. A profile alone does nothing. It works only in the rules that name it.
? `Objects`, `Profiles`: tick `Block files with malware` and `Phishing`.
? Then `Policies`, `Security`: open `office-web`, and choose `standard` in `Security profile`. The same for `agency`.
? Two boxes, two rules, one `Commit`
~ if searule(office-web, profile=standard) && !searule(agency, profile=standard): The rule `agency` has no profile yet. Malware can also come from the agency.
~ if searule(agency, profile=standard) && !searule(office-web, profile=standard): The rule `office-web` has no profile yet.
~ if searule(office-web, profile=standard) && seatest(src=10.20.4.24 dst=198.51.100.60 port=443 tls=1 app=web-browsing cat=newly-registered threat=X, allow): The rules use the profile, but it lets malware pass. Tick `Block files with malware` in `Objects`, `Profiles`.
~ if searule(office-web, profile=standard) && seatest(src=10.20.4.24 dst=198.51.100.60 port=443 tls=1 app=web-browsing cat=phishing, allow): Malware is blocked, phishing pages are not. Tick `Phishing` as well.
## threat > Security profiles
Somebody has been fetching the same bad file for the last hour and a half. Until a minute ago, nobody could see it.
? `Monitor`, then `Threat` in the second line. Wait some seconds if the list is empty.
? Look at the column `Name`, in a line with the kind `virus`.
? It is **Paperclip.A**. The user is Tyler, and the file came from a page with free fonts
~ ans tyler: That is the person who fetched it. The task asks for the name of the malware.
~ ans virus: This is the kind. Take the column `Name`.
~ ans summer-font.exe: This is the file. What did the firewall call the malware in it?
## admins > People in rules
A rule for an address protects a desk. A rule for a group protects a job. If somebody else sits down at Martin's old desk, he must not reach the servers.
? Double click `admin-ssh`. Remove `desk-martin` from `Source address`.
? Write `admins` into `Source user`.
? Source address any, source user `admins`, `Commit`
~ if seatest(src=10.20.4.28 dst=203.0.113.20 port=22 app=ssh user=tyler, allow): Now everybody gets in. The field `Source user` must contain `admins`.
~ if searule(admin-ssh, user=admins) && seatest(src=10.20.4.90 dst=203.0.113.20 port=22 app=ssh user=martin, deny): The group is there, but the old address still stands in `Source address`. Remove it.
~ if searule(admin-ssh, user=martin): Martin gets in, but he is not the only administrator. Use the group.
