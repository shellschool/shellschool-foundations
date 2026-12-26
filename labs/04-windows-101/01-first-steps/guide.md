# Say hello
## who > Reading the prompt
A new computer, a new command line. The first question is always the same: as whom am I working? The answer has two parts, the computer and the user, with a backslash between them.
? It is the same word as in Linux.
? Type `whoami` and press Enter.
! whoami
~ cmd /^who am i/i: Almost. It is one word: `whoami`.
~ cmd /^echo \$?user/i: In PowerShell that would be `$env:USERNAME`. The quick way is `whoami`.
## date > Verb and noun
PowerShell commands consist of a verb and a noun: what to do, with what. `Get` only looks and never changes anything, so you can try every command that starts with it.
? You want to *get* the *date*.
? Type `Get-Date`. Large and small letters do not matter.
! Get-Date
~ cmd /^date\s*$/i: That works as well, because PowerShell tries Get- in front of it. Get used to the full name: `Get-Date`.
~ cmd /^get date/i: There is a hyphen between the verb and the noun: `Get-Date`.
## year > Everything is an object
The result is not text, but an **object** with parts. You reach a part with a dot. Brackets say: do this first. So `(Get-Date).Year` gives only the year. Get-Date also accepts a day of your choice.
? Give Get-Date the day: `Get-Date 2000-01-01`. The part with the weekday is called `DayOfWeek`.
? Put the command in brackets, then a dot, then the name of the part.
? `(Get-Date 2000-01-01).DayOfWeek` says **Saturday**.
~ ans wednesday: That is today. Give Get-Date the other day: `(Get-Date 2000-01-01).DayOfWeek`.
~ ans sunday: Not quite. Let the computer do it: `(Get-Date 2000-01-01).DayOfWeek`.
~ cmd /^get-date 2000-01-01\s*$/i: The answer is already in that line. To get only the weekday: `(Get-Date 2000-01-01).DayOfWeek`.
## tab > Find a command
Nobody types long names. The **Tab** key completes commands, parameters, files and variables, and it prevents typing mistakes. If nothing happens, there are several choices. Press it a second time to see them.
? Type the first letters and press the Tab key, left of the Q.
? Type `Get-Comp`, press Tab, and then Enter.
? The full command is `Get-ComputerInfo`. Use Tab at least once.
~ if ran(Get-ComputerInfo) && !tab: The command is right. Do it once more, and let Tab finish the word: `Get-Comp`, then the Tab key.
~ cmd /^get-comp\s*$/i: Do not press Enter yet. Press Tab first, and the word completes itself.
# Find your way alone
## ver > Which Windows is this?
The **build number** says exactly which Windows this is. Security notices always name builds: "affects build 26100 before 26100.2314". So it is the first thing to look up on a computer.
? The list of `Get-ComputerInfo` is long, but sorted. Look for the line that begins with OsBuildNumber.
? With brackets and a dot you get just this one: `(Get-ComputerInfo).OsBuildNumber`.
? The build is **26100**. That is Windows 11, version 24H2.
~ ans 24h2: That is the version. The task asks for the build number, five digits.
~ ans 11: That is the name for the shop window. The build has five digits.
## find > Find a command
There are more than a thousand commands, and nobody knows them all. `Get-Command` searches their names. A star stands for any text, so `*hotfix*` finds everything with "hotfix" in the middle.
? `Get-Command` takes a pattern.
? Type `Get-Command *hotfix*`.
? There is one result: **Get-HotFix**. Run it if you like.
~ cmd /^get-command hotfix\s*$/i: Without stars, the name must match exactly. Write `*hotfix*`.
~ cmd /^get-help .*hotfix/i: That works, too. The name in the answer is what you need.
## help > Find a command
Every command brings its own manual. The examples are the best part: you see real lines that you can copy and change.
? The command for help is `Get-Help`, followed by the name of the other command.
? There is a parameter that shows only the examples. It is called `-Examples`.
? Type `Get-Help Get-Process -Examples`.
! Get-Help Get-Process -Examples
~ cmd /^(get-help|help|man) get-process\s*$/i: That is the short version. Add `-Examples` to see real lines.
~ cmd /^get-process -?help|^get-process \/\?/i: The other way round: `Get-Help Get-Process -Examples`.
## alias > Short names
An **alias** is a second name for a command. PowerShell has some for people from Linux and from the old Command Prompt. Only the name is borrowed, not the options.
? `Get-Alias` lists all of them, or explains one.
? Type `Get-Alias ls`. What is on the right of the arrow?
? `ls` is **Get-ChildItem**. So are `dir` and `gci`.
~ ans dir: That is another alias for the same command. Ask `Get-Alias ls` for the real one.
~ ans ls: And what stands behind it? Ask `Get-Alias ls`.
# Stay calm
## error > When it goes wrong
Red text looks angry, but it is a precise description. The first line says what is wrong, the line with `~~~` shows where, and the last one has a name that you can search for.
? Type `Get-Prozess`, with a z. The command does not exist, and nothing can happen.
? Look at the last line, after FullyQualifiedErrorId.
? It is **CommandNotFoundException**: there is no command with this name.
~ ans objectnotfound: That is the category, one line higher. The task asks for the last line, FullyQualifiedErrorId.
## var > Variables
A **variable** keeps something for later. `$env:COMPUTERNAME` is one that Windows fills in by itself. With `=` you give your own variable a value.
? The form is `$name = value`.
? The value is already there, in `$env:COMPUTERNAME`.
? Type `$pc = $env:COMPUTERNAME`. Then type `$pc` to look into it.
! $pc = $env:COMPUTERNAME
~ cmd /^\$pc = ['"]?(?!ws-12)[a-z]/i: Look at the name of the computer first: `hostname`.
~ cmd /^pc ?=/i: A variable starts with a dollar sign: `$pc = $env:COMPUTERNAME`.
~ cmd /^set /i: That is the way of the old Command Prompt. Here it is `$pc = $env:COMPUTERNAME`.
~ cmd /^\$pc = hostname/i: Good idea, that works as well.
## hist > Find a command
PowerShell remembers what you typed. The arrow keys go through the list, and one command shows all of it. On a real computer the lines are even kept in a file. After a break-in, this file is worth gold.
? Verb and noun: you want to *get* the *history*.
? Type `Get-History`. The short names are `h` and `history`.
! Get-History
~ prog history
## boot > Which Windows is this?
How long has the computer been running? A machine that has not restarted for weeks has probably not finished installing its updates. `Get-CimInstance` asks Windows about itself. The class **Win32_OperatingSystem** knows the answer.
? `Get-CimInstance Win32_OperatingSystem` gives an object. One of its parts is `LastBootUpTime`.
? `(Get-CimInstance Win32_OperatingSystem).LastBootUpTime` shows the moment of the start. Compare it with today.
? Let PowerShell calculate: `(Get-Date) - (Get-CimInstance Win32_OperatingSystem).LastBootUpTime`. The first line says Days: **2**.
~ ans 3: Count full days. `(Get-Date) - (Get-CimInstance Win32_OperatingSystem).LastBootUpTime` does it for you.
