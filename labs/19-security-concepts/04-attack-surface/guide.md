# Count the doors
## count > All ways in
The map shows the company as an attacker sees it: not as rooms and departments, but as ways in. A dashed red line means that somebody can walk in there now. Look at each door for a moment. Not all of them have a cable.
? The number is in the middle of the building.
? You can also count the entries with `open` in the list below the map.
? There are **10**. All of them.
## listen > Which ports are open?
Five of these doors are on the server where you sit. Do not believe the map, ask the server itself. Be careful with the addresses: one of the programs in the list talks only to its own machine.
? `ss -tln` lists the programs that wait for visitors.
? `0.0.0.0` means: from everywhere. `127.0.0.1` means: only this machine.
? The ports 22, 23, 80, 5432 and 8081 can be reached. That makes **5**.
~ ans 6: One of them listens at 127.0.0.1. Nobody outside can reach it.
~ ans 7: Count only the lines with 0.0.0.0 in front of the port.
~ prog ss
# Close what nobody needs
## telnet > Close, guard or keep
The terminal of the old crane is on the scrap heap since 2023, but its door is still open. Telnet sends passwords as readable text. A program that nobody needs should not get a better password, it should disappear.
? Its service has the name `telnet-gateway`. `systemctl status telnet-gateway` shows it.
? `stop` works until the next restart, `disable` works after it. Together: `disable --now`.
? `sudo systemctl disable --now telnet-gateway`
! sudo systemctl disable --now telnet-gateway
~ if door.telnet == closed: It is stopped. But at the next start of the server it would be back: `sudo systemctl disable telnet-gateway`.
~ if !enabled(telnet-gateway): It will not start any more, but it still runs now: `sudo systemctl stop telnet-gateway`.
~ prog systemctl
## look > Close, guard or keep
The next one was a test, "only for four weeks". Knock at it, as a stranger would. What a visitor learns here without any password is worth a lot to somebody who wants more.
? `curl` fetches a page in the terminal.
? `curl http://localhost:8081/`
? The page says it: a copy of the real bookings, February **2024**. With admin and admin.
~ prog curl
## test > Close, guard or keep
Old copies are popular with attackers. They contain real data, nobody updates them, and nobody reads their logs. Paige had forgotten that it exists.
? It is a service as well. `systemctl list-units --type=service` shows its name.
? The name is `portal-test`.
? `sudo systemctl disable --now portal-test`
! sudo systemctl disable --now portal-test
~ if door.test == closed: It is stopped, but not for good. Use `disable`, too.
~ prog systemctl
# A wall with two gates
## wall > A wall with two gates
Three ports are left, and they need three different answers: everybody, only the office, nobody. Refuse everything, and allow what is needed. Write the rules first and switch the firewall on at the end, so that you do not lock Martin out.
? Everybody may reach the portal: `sudo ufw allow 80/tcp`
? Only the office: `sudo ufw allow from 10.20.4.0/24 to any port 22 proto tcp`
? Then `sudo ufw enable`, and answer `y`. You need no rule for the database, because all the rest is refused.
! sudo ufw allow 80/tcp
! sudo ufw allow from 10.20.4.0/24 to any port 22 proto tcp
! sudo ufw enable
~ if fwon() && door.ssh == open: SSH is still open for the whole world. Delete the general rule (`sudo ufw status numbered`, then `sudo ufw delete` and its number), and allow it only from 10.20.4.0/24.
~ if fwon() && door.ssh == closed: Martin cannot reach the server any more. He needs port 22 from 10.20.4.0/24.
~ if fwon() && door.web == closed: No customer can reach the portal. Allow port 80.
~ cmd /ufw allow 80|ufw allow from/: Good, the rule is stored. When both rules are there, switch the firewall on: `sudo ufw enable`.
~ prog ufw
## db > A wall with two gates
A closed door is only good if the work goes on. The portal still needs its database, on the same machine. Check both sides: the service lives, and no rule lets a stranger in.
? `systemctl status postgresql`
? `sudo ufw status verbose` shows the rules, and what happens to the rest.
? Type both. In the second one you see `deny (incoming)`, and no line for 5432.
! systemctl status postgresql
! sudo ufw status verbose
~ if door.db == open: The database can still be reached from outside. Is there a rule for 5432 that should not be there?
~ if door.db == guarded: The office can still reach the database. Nobody outside of this machine needs it. Remove the rule for 5432.
~ if !active(postgresql): The database does not run any more, and the portal needs it: `sudo systemctl start postgresql`.
# Doors without a cable
## factory > Secure defaults
Cameras, printers, a thermostat: small computers that nobody calls a computer. They all came with a password from the factory, and it stands in a manual that everybody can download. Martin has made a list.
? Look at the file: `cat ~/notes/devices.csv`
? `grep -c` counts the lines with a certain word.
? `grep -c factory ~/notes/devices.csv` gives **5**.
~ ans 3: These are the ones that were changed. How many were not?
~ ans 8: This is the number of all devices. How many of them say `factory`?
## things > Doors without a cable
Now the other half of the map. For these doors you do not type a command. You decide, and you see what your decision does. Remember: a door that is needed must not be nailed up.
? Open `Cameras and printers` and `Guest Wi-Fi` on the map.
? Choose the answer after which people can still work, but strangers cannot get further.
? `Give each of them its own password`, and `A network of its own for guests, only to the internet`.
~ if door.things == closed || door.wifi == closed: Something is switched off that people need. The map says who stands still.
~ if door.things == open && door.wifi == guarded: The Wi-Fi is good. Now the small devices.
~ if door.wifi == open && door.things == guarded: The devices are good. A longer password on the same sheet of paper does not help.
## supplier > Doors without a cable
The crane maker is not an enemy. But his network is as good as yours only on a good day, and you do not see it. How many hours a year does he need the door, and how many hours is it open?
? Read who needs it, and how often.
? About three times a year. So it can be closed the rest of the time.
? `Closed. Martin opens it for one hour, when the maker calls`
~ if door.crane == closed: Cut for ever? On the next failure the ships wait for a technician. Look for the middle way.
~ if door.crane == open: Trust in a person is fine. But the door is open for everybody who gets into his company.
## building > Doors without a cable
The last two cost nothing at all: a key and a sentence. Good protection is not always a product. Often it is a habit that somebody has decided and written down.
? The server room: think about who sees the key every day.
? The telephone: Frank needs a rule that he can hold on to when somebody presses him.
? `The key goes to Lily. She writes down who takes it`, and the rule that nobody ever asks for a password.
~ if door.room == closed || door.phone == closed: This door is needed. Choose an answer that guards it.
~ if door.room == guarded: The room is good. Now the telephone at the front desk.
~ if door.phone == guarded: The telephone is good. Now the server room.
## end > The price of a closed door
Look at the map again. One red line is left, and it is there on purpose. Ten doors that nobody watched have become one door that everybody knows about. From now on, this one gets your time.
? The list below the map shows the state of each door.
? The customers must come in somewhere.
? It is the customer portal, port **80**.
~ ans 22: SSH is guarded: only the office can reach it.
~ ans 443: In this lab the portal is still at port 80. HTTPS was a subject of the module HTTP in depth.
