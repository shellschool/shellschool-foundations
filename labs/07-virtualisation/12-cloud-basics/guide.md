# A tour of the console
## region > Regions and zones
The console shows one region at a time, and starts with `north-1`. Whatever is somewhere else, you do not see. Forgotten servers love such places.
? The Console Home has a list with all regions.
? Or change the region at the top right, and open Compute, Instances.
? The server `pier-cam` runs in **west-1**, in Galway.
~ ans south-1: Nothing runs in Porto. Look at the third region.
~ ans north-1: That is the region with the other servers.
## size > The console
A server has a **type**, which decides about processors, memory and price. The names of types look strange at first. The details translate them.
? Choose the region north-1, then Compute, Instances, and click the name `tide-web`.
? The line Type in the details says it all.
? `tide-web` is of the type s1.small, with 1 vCPU and **2** GB of memory.
~ ans 1: That is the number of processors, vCPU. Memory stands behind it.
~ ans 4: That is `tide-db`. You need `tide-web`.
## zone > Regions and zones
If the building with the database has a power cut, the web server in another zone goes on. It cannot do much without its data, of course. A copy of the database in a second zone would help.
? Open the server `tide-db`, and its tab Networking.
? Or look at Network, Map: every subnet belongs to one zone.
? It is in the zone **north-1b**.
~ ans north-1: That is the region. The zone has one letter more.
~ ans north-1a: That is the zone of `tide-web`.
# The command line
## login > The command line
The command needs to know who you are. It reads your key from the folder `~/.skerry`. The first question to a new key is always: who am I?
? Read the key with `cat ~/skerry-key.txt`. Then start `skerry configure`, and answer the questions. The last one may stay empty.
? The question "who am I" is `skerry identity get-caller-identity`.
? You can also set the values one by one, as in the answer below. Copy the secret with the mouse.
! skerry configure set access_key_id SKAK7Q2M9XH4T8LW3RBN
! skerry configure set secret_access_key 9fK2vXw7LrTq4ZsYb8NcHd3PmGj6RaEu5VxQk1Wt
! skerry configure set region north-1
! skerry identity get-caller-identity
~ if exists(/home/learner/.skerry/credentials): Now test the key: `skerry identity get-caller-identity`. If the cloud does not like the signature, copy the secret again.
~ cmd /^skerry identity get-caller-identity/: "Unable to locate credentials" means that the command has no key yet. Run `skerry configure`.
## account > Rights, and who did what
The number of the account is in every full name of a resource. It is not secret, but you will need it for support, and in policies.
? It is in the answer to your last command.
? The line `Account`, twelve digits.
? The account is **482019375566**.
## list > The command line
The full answer is long, because it says everything. With `--query` you choose, and with `--output table` you can read it. This way, you ask the same question every morning in one second.
? `skerry compute describe-instances` is the list. Try it first without options.
? The query `Instances[].{Name:Name,State:State.Name,Type:InstanceType}` makes three columns. Add `--output table`.
? `skerry compute describe-instances --query "Instances[].{Name:Name,State:State.Name,Type:InstanceType}" --output table`
! skerry compute describe-instances --query "Instances[].{Name:Name,State:State.Name,Type:InstanceType}" --output table
~ cmd /describe-instances$/: This is the full answer, in JSON. Cut out what you need with `--query`.
~ cmd /describe-instances.*--query(?!.*table)/: Good query. Now add `--output table`.
~ cmd /--output table(?!.*query)/: A table with everything in it. Choose three columns with `--query`.
## region2 > The command line
You do not have to change your settings for one question. An option on the command line is stronger than the file.
? Which option names the region?
? `--region west-1`, together with the same command as before.
? `skerry compute describe-instances --region west-1`
! skerry compute describe-instances --region west-1
~ cmd /configure set region/: That changes it for all commands from now on. Set it back to north-1, and use `--region`.
## old > Who is responsible
The provider keeps the hall cool and the hypervisor up to date. It does not touch your Linux. Ubuntu 20.04 got its last free security updates in May 2025. A server with it is slowly collecting holes.
? The details of a server name its image. In JSON, it is `ImageId`.
? `skerry compute describe-images` tells you what is behind an id. `img-ubuntu2004` is the old one.
? In west-1, **pier-cam** still runs Ubuntu 20.04.
~ ans tide-web: This one has Ubuntu 24.04, which gets updates until 2029. Look at all regions.
# Rights and money
## deny > Rights, and who did what
You have the policy ReadOnlyAccess. It allows looking, and nothing else. So you cannot break anything by accident, and neither can somebody who steals your key.
? In the console: Compute, Instances, tick the box in front of `old-test`, Stop.
? In the terminal: `skerry compute stop-instances --instance-ids` with the name or the id.
? `skerry compute stop-instances --instance-ids old-test` ends with AccessDenied.
! skerry compute stop-instances --instance-ids old-test
~ cmd /terminate-instances/: Terminate would delete it for ever! Good that you have no right to do it. Try `stop-instances`.
## event > Rights, and who did what
The audit log keeps failed attempts, too. For a defender, they are gold: many refusals in a short time can mean that somebody tries out a stolen key.
? Open Audit log in the console, and click your event StopInstances.
? Or: `skerry audit lookup-events --max-items 3`
? The `ErrorCode` is **AccessDenied**.
~ ans 403: That is the number of the HTTP answer. The event has a word.
## who > Rights, and who did what
Before you complain about a strange server, ask the log. It knows who, when, and from which address.
? A new server is made with the operation RunInstances. Search for it in the event history.
? `skerry audit lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=RunInstances`
? It was **marble**, on 15 October.
~ ans ops: The team ops stopped `demo-2`. Look for RunInstances.
## money > What it costs
A server that does nothing costs as much as one that works hard. This one has four processors and 16 GB, for a test that ended weeks ago. Miso will like this answer.
? Billing, Running costs, lists everything that exists, the most expensive first.
? You can also calculate: €0.20 an hour, and 730 hours.
? `old-test` costs about **146** euros a month.
~ ans 0.2: That is the price of one hour. A month has about 730.
~ ans 0.20: That is the price of one hour. A month has about 730.
~ ans 144: You took 30 days. Providers count with 730 hours, the average month.
~ ans 148.8: You took 31 days. Providers count with 730 hours, the average month.
