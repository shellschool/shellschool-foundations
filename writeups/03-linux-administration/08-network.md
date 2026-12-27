# Network settings and a firewall

A server has moved to another room, and now nothing finds it. Repair its network, then decide which doors stay open.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/03-linux-administration/08-network) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What is broken?

### 1. Which address does the card `eth0` have?

Begin with the server itself: does its network card have an address? `ip a` shows all cards. `lo` is the computer talking to itself, and `eth0` is the first real card.

- The command is `ip`, with the letter a for address.
- `ip -br a` gives a short table. Look at the line of eth0.

**Answer:** `10.20.4.17`

### 2. `ping -c 1 web01` fails, but `ping -c 1 10.20.4.20` works. What is broken?

You test step by step. A neighbour answers when you use its address, so the cable and the address are fine. It does not answer by name. Something has to translate names into addresses.

- Try both commands from the task, and compare the messages.
- Who translates a name like web01 into a number? It works like a phone book.

**Answer:** `dns`

### 3. Which gateway does the server use now? Compare it with `~/new-room.txt`

Everything outside the own network goes through the **gateway**, the door to the other networks. `ip r` shows the routes. The one that begins with `default` is for everything else.

- Show the routes with `ip r`.
- The address stands after "default via".

**Answer:** `10.20.4.254`

## Repair it for good

### 4. Correct the gateway and the DNS server in the settings, and apply them

netplan keeps the settings in a file with **YAML**. In YAML, the spaces at the beginning of a line have a meaning, so change only the numbers. Then netplan has to read the file again.

```
sudo sed -i -e 's/10.20.4.254/10.20.4.1/' -e 's/10.99.0.53/10.20.4.2/' /etc/netplan/50-cloud-init.yaml
sudo netplan apply
```

### 5. Prove it: reach `web01` by its name

Never trust a repair that you have not tested. Use the same test that failed at the beginning.

```
ping -c 1 web01
```

### 6. Give the second card `eth1` the address `172.16.8.17/24`, for good

The second card gets its own section in the same file. It stands on the same level as `eth0:`, so with the same number of spaces. It needs no gateway, because it only talks to the backup network.

```
printf '    eth1:\n      addresses:\n        - 172.16.8.17/24\n' | sudo tee -a /etc/netplan/50-cloud-init.yaml
sudo netplan apply
```

### 7. Give the camera server the name `cam01`, only on this computer

You do not need a DNS server for one name. The computer looks into `/etc/hosts` first. Each line has an address, a space, and a name.

```
echo "10.20.4.77 cam01" | sudo tee -a /etc/hosts
```

## Decide what stays open

### 8. Something listens to the whole network that should not. Which port has the test database?

Every program that waits for connections is a door. `ss -tlnp` lists them. `0.0.0.0` means that everybody can knock, and `127.0.0.1` means only this computer. A test database should never be open to everybody.

- Use `sudo`, or you do not see the names of the programs.
- `sudo ss -tlnp`. Look for a program that is not ssh, nginx or harbour-sync.

**Answer:** `3306`

### 9. Set up the firewall. First allow SSH, before anything else

A firewall blocks everything that you do not allow. You are connected through SSH yourself. So the first rule is always for SSH, **before** you switch it on. Otherwise you cut your own line.

```
sudo ufw allow ssh
```

### 10. Allow the web server, port 80

The intranet runs on this server, so the web port has to be open as well.

```
sudo ufw allow 80/tcp
```

### 11. Switch the firewall on

Now both rules are there, and you can switch it on. From this moment, everything else is blocked. It also starts at every boot.

```
sudo ufw enable
```

### 12. Only the backup server, `10.20.4.60`, may reach port 3306

A rule can also depend on who is asking. The backup server needs the database, and nobody else does. So you name its address in the rule.

```
sudo ufw allow from 10.20.4.60 to any port 3306
```

### 13. Slow down people who guess passwords: limit SSH instead of allowing it freely

`limit` allows a connection, but blocks an address that tries six times within 30 seconds. A person does not notice. A program that guesses passwords does. The old rule has to go, because the first rule that fits wins.

```
sudo ufw limit ssh
sudo ufw delete allow ssh
```
