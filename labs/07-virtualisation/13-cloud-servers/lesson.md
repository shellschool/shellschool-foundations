# A server in the cloud

## What you'll learn
- What you decide when you launch a server
- How security groups, subnets and routes protect it
- How to log in, and how to find out why something does not answer
- What the metadata service is, and why it needs care
- The difference between stop and terminate

## What a launch needs
| Decision | Question |
|---|---|
| **Image** | Which system is on the disk? `img-ubuntu2404` |
| **Type** | How many processors, how much memory, what price? `s1.micro` |
| **Key pair** | Who can log in? |
| **Network and subnet** | Where does it stand? |
| **Security group** | Who can talk to it? |
| **User data** | What should it do at the first start? |

**User data** is a script that runs once, as root, during the first start. With it, a server sets itself up, and you can make ten equal ones. Do not put passwords into it: every program on the server can read it.

```
skerry compute run-instances --name web-1 --image-id img-ubuntu2404 \
  --instance-type s1.micro --key-name pier --security-groups open-day \
  --user-data file://setup.sh
```

`file://` in front of a name means: take the content of this file.

## Keys
You log in with SSH and a **key pair**. The provider puts the public half on the server. The private half stays with you. It is shown **once**, when it is made:

```
skerry compute create-key-pair --key-name pier --query KeyMaterial --output text > ~/.ssh/pier.pem
chmod 600 ~/.ssh/pier.pem
ssh -i ~/.ssh/pier.pem ubuntu@192.0.2.44
```

SSH refuses a private key that others can read. The name of the user depends on the image: `ubuntu` for Ubuntu, `admin` for Debian. Password logins are switched off.

## Security groups
A **security group** is a firewall around each server, outside of its system. The rules of this lab are about who may come **in**. There are rules for the way out, too. By default they allow everything, and this lab leaves them alone. Answers to allowed questions go out by themselves.

- There are only rules that **allow**. What no rule allows is dropped, without an answer.
- A new group has no rules, so nothing gets in.
- A server can have several groups. One matching rule is enough.

A rule has a port and a **source**:

| Source | Means |
|---|---|
| `203.0.113.20/32` | Only this one address |
| `203.0.113.0/24` | 256 addresses |
| `0.0.0.0/0` | The whole internet |
| another security group | All servers that have this group |

The number after the slash says how many bits are fixed. `/32` is one address. Module 8 explains it in detail.

```
skerry network create-security-group --group-name open-day --description "Open harbour day"
skerry network authorize-security-group-ingress --group-name open-day --protocol tcp --port 22 --cidr 203.0.113.20/32
skerry network revoke-security-group-ingress --group-name open-day --protocol tcp --port 8080 --cidr 0.0.0.0/0
```

> **Never open 22 (SSH), 3389 (RDP) or a database port to `0.0.0.0/0`.** Machines try these ports on every address of the internet, all day. You saw their marks in the logs of module 3.

## Networks, subnets and routes
Your servers stand in a **private network** of your own. It is cut into **subnets**, one in each zone.

- A **public** subnet has a route for `0.0.0.0/0` to an **internet gateway**.
- A **private** subnet has no such route. Nobody from the internet can reach it.

The front, such as a web server, goes into a public subnet. The database goes into a private one. The map in the console draws this for you.

So four things must be right, before a visitor sees a page:

1. The server is **running**, and has a **public address**
2. Its subnet has a **way to the internet**
3. A **security group** allows the port
4. A **program** listens there

## Look for the fault
| You see | Meaning |
|---|---|
| Timeout: it waits, then gives up | Packets are dropped: number 1, 2 or 3 of the list |
| `Connection refused`, at once | Packets arrive, but no program listens: number 4 |
| `Permission denied (publickey)` | SSH answers, but your key or your user name is wrong |
| `UNPROTECTED PRIVATE KEY FILE` | `chmod 600` on your key |

## The metadata service
From **inside**, every cloud server can ask `169.254.169.254` about itself: its name, type, address, user data. Many programs need that. If the server has a **role**, this address also gives out temporary keys for it.

That is dangerous together with a mistake in a web program. If a stranger can make the program open an address for them, it can fetch the keys and hand them over. This kind of hole is called **SSRF**, server-side request forgery. In 2019, it was the first step of a very large data theft at a bank.

So the newer version wants a **token**. You get it with a PUT request and a special header, which a tricked program usually cannot send:

```
TOKEN=$(curl -s -X PUT -H "X-skerry-metadata-token-ttl-seconds: 600" http://169.254.169.254/latest/api/token)
curl -s -H "X-skerry-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/instance-type
```

Set it to **required** on all servers. Other providers use other header names, but the same address.

## Stop, terminate, and addresses
| | Stop | Terminate |
|---|---|---|
| Server | off, can start again | gone for ever |
| Disk | stays, costs money | deleted |
| Public address | gone, a new one at the next start | gone |

If an address must stay the same, **reserve** one (`allocate-address`), and associate it with the server. A reserved address that nobody uses still costs money. Give it back with `release-address`.

**Termination protection** makes `terminate-instances` fail until somebody switches it off. Use it for databases.

## Walkthrough
1. `skerry compute create-key-pair --key-name pier --query KeyMaterial --output text > ~/.ssh/pier.pem`, `chmod 600 ~/.ssh/pier.pem`
2. `curl https://checkip.skerry.example`: 203.0.113.20
3. Security group `open-day`: 22 from 203.0.113.20/32, 80 from 0.0.0.0/0
4. `skerry compute run-instances ...`
5. `curl` to the public address
6. `ssh -i ~/.ssh/pier.pem ubuntu@ADDRESS`
7. Token, then `instance-type`. `exit`
8. The kiosk: timeout, so the security group
9. `kiosk-sg`: 80 in, 8080 away
10. `kiosk-sg`: 22 only from the office
11. `tide-db` is in the subnet `back`
12. `skerry compute modify-instance-attribute --instance-id tide-db --disable-api-termination`
13. `allocate-address`, `associate-address`
14. `terminate-instances`, `release-address`

## Further reading
- [cloud-init documentation](https://docs.cloud-init.io/en/latest/)
- [Server-Side Request Forgery, OWASP](https://community.owasp.org/attacks/Server_Side_Request_Forgery)
- [NIST SP 800-210, Access Control Guidance for Cloud Systems](https://csrc.nist.gov/pubs/sp/800/210/final)
