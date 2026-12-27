# QUIC: why UDP is back

## What you'll learn
- Why distance makes websites slow, even on a fast line
- What QUIC adds to UDP, and why it does not stand directly on IP
- What somebody on the way can read, and what not
- How a connection survives a new address
- What to decide about UDP port 443 in a firewall

The lab "From HTTP/1.1 to HTTP/3" in module 14 shows the view of the browser. Here you look at the packets below it.

## Counting round trips
The new server stands overseas. A packet needs 50 ms to get there, and the answer another 50. Such a **round trip** (RTT) takes 100 ms, and no faster line can change that. So the question is how often client and server must wait for each other **before** the first useful byte.

With TCP and TLS 1.3:

```
client                              server
  |---- SYN ------------------------->|
  |<--- SYN, ACK ---------------------|   1 round trip: connected
  |---- ACK, Client Hello ----------->|
  |<--- Server Hello, certificate ----|   2 round trips: encrypted
  |---- GET / ----------------------->|
  |<--- the page ---------------------|   3 round trips
```

`curl` can print these moments, in seconds since the start:

```
curl -s -o /dev/null -w '%{time_connect} %{time_appconnect} %{time_total}\n' https://booking.harbourline.lab/
```

| Variable | The moment when |
|---|---|
| `time_connect` | the connection of TCP was there |
| `time_appconnect` | the encryption was ready, and the request could go out |
| `time_total` | everything had arrived |

If you add `%{http_version}`, you also see which version of HTTP was used.

## What QUIC does differently
QUIC puts both greetings into one. The first packet already carries the Client Hello of TLS. After **one** round trip, the connection is there **and** encrypted. If client and server know each other from before, the client can even send its request together with the first packet. That is called 0-RTT.

Who does which work?

| Work | With TCP | With QUIC |
|---|---|---|
| Find the right program | ports of TCP | ports of UDP |
| Handshake, order, repeats, speed | TCP, in the kernel | QUIC, in the program |
| Encryption | TLS, on top | TLS 1.3, built in, always on |
| Many streams next to each other | HTTP/2 | QUIC |

So UDP itself has not changed. It still promises nothing. All you learned about acknowledgements, repeats and congestion windows is in QUIC again, only one floor higher.

### Why on UDP?
A new transport protocol could stand directly on IP, next to TCP and UDP. It has been tried. But millions of home routers and firewalls only know TCP and UDP, and throw everything else away. And a new kernel takes years to reach everybody. UDP gets through, and a browser is updated in days. That is why Google built QUIC on UDP in 2012. Since 2021 it is a standard, RFC 9000. All large browsers use it, for HTTP/3.

## Reading the packets
In a recording you meet three kinds:

| In the viewer | When | What you can read |
|---|---|---|
| **Initial** | the first packets | version, connection IDs, and the Client Hello |
| **Handshake** | certificate and the end of the greeting | version and connection IDs |
| **Protected Payload** | everything afterwards | one connection ID only |

The Initial is encrypted too, but the key is made from a number in the same packet. So it protects against accidents, not against readers. That is why the viewer can show the **server name** (SNI) in it. Even the acknowledgements are hidden later. With TCP, everybody on the way sees sequence numbers, windows and flags. With QUIC, nobody does.

The first datagram of the client must carry at least **1200 bytes**. If there is not so much to say, it is filled up with zeros. There are two reasons. It tests whether packets of this size get through. And it stops the amplification that you know from the lab about UDP: until the address of the client is proven, the server may send at most **three times** as much as it has received.

## A connection without a fixed address
A TCP connection is its two addresses and two ports. If one of them changes, it is dead, even if nobody has told the other side.

QUIC gives each connection a number of its own, the **connection ID**. The server finds the connection by this number, wherever the packet comes from. It tests the new address with a small question, and goes on.

```
203.0.113.130:46176  --> ID 7c1e...  "page 1"
     (another address, another port)
198.51.100.140:51022 --> ID 7c1e...  "page 2"     the same connection
```

This happens more often than you think. Many routers forget a quiet UDP conversation after a minute or less, and give it a new port. The phone does not even notice.

If the phone **itself** changes, from Wi-Fi to the mobile network, it takes a **fresh** ID. The server has given it some in advance, encrypted. Otherwise somebody on the way could follow a person from network to network by the number.

## What it means for the firewall
QUIC needs **UDP** port 443, not only TCP. Two places matter:

- **In front of your own server.** Everybody opens 443/tcp, and many forget 443/udp. Nothing breaks, because browsers go back to TCP. The site is only slower, and nobody knows why.
- **In front of your own people.** Some companies block UDP 443 on purpose. Their security systems can look into TCP connections, but not into QUIC. That is a decision, not a mistake. Websites still work, over TCP.

What you still see with QUIC allowed: the addresses, the amount of data, and usually the name of the server. What you do not see: flags like RST and FIN. So a firewall can only guess when a conversation is over.

| Option of curl | Does |
|---|---|
| `--http3` | tries QUIC, and TCP a moment later. The first that works is used |
| `--http3-only` | QUIC or nothing. Good for a test |

The `curl` of many Linux systems, also of Ubuntu 24.04, is built without HTTP/3. There, both options give an error. The one in this lab knows them.

## Walkthrough
1. `curl -s -o /dev/null -w '%{time_connect} %{time_appconnect}\n' https://booking.harbourline.lab/`
2. `curl --http3-only https://booking.harbourline.lab/`
3. web01: `sudo ss -ulnp`
4. web01: `sudo ufw status`, and `sudo ufw allow 443/udp`
5. `curl -s -o /dev/null --http3-only -w '%{time_connect} %{time_appconnect}\n' https://booking.harbourline.lab/`
6. Packet Viewer: start a capture on `eth0`, load the page with `--http3-only`, click the first QUIC packet, open `User Datagram Protocol`
7. The same packet: the Info column, or `Server Name` in the Client Hello
8. The later packets: the Info column
9. Open `walk.pcap`, filter `quic`, and look at the Source column
10. A packet from the phone: `Destination Connection ID`
11. Filter `tcp`
12. mary1: `curl -s -o /dev/null --http3 -w '%{http_version}\n' https://booking.harbourline.lab/`

## Further reading
- [RFC 9000: QUIC, a UDP-based multiplexed and secure transport](https://www.rfc-editor.org/rfc/rfc9000)
- [HTTP/3 explained, by Daniel Stenberg](https://http3-explained.haxx.se/)
- [HTTP/3 in curl](https://curl.se/docs/http3.html)
