# Say hello
## name > Address and port
Before anything else: `cat scope.txt`. It says what you may touch. Then the first step of each connection: a name becomes an address. Python asks the same service as your browser.
? `python3`, then `import socket`.
? The function is `socket.gethostbyname`. The name goes in as text.
? `socket.gethostbyname("api.harbourline.lab")` gives **10.20.4.25**.
~ ans 10.20.4.20: That is web01. Ask for api.harbourline.lab.
## hello > Who speaks first?
SSH servers introduce themselves before you say a word. With three lines of Python you read what scanners read. The version tells you whether updates are missing. Do not forget the timeout: it is a good habit from the first day.
? `s = socket.create_connection(("backup01", 22), timeout=3)`, with two pairs of brackets.
? Then `s.recv(100)` reads up to 100 bytes.
? You read `SSH-2.0-OpenSSH_8.9p1 Ubuntu-...`, so the version is **8.9p1**.
~ ans 2.0: That is the version of the protocol SSH. The version of the program stands behind OpenSSH_.
~ ans 9.6p1: That is web01 or files01. backup01 is older.
## raw > Who speaks first?
A browser is only a program that sends text like this. When you speak HTTP by hand once, tools like proxies lose their mystery. Mind the empty line at the end: without it the server waits for the rest of your question.
? The request has three lines and an empty one. Each ends with `\r\n`.
? `f"GET {path} HTTP/1.1\r\nHost: {host}\r\nConnection: close\r\n\r\n".encode()`, sent with `sendall`.
? Collect the answer: `while piece := s.recv(4096): answer += piece`, in two lines. Then `print(answer.decode().split("\r\n")[0])`.
! cat > raw.py << 'EOF'
! import socket
! import sys
! 
! host, path = sys.argv[1], sys.argv[2]
! with socket.create_connection((host, 80), timeout=5) as s:
!     s.sendall(f"GET {path} HTTP/1.1\r\nHost: {host}\r\nConnection: close\r\n\r\n".encode())
!     answer = b""
!     while piece := s.recv(4096):
!         answer += piece
! print(answer.decode().split("\r\n")[0])
! EOF
! python3 raw.py web01 /
! python3 raw.py web01 /old-admin
~ if pyerrLike(/a bytes-like object is required/) && failed(raw): Sockets send bytes. Put `.encode()` behind the text.
~ if pyerrLike(/timed out/) && failed(raw): The server is still waiting for the end of your question. Does it end with `\r\n\r\n`? And did you ask for `Connection: close`?
~ if failed(raw, another server) && !failed(raw, the start page of web01): The host comes from the command line too, in the connection and in the line `Host:`.
# Open or closed
## number > Open, closed, silent
For one port, exceptions are fine. For a thousand ports a number is more practical. `connect_ex` gives 0 when the door is open. All other numbers are the reasons of the operating system, the same on every Linux.
? Make a socket with `socket.socket()`. Then call `connect_ex` on it.
? `socket.socket().connect_ex(("web01", 81))`, again with two pairs of brackets.
? The answer is **111**, "Connection refused": the computer is there, and nobody listens on port 81.
~ ans 0: That means open. Did you ask for port 81?
~ ans 11: That is the number after a timeout. Ask for port 81 of web01.
## check > Open, closed, silent
Three results, three meanings. Closed is an answer: the computer is alive. Silence means a firewall, or a computer that is off. A good tool says which one it was, because the next step depends on it.
? Try to connect with a timeout of one second. What can happen?
? Two exceptions: `ConnectionRefusedError` and `TimeoutError`.
? `try:` with `with socket.create_connection((host, port), timeout=1): print("open")`, then `except ConnectionRefusedError:` prints closed and `except TimeoutError:` prints no answer.
! cat > check.py << 'EOF'
! import socket
! import sys
! 
! host, port = sys.argv[1], int(sys.argv[2])
! try:
!     with socket.create_connection((host, port), timeout=1):
!         print("open")
! except ConnectionRefusedError:
!     print("closed")
! except TimeoutError:
!     print("no answer")
! EOF
! python3 check.py web01 80
! python3 check.py web01 81
! python3 check.py web01 8443
~ if pyLike(check.py, /except OSError|except:/) && failed(check, web01 port 8443): Refused and timed out are two different results. Catch both by their names.
~ if pyerrLike(/an integer is required|'str' object cannot be interpreted as an integer/) && failed(check): The port must be a number: `int(sys.argv[2])`.
~ if pyLike(check.py, /create_connection\([^)]*\)/) && !pyLike(check.py, /timeout/): Without a timeout, port 8443 holds your program for two minutes. Add `timeout=1`.
## scan > Open, closed, silent
A **port scanner** is a loop around a connection. Yours tries one port after the other. A socket can connect only once, so each port needs a new one. Do not forget that `range` stops before its end.
? `for port in range(first, last + 1):`, and in it a new socket with a short timeout.
? `with socket.socket() as s:`, then `s.settimeout(0.5)`, then `if s.connect_ex((host, port)) == 0:` and print.
? Three arguments: `host, first, last = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])`.
! cat > scan.py << 'EOF'
! import socket
! import sys
! 
! host, first, last = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
! for port in range(first, last + 1):
!     with socket.socket() as s:
!         s.settimeout(0.5)
!         if s.connect_ex((host, port)) == 0:
!             print(port)
! EOF
! python3 scan.py backup01 1 1000
~ if pyLike(scan.py, /range\(first, last\)/): The last port is missing. Write `last + 1`.
~ if failed(scan) && pyLike(scan.py, /^s = socket/m): One socket for all ports does not work. Make a new one inside of the loop.
## extra > Permission comes first
Compare what is with what should be. This is the question behind every port check. Port 5432 belongs to the database PostgreSQL. A database that every computer in the network can reach is one stolen password away from trouble.
? Run your scanner on web01, from 1 to 6000. It takes a moment.
? Compare the list with the last lines of `scope.txt`.
? 22, 80 and 443 are expected. **5432** is not.
~ ans 443: That one is expected: HTTPS. Compare with the list in scope.txt.
~ ans 3389: That was in an older inventory. What does your scanner find today?
# Stay in scope
## scope > Permission comes first
One wrong digit, and you check the computer of a stranger. So let the program decide. With `ipaddress` you compare networks and not text: `10.20.40.1` looks similar and is somewhere else.
? `import ipaddress`. An address and a network are two different things there.
? `ipaddress.ip_address(address) in ipaddress.ip_network("10.20.4.0/24")` is True or False.
? `return ip in NETWORK and ip != PRINTER`, where `PRINTER` is `ipaddress.ip_address("10.20.4.71")`.
! cat > scope.py << 'EOF'
! import ipaddress
! 
! NETWORK = ipaddress.ip_network("10.20.4.0/24")
! PRINTER = ipaddress.ip_address("10.20.4.71")
! 
! 
! def allowed(address):
!     ip = ipaddress.ip_address(address)
!     return ip in NETWORK and ip != PRINTER
! EOF
! python3 scope.py
~ if pyLike(scope.py, /startswith\(["']10\.20\.4["']\)/): `10.20.40.1` begins like this too. Use `ipaddress`, or at least the point at the end.
~ if failed(scope, the printer): Compare the same kind of values: `ip_address(...)` with `ip_address(...)`, or text with text.
## refuse > Permission comes first
The check must come before the first connection, and it must look at the **address**. If you type `printer`, the function would not know what to do with this name. So first the address, then the question, then the work.
? `from scope import allowed` gives you your own function.
? `address = socket.gethostbyname(host)` stands before the question.
? `if not allowed(address):` with `sys.exit(f"{host} ({address}) is not in scope")`, above the loop.
! cat > scan.py << 'EOF'
! import socket
! import sys
! 
! from scope import allowed
! 
! host, first, last = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
! address = socket.gethostbyname(host)
! if not allowed(address):
!     sys.exit(f"{host} ({address}) is not in scope")
! 
! for port in range(first, last + 1):
!     with socket.socket() as s:
!         s.settimeout(0.5)
!         if s.connect_ex((address, port)) == 0:
!             print(port)
! EOF
! python3 scan.py printer 75 85
! python3 scan.py web01 78 82
~ if pyerrLike(/does not appear to be an IPv4 or IPv6 address/) && failed(refuse): `allowed` got a name. Translate it first: `socket.gethostbyname(host)`.
~ if failed(refuse, the printer by its name) && pyLike(scan.py, /print\(.*not in scope/): Say it with `sys.exit(...)`, so that the program ends there with an error code.
# The whole network
## sweep > Many at the same time
Now you turn the question round: not "which ports has this computer?" but "which computers have this port?" Most of the 254 addresses are empty, and each one costs you a second of silence. Threads wait for all of them together.
? Write a function `is_open(ip)` that answers True or False for one address.
? `ipaddress.ip_network("10.20.4.0/24").hosts()` gives all addresses. Leave out the printer.
? `with ThreadPoolExecutor(max_workers=50) as pool:`, then `for ip, found in zip(hosts, pool.map(is_open, hosts)):` and print when `found`.
! cat > sweep.py << 'EOF'
! import ipaddress
! import socket
! import sys
! from concurrent.futures import ThreadPoolExecutor
! 
! port = int(sys.argv[1])
! 
! 
! def is_open(ip):
!     with socket.socket() as s:
!         s.settimeout(1)
!         return s.connect_ex((str(ip), port)) == 0
! 
! 
! hosts = [ip for ip in ipaddress.ip_network("10.20.4.0/24").hosts() if str(ip) != "10.20.4.71"]
! with ThreadPoolExecutor(max_workers=50) as pool:
!     for ip, found in zip(hosts, pool.map(is_open, hosts)):
!         if found:
!             print(ip)
! EOF
! python3 sweep.py 22
~ if failed(sweep, port 80 without the printer): The printer is on your list, and Lens is already on her way to it. Leave out 10.20.4.71.
~ if pyerrLike(/str, bytes or bytearray expected, not IPv4Address/) && failed(sweep): A socket wants text: `str(ip)`.
~ if pyerrLike(/'generator' object/) && failed(sweep): You need the addresses twice. Make a list of them first.
## ftp > Many at the same time
FTP is from 1971 and sends names, passwords and files so that everybody on the way can read them. On a server with backups, that is the worst place for it. This goes into the report, with SFTP as a suggestion.
? Your new tool answers this with one command.
? `python3 sweep.py 21`.
? It is **10.20.4.60**, the server backup01.
~ ans 10.20.4.17: That one has port 22 and 445 open, but not 21. Run `python3 sweep.py 21`.
## banners > Who speaks first?
An inventory of versions, made by the servers themselves. Some speak first, others are silent, and some ports are closed. Your tool must survive all three. Use `errors="replace"`, because nobody promises you clean text.
? For each line: `host, port = line.split()`, connect, `recv(200)`, print.
? A web server says nothing. After the timeout you get a `TimeoutError`: that is `(silent)`.
? `except TimeoutError: text = "(silent)"`, then `except OSError as error:` for closed ports. In this order, because a TimeoutError is an OSError too.
! cat > banners.py << 'EOF'
! import socket
! import sys
! 
! with open(sys.argv[1]) as f:
!     for line in f:
!         host, port = line.split()
!         try:
!             with socket.create_connection((host, int(port)), timeout=2) as s:
!                 text = s.recv(200).decode(errors="replace").strip()
!         except TimeoutError:
!             text = "(silent)"
!         except OSError as error:
!             text = f"({error.strerror})"
!         print(host, port, text)
! EOF
! printf 'web01 22\nweb01 80\nbackup01 21\nbackup01 23\n' > list.txt
! python3 banners.py list.txt
~ if failed(banners, one that is closed) && !failed(banners, two that talk): One closed port, and the rest of the list is lost. Catch `OSError` for each line.
~ if failed(banners, one that waits for you) && pyLike(banners.py, /except OSError/): `OSError` comes first and catches the timeout too. Put `except TimeoutError:` above it.
