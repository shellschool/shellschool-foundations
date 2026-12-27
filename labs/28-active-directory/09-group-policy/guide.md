# What is there already?
## list > Two consoles
Two policies exist in every domain from the first day. All others were made by somebody, and you should know what they are for.
? In the console: open **Group Policy Objects** below harbourline.lab.
? In PowerShell: `Get-GPO -All | Select-Object DisplayName`
? There are **3**.
! Get-GPO -All | Select-Object DisplayName, GpoStatus
~ ans 2: The third one is linked to the OU Workstations. Look into the folder Group Policy Objects.
## len > Rules for passwords
Seven characters come from the year 2003. A modern computer tries all combinations of that length in a very short time, if an attacker gets the hashes.
? Click the Default Domain Policy, tab **Settings**, and look for the password policy.
? `Get-ADDefaultDomainPasswordPolicy`
? MinPasswordLength is **7**.
! Get-ADDefaultDomainPasswordPolicy
~ ans 24: That is the history: how many old passwords are remembered.
~ ans 42: That is the maximum age in days.
# Better rules
## twelve > Rules for passwords
Tell people before you do it. Their old password still works, but the next one must be longer. A sentence with a few words is easier to remember than eight strange signs.
? In the console: right-click the Default Domain Policy, **Edit...**, then Account Policies, Password Policy.
? In PowerShell: `Set-ADDefaultDomainPasswordPolicy` with `-MinPasswordLength`.
? `Set-ADDefaultDomainPasswordPolicy harbourline.lab -MinPasswordLength 12`
! Set-ADDefaultDomainPasswordPolicy harbourline.lab -MinPasswordLength 12
~ if pwrule(min, >7) && pwrule(min, <12): Better than before, but the task asks for 12.
~ if gpset(Workstation Baseline, pw.min): You set it in another policy. For domain accounts it counts only in one that is linked to the domain. Use the Default Domain Policy.
## lock > Rules for passwords
Without a limit, a program can guess for ever. With three tries, a joker can lock out the whole company. Ten tries in fifteen minutes is a good middle way.
? In the editor it is the neighbour of the password policy: **Account Lockout Policy**.
? In PowerShell, times are written as hours, minutes and seconds: `00:15:00`.
? `Set-ADDefaultDomainPasswordPolicy harbourline.lab -LockoutThreshold 10 -LockoutDuration 00:15:00 -LockoutObservationWindow 00:15:00`
! Set-ADDefaultDomainPasswordPolicy harbourline.lab -LockoutThreshold 10 -LockoutDuration 00:15:00 -LockoutObservationWindow 00:15:00
~ if pwrule(lock, 10) && !pwrule(dur, 15): The threshold is right. Now set duration and reset time to 15 minutes, too.
# A new policy
## new > Two consoles
One topic, one GPO, one clear name. In two years somebody will ask what it is for.
? In the console: right-click **Group Policy Objects**, **New**.
? In PowerShell: `New-GPO "Screen Lock"`
! New-GPO "Screen Lock"
~ cmd /^new-gpo screen lock/i: The name has a space, so it needs quotes: `New-GPO "Screen Lock"`.
## edit > Two consoles
Three settings belong together: switch the screen saver on, say after how many seconds, and ask for the password when somebody comes back. 600 seconds are ten minutes.
? Right-click Screen Lock, **Edit...** Then User Configuration, Policies, Administrative Templates, Control Panel, **Personalization**.
? Enable **Enable screen saver**, **Password protect the screen saver** and **Screen saver timeout** with 600 seconds.
? In PowerShell, three times `Set-GPRegistryValue`, with the key from the lesson.
! $k = "HKCU\Software\Policies\Microsoft\Windows\Control Panel\Desktop"
! Set-GPRegistryValue "Screen Lock" -Key $k -ValueName ScreenSaveActive -Type String -Value 1
! Set-GPRegistryValue "Screen Lock" -Key $k -ValueName ScreenSaverIsSecure -Type String -Value 1
! Set-GPRegistryValue "Screen Lock" -Key $k -ValueName ScreenSaveTimeOut -Type String -Value 600
~ if gpset(Screen Lock, t.savt) && !gpnum(Screen Lock, t.savt, 600): Set the timeout to 600 seconds. That is ten minutes.
~ if gpset(Screen Lock, t.saver, Disabled) || gpset(Screen Lock, t.savpw, Disabled): One of them is Disabled. All three must be Enabled.
~ if gpset(Screen Lock, t.saver, Enabled) && !gpset(Screen Lock, t.savpw): The screen saver is on, but anybody can come back without a password. Enable **Password protect the screen saver**.
## link > One rule for all
The settings are user settings, so the GPO must be linked where the **people** are. Staff contains all departments.
? In the console: right-click the OU Staff, **Link an Existing GPO...**
? In PowerShell: `New-GPLink`, with the distinguished name of the OU as `-Target`.
? `New-GPLink "Screen Lock" -Target "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"`
! New-GPLink "Screen Lock" -Target "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"
~ if gplink(Screen Lock, Workstations): There are only computers in Workstations, and these are user settings. Link it to Staff.
~ if gplink(Screen Lock, domain): That works, too, but it also hits the administrators and the service accounts. Remove this link, and use Staff.
# Does it arrive?
## fetch > How it arrives
Lily's laptop would ask by itself in the next two hours. You are impatient, and you have a command for that.
? In the Remote Desktop window, as Lily.
? `gpupdate /force`
! [ws12] gpupdate /force
~ if !gplink(Screen Lock, Staff): The policy is not linked to Staff yet, so there is nothing to fetch.
## result > Did it arrive?
Never believe that a policy works because you made it. Ask the computer that should have it. An ordinary user sees the part about the user.
? `gpresult /r`
? Look below **Applied Group Policy Objects**.
? It is **Screen Lock**.
! [ws12] gpresult /r
~ ans default domain policy: This one was filtered out for the user, because it has only computer settings. Look at the applied ones.
## reg > Did it arrive?
Here you see how simple the idea is: Windows writes a value into a protected part of the registry, and the program looks there first.
? The key is in the lesson. HKCU is the part of the user who is signed in.
? `Get-ItemProperty "HKCU:\Software\Policies\Microsoft\Windows\Control Panel\Desktop"`
? It is **600**.
! [ws12] Get-ItemProperty "HKCU:\Software\Policies\Microsoft\Windows\Control Panel\Desktop"
~ ans 900: That is the own setting of the user, in another key. The policy is below Software\Policies.
# More examples
## drive > Two consoles
Operations works all day with the same share. With a preference, drive S: appears for everybody in this OU, also for people who start next year.
? Right-click the OU Operations: **Create a GPO in this domain, and Link it here...** Name it `Drive Shipping`.
? **Edit...**, then User Configuration, Preferences, Windows Settings, **Drive Maps**. Double-click Drive Maps in the list.
? Location `\\files01\Shipping`, drive letter **S:**, then **OK**.
~ if gpo(Drive Shipping) && !gplink(Drive Shipping, Operations): The GPO exists. Link it to the OU Operations.
~ if gplink(Drive Shipping, Operations) && !gpset(Drive Shipping, p.drives): It is linked, but still empty. Edit it: User Configuration, Preferences, Windows Settings, Drive Maps.
## see > How it arrives
Drives are connected while a person signs in. That is why the help desk so often says: please sign out and in again. This time it is true.
? Click **Sign out** in the blue bar.
? Sign in as `lily.bright` with `Tide-Table-2026!`. Then `net use` shows the drive.
? If S: is missing, check the location in the GPO: `\\files01\Shipping`.
~ if wsuser(lily.bright) && !wsdrive(S) && gplink(Drive Shipping, Operations): She is still in the old session, or the location is wrong. Sign out first.
## legal > Two consoles
Before the sign-in, no user is known yet. So this is a computer setting, in a policy for workstations. Many companies must show such a text, so that nobody can say he did not know that this is a private system.
? Edit **Workstation Baseline**: Computer Configuration, Policies, Windows Settings, Security Settings, Local Policies, **Security Options**.
? The name is long: **Interactive logon: Message title for users attempting to log on**.
? Set the title to `Harbourline`. Add a text in the setting next to it if you like. WS-12 shows it after `gpupdate` and the next sign-out.
~ if gpset(Workstation Baseline, so.text) && !gpset(Workstation Baseline, so.title): That is the text. The title is the setting next to it.
