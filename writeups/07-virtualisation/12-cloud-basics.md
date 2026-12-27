# Somebody else's computer

What a cloud is, where it is, what it costs, and who is responsible for what. A first tour with the console and the command line.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/07-virtualisation/12-cloud-basics) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A tour of the console

### 1. Look around in the Cloud Console. Three servers run in `north-1`. One more server runs in another region. In which one?

The console shows one region at a time, and starts with `north-1`. Whatever is somewhere else, you do not see. Forgotten servers love such places.

- The Console Home has a list with all regions.
- Or change the region at the top right, and open Compute, Instances.

**Answer:** `west-1`

### 2. Open the server `tide-web`. How much memory does it have?

A server has a **type**, which decides about processors, memory and price. The names of types look strange at first. The details translate them.

- Choose the region north-1, then Compute, Instances, and click the name `tide-web`.
- The line Type in the details says it all.

**Answer:** `2`

### 3. A region has several zones. In which zone is the database server `tide-db`?

If the building with the database has a power cut, the web server in another zone goes on. It cannot do much without its data, of course. A copy of the database in a second zone would help.

- Open the server `tide-db`, and its tab Networking.
- Or look at Network, Map: every subnet belongs to one zone.

**Answer:** `north-1b`

## The command line

### 4. Now the command line. Give `skerry` your key and the region `north-1`. Then ask it who you are

The command needs to know who you are. It reads your key from the folder `~/.skerry`. The first question to a new key is always: who am I?

```
skerry configure set access_key_id SKAK7Q2M9XH4T8LW3RBN
skerry configure set secret_access_key 9fK2vXw7LrTq4ZsYb8NcHd3PmGj6RaEu5VxQk1Wt
skerry configure set region north-1
skerry identity get-caller-identity
```

### 5. Every account has a number. Which one is it here?

The number of the account is in every full name of a resource. It is not secret, but you will need it for support, and in policies.

- It is in the answer to your last command.
- The line `Account`, twelve digits.

**Answer:** `482019375566`

### 6. Show the servers of `north-1` as a table with only the name, the state and the type

The full answer is long, because it says everything. With `--query` you choose, and with `--output table` you can read it. This way, you ask the same question every morning in one second.

```
skerry compute describe-instances --query "Instances[].{Name:Name,State:State.Name,Type:InstanceType}" --output table
```

### 7. Your key works in all regions. List the servers of `west-1`, without changing your settings

You do not have to change your settings for one question. An option on the command line is stronger than the file.

```
skerry compute describe-instances --region west-1
```

### 8. The provider takes care of the machines, but the system on a server is your job. One server uses an image that gets no free updates any more. Which server?

The provider keeps the hall cool and the hypervisor up to date. It does not touch your Linux. Ubuntu 20.04 got its last free security updates in May 2025. A server with it is slowly collecting holes.

- The details of a server name its image. In JSON, it is `ImageId`.
- `skerry compute describe-images` tells you what is behind an id. `img-ubuntu2004` is the old one.

**Answer:** `pier-cam`

## Rights and money

### 9. Nobody seems to need `old-test`. Try to stop it. What does the cloud say?

You have the policy ReadOnlyAccess. It allows looking, and nothing else. So you cannot break anything by accident, and neither can somebody who steals your key.

```
skerry compute stop-instances --instance-ids old-test
```

### 10. Your attempt was written down. Find it in the audit log. Which error code does the event have?

The audit log keeps failed attempts, too. For a defender, they are gold: many refusals in a short time can mean that somebody tries out a stolen key.

- Open Audit log in the console, and click your event StopInstances.
- Or: `skerry audit lookup-events --max-items 3`

**Answer:** `accessdenied`

### 11. The log also knows who started `old-test`. Who was it?

Before you complain about a strange server, ask the log. It knows who, when, and from which address.

- A new server is made with the operation RunInstances. Search for it in the event history.
- `skerry audit lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=RunInstances`

**Answer:** `martin`

### 12. Now the question of Mary. What does `old-test` cost in a full month, in whole euros?

A server that does nothing costs as much as one that works hard. This one has four processors and 16 GB, for a test that ended weeks ago. Mary will like this answer.

- Billing, Running costs, lists everything that exists, the most expensive first.
- You can also calculate: €0.20 an hour, and 730 hours.

**Answer:** `146`
