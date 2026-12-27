# Look from inside
## count > Port and address
Before you change anything, make a list. The server itself knows best which programs are waiting for visitors.
? Open the window db01. `ss` shows sockets, `-l` only those that listen.
? `ss -tln`: TCP, listening, numbers.
? Count the lines with LISTEN: there are **6**
! [db01] ss -tln
~ ans 7: The first line is only the headline.
~ cmd /^ss -t(n|a|an|na)?$/: Add the l, for listening: `ss -tln`
## inside > Port and address
The column Local Address shows how open a door is. `0.0.0.0` takes visitors from everywhere. One service here is more careful.
? Look for the line that does not begin with 0.0.0.0.
? 127.0.0.1 is the computer itself.
? `127.0.0.1:8712`, so the port is **8712**
! [db01] ss -tln
## both > Port and address
Try what that means. The same port, asked from two places. From outside, the system behaves as if nobody was there.
? In your own terminal: `nc -zv db01 8712`
? In the window db01, the same with `localhost` in place of the name.
? `nc -zv localhost 8712` in the window db01
! nc -zv db01 8712
! [db01] nc -zv localhost 8712
~ if tried(/^nc .*(db01|10\.20\.4\.30) 8712/) && !typed(/^nc .*(localhost|127\.0\.0\.1) 8712/): Refused, although the program is running. Now ask on db01 itself: `nc -zv localhost 8712`
# The store without a lock
## ping > The attack surface
Redis keeps data for other programs: sessions, passwords for a moment, orders. In its normal state it has no password, because it talks only to its own computer. Here it talks to everybody.
? Send the word PING to port 6379, from your computer.
? `echo PING | nc -N db01 6379`
? It answers **+PONG**. No password, no question who you are.
! echo PING | nc -N db01 6379
~ cmd /^ping /: That is another ping. Send the word as text: `echo PING | nc -N db01 6379`
## redis > Change the address
Only programs on db01 use it, so nobody else needs to see it. The comment in the file even says what the usual value is.
? The line begins with `bind` in `/etc/redis/redis.conf`. Change it with `sudo nano`. The password is `shellschool`.
? It should say `bind 127.0.0.1 -::1`. Then restart the service.
? `sudo systemctl restart redis-server`, and check with `ss -tln`
! [db01] sudo sed -i 's/^bind .*/bind 127.0.0.1 -::1/' /etc/redis/redis.conf
! [db01] sudo systemctl restart redis-server
~ if fileLike(db01:/etc/redis/redis.conf, /^bind +127\.0\.0\.1/m) && listen(db01, 6379, *): The file is right, but the program still has its old socket. `sudo systemctl restart redis-server`
~ if nolisten(db01, 6379): Now nobody listens there at all. Does the service run? `systemctl status redis-server`
# The database
## used > Port and address
PostgreSQL is needed by another computer, so localhost alone is not enough. But db01 has two network cards. Find out on which of them the web server comes in.
? `ss -tn` shows open connections. Look for port 5432.
? Local is the side of db01, Peer is web01.
? Under Local Address stands `10.20.5.30:5432`. The address is **10.20.5.30**
! [db01] ss -tn
~ ans 10.20.5.20: That is web01 itself, on the right. Which address of db01 does it use?
~ ans 10.20.4.30: That is the card in the office. Look at the column Local Address of the lines with 5432.
~ cmd /^ss -\w*l/: With `-l` you see only waiting sockets. Without it, you see who is connected.
## postgres > Change the address
Give the database exactly two addresses: the one that web01 uses, and localhost for the backup on the computer itself. The office does not need it.
? The setting is `listen_addresses` in `/etc/postgresql/16/main/postgresql.conf`. It takes a list with commas, in single quotes.
? `listen_addresses = 'localhost,10.20.5.30'`
? Then `sudo systemctl restart postgresql`, and check with `ss -tln`
! [db01] sudo sed -i "s/^listen_addresses.*/listen_addresses = 'localhost,10.20.5.30'/" /etc/postgresql/16/main/postgresql.conf
! [db01] sudo systemctl restart postgresql
~ if listen(db01, 5432, 127.0.0.1) && !listen(db01, 5432, 10.20.5.30): Now it is so safe that web01 cannot work any more. Add the address 10.20.5.30, too.
~ if fileLike(db01:/etc/postgresql/16/main/postgresql.conf, /^listen_addresses.*10\.20\.5\.30/m) && listen(db01, 5432, *): The file is right. Restart the service: `sudo systemctl restart postgresql`
~ if listen(db01, 5432, 10.20.4.30): The office can still see it. Take away 10.20.4.30.
# The unknown program
## owner > From the port to the culprit
On nobody's list, but open for everybody. The port leads you to the program, and the program to a person.
? `sudo ss -tlnp` shows program and PID. With the PID you can ask `ps`.
? The PID is 3917. `ps -o user,pid,cmd -p 3917`
? It runs with the name **tyler**, and the command says `--dev`: a test.
! [db01] sudo ss -tlnp
! [db01] ps -o user,pid,cmd -p 3917
~ ans node: That is the program. Who has started it?
~ ans root: Look at the line with the PID of port 3000. `ps -o user,pid,cmd -p 3917`
## stop > From the port to the culprit
Tyler says that it can go. It was started by hand and belongs to no service, so ending the process is enough. It will not come back.
? `kill` with the PID. The program belongs to somebody else, so you need root.
? `sudo kill 3917`
? Check with `ss -tln` that port 3000 is gone.
! [db01] sudo kill 3917
~ cmd /^kill 3917/: The program belongs to Tyler. Only root may end it: `sudo kill 3917`
~ cmd /^sudo systemctl stop/: It is no service of systemd. Somebody has started it by hand. Use `sudo kill 3917`.
# The auditor
## windows > Windows
On Windows it is the same question with another command. The letters mean: all, numbers, owner.
? The window is pc2. The command is in the task.
? `netstat -ano`. The PID is in the last column.
? In the line with `0.0.0.0:3389` stands **1132**
! [pc2] netstat -ano
~ ans 4: That is the system itself, for example for port 445. Look at the line with 3389.
~ cmd /^ss\b/: On Windows there is no ss. Take `netstat -ano`.
## outside > Inside and outside
You have changed files and looked with ss. Now comes the only test that counts for the auditor: what can a computer in the office really reach?
? A loop saves you some typing. It is in the task.
? `for p in 22 3000 5432 6379 8712 9100; do nc -zv db01 $p; done`
? 22 for the administrators and 9100 for the monitoring: **2**
! for p in 22 3000 5432 6379 8712 9100; do nc -zv db01 $p; done
~ ans 6: So it was in the beginning, more or less. Count the lines with `succeeded!`.
