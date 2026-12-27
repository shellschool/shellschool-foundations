# Two lists for one folder
## path > Look at a share
This desktop is FILES01, the file server. A share is only a name for a folder on its disk. People see the name, you see the folder.
? Look at the column Folder Path in the window **Shared Folders**.
? Or in PowerShell: `Get-SmbShare Finance`
? It is **D:\Shares\Finance**.
! Get-SmbShare Finance
~ ans \\files01\finance: That is how others see it from the network. What is it on the disk of this server?
## sperm > Look at a share
The first lock, at the door from the network. Here it is the same simple entry for everybody, and that is a good habit.
? Double-click Finance, tab **Share Permissions**.
? `Get-SmbShareAccess Finance`
? It is **Change**.
! Get-SmbShareAccess Finance
~ ans full: That belongs to the administrators. Look at the line of Authenticated Users.
## ntfs > Look at a share
The second lock hangs on the folder itself, and here the real decisions are made. Each entry is a group whose name says what it is for.
? The tab **Security**, or the command `icacls`.
? `icacls D:\Shares\Finance`. RX means read and execute.
? It is **DL-Finance-Read**.
! icacls D:\Shares\Finance
~ ans dl-finance-modify: Its entry is (M), Modify. Which one has only (RX)?
~ ans gg-finance: This group is inside DL-Finance-Modify. It is not in the list itself.
## eff > Two locks
Share: Change, for everybody who has signed in. NTFS: read, through his group. Now take the smaller one.
? Properties of Finance, tab **Effective Access**. Type `jason.cole`.
? The last line is the result over the network.
? He can only **read**.
~ ans change: That is what the share allows. NTFS allows less, and the stricter one wins.
~ ans nothing: He is in the group DL-Finance-Read. Try it on the tab Effective Access.
# Jack's report
## which > Two locks
Jack is right: Finance has the permission Modify on this folder. But there are two lists, and he only knows one of them.
? Compare `Get-SmbShareAccess Reports` with `icacls D:\Shares\Reports`.
? One of them says Read for everybody.
? It is the **share** permission: Everyone, Read.
! Get-SmbShareAccess Reports
! icacls D:\Shares\Reports
~ ans ntfs: There GG-Finance has (M), Modify. That is enough for Jack. Look at the other list.
## fix > Repair a share permission
Do not touch the NTFS list, it is correct. Open the first lock as wide as at the other shares: Change for everybody who has signed in. Whoever has only (RX) in the second list still cannot change anything.
? In the window: Properties of Reports, tab Share Permissions, **Add Authenticated Users**, then choose Change.
? In PowerShell: `Grant-SmbShareAccess` with `-AccountName` and `-AccessRight`.
? `Grant-SmbShareAccess Reports -AccountName "Authenticated Users" -AccessRight Change -Force`
! Grant-SmbShareAccess Reports -AccountName "Authenticated Users" -AccessRight Change -Force
~ if shareacc(Reports, Everyone, Full): That works, but Full Control for Everyone is more than anybody needs. Change is enough, and Authenticated Users is the better group.
## write > Connect it
Always test as the person who has the problem, not as an administrator. For you everything works anyway.
? In the Remote Desktop window, Jack is signed in on WS-12.
? The sign `>` writes text into a file, also into one on a server.
? `"All ships in time" > \\files01\Reports\november.txt`
! [ws12] "All ships in time" > \\files01\Reports\november.txt
~ if !wscan(jack.turner, Reports, change): Access is still denied. Repair the share permission first.
# A folder for the lawyer
## group > Build one
Start with the right, not with the folder. The name says everything: domain local, Legal, Modify.
? The scope is `DomainLocal`, and the group belongs into the OU Groups.
? `New-ADGroup DL-Legal-Modify -GroupScope DomainLocal -Path "OU=Groups,OU=Harbourline,DC=harbourline,DC=lab"`
? Then `Add-ADGroupMember DL-Legal-Modify -Members diana.frost`
! New-ADGroup DL-Legal-Modify -GroupScope DomainLocal -Path "OU=Groups,OU=Harbourline,DC=harbourline,DC=lab"
! Add-ADGroupMember DL-Legal-Modify -Members diana.frost
~ if adgroup(DL-Legal-Modify, Global): It is global. Groups for a right on a resource are domain local. Delete it and make it again.
~ if adgroup(DL-Legal-Modify) && !addeep(DL-Legal-Modify, diana.frost): The group is there, but Diana is not in it yet.
## legal > Build one
A new folder inherits the entries of the folder above, also `Users: Read`. For a lawyer this is not acceptable. So cut the inheritance and write the three entries that you want.
? First the folder: `New-Item -ItemType Directory D:\Shares\Legal`
? `icacls` can do the rest in one line: `/inheritance:r` and then `/grant`.
? `icacls D:\Shares\Legal /inheritance:r /grant "Administrators:(OI)(CI)F" "SYSTEM:(OI)(CI)F" "HARBOURLINE\DL-Legal-Modify:(OI)(CI)M"`
! New-Item -ItemType Directory D:\Shares\Legal
! icacls D:\Shares\Legal /inheritance:r /grant "Administrators:(OI)(CI)F" "SYSTEM:(OI)(CI)F" "HARBOURLINE\DL-Legal-Modify:(OI)(CI)M"
~ if wexists(D:\Shares\Legal) && ace(D:\Shares\Legal, users): Users can still read. Remove the inherited entries with `/inheritance:r`.
~ if wexists(D:\Shares\Legal) && !noace(D:\Shares\Legal, users): Users can still look inside, by inheritance. Cut it with `/inheritance:r`.
## share > Build one
The first lock is the same as everywhere: Change for everybody who has signed in. Tyler passes it, and then stands in front of the second one.
? `New-SmbShare` needs the name, the path and who may do what.
? `New-SmbShare Legal -Path D:\Shares\Legal -ChangeAccess "Authenticated Users" -FullAccess Administrators`
! New-SmbShare Legal -Path D:\Shares\Legal -ChangeAccess "Authenticated Users" -FullAccess Administrators
~ if share(Legal) && wscan(diana.frost, Legal, read): Diana can only read. Without an option, a new share gives only Read to Everyone. Grant Change.
~ if share(Legal) && !wscan(tyler.reed, Legal, none): Tyler can look inside. Check the NTFS permissions with `icacls D:\Shares\Legal`.
# The open door
## open > Shares that are too open
You see now what an attacker sees after ten minutes with any stolen account. The files in there have been forgotten, but anybody can read them, change them or delete them.
? Ask for the permissions of all shares and look for Everyone with Full.
? `Get-SmbShare | ForEach-Object { Get-SmbShareAccess $_.Name } | Where-Object AccountName -eq Everyone`
? It is **Transfer**.
! Get-SmbShare | ForEach-Object { Get-SmbShareAccess $_.Name } | Where-Object AccountName -eq Everyone
~ ans public: There Everyone may only read, and that is wanted. Which one says Full?
~ ans sysvol: Everyone may only read it.
## close > Shares that are too open
Closing the share removes only the door. The files stay on the disk, so that you can look for their owners. The passports are personal data: tell the person who is responsible for privacy.
? In the window: right-click Transfer, **Stop Sharing**.
? `Remove-SmbShare Transfer -Force`
! Remove-SmbShare Transfer -Force
~ if !wexists(D:\Shares\Transfer): The files are gone, too. Now nobody can find out whose data it was. Press Reset.
