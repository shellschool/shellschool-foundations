# The old Command Prompt

It is older than Windows, and it is still everywhere. Learn enough cmd to work on any Windows, read old scripts and write a small one.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/04-windows-101/13-command-prompt) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Files, the old way

### 1. Go to `Documents` and list **all** files, also the hidden ones. Which one is hidden?

This is `cmd`, the Command Prompt. No objects, no verbs, only short words. Options begin with a slash. `dir` lists a folder, and leaves out hidden files.

- `cd Documents`, then `dir` with the option for all files.
- `dir /a` shows everything, `dir /a:h` only the hidden ones.

**Answer:** `.keys`

### 2. Show the text of `ship-list.txt`

What is `cat` in Linux and `Get-Content` in PowerShell is called `type` here.

```
cd C:\Users\mary\Documents
type ship-list.txt
```

### 3. In which file below `Documents` does the word `password` appear?

`findstr` is the grep of Windows. With `/s` it looks into all subfolders, with `/m` it shows only the names of the files. Testers search for passwords like this. Do it yourself, before somebody else does.

- You need three options: subfolders, ignore large letters, only names.
- `findstr /s /i /m password *.txt`

**Answer:** `router.txt`

### 4. Rename all three `.lst` files to `.txt`, with one command

`ren` can do something that `mv` cannot: rename many files with a pattern. The star keeps the part of the name.

```
ren *.lst *.txt
```

## Connect them

### 5. Save the list of all processes in a file called `procs.txt`

With `>` the output of a command goes into a file. `tasklist` is the classic list of processes.

```
tasklist > procs.txt
```

### 6. How many lines with `browser.exe` are in that list?

`find` looks for a text, and `/c` counts the lines. The text must be in quotes. You can give it the file, or send it the output with a pipe.

- `find /c "browser.exe" procs.txt`
- Or directly: `tasklist | find /c "browser.exe"`.

**Answer:** `3`

### 7. Print the variables `%COMPUTERNAME%` and `%USERNAME%` in one line

Variables stand between percent signs. Windows fills in many of them by itself.

```
echo %COMPUTERNAME% %USERNAME%
```

## Batch files

### 8. Read `C:\Scripts\logon.cmd`. Which server does it connect to?

A **batch file** is a list of commands in a text file. Many companies still have one that runs at each sign-in. Before you run a script, read it.

- `type C:\Scripts\logon.cmd`
- The line with `set` gives a variable its value. The next line uses it.

**Answer:** `files01`

### 9. Run that script. It writes a line into a log. Show the log

You have read it, it is harmless: it connects a drive, makes a folder if it is missing, and writes a line. You start a batch file with its name.

```
C:\Scripts\logon.cmd
type C:\Temp\logon.log
```

### 10. Who is an administrator here? Ask with `net localgroup`

`net` is older than most people who use it. It shows users, groups, shares and services, on every Windows. This is why it is in every attack report.

```
net localgroup Administrators
```

### 11. Use a loop to make the folders `week1` to `week4`

`for` repeats a command for each word in the brackets. The variable is one letter with a percent sign. In a batch file you would need two of them.

```
for %i in (1 2 3 4) do mkdir week%i
```

### 12. Write your own batch file `C:\Scripts\hello.cmd` that prints `Hello`, and the name it gets as its first argument. Run it with your name

Now your own. `%1` stands for the first word that comes after the name of the script. You can write the file with the editor, or with `echo` and `>`.

```
echo @echo Hello %1 > C:\Scripts\hello.cmd
C:\Scripts\hello.cmd Mary
```
