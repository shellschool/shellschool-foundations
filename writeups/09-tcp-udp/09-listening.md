# Who may knock? Listening services

A service that listens on 0.0.0.0 talks to everybody, one on 127.0.0.1 only to its own computer. Look through a database server, and give every service only the audience that it needs.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/09-tcp-udp/09-listening) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Look from inside

### 1. Go to the window `db01`. How many TCP sockets are listening there?

Before you change anything, make a list. The server itself knows best which programs are waiting for visitors.

- Open the window db01. `ss` shows sockets, `-l` only those that listen.
- `ss -tln`: TCP, listening, numbers.

**Answer:** `6`

### 2. Only one of them is not for the network. Which port listens on `127.0.0.1`?

The column Local Address shows how open a door is. `0.0.0.0` takes visitors from everywhere. One service here is more careful.

- Look for the line that does not begin with 0.0.0.0.
- 127.0.0.1 is the computer itself.

**Answer:** `8712`

### 3. Prove it: knock at this port from your computer (`nc -zv db01 8712`), and on `db01` itself at `localhost`

Try what that means. The same port, asked from two places. From outside, the system behaves as if nobody was there.

```
nc -zv db01 8712
[db01] nc -zv localhost 8712
```

## The store without a lock

### 4. Port 6379 is Redis, a data store. Ask it from your computer: `echo PING | nc -N db01 6379`. What does it answer to a complete stranger?

Redis keeps data for other programs: sessions, passwords for a moment, orders. In its normal state it has no password, because it talks only to its own computer. Here it talks to everybody.

- Send the word PING to port 6379, from your computer.
- `echo PING | nc -N db01 6379`

**Answer:** `+PONG`

### 5. Only programs on `db01` need Redis. Let it listen on `127.0.0.1` only

Only programs on db01 use it, so nobody else needs to see it. The comment in the file even says what the usual value is.

```
[db01] sudo sed -i 's/^bind .*/bind 127.0.0.1 -::1/' /etc/redis/redis.conf
[db01] sudo systemctl restart redis-server
```

## The database

### 6. The database is needed by `web01`. Look at the open connections of `db01`: which address **of db01** does web01 use for port 5432?

PostgreSQL is needed by another computer, so localhost alone is not enough. But db01 has two network cards. Find out on which of them the web server comes in.

- `ss -tn` shows open connections. Look for port 5432.
- Local is the side of db01, Peer is web01.

**Answer:** `10.20.5.30`

### 7. Let PostgreSQL listen on this address and on `localhost`, but not in the office

Give the database exactly two addresses: the one that web01 uses, and localhost for the backup on the computer itself. The office does not need it.

```
[db01] sudo sed -i "s/^listen_addresses.*/listen_addresses = 'localhost,10.20.5.30'/" /etc/postgresql/16/main/postgresql.conf
[db01] sudo systemctl restart postgresql
```

## The unknown program

### 8. Nobody has ever heard of port 3000. Which **user** has started the program behind it?

On nobody's list, but open for everybody. The port leads you to the program, and the program to a person.

- `sudo ss -tlnp` shows program and PID. With the PID you can ask `ps`.
- The PID is 3917. `ps -o user,pid,cmd -p 3917`

**Answer:** `tyler`

### 9. Tyler has forgotten it, he says. End the program

Tyler says that it can go. It was started by hand and belongs to no service, so ending the process is enough. It will not come back.

```
[db01] sudo kill 3917
```

## The auditor

### 10. The auditor also asks about Windows. On `pc2`, which **PID** holds port 3389?

On Windows it is the same question with another command. The letters mean: all, numbers, owner.

- The window is pc2. The command is in the task.
- `netstat -ano`. The PID is in the last column.

**Answer:** `1132`

### 11. The last word has the view from outside. Test the ports 22, 3000, 5432, 6379, 8712 and 9100 of `db01` from your computer. How many are open?

You have changed files and looked with ss. Now comes the only test that counts for the auditor: what can a computer in the office really reach?

- A loop saves you some typing. It is in the task.
- `for p in 22 3000 5432 6379 8712 9100; do nc -zv db01 $p; done`

**Answer:** `2`
