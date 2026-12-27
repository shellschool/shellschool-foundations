# Containers that talk

## What you'll learn
- How docker connects containers
- Why names work in one network and not in another
- How to publish a port, and for whom
- How to lock a service away, and how to look for faults

## Networks of docker
Each container has its own network card, address and ports. Docker plugs them into virtual switches, called **networks**.

| Network | Meaning |
|---|---|
| `bridge` | The default. Every container without `--network` lands here |
| your own, `docker network create harbour` | For containers that belong together |
| `host` | No separation: the container uses the network of the host |
| `none` | No network at all |

`bridge` is also the name of the **driver**, the kind of network. Your own networks have it, too. On the host, you can see them with `ip a`: `docker0` is the default bridge, and the others are called `br-...`.

## Names
In a network of your own, docker runs a small DNS server. Every container can reach the others **by name**. In the default bridge, this does not work: there you would need the IP address, and that changes with every new container.

| | Default bridge | Your own network |
|---|---|---|
| Containers find each other by name | no | yes |
| Who is in it? | Everything without `--network`, also strangers | Only what you put there |
| Join and leave while running | - | `docker network connect`, `disconnect` |

So the first rule is: **make a network for every application**.

```
docker network create harbour
docker run -d --name cache --network harbour redis:7-alpine
docker network connect harbour api          for a container that is running already
docker network inspect harbour              who is in it?
```

Inside such a container, `/etc/resolv.conf` names the server `127.0.0.11`. This is docker's own DNS.

## Published ports
Inside a network, containers reach all ports of each other. No option is needed. `-p` opens a door **from outside** to a container.

| Option | Who can use the port |
|---|---|
| no `-p` | Only containers in the same network, and the host |
| `-p 127.0.0.1:8080:80` | Only programs on the host |
| `-p 8080:80` | Everybody who can reach the host, on all its network cards (0.0.0.0) |

`docker ps` shows this in the column PORTS. An entry like `5432/tcp` without an arrow is only a note from the image.

> **A trap with firewalls.** Docker writes its own rules for published ports. On Ubuntu, `ufw` does not see this traffic: a port that you publish with `-p 5432:5432` is open to the outside, even when ufw forbids everything. So publish only what must be public, and use `127.0.0.1` for the rest.

## A network without a way out
```
docker network create --internal backstage
```
Containers in an **internal** network reach each other, but not the internet and not the office. For a database, that is perfect: it does not need to call anybody. If somebody breaks in, they cannot send the data out directly.

A container can be in several networks. The API is in `harbour` and in `backstage`, and is the only connection between the two:

```
 files01 --127.0.0.1:8080-->  api  <--harbour-->  cache
                               |
                           backstage
                               |
                           debug-db
```

This is segmentation again, like with virtual machines in lab 3.

## Look for faults
| Question | Command |
|---|---|
| Which networks and addresses? | `docker inspect api`, `docker network inspect harbour` |
| Does the name work? | `docker exec api ping -c 1 cache` |
| Does the port answer? | `docker exec api wget -qO- http://web:80` |
| The image has no tools? | `docker run --rm --network container:api alpine:3.20 ip a` |

The last line is a nice trick: a second container with all your tools joins the network of the first one, and sees exactly what it sees.

| Message | Meaning |
|---|---|
| `bad address 'cache'` | The name is unknown: wrong network, or a spelling mistake |
| `Connection refused` | The computer is there, but nobody listens on this port |
| No answer, timeout | No way there, or a firewall |

## Walkthrough
1. `docker exec api ping -c 1 cache`: bad address
2. `docker inspect cache`: 172.17.0.2
3. `docker network create harbour`
4. `docker network connect harbour cache`, `docker network connect harbour api`
5. `curl localhost:8080/count`
6. `docker exec api cat /etc/resolv.conf`: 127.0.0.11
7. `docker rm -f api`, `docker run -d --name api --network harbour -p 127.0.0.1:8080:8080 -e CACHE_HOST=cache registry.harbourline.lab/berth-api:1.5`
8. `docker ps`: debug-db with 0.0.0.0:5432
9. `docker network create --internal backstage`
10. `docker rm -f debug-db`, `docker run -d --name debug-db --network backstage -e POSTGRES_PASSWORD=test postgres:16-alpine`
11. `docker network connect backstage api`, `docker exec api ping -c 1 debug-db`
12. `docker run --rm --network none alpine:3.20 ip a`: only lo
13. Port 80 belongs to the nginx of files01

## Further reading
- [Networking overview, Docker documentation](https://docs.docker.com/engine/network/)
- [Bridge networks](https://docs.docker.com/engine/network/drivers/bridge/)
- [Docker and firewalls, with ufw](https://docs.docker.com/engine/network/packet-filtering-firewalls/)
