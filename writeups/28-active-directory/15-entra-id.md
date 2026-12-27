# Entra ID and the hybrid company

The same people, a second directory, this time in the cloud. See how accounts get there, give them the right names, and put two rules in front of the door.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/28-active-directory/15-entra-id) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A second directory

### 1. Look at **Devices**. What is the join type of `WS-12`?

The same laptop is known in two directories. In the domain it has a computer account, in the cloud a device object. Compare it with `dsregcmd /status` on WS-12.

- In the **Entra admin center**, click **Devices** on the left.
- Look at the column Join type.

**Answer:** `microsoft entra hybrid joined`

### 2. How many users exist **only** in the cloud and do not come from the domain?

Most users were carried over from the domain. A few exist only here: an account for emergencies, and a guest from another company.

- Click **Users**. There is a column On-premises sync.
- Click the head of this column to sort by it.

**Answer:** `2`

### 3. What is Lily's user principal name in the cloud at the moment?

Lily's name in the domain ends with harbourline.lab. Nobody can prove that he owns such a name on the internet, so Entra ID has replaced it.

- Click **Users**, and look for Lily Bright.
- Read the column User principal name, or double-click her.

**Answer:** `lily.bright@harbourline.onmicrosoft.example`

## The right name

### 4. The company owns the domain `harbourline.example`. Add it as a **UPN suffix** in Active Directory

Now you tell the domain about a second ending that users may have. It changes nothing for the computers and for the old names.

```
Set-ADForest harbourline.lab -UPNSuffixes @{Add="harbourline.example"}
```

### 5. Change Lily's UPN in Active Directory to `lily.bright@harbourline.example`

It is a good idea to make the UPN equal to the mail address. Then people have to remember only one name.

```
Set-ADUser lily.bright -UserPrincipalName lily.bright@harbourline.example
```

### 6. How often does the sync run by itself? Ask `Get-ADSyncScheduler`

If you change something at ten and look into the cloud at five past ten, nothing has happened yet. Many tickets end with: please wait half an hour.

- On DC01: `Get-ADSyncScheduler`
- Look at CurrentlyEffectiveSyncCycleInterval.

**Answer:** `30`

### 7. Do not wait: start a **delta** sync now. Lily must have her new name in the cloud

A **delta** sync carries only the changes and takes a minute. An **initial** sync reads everything again.

```
Start-ADSyncSyncCycle -PolicyType Delta
```

### 8. Tyler Reed leaves today. Disable him in the right place, so that he is disabled in the domain **and** in the cloud

If you open Tyler in the portal, the tick Account enabled is grey: he belongs to the domain. So you act there, and the sync does the rest. For a person who leaves in anger, do not wait 30 minutes.

```
Disable-ADAccount tyler.reed
Start-ADSyncSyncCycle -PolicyType Delta
```

## The door on the internet

### 9. Read the sign-in logs. Somebody got in as Paige from an unknown place, with one factor only. Into which **application**?

Somebody has Paige's password. At the office portal he failed, because a policy asked for the second factor. An old mail protocol was refused, too. Then he found an application that nobody had thought of.

- Click **Sign-in logs**. Type `paige` into the search field.
- Three lines come from an unknown place. One of them was successful. Double-click it.

**Answer:** `shift planner`

### 10. He also tried an old mail protocol. Close this way for good: a Conditional Access policy that **blocks legacy authentication** for all users, switched on

The mail service refused the old protocol this time. With a policy, the answer is the same for every application of the company, and it does not depend on a setting somewhere else. Of course Paige also needs a new password now.

- Enable policy: **On**.
- In real life, watch it in Report-only for some days first.

### 11. A second policy: **require multifactor authentication** for all users and **all resources**, but exclude `emergency1`. Switch it on

There is already a policy, but only for the office portal, and that was the hole. The new one counts for everything. The portal warns you if you forget the exception, and it is right. If the second factor does not work one day, this account is the only key.

- Enable policy: **On**.

### 12. Jason's everyday account comes from the domain, and it is **Global Administrator** in the cloud. Take this role away from him

Jason reads mails and surfs with this account, and it also exists in the domain. One false click, and somebody else owns the cloud. For the rare moments when he needs the role, he gets a second account that exists only in the cloud.

- Remove the tick at **Global Administrator**, then **Save**.
