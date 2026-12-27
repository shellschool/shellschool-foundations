# Somebody else's computer

## What you'll learn
- What a cloud is, and what you rent there
- Which jobs are yours, and which belong to the provider
- How to use a cloud console and a cloud command line
- What regions and zones are
- How a cloud counts your money

Skerry Cloud is an invented provider for these labs. It works like the large ones: the same ideas, nearly the same names, and commands with the same grammar. Nothing here costs real money.

## What a cloud is
A **cloud provider** has large halls full of computers, and rents them out in small pieces, by the hour or by the second. You order through a web page, a command or a program, and get your piece a minute later. Behind it is what you already know from this module: hypervisors, virtual machines, virtual networks and containers.

The American institute NIST names five signs of a real cloud: you help yourself, you reach it over the network, many customers share the machines, it grows and shrinks quickly, and use is measured.

| Kind | You get | Examples of the kind | You look after |
|---|---|---|---|
| **IaaS**, Infrastructure as a Service | Servers, disks, networks | A virtual server | The system, programs, data |
| **PaaS**, Platform as a Service | A place to run your program | A managed database, a place for containers | Your program, data |
| **SaaS**, Software as a Service | A finished program | Mail in the browser | Accounts, settings, data |

The opposite is **on premises**: your own computers in your own building.

## Who is responsible
This is called the **shared responsibility model**, and it is the most important table of this lab:

| Layer | Virtual server | Managed database | Program in the browser |
|---|---|---|---|
| Building, power, hardware, hypervisor | provider | provider | provider |
| Operating system, updates | **you** | provider | provider |
| Program | **you** | provider | provider |
| Network rules, settings | **you** | **you** | **you** |
| Users, passwords, rights | **you** | **you** | **you** |
| Data | **you** | **you** | **you** |

The last three lines are always yours. Most accidents in clouds happen there, and not in the halls of the provider.

## Regions and zones
A **region** is a place on the map, for example `north-1` in Stavanger. A region has several **availability zones**, `north-1a`, `north-1b`, `north-1c`. Each zone is one or more buildings with their own power and network.

- Choose a region near your users, and one where the law allows your data to be. For personal data of people in the EU, that matters.
- Put important things into two zones. A fire or a power cut hits only one.
- Most lists show **one region at a time**. Something in another region is easy to forget.

## The console
The console is the web page of the provider. All of them are built alike: the services and the region at the top, the pages of a service on the left, lists in the middle, details behind each name.

| Skerry | What it is | Names you will meet elsewhere |
|---|---|---|
| Compute | Virtual servers | EC2, Virtual Machines, Compute Engine |
| Storage | Files in buckets | S3, Blob Storage, Cloud Storage |
| Network | Private networks | VPC, Virtual Network |
| Identity | Users and rights | IAM, Entra ID and RBAC |
| Audit log | Who did what | CloudTrail, Activity Log, Audit Logs |

## The command line
Clicking is good for looking. For work that you repeat, use the command. All providers have one.

```
skerry SERVICE OPERATION --option value
skerry compute describe-instances --output table
skerry compute help
```

First it needs an **access key**. It has two halves: the **ID**, like a user name, and the **secret**, like a password. `skerry configure` asks for both, and writes them into `~/.skerry/credentials`. Treat this file like a password. Never put it into Git, a chat or an image.

| Option | Meaning |
|---|---|
| `--region west-1` | Another region, only for this command |
| `--output json`, `text`, `table` | Form of the answer. `json` is the default |
| `--query '...'` | Only a part of the answer |
| `--profile NAME` | Another key from the file |

The answers are JSON: names with values, in braces, and lists in square brackets. `--query` cuts something out of it, with a small language called **JMESPath**:

| Query | Gives |
|---|---|
| `Instances[].Name` | The name of every server |
| `Instances[].[Name,State.Name]` | Two values for each. Good with `--output text` |
| `Instances[].{Name:Name,State:State.Name}` | The same with headings. Good with `--output table` |
| `Instances[?State.Name=='stopped'].Name` | Only the ones that are stopped |
| `length(Instances)` | How many |

Put the query in quotes. Text inside it has single quotes, so use double quotes around the whole.

## Rights, and who did what
Every click and every command is a request to the same door. The cloud asks three things: who are you, may you do this, and it writes the request down. Without a rule that allows it, the answer is `AccessDenied`. That is good. Work with as few rights as you need.

The **audit log** keeps every request: time, user, address, and the error, if there was one.

## What it costs
You pay for what **exists**, not only for what you use.

| Thing | Counted by |
|---|---|
| Server | Hour, while it runs. The size decides the price |
| Disk | Gigabyte and month, also when the server is stopped |
| Public address | Hour, also when nobody uses it |
| Storage | Gigabyte and month |
| Traffic out | Gigabyte. Traffic in is usually free |

A month has about 730 hours. A server for €0.20 an hour is about €146 a month, even if it does nothing.

## Walkthrough
1. Console, look at the other regions: west-1
2. `tide-web` is of the type s1.small: 2 GB
3. `tide-db`, Networking: north-1b
4. `skerry configure`, then `skerry identity get-caller-identity`
5. The answer names the account: 482019375566
6. `skerry compute describe-instances --query "Instances[].{Name:Name,State:State.Name,Type:InstanceType}" --output table`
7. `skerry compute describe-instances --region west-1`
8. `pier-cam` uses Ubuntu 20.04
9. `skerry compute stop-instances --instance-ids i-...`: AccessDenied
10. Audit log, StopInstances: AccessDenied
11. Audit log, RunInstances: martin
12. Billing, Running costs: 146

## Further reading
- [NIST SP 800-145, The NIST Definition of Cloud Computing](https://csrc.nist.gov/pubs/sp/800/145/final)
- [JMESPath tutorial](https://jmespath.org/tutorial.html)
- [Shared responsibility in the cloud, NCSC](https://www.ncsc.gov.uk/collection/cloud/understanding-cloud-services/cloud-security-shared-responsibility-model)
