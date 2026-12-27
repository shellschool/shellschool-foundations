# The doors of the company

Ten ways lead into Harbourline, and half of them are there for nobody. Find them on the server, in the building and among the people, and close what nobody needs, while the work goes on.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/19-security-concepts/04-attack-surface) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Count the doors

### 1. Look at the map in **Attack Surface**. How many doors are open now?

The map shows the company as an attacker sees it: not as rooms and departments, but as ways in. A dashed red line means that somebody can walk in there now. Look at each door for a moment. Not all of them have a cable.

- The number is in the middle of the building.
- You can also count the entries with `open` in the list below the map.

**Answer:** `10`

### 2. Go to the terminal. How many TCP ports of `web01` can be reached from other computers?

Five of these doors are on the server where you sit. Do not believe the map, ask the server itself. Be careful with the addresses: one of the programs in the list talks only to its own machine.

- `ss -tln` lists the programs that wait for visitors.
- `0.0.0.0` means: from everywhere. `127.0.0.1` means: only this machine.

**Answer:** `5`

## Close what nobody needs

### 3. Nobody needs telnet any more. Stop it, and make sure that it does not come back after a restart

The terminal of the old crane is on the scrap heap since 2023, but its door is still open. Telnet sends passwords as readable text. A program that nobody needs should not get a better password, it should disappear.

```
sudo systemctl disable --now telnet-gateway
```

### 4. What does the program at port 8081 tell every visitor? Find the year of the data in it

The next one was a test, "only for four weeks". Knock at it, as a stranger would. What a visitor learns here without any password is worth a lot to somebody who wants more.

- `curl` fetches a page in the terminal.
- `curl http://localhost:8081/`

**Answer:** `2024`

### 5. Close this door for good, too

Old copies are popular with attackers. They contain real data, nobody updates them, and nobody reads their logs. Paige had forgotten that it exists.

```
sudo systemctl disable --now portal-test
```

## A wall with two gates

### 6. Now the firewall. The portal stays open for everybody, SSH only for `10.20.4.0/24`, and everything else is refused

Three ports are left, and they need three different answers: everybody, only the office, nobody. Refuse everything, and allow what is needed. Write the rules first and switch the firewall on at the end, so that you do not lock Martin out.

```
sudo ufw allow 80/tcp
sudo ufw allow from 10.20.4.0/24 to any port 22 proto tcp
sudo ufw enable
```

### 7. The database still runs. Prove both: the service is active, and the firewall lets nobody reach it

A closed door is only good if the work goes on. The portal still needs its database, on the same machine. Check both sides: the service lives, and no rule lets a stranger in.

```
systemctl status postgresql
sudo ufw status verbose
```

## Doors without a cable

### 8. How many devices still have the password from the factory?

Cameras, printers, a thermostat: small computers that nobody calls a computer. They all came with a password from the factory, and it stands in a manual that everybody can download. Martin has made a list.

- Look at the file: `cat ~/notes/devices.csv`
- `grep -c` counts the lines with a certain word.

**Answer:** `5`

### 9. Back to the map. Guard the small devices and the guest Wi-Fi, so that everybody can still work

Now the other half of the map. For these doors you do not type a command. You decide, and you see what your decision does. Remember: a door that is needed must not be nailed up.

- `Give each of them its own password`, and `A network of its own for guests, only to the internet`.

### 10. Decide about the crane maker

The crane maker is not an enemy. But his network is as good as yours only on a good day, and you do not see it. How many hours a year does he need the door, and how many hours is it open?

- `Closed.
- Martin opens it for one hour, when the maker calls`

### 11. And about the server room and the telephone

The last two cost nothing at all: a key and a sentence. Good protection is not always a product. Often it is a habit that somebody has decided and written down.

- `The key goes to Lily.
- She writes down who takes it`, and the rule that nobody ever asks for a password.

### 12. Only one door should be open now, and no work stands still. Which door is it?

Look at the map again. One red line is left, and it is there on purpose. Ten doors that nobody watched have become one door that everybody knows about. From now on, this one gets your time.

- The list below the map shows the state of each door.
- The customers must come in somewhere.

**Answer:** `80`
