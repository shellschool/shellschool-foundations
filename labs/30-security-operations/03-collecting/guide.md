# On the server
## file > Files on the computer
Hardly one hour in the network, and somebody is already knocking. The lines are here, on this computer. As long as they are only here, an attacker who gets in can delete them.
? All logs are in `/var/log`. One of the files is for sign-ins.
? `grep -l` prints only the names of the files in which something was found.
? `grep -l 'Failed password' /var/log/*.log` prints **/var/log/auth.log**.
~ ans /var/log/syslog: That one has almost everything else. Sign-ins have a file of their own.
~ ans /var/log: That is the folder. Which file in it?
## own > Files on the computer
With a line of your own you can test the whole way, without waiting for an attacker. Good analysts use `logger` every time that something is connected.
? The command is `logger`. The option `-p` takes facility and severity with a dot between them.
? The text comes last, in quotation marks.
? `logger -p auth.notice "Watch House: test from quay01"`
! logger -p auth.notice "Watch House: test from quay01"
~ cmd /^logger (?!.*-p)/: Good, but without `-p` it is `user.notice` and lands in `/var/log/syslog`. Add `-p auth.notice`.
~ prog logger
## pri > The PRI number
Two small tables become one number. You will see it at the beginning of lines from firewalls and switches, and now you can read it.
? Look up the number of `auth` and the number of `notice` in the lesson.
? auth is 4, notice is 5. Facility times 8, plus severity.
? 4 x 8 + 5 = **37**
~ ans 45: You added 8 once too often. 4 times 8 is 32.
~ ans 20: You multiplied 4 by 5. It is 4 times **8**, plus 5.
~ ans 85: That is authpriv.notice, facility 10. Here it is auth, facility 4.
## back > The PRI number
Backwards you divide by 8 and look at the rest. The areas local0 to local7 belong to nobody. Many firewalls use local4 or local7, because it can be chosen freely.
? 165 divided by 8: how often does it fit, and what is left?
? 20 times 8 is 160, and 5 is left. Facility 16 is local0, so 20 is...
? Facility 20 is local4, severity 5 is notice: **local4.notice**
~ ans local5.notice: Count once more: 16 is local0, 17 is local1, 18 is local2, 19 is local3, 20 is ...
~ ans local4.warning: The severity is the rest of the division: 165 - 160 = 5.
# To Watchroom
## conf > Sending
One line, and everything that happens on this server exists twice from now on. The second copy is out of reach for whoever breaks in here.
? The file must end with `.conf`. Two signs `@@` mean TCP.
? The line is `*.* @@siem01.harbourline.lab:514`. You need the rights of root, and `tee` helps with that.
? `echo '*.* @@siem01.harbourline.lab:514' | sudo tee /etc/rsyslog.d/60-watchroom.conf`
! echo '*.* @@siem01.harbourline.lab:514' | sudo tee /etc/rsyslog.d/60-watchroom.conf
~ if fwd(udp): One `@` is UDP. A lost line would be lost for good. Write two.
~ cmd /sudo echo .*>/: The arrow belongs to your own shell, and that has no rights here. Use `echo '...' | sudo tee file`.
~ cmd /echo \*\.\*/: Without quotation marks, the shell replaces the stars. Put the line in single quotes.
~ prog tee
## start > Sending
A program reads its settings when it starts. Check first: with a mistake in the file, rsyslog would start and send nothing, and nobody would tell you.
? `rsyslogd -N1` checks. `systemctl restart` restarts.
? Both need `sudo`. The service is called `rsyslog`, the program `rsyslogd`.
? `sudo rsyslogd -N1`, then `sudo systemctl restart rsyslog`
! sudo rsyslogd -N1
! sudo systemctl restart rsyslog
~ cmd /systemctl reload/: rsyslog reads new rules only at a restart.
~ cmd /restart rsyslogd/: The service is called `rsyslog`, without a d.
~ if tried(/rsyslogd/) && !fwd.quay01: The settings are checked. Now restart the service.
## arrive > Sending
Never believe that something is connected because a file looks right. Send something, and look whether it arrives.
? The same command as before, with any text that has "Watch House" in it.
? `logger -p auth.notice "Watch House: second test"`
! logger -p auth.notice "Watch House: second test"
~ if arrived.quay01: Something has arrived already, but not your test. Put the words "Watch House" into the text.
~ if !fwd.quay01: rsyslog does not send yet. Have you restarted it?
## see > Sending
From now on, everything on this server can be searched, also when the server is gone. Look at the fields: Watchroom has recognised the program, the facility and the severity by itself.
? Open Watchroom, page Search.
? Every line has a field `host` with the name of the computer.
? Search for `host=quay01`, time range Last 24 hours.
~ if arrived.quay01 && search.n > 0: Search only for this computer: `host=quay01`.
# Make it readable
## parse > From a line to fields
Now you teach the machine to read. Look for what is the same in every line: three bars, then the word job and a number. Everything between them gets a name.
? Open Sources, press "Parser...". Below the pattern you see at once which lines fit and which fields come out.
? The line is: date, bar, level, bar, depot, bar, `job`, number, text. A real bar is written `\|`.
? `\|(?<level>\w+)\|(?<depot>\w+)\|job (?<job>\d+) (?<message>.*)` and then "Save the parser".
~ if parser.try > 0 && parser.try < 100: Some lines do not fit yet. The table shows one of them: what is different in it?
~ if parser.try == 0: Nothing fits. Did you write the bars as `\|`? Without the backslash a bar means "or".
~ if field(shipsync:app, level) && !field(shipsync:app, job): The levels are there. The task also wants `depot` and `job`, with exactly these names.
## use > From a line to fields
The lines were there all the time. But only now can you ask a question about them. This is why somebody in every SOC loves parsers.
? The new fields work like all others: `sourcetype=shipsync:app level=WRN`.
? Add `| top depot`, and choose the last 7 days.
? The depot **east** has the most, 193.
~ ans north: Is the time range "Last 7 days", and did you search only for `level=WRN`?
~ ans south: That one has the fewest. Look at the first line of the table.
# The wrong clock
## late > Time
New lines come every few minutes, but the last one is always hours old. That is not a silent source. That is a clock that means something else.
? Page Sources, computer `depot-east`.
? The column "Last line", or the detail. Compare with the clock at the bottom left.
? It is behind by **5** hours.
~ ans 0: Look at the time of the last line, and then at the clock of Watchroom.
~ if src.open == "depot-east linux:auth": Compare the time of the last line with the time now, 09-something.
## zone > Time
Nothing is broken in Boston. The door system writes the time that its people see on the wall. It only does not say so. Watchroom must know it, and corrects all lines at once.
? Click on `depot-east`. In the detail you can choose a time zone.
? Boston lies in the west, so its clocks are behind: UTC minus something.
? Choose "UTC-5 (Boston, New York, winter)".
~ if zone.depot-east == 1: Now it is even further away. Boston is in the west, so it is UTC **minus**.
~ if zone.depot-east == -8: That is Los Angeles. Now the lines come from the future.
## door > Time
At 22:44 UTC, somebody signed in from another country with Judy's password. Three minutes later, somebody tried her badge at a door in Boston. With the wrong clock, five hours lay between the two, and nobody would have seen that they belong together.
? Search for `host=depot-east user=judy`, in the last 24 hours.
? Watchroom shows the corrected time on the left. The line itself still says 17:47:10.
? It was at **22:47**, that is 17:47 in Boston plus five hours.
~ ans 17:47: That is the time on the wall in Boston. The task asks for UTC.
~ ans 12:47: You went in the wrong direction. Boston is behind UTC, so add the five hours.
