# A laptop on its own
## local > Every computer has its own list
WS-30 is used by several people. Each of them has a local account that exists only on this laptop, with its own password. This is how a company looks without a directory: sixty laptops, sixty lists.
? Open **Remote Desktop** on the desktop. The blue bar shows which computer you are on.
? You know the command from Windows 101: `Get-LocalUser`. Look at the column Enabled.
? Three lines say True: jack, mary and paige. The answer is **3**.
! [ws12] Get-LocalUser
~ ans 7: That is all accounts. How many of them say True under Enabled?
~ cmd /^get-aduser/i: That asks the directory. This laptop does not know it. Use `Get-LocalUser`.
## group > Every computer has its own list
Windows always shows a name here. If the computer is in no domain, it is the name of the workgroup. This name gives nobody any rights, it only puts computers into the same list in the network view.
? In the Remote Desktop window, click **System** in the blue bar, or ask with PowerShell.
? `(Get-CimInstance Win32_ComputerSystem).Domain`
? It says **WORKGROUP**.
! [ws12] (Get-CimInstance Win32_ComputerSystem).Domain
~ ans ws-30: That is the name of the computer. Look one line below, or at the property Domain.
~ ans harbourline.lab: That is the domain on the server. This laptop is not in it.
# One list for everybody
## open > Active Directory Users and Computers
This console shows the directory as a tree. The folders were made by the people of Harbourline: below the company there is Staff, and below that one folder for each department.
? Go back to the window **Active Directory Users and Computers**.
? Open the small arrows on the left: harbourline.lab, then Harbourline, then Staff.
? Click the folder **Finance** in the tree on the left. Its people appear on the right.
~ if adsel == Staff: Good, one more step. Click Finance below Staff.
~ if adsel == Users: This folder only holds the built-in accounts. The staff is below Harbourline, Staff.
## count > Look up with PowerShell
The status line at the bottom counts the objects of a folder. PowerShell can count people by an attribute, even if they are spread over many folders.
? Look at the list on the right side, or at the status line.
? In PowerShell: `(Get-ADUser -Filter 'Department -eq "Finance"').Count`
? Paige Riley, Emma Clarke, Jack Turner and Grace Miller: **4**.
! Get-ADUser -Filter 'Department -eq "Finance"'
~ cmd /-filter +department/i: The filter needs quotes: `-Filter 'Department -eq "Finance"'`.
## title > Objects and attributes
Paige is an object of the class user. Her title, her office and her manager are attributes. The console spreads them over several tabs.
? Double-click Paige Riley in the list.
? The job title is not on the first tab. Look at **Organization**.
? She is the **Finance Manager**.
~ ans accountant: That is Emma or Jack. Look at Paige Riley.
## office > Look up with PowerShell
`Get-ADUser` shows ten attributes and keeps quiet about the rest. You must name the others with `-Properties`. This is the most common surprise for beginners.
? Try `Get-ADUser owen.price` first. There is no office in the list.
? Add the attribute: `Get-ADUser owen.price -Properties Office`
? Owen works in **Northport**.
! Get-ADUser owen.price -Properties Office
~ cmd /^get-aduser owen\.price *$/i: Office is not one of the ten standard attributes. Add `-Properties Office`.
~ ans port: That is his department. The question is about the office.
## pcs > Objects and attributes
A computer that belongs to the domain has an account of its own, with a password that it changes by itself. So the directory is also a list of your computers. That is useful: you cannot protect what you do not know.
? The command for computers is `Get-ADComputer`.
? Get all of them with `-Filter *`, and count them.
? `(Get-ADComputer -Filter *).Count` gives **10**.
! (Get-ADComputer -Filter *).Count
~ cmd /^get-adcomputer *$/i: It asks for a filter. Give it one: `Get-ADComputer -Filter *`.
~ ans 6: You have counted one folder only. The servers and the domain controllers are in others.
## class > Objects and attributes
`Get-ADObject` finds objects of every kind, also those with no command of their own. The class tells you what you have found.
? Search by name: `Get-ADObject -Filter 'Name -eq "FILES01"'`
? Look at the line ObjectClass.
? It is a **computer**.
! Get-ADObject -Filter 'Name -eq "FILES01"'
~ ans server: It is one, but the directory has no class for that. Look at ObjectClass.
# One change, one place
## phone > Change once
One change in the directory, and the address book, the telephone system and everybody else see the new number. In a workgroup you would now write a mail to all colleagues.
? In the console: properties of Paige Riley, tab General, Telephone number. In PowerShell: `Set-ADUser`.
? The option is `-OfficePhone`. The number has spaces, so it needs quotes.
? `Set-ADUser paige.riley -OfficePhone "+44 1632 960177"`
! Set-ADUser paige.riley -OfficePhone "+44 1632 960177"
~ if tried(/set-aduser paige/i) && !adis(paige.riley, OfficePhone, +44 1632 960177): The number must be exactly `+44 1632 960177`, with its two spaces.
## leave > Change once
Disabled means: Jack cannot sign in anywhere in the domain any more, from this moment on. His account and his files stay, in case somebody needs them. Deleting comes much later.
? In the console: right-click Jack Turner, **Disable Account**. In PowerShell there is a command that begins with `Disable-`.
? `Disable-ADAccount jack.turner`
! Disable-ADAccount jack.turner
~ if noaduser(jack.turner): Deleted. With it, his rights and his history are gone. Press Reset, and disable the account instead.
~ cmd /^disable-localuser/i: That is the command for local accounts. For the domain: `Disable-ADAccount jack.turner`.
## still > Change once
The two accounts have nothing to do with each other, even if they belong to the same person. The laptop has its own list, and nobody told it that Jack has left.
? Ask WS-30, not DC01: go to the Remote Desktop window.
? `Get-LocalUser jack`
? Enabled is **True**. Jack could still sign in there with his old password.
! [ws12] Get-LocalUser jack
~ ans false: That is his account in the directory. Ask on WS-30: `Get-LocalUser jack`.
## hand > Change once
This is the work that a domain saves you, and the hole that attackers like: a forgotten local account on a laptop that nobody looks at. In lab 4 you bring a laptop into the domain.
? You need the command from Windows 101, on WS-30.
? `Disable-LocalUser jack`
! [ws12] Disable-LocalUser jack
~ cmd /^disable-adaccount jack/i: WS-30 does not know the directory. Use `Disable-LocalUser jack` in the Remote Desktop window.
