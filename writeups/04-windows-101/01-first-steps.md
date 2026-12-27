# First steps in PowerShell

Meet the command line of Windows, find commands you have never seen, and let the computer explain them.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/04-windows-101/01-first-steps) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Say hello

### 1. Ask the computer who you are

A new computer, a new command line. The first question is always the same: as whom am I working? The answer has two parts, the computer and the user, with a backslash between them.

```
whoami
```

### 2. Show the date and time with a real PowerShell command

PowerShell commands consist of a verb and a noun: what to do, with what. `Get` only looks and never changes anything, so you can try every command that starts with it.

```
Get-Date
```

### 3. Every result has parts. On which weekday was 1 January 2000?

The result is not text, but an **object** with parts. You reach a part with a dot. Brackets say: do this first. So `(Get-Date).Year` gives only the year. Get-Date also accepts a day of your choice.

- Give Get-Date the day: `Get-Date 2000-01-01`. The part with the weekday is called `DayOfWeek`.
- Put the command in brackets, then a dot, then the name of the part.

**Answer:** `saturday`

### 4. Type `Get-Comp` and let the Tab key finish the word. Then run it

Nobody types long names. The **Tab** key completes commands, parameters, files and variables, and it prevents typing mistakes. If nothing happens, there are several choices. Press it a second time to see them.

- The full command is `Get-ComputerInfo`.
- Use Tab at least once.

## Find your way alone

### 5. Which build of Windows is this? Look for `OsBuildNumber`

The **build number** says exactly which Windows this is. Security notices always name builds: "affects build 26100 before 26100.2314". So it is the first thing to look up on a computer.

- The list of `Get-ComputerInfo` is long, but sorted. Look for the line that begins with OsBuildNumber.
- With brackets and a dot you get just this one: `(Get-ComputerInfo).OsBuildNumber`.

**Answer:** `26100`

### 6. Which command shows the updates that are installed? Search for `*hotfix*`

There are more than a thousand commands, and nobody knows them all. `Get-Command` searches their names. A star stands for any text, so `*hotfix*` finds everything with "hotfix" in the middle.

- `Get-Command` takes a pattern.
- Type `Get-Command *hotfix*`.

**Answer:** `get-hotfix`

### 7. Read the examples in the help of `Get-Process`

Every command brings its own manual. The examples are the best part: you see real lines that you can copy and change.

```
Get-Help Get-Process -Examples
```

### 8. `ls` works here, too. Which command is it really?

An **alias** is a second name for a command. PowerShell has some for people from Linux and from the old Command Prompt. Only the name is borrowed, not the options.

- `Get-Alias` lists all of them, or explains one.
- Type `Get-Alias ls`. What is on the right of the arrow?

**Answer:** `get-childitem`

## Stay calm

### 9. Make a mistake on purpose: run `Get-Prozess`. What kind of error does the last line name?

Red text looks angry, but it is a precise description. The first line says what is wrong, the line with `~~~` shows where, and the last one has a name that you can search for.

- Type `Get-Prozess`, with a z. The command does not exist, and nothing can happen.
- Look at the last line, after FullyQualifiedErrorId.

**Answer:** `commandnotfoundexception`

### 10. Keep the name of this computer in a variable called `$pc`

A **variable** keeps something for later. `$env:COMPUTERNAME` is one that Windows fills in by itself. With `=` you give your own variable a value.

```
$pc = $env:COMPUTERNAME
```

### 11. Show the commands you have typed so far

PowerShell remembers what you typed. The arrow keys go through the list, and one command shows all of it. On a real computer the lines are even kept in a file. After a break-in, this file is worth gold.

```
Get-History
```

### 12. When did this computer start? How many full days ago was that?

How long has the computer been running? A machine that has not restarted for weeks has probably not finished installing its updates. `Get-CimInstance` asks Windows about itself. The class **Win32_OperatingSystem** knows the answer.

- `Get-CimInstance Win32_OperatingSystem` gives an object. One of its parts is `LastBootUpTime`.
- `(Get-CimInstance Win32_OperatingSystem).LastBootUpTime` shows the moment of the start. Compare it with today.

**Answer:** `2`
