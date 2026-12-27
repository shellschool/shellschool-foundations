# A second directory
## join > Devices
The same laptop is known in two directories. In the domain it has a computer account, in the cloud a device object. Compare it with `dsregcmd /status` on WS-12.
? In the **Entra admin center**, click **Devices** on the left.
? Look at the column Join type.
? It is **Microsoft Entra hybrid joined**.
~ ans microsoft entra joined: That would be a laptop without a domain. Read the line of WS-12 again.
## cloud > How accounts get there
Most users were carried over from the domain. A few exist only here: an account for emergencies, and a guest from another company.
? Click **Users**. There is a column On-premises sync.
? Click the head of this column to sort by it.
? Emergency Access 1 and Solway Guest: **2**.
~ ans 19: These come from the domain. Count those with No in the column On-premises sync.
## name > The right name
Lily's name in the domain ends with harbourline.lab. Nobody can prove that he owns such a name on the internet, so Entra ID has replaced it.
? Click **Users**, and look for Lily Bright.
? Read the column User principal name, or double-click her.
? It is **lily.bright@harbourline.onmicrosoft.example**.
~ ans lily.bright@harbourline.lab: That is her name in the domain. What does the cloud show?
# The right name
## suffix > The right name
Now you tell the domain about a second ending that users may have. It changes nothing for the computers and for the old names.
? In **Active Directory Domains and Trusts**: right-click the topmost line in the tree, **Properties**.
? In PowerShell: `Set-ADForest` with `-UPNSuffixes` and a hashtable.
? `Set-ADForest harbourline.lab -UPNSuffixes @{Add="harbourline.example"}`
! Set-ADForest harbourline.lab -UPNSuffixes @{Add="harbourline.example"}
~ cmd /upnsuffixes harbourline/i: It needs a hashtable: `@{Add="harbourline.example"}`.
## upn > The right name
It is a good idea to make the UPN equal to the mail address. Then people have to remember only one name.
? In the console: Properties of Lily, tab Account, the list next to the logon name.
? In PowerShell: `Set-ADUser` with `-UserPrincipalName`.
? `Set-ADUser lily.bright -UserPrincipalName lily.bright@harbourline.example`
! Set-ADUser lily.bright -UserPrincipalName lily.bright@harbourline.example
~ if adsuffix(harbourline.example) && adis(lily.bright, UserPrincipalName, lily.bright@harbourline.lab): The suffix exists now. Give it to Lily.
## every > How accounts get there
If you change something at ten and look into the cloud at five past ten, nothing has happened yet. Many tickets end with: please wait half an hour.
? On DC01: `Get-ADSyncScheduler`
? Look at CurrentlyEffectiveSyncCycleInterval.
? It is **30** minutes.
! Get-ADSyncScheduler
~ ans 7: That is how many days the old run history is kept.
## sync > How accounts get there
A **delta** sync carries only the changes and takes a minute. An **initial** sync reads everything again.
? `Start-ADSyncSyncCycle` with `-PolicyType Delta`
? Then look at Lily again in the admin center.
! Start-ADSyncSyncCycle -PolicyType Delta
~ if clouduser(lily.bright@harbourline.onmicrosoft.example) && typed(/start-adsync/i): She still has the old name. Is her UPN in Active Directory already changed?
## leave > How accounts get there
If you open Tyler in the portal, the tick Account enabled is grey: he belongs to the domain. So you act there, and the sync does the rest. For a person who leaves in anger, do not wait 30 minutes.
? `Disable-ADAccount tyler.reed`
? Then start the sync again.
! Disable-ADAccount tyler.reed
! Start-ADSyncSyncCycle -PolicyType Delta
~ if adoff(tyler.reed) && !cloudoff(tyler.reed): He is off in the domain, but the cloud does not know it yet. Start a delta sync.
# The door on the internet
## night > Read the sign-in logs
Somebody has Paige's password. At the office portal he failed, because a policy asked for the second factor. An old mail protocol was refused, too. Then he found an application that nobody had thought of.
? Click **Sign-in logs**. Type `paige` into the search field.
? Three lines come from an unknown place. One of them was successful. Double-click it.
? The application is **Shift Planner**.
~ ans office portal: That attempt has the status Failure. Which one was a success?
~ ans exchange online: The mail service refused him. Look for the status Success and the location Unknown.
## legacy > The door is on the internet
The mail service refused the old protocol this time. With a policy, the answer is the same for every application of the company, and it does not depend on a setting somewhere else. Of course Paige also needs a new password now.
? Click **Conditional Access**, then **New policy**.
? Users: All users. Client apps: **Legacy authentication clients**. Grant: **Block access**.
? Enable policy: **On**. In real life, watch it in Report-only for some days first.
~ if capol(legacy, Report-only): The policy is there, but it only reports. Open it, and switch it to On.
## mfa > The door is on the internet
There is already a policy, but only for the office portal, and that was the hole. The new one counts for everything. The portal warns you if you forget the exception, and it is right. If the second factor does not work one day, this account is the only key.
? **New policy** again. Users: All users. Exclude: `emergency1@harbourline.onmicrosoft.example`
? Target resources: **All resources**. Client apps: All. Grant: **Require multifactor authentication**.
? Enable policy: **On**.
~ if capol(mfa, On) && !caexcl(mfa, emergency1@harbourline.onmicrosoft.example): Without an exception you can lock out yourself and everybody else. Exclude `emergency1@harbourline.onmicrosoft.example`.
~ if capol(mfa, Report-only): It only reports. Switch it to On.
## role > Administrators of the cloud
Jason reads mails and surfs with this account, and it also exists in the domain. One false click, and somebody else owns the cloud. For the rare moments when he needs the role, he gets a second account that exists only in the cloud.
? Click **Users**, and double-click Jason Cole.
? Remove the tick at **Global Administrator**, then **Save**.
~ if nocloudrole(emergency1@harbourline.onmicrosoft.example, Global Administrator): That was the emergency account. It needs the role. Give it back.
