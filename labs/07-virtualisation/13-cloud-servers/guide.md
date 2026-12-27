# Your own server
## key > Keys
Without a key, nobody can log in, not even you. The cloud shows the private half only once, so send it straight into a file. `--query KeyMaterial --output text` cuts out the key itself.
? In the console: Compute, Key pairs, Create key pair. It saves the file for you.
? In the terminal: `skerry compute create-key-pair --key-name pier`, with `>` into the file, and then `chmod`.
? `skerry compute create-key-pair --key-name pier --query KeyMaterial --output text > ~/.ssh/pier.pem`, `chmod 600 ~/.ssh/pier.pem`
! mkdir -p ~/.ssh
! skerry compute create-key-pair --key-name pier --query KeyMaterial --output text > ~/.ssh/pier.pem
! chmod 600 ~/.ssh/pier.pem
~ if exists(/home/learner/.ssh/pier.pem) && !has(/home/learner/.ssh/pier.pem, /^-----BEGIN/): The file is there, but it holds more than the key, or nothing. Delete the pair with `delete-key-pair`, and make it again with `--query KeyMaterial --output text`.
~ if has(/home/learner/.ssh/pier.pem, /BEGIN/) && !mode(/home/learner/.ssh/pier.pem, 600): The key is saved, but others can read it. `chmod 600 ~/.ssh/pier.pem`
~ cmd /create-key-pair --key-name pier$/: Now the key is on the screen, and not in a file. Delete the pair, and make it again with `>` at the end.
## ip > Security groups
Your computer has a private address, such as 10.20.4.17. The internet sees another one, the public address of the office. A firewall rule needs that one.
? `curl` can ask a server which address it sees.
? `curl https://checkip.skerry.example`
? The office has the address **203.0.113.20**.
~ ans 10.20.4.17: That is the address inside the office. The cloud never sees it.
## sg > Security groups
A new group lets nothing in. You open exactly two doors. SSH is for you, so only your address gets in. The page is for visitors, so everybody may see it.
? In the console: Compute, Security groups, Create security group in the network `default`. Then Add rule, twice.
? In the terminal: `create-security-group`, then `authorize-security-group-ingress` for each port. One address is written with `/32`.
? The three commands are in the answer below.
! skerry network create-security-group --group-name open-day --description "Open harbour day"
! skerry network authorize-security-group-ingress --group-name open-day --protocol tcp --port 22 --cidr 203.0.113.20/32
! skerry network authorize-security-group-ingress --group-name open-day --protocol tcp --port 80 --cidr 0.0.0.0/0
~ if ruled(open-day, 22, 0.0.0.0/0): Port 22 is open to the whole world. Take this rule away, and allow only 203.0.113.20/32.
~ if ruled(open-day, 22, 203.0.113.20/32) && !ruled(open-day, 80, 0.0.0.0/0): SSH is right. Now port 80 for everybody, 0.0.0.0/0.
~ if sg(open-day) && !ruled(open-day, 22, 203.0.113.20/32): The group is there. Add port 22 from 203.0.113.20/32.
## launch > What a launch needs
Now put it all together. `setup.sh` installs the web server and writes the page. So you never have to log in to set it up.
? The console has a form for it: Compute, Launch instance. The script goes into Advanced details, User data.
? In the terminal, it is one command, `run-instances`. The script is given with `file://setup.sh`.
? `skerry compute run-instances --name open-day --image-id img-ubuntu2404 --instance-type s1.micro --key-name pier --security-groups open-day --user-data file://setup.sh`
! cd ~
! skerry compute run-instances --name open-day --image-id img-ubuntu2404 --instance-type s1.micro --key-name pier --security-groups open-day --user-data file://setup.sh
~ if server(open-day) && serveris(open-day, state, pending): It is starting. That takes some seconds.
~ if server(open-day) && !serverLike(open-day, web, /Open harbour/): The server has no page, because it did not get the script. Terminate it, and launch it again with `--user-data file://setup.sh`.
~ if server(open-day) && !serveris(open-day, key, pier): This server does not have your key. Terminate it, and launch it again with `--key-name pier`.
~ if server(open-day) && !serversg(open-day, open-day): It has another security group. Change it with `modify-instance-attribute --instance-id open-day --groups open-day`.
~ cmd /--user-data (?!file)/: Without `file://`, the name itself would be the script. Write `--user-data file://setup.sh`.
## visit > Networks, subnets and routes
The server has a public address now. In real life, the script would need a minute or two, before the page is there.
? The address is in the list of servers, as PublicIpAddress.
? `skerry compute describe-instances --query "Instances[].[Name,PublicIpAddress]" --output text`, and then `curl` with the address.
? Both in one line are in the answer below.
! curl $(skerry compute describe-instances --instance-ids open-day --query "Instances[0].PublicIpAddress" --output text)
~ cmd /curl https/: This page has no certificate. Use `http://`, or only the address.
~ if cl-web == "open-day 80 timeout": A timeout. Is the server running, and does its group allow port 80?
## ssh > Keys
You are at home in the terminal, so nothing is new here. Only the key is another one, and the user has the name of the system.
? `ssh -i` and the file with the key, then the user and the address.
? The user is `ubuntu`. The first time, SSH asks if you trust this computer. The answer is yes.
? `ssh -i ~/.ssh/pier.pem ubuntu@` and the public address.
! ssh -i ~/.ssh/pier.pem ubuntu@$(skerry compute describe-instances --instance-ids open-day --query "Instances[0].PublicIpAddress" --output text)
~ cmd /ssh .*learner@|ssh -i \S+ [\d.]+$/: The images of Ubuntu have a user called `ubuntu`. Write `ubuntu@` in front of the address.
~ cmd /^ssh (?!.*-i)/: SSH does not know which key to use. Add `-i ~/.ssh/pier.pem`.
## meta > The metadata service
Every server can ask this address about itself. It answers only from inside. Look at the two steps: first a token, then the question. A web program that is tricked into opening an address can usually do only the second one.
? Try it without a token first: `curl http://169.254.169.254/latest/meta-data/instance-type`. The answer is 401, Unauthorized.
? Get a token with `curl -X PUT` and a header, and keep it in a variable. The lesson has both lines.
? Copy the two lines of the lesson, or show the answer. After that, `exit`.
! TOKEN=$(curl -s -X PUT -H "X-skerry-metadata-token-ttl-seconds: 600" http://169.254.169.254/latest/api/token)
! curl -s -H "X-skerry-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/instance-type
! exit
~ if imds == refused: 401 means that the token is missing. Get one with PUT, and send it as a header.
~ if cl-ssh != "open-day ok": You have to be on the server for this. Log in with ssh first.
# The kiosk
## why > Look for the fault
This difference saves hours. Silence means that something throws your packets away. A quick "refused" means that they arrive, but nobody is at home. The lesson has a table for it.
? Try it: `curl` to the public address of `kiosk`. It takes a while, and then "Timeout was reached".
? Look at the inbound rules of `kiosk-sg` in the console. Is port 80 there?
? The **security group** allows 22 and 8080, but not 80. So the packets are dropped.
~ ans web program: If only the program were missing, the answer would be "connection refused", and it would come at once.
~ ans route: A good thought. But the subnet `front` has a way to the internet. The map in the console shows it.
~ ans broken disk: A server with a broken disk would not be running at all.
## kiosk > Security groups
Somebody moved the program from port 8080 to 80, and forgot the firewall. This happens every day. Clean up both sides: open what is needed, and close what is not.
? Console: Compute, Security groups, `kiosk-sg`. Add a rule, delete a rule.
? `authorize-security-group-ingress` opens, `revoke-security-group-ingress` closes. Both need port and source.
? The two commands are in the answer below.
! skerry network authorize-security-group-ingress --group-name kiosk-sg --protocol tcp --port 80 --cidr 0.0.0.0/0
! skerry network revoke-security-group-ingress --group-name kiosk-sg --protocol tcp --port 8080 --cidr 0.0.0.0/0
~ if ruled(kiosk-sg, 80, 0.0.0.0/0) && ruled(kiosk-sg, 8080, 0.0.0.0/0): The page works again. Now take the rule for 8080 away.
~ if unruled(kiosk-sg, 8080, 0.0.0.0/0) && !ruled(kiosk-sg, 80, 0.0.0.0/0): 8080 is closed. Now open port 80 for everybody.
## world > Security groups
This is the most common mistake in clouds. The rule was made for a test, and it stayed. Add the right rule first, then take the wrong one away. In this order, you never lock yourself out.
? SSH from the office is `203.0.113.20/32`.
? Authorize port 22 for the office, then revoke it for `0.0.0.0/0`.
? The two commands are in the answer below.
! skerry network authorize-security-group-ingress --group-name kiosk-sg --protocol tcp --port 22 --cidr 203.0.113.20/32
! skerry network revoke-security-group-ingress --group-name kiosk-sg --protocol tcp --port 22 --cidr 0.0.0.0/0
~ if ruled(kiosk-sg, 22, 203.0.113.20/32) && ruled(kiosk-sg, 22, 0.0.0.0/0): Your new rule changes nothing, while the old one is still there. One matching rule is enough. Revoke `0.0.0.0/0`.
~ if unruled(kiosk-sg, 22, 0.0.0.0/0) && !officeopen(kiosk, 22): Now nobody can log in, not even you. Allow port 22 from 203.0.113.20/32.
## private > Networks, subnets and routes
The database holds the data, so it stands in the back. Its subnet has no route to the internet. Only servers of the same network can talk to it, and only if the security group agrees.
? Console: Network, Map, shows both subnets and what is in them.
? Or look at the tab Networking of the server.
? It is in the subnet **back**, 10.30.2.0/24.
~ ans front: That is the public one, with the kiosk in it.
~ ans harbour: That is the name of the whole network.
# Before and after the weekend
## protect > Stop, terminate, and addresses
One wrong click, and a terminated server is gone, together with its disk. The protection does not stop a bad person with enough rights. But it stops a tired one.
? Console: open `tide-db`, and look at the last line of its details.
? In the terminal, it is `modify-instance-attribute` with `--disable-api-termination`.
? `skerry compute modify-instance-attribute --instance-id tide-db --disable-api-termination`
! skerry compute modify-instance-attribute --instance-id tide-db --disable-api-termination
~ cmd /stop-instances/: Stop is something else: it switches the server off. The protection is an attribute of the server.
## fixed > Stop, terminate, and addresses
A normal public address belongs to the server only while it runs. After a stop and a start, it has another one, and the poster is wrong. A reserved address is yours, until you give it back.
? Console: Compute, Addresses, Allocate address, then Associate.
? `allocate-address` tells you an AllocationId. `associate-address` needs it, and the name of the server.
? The answer below keeps the id in a variable.
! ADDR=$(skerry compute allocate-address --query AllocationId --output text)
! skerry compute associate-address --instance-id open-day --allocation-id $ADDR
~ if !noaddress(idle) && !addressof(open-day): You have reserved an address, but it is not used yet. Associate it with `open-day`.
## end > Stop, terminate, and addresses
The most expensive servers are the forgotten ones. Clean up on the day when you are done. Terminate deletes the server and its disk. The reserved address is separate, and has to be released.
? `terminate-instances` first. While the server uses the address, it cannot be released.
? Then `release-address` with the AllocationId. `describe-addresses` shows it, if you have forgotten it.
? The two commands are in the answer below. The console can do both, too.
! skerry compute terminate-instances --instance-ids open-day
! sleep 2; skerry compute release-address --allocation-id $(skerry compute describe-addresses --query "Addresses[0].AllocationId" --output text)
~ if noserver(open-day) && !noaddress(idle): The server is gone. The address still costs money. Release it.
~ cmd /stop-instances/: A stopped server still has a disk that costs money. For the end, it is `terminate-instances`.
