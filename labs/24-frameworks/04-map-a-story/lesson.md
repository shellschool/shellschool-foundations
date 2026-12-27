# From the log to the number

## What you'll learn
- Six steps from an event to an ATT&CK number
- How to choose between techniques that look alike
- When to stop at the parent, and when to write nothing
- What to do with the finished table

## What mapping is good for
**Mapping** means: you take what happened and give it its ATT&CK number. It is translation work. Out of a list of events that only you understand comes a list that every other team can read, search and compare.

With a mapping you can

- tell a partner exactly what to look for,
- compare this attack with others,
- see which of the steps you noticed, and which you did not.

## Six steps
The American authority CISA has published a guide for mapping. Its way, a little shortened:

1. **Find the behaviour.** What did the attacker *do*? An address or a file name is no behaviour. "He loaded a program from the internet" is one.
2. **Understand it.** Look up the command. What does `net user` do without anything behind it?
3. **Name the tactic.** What did he want to reach at this moment?
4. **Find the technique.** Look at the page of the tactic, or search for a word.
5. **Look for a sub-technique.** Does the evidence say so much?
6. **Compare with somebody else.** Let a colleague map the same events. Where you differ, you both learn something.

Step 3 is the most important one. It keeps you from choosing a number only because a word fits.

## Reading the night
On this laptop, Windows writes down every start of a program (**audit policy**: Process Creation). You know the Event Viewer from Windows 101. These events matter tonight:

| Event | Log | It means |
|---|---|---|
| 4625 | Security | A sign-in failed |
| 4624 | Security | A sign-in succeeded. Logon type 10 is Remote Desktop |
| 4688 | Security | A program was started, with its command line |
| 4698 | Security | A scheduled task was created |
| 4720 | Security | An account was created |
| 4732 | Security | Somebody became a member of a local group |
| 5007 | Windows Defender, Operational | A setting of the antivirus was changed |

The failed tries tonight have logon type 3 (network), although he used Remote Desktop. That is normal: Windows checks the password before it opens the desktop. Only the successful sign-in gets type 10.

In PowerShell (Admin):

```
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4688} | Format-List TimeCreated, Message
Get-WinEvent -FilterHashtable @{LogName='Security'; StartTime='2026-11-18 01:00'; EndTime='2026-11-18 02:00'} | Group-Object Id
(Get-MpPreference).ExclusionPath                 folders into which Defender does not look
Get-ScheduledTask | Where-Object { $_.Actions.Execute -like '*Public*' }
```

## Twins
Some techniques look alike. Ask for the goal, and they separate:

| You see | It can be | The difference |
|---|---|---|
| Remote Desktop | T1133 External Remote Services | He comes from the internet: Initial Access |
| | T1021.001 Remote Desktop Protocol | He goes on from a computer inside: Lateral Movement |
| An account | T1136.001 Local Account | A new one is made |
| | T1098.007 Additional Local or Domain Groups | An existing one gets more rights |
| curl | T1105 Ingress Tool Transfer | A tool comes in |
| | T1567.002 Exfiltration to Cloud Storage | Data goes out to a storage service |
| | T1041 Exfiltration Over C2 Channel | Data goes out on the way of the orders |
| Many failed sign-ins | T1110.001, .003, .004 | Who gets which password? See the lab before |
| A changed antivirus | T1685 Disable or Modify Tools | In reports before April 2026: T1562.001 |

And one event can show **two** techniques. Whoever signs in from the internet with a real password uses an open service (T1133) *and* a valid account (T1078). Then you write both.

## Honest gaps
Three rules for thin evidence:

- **Only as exact as the evidence.** You know that it was phishing, but not which kind? Then T1566, without a point. A parent that is right is better than a sub-technique that is guessed.
- **Only what happened.** "They all do that" is no evidence.
- **Write down where you looked.** "We searched for traces of stolen passwords in memory and found none" is a good sentence. It does not belong in the table, but next to it.

## After the mapping
Here the Mapping Table saves your work as a CSV file, and it can make a **layer**. A layer is a file with ATT&CK numbers and marks, which you can put on the map. That is the next lab.

```
Import-Csv C:\Users\mary\Documents\mapping.csv | Format-Table
```

## Walkthrough
1. Event Viewer, Security, filter 4625: the source address is 198.51.100.77.
2. `(Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625}).Count`: 41.
3. T1110.001 for the failed sign-ins, T1133 for the open door.
4. T1033 for `whoami`, T1087.001 for `net user`.
5. `(Get-MpPreference).ExclusionPath`: C:\Users\Public.
6. T1685 for the exception, T1105 for the tool.
7. Event 4698: Tide Update Check.
8. T1053.005, T1136.001, T1098.007.
9. T1560.001, T1567.002, T1070.004.
10. How sure are we?: T1566, leave it out and say that you searched, both.
11. `Import-Csv C:\Users\mary\Documents\mapping.csv`
12. Mapping Table: `Make a layer from it`.

## Further reading
- [CISA: Best Practices for MITRE ATT&CK Mapping (PDF)](https://www.cisa.gov/sites/default/files/2023-01/Best%20Practices%20for%20MITRE%20ATTCK%20Mapping.pdf)
- [ATT&CK T1133: External Remote Services](https://attack.mitre.org/techniques/T1133/)
- [ATT&CK T1685: Disable or Modify Tools](https://attack.mitre.org/techniques/T1685/)
