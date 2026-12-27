# Names
## fail > Names
`api` has the variable `CACHE_HOST=cache`, so it looks for a computer with this name. Test the connection from the place where the fault is: from inside `api`.
? You run a command in a container with `docker exec`.
? The command is `ping -c 1` and the name.
? `docker exec api ping -c 1 cache` answers: bad address. The name is unknown.
! docker exec api ping -c 1 cache
~ cmd /^ping .*cache/: This asks files01, not `api`. Put `docker exec api` in front.
## byip > Names
Both containers are in the default network, so they could reach each other. Only the names are missing. You could use the address, but it can change with the next container.
? `docker inspect` knows it.
? `docker inspect cache | grep IPAddress`
? It is **172.17.0.2**. `docker exec api ping -c 1 172.17.0.2` works.
~ ans 172.17.0.3: That is `api`. Ask for `cache`.
~ ans 172.17.0.1: That is files01, the gateway of this network.
## create > Names
In a network that you make yourself, docker answers questions about names. Every application should have one. It also keeps strangers out.
? The command begins with `docker network`.
? `docker network create` and the name.
? `docker network create harbour`
! docker network create harbour
## join > Names
A running container can join a network without a restart. It gets a second network card, and keeps the first one. Both of them have to be in the new network.
? `docker network connect`, first the network, then the container.
? Do it twice, for `cache` and for `api`.
? `docker network connect harbour cache`, `docker network connect harbour api`
! docker network connect harbour cache
! docker network connect harbour api
~ if innet(cache, harbour) && !innet(api, harbour): `cache` is in. Now `api`.
~ if innet(api, harbour) && !innet(cache, harbour): `api` is in. Now `cache`.
~ cmd /network connect (cache|api) harbour/: The other way round: first the network, then the container.
## visits > Names
Now the API should find Redis. Redis is a small, fast store in memory, and here it counts the visitors.
? Use `curl` on files01.
? `curl localhost:8080/count`
? `curl localhost:8080/count` prints the number of visits. Each call adds one.
! curl localhost:8080/count
~ if web ~ /no cache/: Still no cache. Are both containers in the network `harbour`? `docker network inspect harbour` shows it.
## dns > Names
How does it work? The file `/etc/resolv.conf` tells a Linux system whom to ask for names. In a container, docker writes this file.
? Print the file with `cat`, inside `api`.
? `docker exec api cat /etc/resolv.conf`
? The nameserver is **127.0.0.11**, docker's own DNS server.
~ ans 10.20.4.2: That is the DNS server of the office. It is there when the container is only in the default network.
~ ans 127.0.0.53: That is files01. Look inside the container.
# Doors
## local > Published ports
Port 8080 is open for the whole office at the moment. Only programs on files01 need it. With an address in front of the port, docker opens it only there. Ports are fixed, so you need a new container. It can go into the right network at once.
? `127.0.0.1` is the address that only the computer itself can reach.
? `-p 127.0.0.1:8080:8080` and `--network harbour`. Do not forget `-e CACHE_HOST=cache`.
? `docker rm -f api`, `docker run -d --name api --network harbour -p 127.0.0.1:8080:8080 -e CACHE_HOST=cache registry.harbourline.lab/berth-api:1.5`
! docker rm -f api
! docker run -d --name api --network harbour -p 127.0.0.1:8080:8080 -e CACHE_HOST=cache registry.harbourline.lab/berth-api:1.5
~ if running(api) && boxLike(api, HostConfig.PortBindings, /127\.0\.0\.1/) && !innet(api, harbour): The port is right. But the container is not in `harbour`, so it will not find the cache. Connect it.
~ if running(api) && innet(api, harbour) && !boxLike(api, HostConfig.PortBindings, /127\.0\.0\.1/): The network is right. Now the port: `docker ps` should show 127.0.0.1 in front of it.
## whose > Published ports
The scan found a database. `docker ps` shows for each port who may use it. `0.0.0.0` means all network cards, so everybody. Even the firewall ufw would not help, because docker passes this traffic by.
? Look at the column PORTS.
? You look for `0.0.0.0:` in front of the port, and an arrow.
? It is **debug-db**: 0.0.0.0:5432. And its password is test.
~ ans cache: 6379/tcp has no arrow. It is only a note, and not published.
~ ans api: You have closed that one: 127.0.0.1.
## internal > A network without a way out
A database has no reason to call the internet or the office. An internal network connects containers, and leads nowhere else.
? It is the same command as before, with one more option.
? The option is `--internal`.
? `docker network create --internal backstage`
! docker network create --internal backstage
~ if network(backstage) && !netis(backstage, Internal, true): This network has a way out. Remove it with `docker network rm backstage`, and make it again with `--internal`.
## move > A network without a way out
The open port belongs to the old container, and cannot be changed. So replace it. Without `-p`, no door from outside is opened. The data was only for a test.
? Remove it, and start it again with `--network backstage`, without `-p`.
? PostgreSQL needs a password: `-e POSTGRES_PASSWORD=...`. Choose a better one than test.
? `docker rm -f debug-db`, `docker run -d --name debug-db --network backstage -e POSTGRES_PASSWORD=Quay-Lantern-42 postgres:16-alpine`
! docker rm -f debug-db
! docker run -d --name debug-db --network backstage -e POSTGRES_PASSWORD=Quay-Lantern-42 postgres:16-alpine
~ if running(debug-db) && !boxis(debug-db, HostConfig.PortBindings, {}): The port is still published. Leave `-p` away.
~ if innet(debug-db, bridge): debug-db is in the default network, too. Make it new with `--network backstage`, or disconnect it from `bridge`.
~ if box(debug-db) && !running(debug-db): It has stopped. `docker logs debug-db` says that it wants a password.
## bridge > A network without a way out
`api` may be in two networks at the same time. So it can reach the cache in one and the database in the other, and it is the only one who can.
? Use `docker network connect` once more.
? Then test the name from inside `api`.
? `docker network connect backstage api`, `docker exec api ping -c 1 debug-db`
! docker network connect backstage api
! docker exec api ping -c 1 debug-db
~ if innet(api, backstage) && !innet(api, harbour): `api` has lost its way to the cache. Connect it to `harbour`, too.
~ if innet(api, backstage): Connected. Now test it: `docker exec api ping -c 1 debug-db`.
# The two extremes
## alone > Networks of docker
Some programs need no network at all, for example a converter for files from strangers. With `none`, they cannot call home, whatever they contain.
? The option is `--network none`.
? `docker run --rm --network none alpine:3.20 ip a`. Count the numbered entries.
? Only **1**: `lo`, the container itself.
~ ans 0: `lo` is there, the card with which a computer talks to itself. Count it, too.
## host > Networks of docker
The other extreme is `host`: no separation at all. The container sees all cards and ports of files01. nginx wants its usual port, and there is somebody already.
? Run the command, and read the last lines.
? Look for "bind() to 0.0.0.0:", and "failed".
? nginx could not use port **80**, because the nginx of files01 is there. With its own network, that would be no problem.
~ ans 8080: That is the API. nginx wants another port. Read the message.
