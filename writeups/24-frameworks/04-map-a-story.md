# From the log to the number

One night, twelve traces on a Windows laptop. Read them in the Event Viewer, ask what the attacker wanted at each moment, and give every trace its ATT&CK number. Where the evidence is thin, learn to say so.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/24-frameworks/04-map-a-story) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The door

### 1. Who knocked in the night? Find the address behind the failed sign-ins between 01:00 and 02:00

Martin knows that the laptop was open to the internet for one night. Begin where every sign-in leaves a trace: in the Security log. A failed sign-in is event 4625, and it contains the address of the other side.

- Open the Event Viewer, `Windows Logs`, `Security`. Filter for the event ID 4625.
- Click on one of these events and look for `Source Network Address`.

**Answer:** `198.51.100.77`

### 2. How many times did he try?

Somebody who has forgotten his password tries three or four times. How often did this visitor try? The number belongs into the report, because it shows that a person did not do this by hand.

- The Event Viewer shows the number of events above the list, after you have set the filter.
- `(Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625}).Count`

**Answer:** `41`

### 3. Map the first two lines of the **Mapping Table**: the failed sign-ins, and the open door

Now the first two lines of the table. Ask for the goal: with the first one he wants a password, with the second one he wants to come in. Write the number into the field on the right and press Enter. The table tells you when you are close.

- `T1110.001` for the failed sign-ins, `T1133` for the open door.

## He looks around and gets ready

### 4. What are the first two commands good for? Map `whoami` and `net user`

He is in, and does what everybody does in a strange room: he looks around. Both commands only ask, they change nothing. The tactic is Discovery. Now find the exact technique for each question.

- `T1033` System Owner/User Discovery, and `T1087.001` Account Discovery: Local Account.

### 5. At 01:23 he changed a setting of Defender. Which folder does the antivirus not look into any more?

At 01:23 there is no new program, but something changed. The antivirus writes its own log. An exception for a folder means: whatever lies there will not be checked. Which folder has he chosen?

- Event Viewer: `Applications and Services Logs`, `Microsoft`, `Windows`, `Windows Defender`, `Operational`. Event 5007.
- In PowerShell: `(Get-MpPreference).ExclusionPath`

**Answer:** `C:\Users\Public`

### 6. Map this change, and the tool that he loaded afterwards

The antivirus still runs, all lamps are green, and it does not look into the one folder in which he works. In old reports you find the number T1562.001 for this. Try it, and see what the table says.

- `T1685` Disable or Modify Tools, and `T1105` Ingress Tool Transfer.

## He wants to come back

### 7. Under which name does his scheduled task hide?

His program shall also run tomorrow. Windows has a planner for that, and most people never look into it. The name of the task is chosen so that nobody asks. You see it in event 4698.

- Event Viewer, Security log, event ID 4698.
- `Get-ScheduledTask | Where-Object { $_.Actions.Execute -like '*Public*' }`

**Answer:** `tide update check`

### 8. He wants to come back, and has built three ways. Map the task, the account and the group

Three traces within a minute and a half, and all three have the same goal: to come back. But they are three different ways, and each of them needs its own alarm. Take care with the last two, they are not the same.

- `T1053.005`, `T1136.001` and `T1098.007`.

## The theft

### 9. Map the last three lines: packing, sending, deleting

Twelve minutes of silence, then he does what he came for. Three lines: he packs, he sends, he cleans up. All three with programs that belong to Windows. That is why the antivirus had nothing to say.

- `T1560.001`, `T1567.002` and `T1070.004`.

### 10. Three notes from colleagues. Decide in **How sure are we?** what goes into the table

Colleagues send you notes for your table. They mean well, but not everything in them is evidence. How you deal with them decides whether other people can trust your table.

- Note 1: T1566, Phishing.
- Note 2: leave it out, and note that you looked.
- Note 3: both.

## Pass it on

### 11. The table was saved while you worked. Show it in PowerShell with `Import-Csv`

The table on the screen is for you. For others you need a file. The Mapping Table has written one after every line. Have a look at it in the way that a program would read it.

```
[psadmin] Import-Csv C:\Users\mary\Documents\mapping.csv
```

### 12. Make a layer from it, so that others can put it on the map

Last step: a layer. It contains the same numbers in a form that every ATT&CK map can read, with your notes as comments. Northgate Foods can put it over their own map and see at once: would we have noticed this night?

- `Make a layer from it`.
- The file is called night-ws12.json.
