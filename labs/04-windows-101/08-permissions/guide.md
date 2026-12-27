# Too open
## read > The access control list
The folder Payroll holds the salaries. You are working as Mira, without administrator rights, and she is not in the payroll team. See what happens.
? You know the command from the first labs: `Get-Content`.
? In the normal window: `Get-Content C:\Data\Payroll\bonus.txt`
! [powershell] Get-Content C:\Data\Payroll\bonus.txt
## who > The access control list
The answer is in the **ACL**, the list of rights. `icacls` prints one line for each entry: who, some marks in brackets, and at the end the right.
? Type `icacls C:\Data\Payroll`.
? Look at the line BUILTIN\Users. The last brackets hold the right.
? It is **RX**: read and run. Every user of this computer may read the salaries.
~ ans f: That is Full control, for the administrators. Look at the line with Users.
~ ans m: That is Authenticated Users. They may even change files! Look at the line with BUILTIN\Users.
## inh > The access control list
Nobody gave these rights to Payroll on purpose. The folder took them from `C:\Data`, and that one took them from `C:\`. Such an entry is **inherited**.
? In the output of icacls, each of these lines begins with the same letter in brackets.
? It is the first letter of "inherited".
? It is the **I**. (OI) and (CI) say that the right goes on to files and folders below.
~ ans oi: That one says: files below get it, too. Which mark says that it came from above?
~ ans ci: That one says: folders below get it, too. Which mark says that it came from above?
# Close it
## grp > Give and take
Rights go to groups, not to people. So first you need a group for everybody who works with salaries. Today it is only Priya. Next year you only change the group.
? `New-LocalGroup` makes the group, `Add-LocalGroupMember` puts somebody in.
? In the administrator window: `New-LocalGroup Payroll`, then `Add-LocalGroupMember Payroll priya`.
! [psadmin] New-LocalGroup Payroll
! [psadmin] Add-LocalGroupMember Payroll priya
~ if lgroup(Payroll) && nolmember(Payroll, priya): The group is there. Now add Priya: `Add-LocalGroupMember Payroll priya`.
## cut > Inheritance
Inherited entries cannot be removed one by one, because they belong to the folder above. So cut the connection. With `d` the current entries are copied and become this folder's own.
? The option is `/inheritance:`, followed by a letter.
? `icacls C:\Data\Payroll /inheritance:d`
! [psadmin] icacls C:\Data\Payroll /inheritance:d
~ cmd /inheritance:r/i: That also cuts, but removes everything. If you have locked yourself out: `icacls C:\Data\Payroll /reset`, and start again.
## give > Give and take
Now give the new group the right to change files, and remove the two large groups. `(OI)(CI)` makes the right go on to everything below. In PowerShell, the entry must be in quotes.
? `/grant "Payroll:(OI)(CI)M"` gives, `/remove Users` takes away.
? "Authenticated Users" has a space in its name, so it needs quotes.
? `icacls C:\Data\Payroll /grant "Payroll:(OI)(CI)M"`, then `icacls C:\Data\Payroll /remove Users "Authenticated Users"`
! [psadmin] icacls C:\Data\Payroll /grant "Payroll:(OI)(CI)M"
! [psadmin] icacls C:\Data\Payroll /remove Users "Authenticated Users"
~ cmd /\/grant [^"']*\(/i: PowerShell wants to run what is in brackets. Put the entry in quotes: `/grant "Payroll:(OI)(CI)M"`.
~ if noace(C:\Data\Payroll, Users) && ace(C:\Data\Payroll, Authenticated Users): One is left: Authenticated Users. That means everybody who has signed in.
~ if ace(C:\Data\Payroll, Payroll) && cannot(C:\Data\Payroll\bonus.txt, priya, r): The right holds only for the folder itself. Add the marks so that files get it, too: `"Payroll:(OI)(CI)M"`.
## test > Give and take
Never trust a setting that you have not tested. Mira is not in the group, so now she must get an error.
? The same command as at the beginning, in the normal window.
? `Get-Content C:\Data\Payroll\bonus.txt`
! [powershell] Get-Content C:\Data\Payroll\bonus.txt
~ if read(/C/Data/Payroll/bonus.txt) && ace(C:\Data\Payroll, Users): Users still have a right there. Look with `icacls C:\Data\Payroll`.
# Riddles
## deny > Who wins?
Lena and Omar are in the same group, and the group may change files. Still, Omar gets "Access is denied". So there must be an entry that is only for him.
? Look at the file: `icacls C:\Data\Plans\new-berth.txt`, in the administrator window.
? The line with omar has a mark that the others do not have.
? It is a **Deny** entry. It wins against every Allow. Perhaps somebody was angry once, and forgot about it.
~ ans read: That is the right. But the entry does not give it. Which word stands in front?
~ cmd /icacls c:\\data\\plans\s*$/i: That is the folder. The special entry is on the file: `icacls C:\Data\Plans\new-berth.txt`.
## own > The owner
This folder belonged to Marcus, who has left. Only he had rights. But an administrator can take over the **ownership**, and an owner may change the rights. So it needs three steps: own, allow, read.
? `takeown /f` with the path, `/r` for everything inside.
? Then `icacls` with `/grant "mira:(OI)(CI)F"` and `/t`.
? `takeown /f C:\Data\Archive /r /d y`, `icacls C:\Data\Archive /grant "mira:(OI)(CI)F" /t`, then `Get-Content C:\Data\Archive\contracts-2019.txt`
! [psadmin] takeown /f C:\Data\Archive /r /d y
! [psadmin] icacls C:\Data\Archive /grant "mira:(OI)(CI)F" /t
! [psadmin] Get-Content C:\Data\Archive\contracts-2019.txt
~ if ntowner(C:\Data\Archive, Administrators) || ntowner(C:\Data\Archive, mira): You own it. Now give yourself the right: `icacls C:\Data\Archive /grant "mira:(OI)(CI)F" /t`.
~ cmd /^takeown.*archive\s*$/i: That is only the folder. Add `/r /d y` for everything inside.
# On the network
## hidden > Shares
A **share** makes a folder visible on the network. Some exist on every Windows without anybody asking for them. Names with a dollar sign at the end do not appear in lists.
? `Get-SmbShare` shows all of them, also the hidden ones.
? Look at the column Path. Which one belongs to `C:\`?
? It is **C$**. Administrators can open the whole drive over the network with it.
~ ans admin$: That one leads to C:\Windows. Which one is the whole drive?
~ ans scans: That one was made by a person. Look for the path `C:\`.
## eff > Shares
Over the network, a request has to pass two doors: the rights of the share, and the rights of the folder. It gets only what **both** allow.
? The share allows everything. What does the folder allow?
? The stricter one decides.
? Omar can only **read**. The careless share does no harm here, because the folder is strict.
~ ans full: Only if both doors allowed it. What does the folder say?
~ ans nothing: Both allow reading. So that is possible.
~ ans change: The folder does not allow it. The stricter one decides.
## share > Shares
Everybody should be able to read the timetables over the network, but not change them. Give exactly this right, to exactly these people.
? `New-SmbShare` gets the name, the path, and who may read.
? `New-SmbShare Timetables C:\Data\Timetables -ReadAccess Users`
! [psadmin] New-SmbShare Timetables C:\Data\Timetables -ReadAccess Users
~ if share(Timetables) && shareacc(Timetables, Everyone, Read): Without a name, Everyone gets the right to read. Remove it, and make it again with `-ReadAccess Users`: `Remove-SmbShare Timetables -Force`.
~ cmd /fullaccess|changeaccess/i: They only have to read. Use `-ReadAccess Users`.
# The hole
## hole > The dangerous combination
The scripts in `C:\Tools` run every night as **SYSTEM**. If a normal user can change one of them, that user decides what SYSTEM does tonight. Testers and attackers look for exactly this.
? Look at each file with `icacls C:\Tools\*.cmd`.
? Who should be able to change them? Only administrators and the system. Look for `Everyone`.
? `Everyone:(M)` stands at **backup.cmd**.
~ ans cleanup.cmd: There, users may only read. Look at the other one: `icacls C:\Tools\backup.cmd`.
~ cmd /^icacls c:\\tools\s*$/i: That is the folder, and it is fine. Look at the files: `icacls C:\Tools\*.cmd`.
## close > The dangerous combination
Remove the entry of Everyone. The system and the administrators keep theirs, so the backup still works tonight. Then read the script once more. Is it still the original?
? `icacls` with `/remove`.
? `icacls C:\Tools\backup.cmd /remove Everyone`
! [psadmin] icacls C:\Tools\backup.cmd /remove Everyone
~ cmd /\/deny .*everyone/i: Deny also hits SYSTEM and yourself, because everyone means everyone. Remove the entry instead: `/remove Everyone`.
