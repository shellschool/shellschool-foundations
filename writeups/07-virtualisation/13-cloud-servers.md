# A server in the cloud

Rent a server, open exactly the doors it needs, log in, find out why another one does not answer, and leave nothing behind that costs money.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/07-virtualisation/13-cloud-servers) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Your own server

### 1. Make a key pair `pier`, and save the private key as `~/.ssh/pier.pem`, readable only for you

Without a key, nobody can log in, not even you. The cloud shows the private half only once, so send it straight into a file. `--query KeyMaterial --output text` cuts out the key itself.

```
mkdir -p ~/.ssh
skerry compute create-key-pair --key-name pier --query KeyMaterial --output text > ~/.ssh/pier.pem
chmod 600 ~/.ssh/pier.pem
```

### 2. The server should accept SSH only from your office. Which public address has the office? Ask `https://checkip.skerry.example`

Your computer has a private address, such as 10.20.4.17. The internet sees another one, the public address of the office. A firewall rule needs that one.

- `curl` can ask a server which address it sees.
- `curl https://checkip.skerry.example`

**Answer:** `203.0.113.20`

### 3. Make a security group `open-day`: SSH only from the address of the office, HTTP from everywhere

A new group lets nothing in. You open exactly two doors. SSH is for you, so only your address gets in. The page is for visitors, so everybody may see it.

```
skerry network create-security-group --group-name open-day --description "Open harbour day"
skerry network authorize-security-group-ingress --group-name open-day --protocol tcp --port 22 --cidr 203.0.113.20/32
skerry network authorize-security-group-ingress --group-name open-day --protocol tcp --port 80 --cidr 0.0.0.0/0
```

### 4. Launch a server `open-day`: Ubuntu 24.04, type `s1.micro`, with your key, your security group, and `setup.sh` as user data

Now put it all together. `setup.sh` installs the web server and writes the page. So you never have to log in to set it up.

```
cd ~
skerry compute run-instances --name open-day --image-id img-ubuntu2404 --instance-type s1.micro --key-name pier --security-groups open-day --user-data file://setup.sh
```

### 5. Open the page of your server with `curl`

The server has a public address now. In real life, the script would need a minute or two, before the page is there.

```
curl $(skerry compute describe-instances --instance-ids open-day --query "Instances[0].PublicIpAddress" --output text)
```

### 6. Log in with your key, as the user `ubuntu`

You are at home in the terminal, so nothing is new here. Only the key is another one, and the user has the name of the system.

```
ssh -i ~/.ssh/pier.pem ubuntu@$(skerry compute describe-instances --instance-ids open-day --query "Instances[0].PublicIpAddress" --output text)
```

### 7. You are on the server. Ask the metadata service for `instance-type`. It wants a token first

Every server can ask this address about itself. It answers only from inside. Look at the two steps: first a token, then the question. A web program that is tricked into opening an address can usually do only the second one.

```
TOKEN=$(curl -s -X PUT -H "X-skerry-metadata-token-ttl-seconds: 600" http://169.254.169.254/latest/api/token)
curl -s -H "X-skerry-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/instance-type
exit
```

## The kiosk

### 8. Now the kiosk. `curl` to its address waits, and then gives up. Another server that has no web program would say "connection refused" at once. What stops you here?

This difference saves hours. Silence means that something throws your packets away. A quick "refused" means that they arrive, but nobody is at home. The lesson has a table for it.

- Try it: `curl` to the public address of `kiosk`. It takes a while, and then "Timeout was reached".
- Look at the inbound rules of `kiosk-sg` in the console. Is port 80 there?

**Answer:** `security group`

### 9. Repair the group `kiosk-sg`: HTTP for everybody. And close the port that nobody uses

Somebody moved the program from port 8080 to 80, and forgot the firewall. This happens every day. Clean up both sides: open what is needed, and close what is not.

```
skerry network authorize-security-group-ingress --group-name kiosk-sg --protocol tcp --port 80 --cidr 0.0.0.0/0
skerry network revoke-security-group-ingress --group-name kiosk-sg --protocol tcp --port 8080 --cidr 0.0.0.0/0
```

### 10. The same group lets the whole internet knock at SSH. Allow it only from the office

This is the most common mistake in clouds. The rule was made for a test, and it stayed. Add the right rule first, then take the wrong one away. In this order, you never lock yourself out.

```
skerry network authorize-security-group-ingress --group-name kiosk-sg --protocol tcp --port 22 --cidr 203.0.113.20/32
skerry network revoke-security-group-ingress --group-name kiosk-sg --protocol tcp --port 22 --cidr 0.0.0.0/0
```

### 11. `tide-db` has no public address, and that is right. In which subnet is it?

The database holds the data, so it stands in the back. Its subnet has no route to the internet. Only servers of the same network can talk to it, and only if the security group agrees.

- Console: Network, Map, shows both subnets and what is in them.
- Or look at the tab Networking of the server.

**Answer:** `back`

## Before and after the weekend

### 12. Nobody should delete `tide-db` by mistake. Turn on its termination protection

One wrong click, and a terminated server is gone, together with its disk. The protection does not stop a bad person with enough rights. But it stops a tired one.

```
skerry compute modify-instance-attribute --instance-id tide-db --disable-api-termination
```

### 13. The poster needs an address that stays, even when the server was stopped. Reserve one, and give it to `open-day`

A normal public address belongs to the server only while it runs. After a stop and a start, it has another one, and the poster is wrong. A reserved address is yours, until you give it back.

```
ADDR=$(skerry compute allocate-address --query AllocationId --output text)
skerry compute associate-address --instance-id open-day --allocation-id $ADDR
```

### 14. It is Sunday. Terminate `open-day`, and give the address back, so that nothing costs money any more

The most expensive servers are the forgotten ones. Clean up on the day when you are done. Terminate deletes the server and its disk. The reserved address is separate, and has to be released.

```
skerry compute terminate-instances --instance-ids open-day
sleep 2; skerry compute release-address --allocation-id $(skerry compute describe-addresses --query "Addresses[0].AllocationId" --output text)
```
