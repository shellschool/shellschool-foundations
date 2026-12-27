# The clock
## compare > Why the time matters
Every line in a log has a time, and it comes from the clock of this computer. Cheap clocks go wrong by a second a day or more. If you want to put the logs of several computers together, all clocks must agree.
? Type `date` in the window Terminal, and directly afterwards in the window web01.
? Compare hours and minutes. web01 is behind.
? 09:14 and 09:06, with the seconds it is 7 minutes and 17 seconds: **7**
! date
! [web01] date
~ ans 8: Count the seconds as well: 09:14:06 and 09:06:49 are only 7 minutes and 17 seconds apart.
~ ans 0: Did you type `date` in two different windows? The second one is `web01`.
## state > chrony, the time service
On Ubuntu servers, **chrony** often looks after the clock. It asks time servers with **NTP** (Network Time Protocol, UDP port 123) and turns the clock slowly to the right time. `chronyc` shows what it does.
? In the window web01: `chronyc tracking`
? It is the last line of the output.
? `Leap status     : Not synchronised`. The answer is **Not synchronised**
! [web01] chronyc tracking
! [web01] chronyc sources
~ ans normal: So it should be. Did you ask on `web01`?
## real > Why the time matters
Now Owen's riddle can be solved. web01 was slow, so all its times are too early. Add the difference, and the story makes sense: at 02:18:31 the firewall lets the stranger in, and shortly after, the log file is gone.
? `cat night/web01.log`, and look for the line with `rm`.
? Add 437 seconds, which are 7 minutes and 17 seconds.
? 02:11:40 and 7:17 make **02:18:57**
! cat night/web01.log
! date -d '2026-11-18 02:11:40 437 seconds' +%T
~ ans 02:04:23: You have subtracted. The clock was slow, so the real time was later.
~ ans 02:18:31: That is when the firewall let him in. When was the file deleted?
## repair > chrony, the time service
The configuration names a server that has been switched off for two years. Nobody noticed, because a computer without a time server runs on without complaint. `iburst` means: ask four times quickly at the start.
? On web01: `sudo nano /etc/chrony/chrony.conf`. Replace the line `server 10.20.4.77 iburst`.
? Three lines: `server ntp1 iburst`, `server ntp2 iburst`, `server ntp3 iburst`. Then `sudo systemctl restart chrony`
? `sudo sed -i 's/^server 10.20.4.77 iburst/server ntp1 iburst\nserver ntp2 iburst\nserver ntp3 iburst/' /etc/chrony/chrony.conf`, then restart, and wait some seconds
! [web01] sudo sed -i 's/^server 10.20.4.77 iburst/server ntp1 iburst\nserver ntp2 iburst\nserver ntp3 iburst/' /etc/chrony/chrony.conf
! [web01] sudo systemctl restart chrony
! [web01] chronyc sources
~ if fileLike(web01:/etc/chrony/chrony.conf, /^server ntp1/m) && !ntpsources(web01, 1): The file is right. Now restart the service: `sudo systemctl restart chrony`
~ if ntpsources(web01, 1) && !ntpsources(web01, 3): Not all three are entered yet. Each server needs a line of its own.
~ cmd /^sudo date -s|^date -s/: That corrects the clock only once, and it will go wrong again. Let chrony do it.
## liar > Several sources
If a computer has only one time server, it believes everything. With three, chrony can compare. Two agree, the third one is five minutes off. chrony calls it a **falseticker** and ignores it.
? On web01: `chronyc sources`
? Look at the second character of each line, and at the last columns.
? `^x ntp3 ... +312s`. The answer is **ntp3**
! [web01] chronyc sources
~ ans ntp1: The star marks the best source. Look for the `x`.
~ ans ntp2: The plus means: also good. Look for the `x`.
## stratum > Several sources
The **stratum** counts the steps to a reference clock, for example an atomic clock or GPS. The clock itself is 0, a computer beside it is 1, and everybody who asks is one step further.
? On web01: `chronyc tracking`, the second line.
? The servers have 2 (see `chronyc sources`), and web01 is one step below.
? Stratum: **3**
! [web01] chronyc tracking
~ ans 2: That is the stratum of the time servers. web01 is one step further away.
~ ans 0: Then the clock is not synchronised yet. Wait a few seconds and ask again.
# All logs in one place
## wire > The syslog protocol
**Syslog** is the way in which programs report events, since the 1980s. Each message has a **facility** (which part of the system) and a **level** (how serious). The classic form is a UDP packet to port 514, in plain text.
? Open the file in the Packet Viewer, and click the only Syslog packet.
? Open the last part in the middle pane, `Syslog message`.
? `Level: WARNING (4)`. The answer is **warning**
~ ans auth: That is the facility, the part of the system. What is the level?
~ ans 4: That is the number of it. What is the name?
## collect > rsyslog, sender and collector
If all computers send their logs to one, you have to look in only one place. And an intruder can no longer wipe out his traces, because they are already somewhere else. TCP notices when messages are lost, UDP does not.
? On log01: `sudo nano /etc/rsyslog.conf`, and remove the `#` in front of the two lines with `imtcp`.
? Then `sudo systemctl restart rsyslog`, and check with `sudo ss -tlnp`.
? `sudo sed -i '/imtcp/s/^#//' /etc/rsyslog.conf`, then `sudo systemctl restart rsyslog`
! [log01] sudo sed -i '/imtcp/s/^#//' /etc/rsyslog.conf
! [log01] sudo systemctl restart rsyslog
~ if fileLike(log01:/etc/rsyslog.conf, /^input\(type="imtcp"/m): The file is right. Now `sudo systemctl restart rsyslog`
~ if listen(log01, 514/udp): That is UDP (`imudp`). For TCP, take the lines with `imtcp`.
## send > rsyslog, sender and collector
A rule has two parts: **what** and **where to**. `*.*` means every facility and every level. One `@` sends with UDP, two `@@` with TCP.
? `sudo` does not work with `>`. Use `sudo nano`, or `tee`.
? `echo '*.* @@log01:514' | sudo tee /etc/rsyslog.d/90-forward.conf`
? Then `sudo systemctl restart rsyslog` and `logger hello`. On log01, `sudo tail /var/log/syslog` shows it.
! [web01] echo '*.* @@log01:514' | sudo tee /etc/rsyslog.d/90-forward.conf
! [web01] sudo systemctl restart rsyslog
! [web01] logger hello
! [log01] sudo tail -3 /var/log/syslog
~ if logged(log01, udp): It arrives, but with UDP. Two `@@` mean TCP.
~ if fileLike(web01:/etc/rsyslog.d/90-forward.conf, /@@log01/): The rule is written. Restart rsyslog on web01, then `logger hello`.
~ cmd /sudo echo .*>/: The shell opens the file before sudo begins, and it has no rights. Use `| sudo tee` instead.
# Logs that one can trust
## forge > What is missing
log01 believes everybody who can reach its port. A stranger could send thousands of false messages, or a single calming one. The name of the computer in a message is only text. So such a port belongs behind a firewall, and the senders should prove who they are.
? `-n` is the server, `-T` means TCP, `-P` is the port, `-t` the name of the program.
? `logger -n log01 -T -P 514 -t firewall 'Nothing has happened'`
? Then look on log01: `sudo tail -2 /var/log/syslog`
! logger -n log01 -T -P 514 -t firewall 'Nothing has happened'
! [log01] sudo tail -2 /var/log/syslog
~ if listen(log01, 6514) && nolisten(log01, 514): The server listens only with TLS already. For this test, give `50-tls.conf` its old name with `.off` again, switch the two `imtcp` lines on, and restart rsyslog on log01.
~ cmd /^logger (?!.*-T)/: Without `-T`, logger tries UDP. Our server listens only for TCP.
## server > Syslog with TLS
With TLS, nobody can read or change the messages on the way, and the sender checks with the certificate that it is talking to the right log server. The usual port is **6514**. rsyslog reads all files in `/etc/rsyslog.d/` that end with `.conf`.
? Look into the prepared file: `cat /etc/rsyslog.d/50-tls.conf.off`. It loads `imtcp` itself, and a module can be loaded only once.
? So the two plain lines in `/etc/rsyslog.conf` must go. Then rename the file with `sudo mv`.
? `sudo sed -i '/imtcp/s/^/#/' /etc/rsyslog.conf`, then `sudo mv /etc/rsyslog.d/50-tls.conf.off /etc/rsyslog.d/50-tls.conf`, then `sudo systemctl restart rsyslog`
! [log01] sudo sed -i '/imtcp/s/^/#/' /etc/rsyslog.conf
! [log01] sudo mv /etc/rsyslog.d/50-tls.conf.off /etc/rsyslog.d/50-tls.conf
! [log01] sudo systemctl restart rsyslog
~ if progLike(log01:rsyslogd, /already in this config/): The module `imtcp` is loaded twice, so TLS is not active. `sudo rsyslogd -N1` shows the complaint. Put `#` in front of the two `imtcp` lines in `/etc/rsyslog.conf`, and restart.
~ if fileLike(log01:/etc/rsyslog.d/50-tls.conf, /6514/): The file has the right name. Now `sudo systemctl restart rsyslog`
~ if listen(log01, 6514): It listens on 6514, but the old port 514 is still open, too.
## client > Syslog with TLS
If you left the old rule, everything would be sent twice, once of it readable. After the change, send a test. A log server that receives nothing looks exactly like a quiet night, so check regularly if every computer still reports.
? On web01: `sudo rm /etc/rsyslog.d/90-forward.conf`, and `sudo mv` for the other file.
? Then `sudo systemctl restart rsyslog` and `logger hello again`.
? All in order: rm, mv, restart, logger. On log01, `sudo tail -2 /var/log/syslog`
! [web01] sudo rm /etc/rsyslog.d/90-forward.conf
! [web01] sudo mv /etc/rsyslog.d/50-tls.conf.off /etc/rsyslog.d/50-tls.conf
! [web01] sudo systemctl restart rsyslog
! [web01] logger hello again
~ if fileLike(web01:/etc/rsyslog.d/50-tls.conf, /6514/): The file has the right name. Restart rsyslog on web01, then `logger hello again`.
~ if !clockok(web01): Is the clock of web01 right? With a wrong time, a certificate may count as not valid.
