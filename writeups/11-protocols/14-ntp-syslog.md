# NTP and syslog: the right time, in one place

Two quiet services decide if you can explain an attack afterwards. Repair a clock, choose time servers that cannot fool you, and bring all logs to a computer that the intruder cannot reach.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/11-protocols/14-ntp-syslog) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The clock

### 1. Type `date` in your own terminal, and then in the window `web01`. By how many **minutes** is the clock of web01 wrong? Leave out the seconds

Every line in a log has a time, and it comes from the clock of this computer. Cheap clocks go wrong by a second a day or more. If you want to put the logs of several computers together, all clocks must agree.

- Type `date` in the window Terminal, and directly afterwards in the window web01.
- Compare hours and minutes. web01 is behind.

**Answer:** `7`

### 2. Ask the time service on `web01` how it feels: `chronyc tracking`. What stands behind **Leap status**?

On Ubuntu servers, **chrony** often looks after the clock. It asks time servers with **NTP** (Network Time Protocol, UDP port 123) and turns the clock slowly to the right time. `chronyc` shows what it does.

- In the window web01: `chronyc tracking`
- It is the last line of the output.

**Answer:** `Not synchronised`

### 3. The clock of web01 was **437 seconds slow** last night. `night/web01.log` says that the log file was deleted at 02:11:40. When was it really?

Now Owen's riddle can be solved. web01 was slow, so all its times are too early. Add the difference, and the story makes sense: at 02:18:31 the firewall lets the stranger in, and shortly after, the log file is gone.

- `cat night/web01.log`, and look for the line with `rm`.
- Add 437 seconds, which are 7 minutes and 17 seconds.

**Answer:** `02:18:57`

### 4. On `web01`, the old time server is gone. Enter `ntp1`, `ntp2` and `ntp3` in `/etc/chrony/chrony.conf` instead, each with `iburst`, and restart the service `chrony`

The configuration names a server that has been switched off for two years. Nobody noticed, because a computer without a time server runs on without complaint. `iburst` means: ask four times quickly at the start.

```
[web01] sudo sed -i 's/^server 10.20.4.77 iburst/server ntp1 iburst\nserver ntp2 iburst\nserver ntp3 iburst/' /etc/chrony/chrony.conf
[web01] sudo systemctl restart chrony
[web01] chronyc sources
```

### 5. One of the three time servers tells nonsense. `chronyc sources` marks it with an **x**. Which one?

If a computer has only one time server, it believes everything. With three, chrony can compare. Two agree, the third one is five minutes off. chrony calls it a **falseticker** and ignores it.

- On web01: `chronyc sources`
- Look at the second character of each line, and at the last columns.

**Answer:** `ntp3`

### 6. `chronyc tracking` again. Which **stratum** does web01 have now?

The **stratum** counts the steps to a reference clock, for example an atomic clock or GPS. The clock itself is 0, a computer beside it is 1, and everybody who asks is one step further.

- On web01: `chronyc tracking`, the second line.
- The servers have 2 (see `chronyc sources`), and web01 is one step below.

**Answer:** `3`

## All logs in one place

### 7. Now the logs. The firewall already sends its messages to `log01`, and `/srv/captures/syslog.pcap` shows one of them. Which **level** does it have?

**Syslog** is the way in which programs report events, since the 1980s. Each message has a **facility** (which part of the system) and a **level** (how serious). The classic form is a UDP packet to port 514, in plain text.

- Open the file in the Packet Viewer, and click the only Syslog packet.
- Open the last part in the middle pane, `Syslog message`.

**Answer:** `warning`

### 8. Let `log01` listen for messages over **TCP** on port 514. The two lines with `imtcp` are ready in `/etc/rsyslog.conf`. Restart `rsyslog` afterwards

If all computers send their logs to one, you have to look in only one place. And an intruder can no longer wipe out his traces, because they are already somewhere else. TCP notices when messages are lost, UDP does not.

```
[log01] sudo sed -i '/imtcp/s/^#//' /etc/rsyslog.conf
[log01] sudo systemctl restart rsyslog
```

### 9. On `web01`, write the rule `*.* @@log01:514` into a new file `/etc/rsyslog.d/90-forward.conf`, and restart `rsyslog`. Then send a test with `logger hello`

A rule has two parts: **what** and **where to**. `*.*` means every facility and every level. One `@` sends with UDP, two `@@` with TCP.

```
[web01] echo '*.* @@log01:514' | sudo tee /etc/rsyslog.d/90-forward.conf
[web01] sudo systemctl restart rsyslog
[web01] logger hello
[log01] sudo tail -3 /var/log/syslog
```

## Logs that one can trust

### 10. How much can one believe such a log? Send a false message from **your** computer: `logger -n log01 -T -P 514 -t firewall 'Nothing has happened'`

log01 believes everybody who can reach its port. A stranger could send thousands of false messages, or a single calming one. The name of the computer in a message is only text. So such a port belongs behind a firewall, and the senders should prove who they are.

```
logger -n log01 -T -P 514 -t firewall 'Nothing has happened'
[log01] sudo tail -2 /var/log/syslog
```

### 11. So it needs TLS. On `log01`, put the `#` back in front of the two `imtcp` lines in `/etc/rsyslog.conf`. Then give the prepared file `/etc/rsyslog.d/50-tls.conf.off` the ending `.conf`, and restart `rsyslog`

With TLS, nobody can read or change the messages on the way, and the sender checks with the certificate that it is talking to the right log server. The usual port is **6514**. rsyslog reads all files in `/etc/rsyslog.d/` that end with `.conf`.

```
[log01] sudo sed -i '/imtcp/s/^/#/' /etc/rsyslog.conf
[log01] sudo mv /etc/rsyslog.d/50-tls.conf.off /etc/rsyslog.d/50-tls.conf
[log01] sudo systemctl restart rsyslog
```

### 12. The same on `web01`: switch on `50-tls.conf`, take away the old rule `90-forward.conf`, restart, and send another test with `logger`

If you left the old rule, everything would be sent twice, once of it readable. After the change, send a test. A log server that receives nothing looks exactly like a quiet night, so check regularly if every computer still reports.

```
[web01] sudo rm /etc/rsyslog.d/90-forward.conf
[web01] sudo mv /etc/rsyslog.d/50-tls.conf.off /etc/rsyslog.d/50-tls.conf
[web01] sudo systemctl restart rsyslog
[web01] logger hello again
```
