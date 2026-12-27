# The way of a log line

A new server must be connected. Send its log lines to Watchroom with syslog, teach Watchroom to read a program that writes in its own way, and repair a source whose clock is five hours wrong.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/30-security-operations/03-collecting) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## On the server

### 1. You sit at the new server `quay01`. Somebody has tried wrong passwords with ssh already. In which file on this computer are these lines?

Hardly one hour in the network, and somebody is already knocking. The lines are here, on this computer. As long as they are only here, an attacker who gets in can delete them.

- All logs are in `/var/log`. One of the files is for sign-ins.
- `grep -l` prints only the names of the files in which something was found.

**Answer:** `/var/log/auth.log`

### 2. Write your own line into the log: facility `auth`, severity `notice`, and the text shall contain `Watch House`

With a line of your own you can test the whole way, without waiting for an attacker. Good analysts use `logger` every time that something is connected.

```
logger -p auth.notice "Watch House: test from quay01"
```

### 3. On the wire, facility and severity become one number, the PRI. Which number has `auth.notice`?

Two small tables become one number. You will see it at the beginning of lines from firewalls and switches, and now you can read it.

- Look up the number of `auth` and the number of `notice` in the lesson.
- auth is 4, notice is 5. Facility times 8, plus severity.

**Answer:** `37`

### 4. And the other way round: a line begins with `<165>`. Which facility and severity is that?

Backwards you divide by 8 and look at the rest. The areas local0 to local7 belong to nobody. Many firewalls use local4 or local7, because it can be chosen freely.

- 165 divided by 8: how often does it fit, and what is left?
- 20 times 8 is 160, and 5 is left. Facility 16 is local0, so 20 is...

**Answer:** `local4.notice`

## To Watchroom

### 5. Write a file in `/etc/rsyslog.d/` that sends all messages to `siem01.harbourline.lab`, port 514, with **TCP**

One line, and everything that happens on this server exists twice from now on. The second copy is out of reach for whoever breaks in here.

```
echo '*.* @@siem01.harbourline.lab:514' | sudo tee /etc/rsyslog.d/60-watchroom.conf
```

### 6. Check the settings, then restart `rsyslog`, so that it reads the new file

A program reads its settings when it starts. Check first: with a mistake in the file, rsyslog would start and send nothing, and nobody would tell you.

```
sudo rsyslogd -N1
sudo systemctl restart rsyslog
```

### 7. Send one more line with `logger`, and make sure that it arrives in Watchroom

Never believe that something is connected because a file looks right. Send something, and look whether it arrives.

```
logger -p auth.notice "Watch House: second test"
```

### 8. Look at it with your own eyes: search in **Watchroom** for all lines of this server

From now on, everything on this server can be searched, also when the server is gone. Look at the fields: Watchroom has recognised the program, the facility and the severity by itself.

- Search for `host=quay01`, time range Last 24 hours.

## Make it readable

### 9. ShipSync writes lines that Watchroom cannot read. Open **Sources**, **Parser...**, and turn them into the fields `level`, `depot` and `job`. Every line must fit

Now you teach the machine to read. Look for what is the same in every line: three bars, then the word job and a number. Everything between them gets a name.

- `\|(?<level>\w+)\|(?<depot>\w+)\|job (?<job>\d+) (?<message>.*)` and then "Save the parser".

### 10. Now the question that was impossible before: which depot had the most warnings (`WRN`) in the last 7 days?

The lines were there all the time. But only now can you ask a question about them. This is why somebody in every SOC loves parsers.

- The new fields work like all others: `sourcetype=shipsync:app level=WRN`.
- Add `| top depot`, and choose the last 7 days.

**Answer:** `east`

## The wrong clock

### 11. In **Sources**, look at `depot-east`, the door system in Boston. By how many hours is its last line behind?

New lines come every few minutes, but the last one is always hours old. That is not a silent source. That is a clock that means something else.

- Page Sources, computer `depot-east`.
- The column "Last line", or the detail. Compare with the clock at the bottom left.

**Answer:** `5`

### 12. The lines come at once, but their time is wrong: the system writes the time of Boston and does not say so. Tell Watchroom

Nothing is broken in Boston. The door system writes the time that its people see on the wall. It only does not say so. Watchroom must know it, and corrects all lines at once.

- Choose "UTC-5 (Boston, New York, winter)".

### 13. Judy Marsh is in England, but on 17 November her badge was tried at the door in Boston, and denied. When was that, in UTC?

At 22:44 UTC, somebody signed in from another country with Judy's password. Three minutes later, somebody tried her badge at a door in Boston. With the wrong clock, five hours lay between the two, and nobody would have seen that they belong together.

- Search for `host=depot-east user=judy`, in the last 24 hours.
- Watchroom shows the corrected time on the left. The line itself still says 17:47:10.

**Answer:** `22:47`
