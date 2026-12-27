# Sockets: talk to a server

Open connections yourself, one byte at a time. Greet a server, speak HTTP by hand, build a small port checker that knows its limits, and use it to find a door that should be closed.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/06-python/12-sockets) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Say hello

### 1. Read `scope.txt`. Then find out at the prompt: which address belongs to the name `api.harbourline.lab`?

Before anything else: `cat scope.txt`. It says what you may touch. Then the first step of each connection: a name becomes an address. Python asks the same service as your browser.

- `python3`, then `import socket`.
- The function is `socket.gethostbyname`. The name goes in as text.

**Answer:** `10.20.4.25`

### 2. Connect to port 22 of `backup01` at the prompt and read what it says. Which version of OpenSSH is it?

SSH servers introduce themselves before you say a word. With three lines of Python you read what scanners read. The version tells you whether updates are missing. Do not forget the timeout: it is a good habit from the first day.

- `s = socket.create_connection(("backup01", 22), timeout=3)`, with two pairs of brackets.
- Then `s.recv(100)` reads up to 100 bytes.

**Answer:** `8.9p1`

### 3. Write `raw.py HOST PATH`: it sends a web request with a socket and prints the first line of the answer, like `HTTP/1.1 200 OK`

A browser is only a program that sends text like this. When you speak HTTP by hand once, tools like proxies lose their mystery. Mind the empty line at the end: without it the server waits for the rest of your question.

```
cat > raw.py << 'EOF'
import socket
import sys

host, path = sys.argv[1], sys.argv[2]
with socket.create_connection((host, 80), timeout=5) as s:
    s.sendall(f"GET {path} HTTP/1.1\r\nHost: {host}\r\nConnection: close\r\n\r\n".encode())
    answer = b""
    while piece := s.recv(4096):
        answer += piece
print(answer.decode().split("\r\n")[0])
EOF
python3 raw.py web01 /
python3 raw.py web01 /old-admin
```

## Open or closed

### 4. `connect_ex()` gives a number and no error, and 0 means open. Which number do you get for port 81 of `web01`?

For one port, exceptions are fine. For a thousand ports a number is more practical. `connect_ex` gives 0 when the door is open. All other numbers are the reasons of the operating system, the same on every Linux.

- Make a socket with `socket.socket()`. Then call `connect_ex` on it.
- `socket.socket().connect_ex(("web01", 81))`, again with two pairs of brackets.

**Answer:** `111`

### 5. Write `check.py HOST PORT`: it prints `open`, `closed` or `no answer`

Three results, three meanings. Closed is an answer: the computer is alive. Silence means a firewall, or a computer that is off. A good tool says which one it was, because the next step depends on it.

```
cat > check.py << 'EOF'
import socket
import sys

host, port = sys.argv[1], int(sys.argv[2])
try:
    with socket.create_connection((host, port), timeout=1):
        print("open")
except ConnectionRefusedError:
    print("closed")
except TimeoutError:
    print("no answer")
EOF
python3 check.py web01 80
python3 check.py web01 81
python3 check.py web01 8443
```

### 6. Write `scan.py HOST FIRST LAST`: it prints every open port in this range

A **port scanner** is a loop around a connection. Yours tries one port after the other. A socket can connect only once, so each port needs a new one. Do not forget that `range` stops before its end.

```
cat > scan.py << 'EOF'
import socket
import sys

host, first, last = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
for port in range(first, last + 1):
    with socket.socket() as s:
        s.settimeout(0.5)
        if s.connect_ex((host, port)) == 0:
            print(port)
EOF
python3 scan.py backup01 1 1000
```

### 7. Check the ports 1 to 6000 of `web01` and compare with `scope.txt`. Which open port is not expected there?

Compare what is with what should be. This is the question behind every port check. Port 5432 belongs to the database PostgreSQL. A database that every computer in the network can reach is one stolen password away from trouble.

- Run your scanner on web01, from 1 to 6000. It takes a moment.
- Compare the list with the last lines of `scope.txt`.

**Answer:** `5432`

## Stay in scope

### 8. Write `scope.py` with `allowed(address)`: True for addresses in 10.20.4.0/24, but not for the printer and not for other networks

One wrong digit, and you check the computer of a stranger. So let the program decide. With `ipaddress` you compare networks and not text: `10.20.40.1` looks similar and is somewhere else.

```
cat > scope.py << 'EOF'
import ipaddress

NETWORK = ipaddress.ip_network("10.20.4.0/24")
PRINTER = ipaddress.ip_address("10.20.4.71")


def allowed(address):
    ip = ipaddress.ip_address(address)
    return ip in NETWORK and ip != PRINTER
EOF
python3 scope.py
```

### 9. Build this into `scan.py`: when the target is not allowed, it says `not in scope` and ends with an error code, before the first connection

The check must come before the first connection, and it must look at the **address**. If you type `printer`, the function would not know what to do with this name. So first the address, then the question, then the work.

```
cat > scan.py << 'EOF'
import socket
import sys

from scope import allowed

host, first, last = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
address = socket.gethostbyname(host)
if not allowed(address):
    sys.exit(f"{host} ({address}) is not in scope")

for port in range(first, last + 1):
    with socket.socket() as s:
        s.settimeout(0.5)
        if s.connect_ex((address, port)) == 0:
            print(port)
EOF
python3 scan.py printer 75 85
python3 scan.py web01 78 82
```

## The whole network

### 10. Write `sweep.py PORT`: it asks all addresses of 10.20.4.0/24, except the printer, and prints those with this port open

Now you turn the question round: not "which ports has this computer?" but "which computers have this port?" Most of the 254 addresses are empty, and each one costs you a second of silence. Threads wait for all of them together.

```
cat > sweep.py << 'EOF'
import ipaddress
import socket
import sys
from concurrent.futures import ThreadPoolExecutor

port = int(sys.argv[1])


def is_open(ip):
    with socket.socket() as s:
        s.settimeout(1)
        return s.connect_ex((str(ip), port)) == 0


hosts = [ip for ip in ipaddress.ip_network("10.20.4.0/24").hosts() if str(ip) != "10.20.4.71"]
with ThreadPoolExecutor(max_workers=50) as pool:
    for ip, found in zip(hosts, pool.map(is_open, hosts)):
        if found:
            print(ip)
EOF
python3 sweep.py 22
```

### 11. Which computer offers the old, unencrypted FTP on port 21? Give its address

FTP is from 1971 and sends names, passwords and files so that everybody on the way can read them. On a server with backups, that is the worst place for it. This goes into the report, with SFTP as a suggestion.

- Your new tool answers this with one command.
- `python3 sweep.py 21`.

**Answer:** `10.20.4.60`

### 12. Write `banners.py FILE`: for each line like `web01 22` it prints host, port and what the server says first, or `(silent)`

An inventory of versions, made by the servers themselves. Some speak first, others are silent, and some ports are closed. Your tool must survive all three. Use `errors="replace"`, because nobody promises you clean text.

```
cat > banners.py << 'EOF'
import socket
import sys

with open(sys.argv[1]) as f:
    for line in f:
        host, port = line.split()
        try:
            with socket.create_connection((host, int(port)), timeout=2) as s:
                text = s.recv(200).decode(errors="replace").strip()
        except TimeoutError:
            text = "(silent)"
        except OSError as error:
            text = f"({error.strerror})"
        print(host, port, text)
EOF
printf 'web01 22\nweb01 80\nbackup01 21\nbackup01 23\n' > list.txt
python3 banners.py list.txt
```
