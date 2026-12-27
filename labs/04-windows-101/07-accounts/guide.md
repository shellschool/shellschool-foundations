# Who is here?
## list > Accounts
Windows brings some accounts of its own. Most of them are switched off, and that is good. What counts are the ones that somebody can use to sign in.
? `Get-LocalUser` lists all accounts. Look at the column Enabled.
? Count the lines with True, or let PowerShell do it: `(Get-LocalUser | Where-Object Enabled).Count`.
? There are **4**: marcus, mira, priya and svcprint.
~ ans 8: That is the number of all accounts. How many of them say True under Enabled?
## old > Accounts
An account that nobody uses is a gift for an attacker: nobody notices when it suddenly signs in. The property LastLogon tells you when it was used last.
? The normal list does not show it. Choose the columns yourself.
? `Get-LocalUser | Select-Object Name, Enabled, LastLogon`
? **marcus** signed in last in 2025.
~ ans administrator: Never used, but it is disabled. The question is about the four that are switched on.
~ ans priya: Nine days ago, perhaps she was on holiday. Look for a date in 2025.
## rid > The SID
For Windows, a name is only a label. What counts is the **SID**, a long number that never changes and is never used twice. Its last part is the number of the account. The first one that a person creates gets 1000 or 1001.
? The SID is a property of the account.
? `(Get-LocalUser mira).SID`, or `whoami /user`.
? It ends with **1001**.
~ ans 500: That is the built-in Administrator. Ask for Mira: `(Get-LocalUser mira).SID`.
## adm > Groups
Whoever is in the group **Administrators** owns this computer. You should be able to explain every name in there. Attackers like to add an account that looks technical and boring.
? `Get-LocalGroupMember Administrators` shows the members.
? There are three. Compare them with `Get-LocalUser | Select-Object Name, FullName, Description, PasswordLastSet`.
? It is **svcprint**. Printing does not need an administrator.
~ ans administrator: That one is built in and disabled. Which one was made three days ago?
~ ans mira: She has a full name and has worked here for a while. Which one was made three days ago?
# Two badges
## tok > User Account Control
Mira's badge, the **token**, exists twice. In the normal window, the group Administrators is on it, but it cannot allow anything. Windows says so in the last column.
? Use the normal PowerShell window, not the one for administrators.
? `whoami /groups`, then look at the line BUILTIN\Administrators.
? It says: Group used for **deny only**.
~ ans mandatory group: That is what the administrator window says. Try it in the normal one.
## priv > User Account Control
The full token has more **privileges**. One of them allows a program to look into every other process, also into the one that holds passwords. Attackers look for it first.
? In the administrator window: `whoami /priv`.
? Look for "Debug programs" in the column Description.
? It is called **SeDebugPrivilege**.
~ ans seimpersonateprivilege: Also a powerful one. But the question is about debugging programs.
~ if tried(/whoami \/priv/i) && !ran(whoami): Read the column Description: "Debug programs".
# New people, old people
## new > Create an account
A new account needs a name and a password. Never write the password into the command, because it would stay in the history. `Read-Host -AsSecureString` lets you type it in secret.
? First the password: `$p = Read-Host -AsSecureString`. Type an invented one.
? Then `New-LocalUser` with `-Password $p` and `-FullName`.
? `New-LocalUser lena -Password $p -FullName "Lena Brandt"`, in the administrator window.
! [psadmin] $p = Read-Host -AsSecureString
! [psadmin] New-LocalUser lena -Password $p -FullName "Lena Brandt"
~ cmd /new-localuser.*-password ['"]?[a-z0-9]+/i: A plain text is not accepted as a password. First: `$p = Read-Host -AsSecureString`, then `-Password $p`.
~ cmd /^net user lena \S+ \/add/i: That works, but now the password is in the history. The better way: `net user lena * /add`, or `Read-Host -AsSecureString`.
~ if pserror ~ /AccessDenied/ && noluser(lena): Accounts can only be made in the administrator window.
## grp > Create an account
`New-LocalUser` puts nobody into a group. Rights come from groups, so without one, Lena can do almost nothing. She does not need more than **Users** for her work.
? `Add-LocalGroupMember`: first the group, then the person.
? `Add-LocalGroupMember Users lena`
! [psadmin] Add-LocalGroupMember Users lena
~ if lmember(Administrators, lena): That gives her the whole computer. Take her out again: `Remove-LocalGroupMember Administrators lena`.
~ cmd /add-localgroupmember lena users/i: The group comes first: `Add-LocalGroupMember Users lena`.
## dis > The SID
If you delete an account, its SID is gone, and with it the connection to files and logs. Disable it first. After some months, when nobody has missed it, you can delete it.
? The verb is `Disable`.
? `Disable-LocalUser marcus`
! [psadmin] Disable-LocalUser marcus
~ if noluser(marcus): Deleted. His files now belong to an unknown number. Press Reset, and use `Disable-LocalUser` instead.
~ cmd /^remove-localuser marcus/i: That is for good. `Disable-LocalUser marcus` is the careful way.
## evil > Groups
Two steps: take away the power, then switch the account off. It may be evidence, so do not delete it. In a company you would now ask who created it. The Security log knows.
? The opposite of `Add-LocalGroupMember` is `Remove-LocalGroupMember`.
? `Remove-LocalGroupMember Administrators svcprint`, then `Disable-LocalUser svcprint`.
! [psadmin] Remove-LocalGroupMember Administrators svcprint
! [psadmin] Disable-LocalUser svcprint
~ if nolmember(Administrators, svcprint) && lon(svcprint): No longer an administrator. Now switch it off: `Disable-LocalUser svcprint`.
~ if lmember(Administrators, svcprint) && loff(svcprint): It is off. But if somebody switches it on, it is an administrator again. Take it out of the group, too.
## reset > Create an account
An administrator can set a new password without knowing the old one. Before you do that in real life, make sure that it really is Priya who asks. Calling the help desk with a sad story is an old trick.
? You still have `$p`, or make a new one with `Read-Host -AsSecureString`.
? `Set-LocalUser priya -Password $p`
! [psadmin] $p = Read-Host -AsSecureString
! [psadmin] Set-LocalUser priya -Password $p
~ cmd /^net user priya \S+$/i: Good, it works. With `net user priya *` nobody can read it over your shoulder.
# Rules
## pol > Rules for passwords
`net accounts` shows the rules of this computer. The minimum length is 0, so even an empty password is allowed. Length is the best protection: every character makes guessing many times harder.
? Look at the rules first: `net accounts`.
? The option is `/minpwlen:`, followed by the number.
? `net accounts /minpwlen:12`
! [psadmin] net accounts /minpwlen:12
~ if minpw(1) && !minpw(12): Better than nothing, but the task asks for 12.
## lock > Rules for passwords
The lockout threshold is "Never", so a program can try millions of passwords. With a limit, the account is locked for some minutes. Too low is not good either, because then a joker can lock out everybody.
? The option is `/lockoutthreshold:`.
? `net accounts /lockoutthreshold:10`
! [psadmin] net accounts /lockoutthreshold:10
~ cmd /lockoutthreshold:0/i: 0 means never. Take 10.
