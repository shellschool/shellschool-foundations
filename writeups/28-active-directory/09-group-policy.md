# Group Policy

One change on the server, and every computer follows. Make better password rules, lock unattended screens, connect a drive for a department, and watch it all arrive on a laptop.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/28-active-directory/09-group-policy) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What is there already?

### 1. How many Group Policy objects does the domain have?

Two policies exist in every domain from the first day. All others were made by somebody, and you should know what they are for.

- In the console: open **Group Policy Objects** below harbourline.lab.
- In PowerShell: `Get-GPO -All | Select-Object DisplayName`

**Answer:** `3`

### 2. Which minimum password length does the **Default Domain Policy** ask for?

Seven characters come from the year 2003. A modern computer tries all combinations of that length in a very short time, if an attacker gets the hashes.

- Click the Default Domain Policy, tab **Settings**, and look for the password policy.
- `Get-ADDefaultDomainPasswordPolicy`

**Answer:** `7`

## Better rules

### 3. Raise the minimum length to **12** characters or more

Tell people before you do it. Their old password still works, but the next one must be longer. A sentence with a few words is easier to remember than eight strange signs.

```
Set-ADDefaultDomainPasswordPolicy harbourline.lab -MinPasswordLength 12
```

### 4. Lock accounts after **10** wrong passwords, for **15** minutes

Without a limit, a program can guess for ever. With three tries, a joker can lock out the whole company. Ten tries in fifteen minutes is a good middle way.

```
Set-ADDefaultDomainPasswordPolicy harbourline.lab -LockoutThreshold 10 -LockoutDuration 00:15:00 -LockoutObservationWindow 00:15:00
```

## A new policy

### 5. Create a new Group Policy object with the name `Screen Lock`

One topic, one GPO, one clear name. In two years somebody will ask what it is for.

```
New-GPO "Screen Lock"
```

### 6. In `Screen Lock`, enable the screen saver, set its timeout to **600** seconds, and protect it with a password

Three settings belong together: switch the screen saver on, say after how many seconds, and ask for the password when somebody comes back. 600 seconds are ten minutes.

```
$k = "HKCU\Software\Policies\Microsoft\Windows\Control Panel\Desktop"
Set-GPRegistryValue "Screen Lock" -Key $k -ValueName ScreenSaveActive -Type String -Value 1
Set-GPRegistryValue "Screen Lock" -Key $k -ValueName ScreenSaverIsSecure -Type String -Value 1
Set-GPRegistryValue "Screen Lock" -Key $k -ValueName ScreenSaveTimeOut -Type String -Value 600
```

### 7. Link `Screen Lock` to the OU `Staff`

The settings are user settings, so the GPO must be linked where the **people** are. Staff contains all departments.

```
New-GPLink "Screen Lock" -Target "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"
```

## Does it arrive?

### 8. On WS-12, Lily is signed in. Fetch the new policies now

Lily's laptop would ask by itself in the next two hours. You are impatient, and you have a command for that.

```
[ws12] gpupdate /force
```

### 9. Check on WS-12: which Group Policy object is listed under **Applied** in the user settings?

Never believe that a policy works because you made it. Ask the computer that should have it. An ordinary user sees the part about the user.

- `gpresult /r`
- Look below **Applied Group Policy Objects**.

**Answer:** `screen lock`

### 10. A policy is a value in the registry. Which number does `ScreenSaveTimeOut` have in Lily's part of it?

Here you see how simple the idea is: Windows writes a value into a protected part of the registry, and the program looks there first.

- The key is in the lesson. HKCU is the part of the user who is signed in.
- `Get-ItemProperty "HKCU:\Software\Policies\Microsoft\Windows\Control Panel\Desktop"`

**Answer:** `600`

## More examples

### 11. Create the GPO `Drive Shipping`. It connects drive **S:** with `\\files01\Shipping`. Link it to the OU `Operations`

Operations works all day with the same share. With a preference, drive S: appears for everybody in this OU, also for people who start next year.

- Location `\\files01\Shipping`, drive letter **S:**, then **OK**.

### 12. Sign Lily out and in again on WS-12, password `Tide-Table-2026!`. Drive S: must be there

Drives are connected while a person signs in. That is why the help desk so often says: please sign out and in again. This time it is true.

- If S: is missing, check the location in the GPO: `\\files01\Shipping`.

### 13. Now a rule for computers: in `Workstation Baseline`, set the title of the message before the sign-in to `Harbourline`

Before the sign-in, no user is known yet. So this is a computer setting, in a policy for workstations. Many companies must show such a text, so that nobody can say he did not know that this is a private system.

- Set the title to `Harbourline`.
- Add a text in the setting next to it if you like.
- WS-12 shows it after `gpupdate` and the next sign-out.
