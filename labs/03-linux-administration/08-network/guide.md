# What is broken?
## addr > Four things every server needs
Begin with the server itself: does its network card have an address? `ip a` shows all cards. `lo` is the computer talking to itself, and `eth0` is the first real card.
? The command is `ip`, with the letter a for address.
? `ip -br a` gives a short table. Look at the line of eth0.
? It is **10.20.4.17**. That one is still right in the new room.
~ ans 127.0.0.1: That is `lo`, the computer itself. Look at eth0.
## name > Test from the inside to the outside
You test step by step. A neighbour answers when you use its address, so the cable and the address are fine. It does not answer by name. Something has to translate names into addresses.
? Try both commands from the task, and compare the messages.
? Who translates a name like web01 into a number? It works like a phone book.
? It is **DNS**. The server still asks the phone book of the old room.
~ ans gateway: Good thought, and we will come to that. But a neighbour needs no gateway. What translates names?
~ ans firewall: Then the address would not answer either. What translates names?
## gw > Test from the inside to the outside
Everything outside the own network goes through the **gateway**, the door to the other networks. `ip r` shows the routes. The one that begins with `default` is for everything else.
? Show the routes with `ip r`.
? The address stands after "default via".
? It is **10.20.4.254**. The note says that the gateway in the new room is 10.20.4.1. That is why the backups cannot leave the building.
~ ans 10.20.4.1: That is how it should be. What does `ip r` say now?
# Repair it for good
## plan > Settings that stay
netplan keeps the settings in a file with **YAML**. In YAML, the spaces at the beginning of a line have a meaning, so change only the numbers. Then netplan has to read the file again.
? Open the file with `sudo nano`. Two values are wrong. The right ones are in `~/new-room.txt`.
? The line `via:` is the gateway. The line under `nameservers:` is DNS. After saving, use `netplan` to apply it.
? `via: 10.20.4.1` and `addresses: [10.20.4.2]`. Save, then `sudo netplan apply`.
! sudo sed -i -e 's/10.20.4.254/10.20.4.1/' -e 's/10.99.0.53/10.20.4.2/' /etc/netplan/50-cloud-init.yaml
! sudo netplan apply
~ if has(/etc/netplan/50-cloud-init.yaml, /via: 10\.20\.4\.1$/m) && has(/etc/netplan/50-cloud-init.yaml, /10\.20\.4\.2\b/) && !nic(gw, 10.20.4.1): The file is right. Now let the server use it: `sudo netplan apply`.
~ if has(/etc/netplan/50-cloud-init.yaml, /via: 10\.20\.4\.1$/m) && has(/etc/netplan/50-cloud-init.yaml, /10\.99/): The gateway is right. The DNS server still has the old address.
~ if netplan-error: netplan cannot read the file. Look at the line that it names: are the spaces right, and is there no tab?
~ cmd /^sudo ip (route|r) /: That works now, but it is gone after the next restart. Write it into the netplan file.
## test > Test from the inside to the outside
Never trust a repair that you have not tested. Use the same test that failed at the beginning.
? What did not work before?
? Use the name again, not the address.
? `ping -c 1 web01`. This time it answers.
! ping -c 1 web01
~ cmd /^ping .*10\.20\.4\.20/: That worked before, too. Use the name: `ping -c 1 web01`.
## eth1 > Settings that stay
The second card gets its own section in the same file. It stands on the same level as `eth0:`, so with the same number of spaces. It needs no gateway, because it only talks to the backup network.
? Copy the structure of eth0. You need only the name and the address.
? Under the block of eth0, write `eth1:` with 4 spaces, `addresses:` with 6, and `- 172.16.8.17/24` with 8.
? Add these three lines at the end of the file, with exactly these spaces, save, then `sudo netplan apply`. `ip -br a` shows the result.
! printf '    eth1:\n      addresses:\n        - 172.16.8.17/24\n' | sudo tee -a /etc/netplan/50-cloud-init.yaml
! sudo netplan apply
~ if has(/etc/netplan/50-cloud-init.yaml, /eth1:/) && !nic(eth1, 172.16.8.17/24): The lines are there. Is the `/24` there too, and are the spaces right? Then `sudo netplan apply`.
~ if nic(eth1, 172.16.8.17/24): It works, but only until the next restart. Write it into the netplan file as well.
## hosts > Names without DNS
You do not need a DNS server for one name. The computer looks into `/etc/hosts` first. Each line has an address, a space, and a name.
? Look at the file: `cat /etc/hosts`. You add one line.
? The address comes first: `10.20.4.77 cam01`.
? `echo "10.20.4.77 cam01" | sudo tee -a /etc/hosts`, or use `sudo nano /etc/hosts`.
! echo "10.20.4.77 cam01" | sudo tee -a /etc/hosts
~ if has(/etc/hosts, /^cam01/m): The other way round: first the address, then the name.
~ cmd /^echo .*>> *\/etc\/hosts/: The arrows are done by your own shell, without root rights. Use `| sudo tee -a /etc/hosts`.
# Decide what stays open
## open > What is open?
Every program that waits for connections is a door. `ss -tlnp` lists them. `0.0.0.0` means that everybody can knock, and `127.0.0.1` means only this computer. A test database should never be open to everybody.
? Use `sudo`, or you do not see the names of the programs.
? `sudo ss -tlnp`. Look for a program that is not ssh, nginx or harbour-sync.
? The program dbd listens on `0.0.0.0:`**3306**.
~ ans 80: That is the web server. It is supposed to be open.
~ ans 8712: That one listens on 127.0.0.1, so only this computer can reach it.
## ssh > The firewall: ufw
A firewall blocks everything that you do not allow. You are connected through SSH yourself. So the first rule is always for SSH, **before** you switch it on. Otherwise you cut your own line.
? The command is `ufw`, with `sudo`. You allow something.
? You can write the port or the name of the service.
? `sudo ufw allow ssh`. The rule is stored, but the firewall is still off.
! sudo ufw allow ssh
~ cmd /^sudo ufw enable/: Stop! Allow SSH first. On a real server, you would be locked out now.
## web > The firewall: ufw
The intranet runs on this server, so the web port has to be open as well.
? It is the same command, with another port.
? `80/tcp` is the port of the web server.
? `sudo ufw allow 80/tcp`, or `sudo ufw allow http`.
! sudo ufw allow 80/tcp
## on > The firewall: ufw
Now both rules are there, and you can switch it on. From this moment, everything else is blocked. It also starts at every boot.
? The word is `enable`.
? `sudo ufw enable` warns you about your connection. You have a rule for SSH, so you may say yes.
? `sudo ufw enable`, then `y`. Check with `sudo ufw status verbose`.
! sudo ufw enable
~ cmd /^sudo ufw status/: Still inactive. Switch it on with `sudo ufw enable`.
## only > The firewall: ufw
A rule can also depend on who is asking. The backup server needs the database, and nobody else does. So you name its address in the rule.
? The rule needs three parts: from which address, to where, and which port.
? `ufw allow from ADDRESS to any port NUMBER`
? `sudo ufw allow from 10.20.4.60 to any port 3306`
! sudo ufw allow from 10.20.4.60 to any port 3306
~ if fw(3306, ALLOW, Anywhere): Now everybody may reach the database. Remove that rule: `sudo ufw delete allow 3306`. Then name the address.
## limit > The firewall: ufw
`limit` allows a connection, but blocks an address that tries six times within 30 seconds. A person does not notice. A program that guesses passwords does. The old rule has to go, because the first rule that fits wins.
? Two steps: add the new rule, delete the old one.
? `sudo ufw limit ssh` adds it. You can delete the old one by repeating it after the word `delete`.
? `sudo ufw limit ssh`, then `sudo ufw delete allow ssh`. Check with `sudo ufw status numbered`.
! sudo ufw limit ssh
! sudo ufw delete allow ssh
~ if fw(22, LIMIT) && fw(22, ALLOW): Both rules are there, and the older one wins. Delete it: `sudo ufw delete allow ssh`.
~ if !fw(22, LIMIT) && !fw(22, ALLOW): Careful! Now there is no rule for SSH at all. Add it quickly: `sudo ufw limit ssh`.
