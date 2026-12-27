# Sockets: talk to a server

## What you'll learn
- How two programs talk over a network
- How to connect, send and receive in Python
- What open, closed and silent ports look like
- How to build a scanner that stays inside its permission

## Address and port
Every computer in a network has an **address**, like `10.20.4.20`. A **port** is a number from 1 to 65535 that says which program on it you want. A web server listens on 80 and 443, SSH on 22. **DNS** translates names into addresses:

```python
import socket
socket.gethostbyname("web01.harbourline.lab")     # '10.20.4.20'
```

If a name does not exist, you get `socket.gaierror`. You will learn how networks work inside in the next modules. Here you use them.

## Open a connection
A **socket** is the end of a connection in your program, like a telephone receiver.

```python
with socket.create_connection(("files01", 22), timeout=3) as s:
    print(s.recv(100))
```

- Host and port stand together in a **tuple**, so there are two pairs of brackets.
- `timeout=3` says how many seconds you want to wait. **Always** set one. Without it, a silent computer can hold your program for minutes.
- `with` closes the connection at the end.

| You write | Does |
|---|---|
| `s.sendall(data)` | Sends all bytes |
| `s.recv(4096)` | Receives **up to** 4096 bytes, as soon as something is there |
| `s.settimeout(2)` | Sets the time to wait for this socket |
| `s.close()` | Hangs up |

A network carries **bytes**. Encode text before you send it, and decode what you get.

`recv` gives you what has arrived so far. That may be only the first piece. So you collect in a loop, until an empty result says that the other side has hung up:

```python
answer = b""
while piece := s.recv(4096):
    answer += piece
```

## Who speaks first?
Some servers greet you as soon as you connect: SSH, FTP, mail. The greeting is called a **banner**, and often has the version in it. That helps you to find old software, and it helps attackers as well.

Others wait for you. A web server is silent until you ask. The language is **HTTP**, and a request is only text:

```
GET /tides HTTP/1.1
Host: files01
Connection: close

```

Every line ends with `\r\n`, and an **empty line** says "I am finished". Without it, the server waits, and so do you. `Connection: close` asks it to hang up after the answer. The answer begins with a line like `HTTP/1.1 200 OK`.

## Open, closed, silent
| What happens | In Python | It means |
|---|---|---|
| The connection works | No error | **Open**: a program listens |
| Refused at once | `ConnectionRefusedError` | **Closed**: the computer is there, nobody listens |
| Nothing | `TimeoutError` | **Filtered**: a firewall drops the packets, or the computer is off |

All three are special cases of `OSError`, so `except OSError:` catches them together.

For many ports, `connect_ex` is practical: it gives you a number and raises no error. `0` is open, `111` is refused on Linux, and other numbers have other reasons. After a timeout you get `11`.

```python
with socket.socket() as s:
    s.settimeout(0.5)
    result = s.connect_ex(("files01", 445))
```

Each socket connects only once. Make a new one for every port.

## Permission comes first
Checking ports is not an attack, but it is the first step of many. MITRE ATT&CK lists it as T1046. Owners see it in their logs and do not know what you want. Some devices, like old printers and machines in factories, even fail because of it. So professionals work with a **scope**: a written permission that says what, when, who, and whom to call.

Put the scope into your tool. Then a typing mistake cannot get you into trouble. The module `ipaddress` calculates with networks:

```python
import ipaddress
ip = ipaddress.ip_address("192.0.2.77")
ip in ipaddress.ip_network("192.0.2.0/24")     # True
```

`/24` means: the first three numbers are fixed, and the last one may be anything. `network.hosts()` gives you all addresses for computers in it. Translate names into addresses **before** you check, because people type names.

## Many at the same time
254 computers, one second of waiting each: more than four minutes. But your program does nothing in this time. **Threads** let it wait for many at once:

```python
from concurrent.futures import ThreadPoolExecutor

def size(name):
    ...

with ThreadPoolExecutor(max_workers=20) as pool:
    for name, result in zip(names, pool.map(size, names)):
        print(name, result)
```

`pool.map` calls the function for each entry, 20 at the same time, and gives the results in the right order. Do not exaggerate: hundreds of connections per second can bring a small device down.

## The other side
A server is not much longer. It listens on a port and answers. Ports below 1024 need root.

```python
with socket.create_server(("127.0.0.1", 5000)) as server:
    connection, client = server.accept()      # waits for a visitor
    connection.sendall(b"Good morning\n")
    connection.close()
```

For real work there is `nmap`, which does all this better, and you will use it later. When you have built a scanner yourself, you understand what it tells you.

## What is different here
The network in this lab exists only in your browser: a handful of computers of Harbourline. Your programs cannot reach anything outside of it.

## Walkthrough
1. `socket.gethostbyname("api.harbourline.lab")`: 10.20.4.25
2. `socket.create_connection(("backup01", 22)).recv(100)`: OpenSSH 8.9p1
3. `raw.py`: `sendall` with `\r\n` at every line and an empty line, `recv` in a loop
4. `socket.socket().connect_ex(("web01", 81))`: 111
5. `check.py`: `except ConnectionRefusedError`, `except TimeoutError`
6. `scan.py`: a loop over the ports, a new socket each time
7. `python3 scan.py web01 1 6000`: 5432 is not on the list
8. `scope.py`: `ip in NETWORK and ip != PRINTER`
9. `scan.py`: `gethostbyname`, `allowed`, `sys.exit`
10. `sweep.py`: `ThreadPoolExecutor` and `pool.map`
11. `python3 sweep.py 21`: 10.20.4.60
12. `banners.py`: `recv(200)`, and `(silent)` after a timeout

## Further reading
- [Socket programming HOWTO](https://docs.python.org/3.12/howto/sockets.html)
- [The module socket](https://docs.python.org/3.12/library/socket.html)
- [MITRE ATT&CK T1046: network service discovery](https://attack.mitre.org/techniques/T1046/)
- [NIST SP 800-115: security testing](https://csrc.nist.gov/pubs/sp/800/115/final)
