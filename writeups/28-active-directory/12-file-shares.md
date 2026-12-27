# File shares and permissions

Two locks hang on every shared folder, and the stricter one wins. Find out why Jack cannot save his report, build a clean share for the lawyer, and close one that is open to everybody.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/28-active-directory/12-file-shares) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Two lists for one folder

### 1. You are on FILES01. Which local folder is behind the share `Finance`?

This desktop is FILES01, the file server. A share is only a name for a folder on its disk. People see the name, you see the folder.

- Look at the column Folder Path in the window **Shared Folders**.
- Or in PowerShell: `Get-SmbShare Finance`

**Answer:** `D:\Shares\Finance`

### 2. Which **share permission** does `Authenticated Users` have on `Finance`?

The first lock, at the door from the network. Here it is the same simple entry for everybody, and that is a good habit.

- Double-click Finance, tab **Share Permissions**.
- `Get-SmbShareAccess Finance`

**Answer:** `change`

### 3. Which group may only **read** the folder, according to its NTFS permissions?

The second lock hangs on the folder itself, and here the real decisions are made. Each entry is a group whose name says what it is for.

- The tab **Security**, or the command `icacls`.
- `icacls D:\Shares\Finance`. RX means read and execute.

**Answer:** `dl-finance-read`

### 4. `jason.cole` is in this group. What can he do in `Finance` over the network: nothing, read, or change?

Share: Change, for everybody who has signed in. NTFS: read, through his group. Now take the smaller one.

- Properties of Finance, tab **Effective Access**. Type `jason.cole`.
- The last line is the result over the network.

**Answer:** `read`

## Jack's report

### 5. Now to Jack. Compare both permissions of the share `Reports`. Which of the two stops him: **share** or **NTFS**?

Jack is right: Finance has the permission Modify on this folder. But there are two lists, and he only knows one of them.

- Compare `Get-SmbShareAccess Reports` with `icacls D:\Shares\Reports`.
- One of them says Read for everybody.

**Answer:** `share`

### 6. Repair it, so that Jack can change files in `Reports` over the network

Do not touch the NTFS list, it is correct. Open the first lock as wide as at the other shares: Change for everybody who has signed in. Whoever has only (RX) in the second list still cannot change anything.

```
Grant-SmbShareAccess Reports -AccountName "Authenticated Users" -AccessRight Change -Force
```

### 7. On WS-12, as Jack: write any text into `\\files01\Reports\november.txt`

Always test as the person who has the problem, not as an administrator. For you everything works anyway.

```
[ws12] "All ships in time" > \\files01\Reports\november.txt
```

## A folder for the lawyer

### 8. The lawyer needs a folder of her own. Create the **domain local** group `DL-Legal-Modify` in the OU `Groups`, with `diana.frost` as a member

Start with the right, not with the folder. The name says everything: domain local, Legal, Modify.

```
New-ADGroup DL-Legal-Modify -GroupScope DomainLocal -Path "OU=Groups,OU=Harbourline,DC=harbourline,DC=lab"
Add-ADGroupMember DL-Legal-Modify -Members diana.frost
```

### 9. Create the folder `D:\Shares\Legal`. Only administrators, SYSTEM and this group may enter it, and the group may change files

A new folder inherits the entries of the folder above, also `Users: Read`. For a lawyer this is not acceptable. So cut the inheritance and write the three entries that you want.

```
New-Item -ItemType Directory D:\Shares\Legal
icacls D:\Shares\Legal /inheritance:r /grant "Administrators:(OI)(CI)F" "SYSTEM:(OI)(CI)F" "HARBOURLINE\DL-Legal-Modify:(OI)(CI)M"
```

### 10. Share it as `Legal`. Diana can change files there, Tyler Reed cannot even look inside

The first lock is the same as everywhere: Change for everybody who has signed in. Tyler passes it, and then stands in front of the second one.

```
New-SmbShare Legal -Path D:\Shares\Legal -ChangeAccess "Authenticated Users" -FullAccess Administrators
```

## The open door

### 11. One share lets **everybody** change everything, and private data lies in it. Which one?

You see now what an attacker sees after ten minutes with any stolen account. The files in there have been forgotten, but anybody can read them, change them or delete them.

- Ask for the permissions of all shares and look for Everyone with Full.
- `Get-SmbShare | ForEach-Object { Get-SmbShareAccess $_.Name } | Where-Object AccountName -eq Everyone`

**Answer:** `transfer`

### 12. Nobody answers for this share. Stop sharing it, but keep the files

Closing the share removes only the door. The files stay on the disk, so that you can look for their owners. The passports are personal data: tell the person who is responsible for privacy.

```
Remove-SmbShare Transfer -Force
```
