# Two kinds of rights
## st > Control them
A **service** works in the background, without a window. The **Print Spooler** collects everything that is sent to a printer. When printing does not work, this is the first place to look.
? The noun is `Service`. You only want to look, so the verb is `Get`.
? Type `Get-Service Spooler`.
! [powershell] Get-Service Spooler
~ cmd /^get-service\s*$/i: That is the whole list. Add the name: `Get-Service Spooler`.
## denied > Control them
Everybody may look at services, but only administrators may change them. Mira is an administrator, and still her normal window is not allowed to. Windows gives the full rights only to a window that asked for them.
? Use the blue window that is already open, and the verb `Restart`.
? In the normal window, type `Restart-Service Spooler`. It fails, and that is the point.
! [powershell] Restart-Service Spooler
~ cmd /^(stop|start)-service.*spooler/i: Nearly. Use `Restart-Service Spooler`, it stops and starts in one step.
## rest > Control them
Now the right way. **PowerShell (Admin)** asks for permission first. That question is called User Account Control. It stops programs from taking administrator rights in secret.
? Open PowerShell (Admin) from the desktop, and answer Yes.
? In the new window, type `Restart-Service Spooler`.
! [psadmin] Restart-Service Spooler
~ if uac-no: You answered No. Open the window again, and answer Yes this time.
# Repair
## broken > It does not start
A service with the start type Automatic should be running. If it is stopped, something went wrong. Two conditions together find it.
? You need two properties: `StartType` and `Status`.
? `Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -eq 'Stopped' }`
? Two are left. BITS is a delayed start and waits for work. The other one is **GateCam**.
~ ans bits: That one starts later, when there is something to transfer. The other one has a problem.
~ ans remoteregistry: That one is disabled on purpose. Look for start type Automatic.
~ ans tidekiosk: That one is set to Manual. Look for Automatic and Stopped.
## why > It does not start
`Start-Service` only says that it did not work. The reason stands in the **System** log. The Service Control Manager writes event 7000 when a service fails to start.
? You can search the log for an event number: `Get-WinEvent -FilterHashtable @{LogName='System'; Id=7000}`.
? Add `-MaxEvents 1 | Format-List` to read the whole message.
? It cannot find **gatecam.ini**, the file with its settings.
~ ans gatecam.exe: The program is there. Read the event to the end: another file is missing.
~ ans gatecam.old: That is the file that exists. Which one does the service look for?
~ cmd /^start-service gatecam/i: It fails, but does not say why. The reason is in the System log, event 7000.
## fix > It does not start
Look into the folder. The settings are still there, but under another name. Perhaps somebody wanted to "clean up". `C:\Program Files` is protected, so you need the administrator window.
? Look into the folder: `Get-ChildItem "C:\Program Files\Harbourline\GateCam"`.
? `Rename-Item` gives `gatecam.old` its real name back. Then `Start-Service GateCam`.
? `Rename-Item "C:\Program Files\Harbourline\GateCam\gatecam.old" gatecam.ini`, then `Start-Service GateCam`. The quotes are needed because of the space.
! [psadmin] Rename-Item "C:\Program Files\Harbourline\GateCam\gatecam.old" gatecam.ini
! [psadmin] Start-Service GateCam
~ if wexists(C:\Program Files\Harbourline\GateCam\gatecam.ini) && svc(GateCam, Stopped): The file is back. Now start the service: `Start-Service GateCam`.
~ cmd /^cd c:\\program files/i: A path with a space needs quotes: `cd "C:\Program Files\Harbourline\GateCam"`.
## rec > It does not start
Services crash. Windows can start them again by itself, but you have to say so. In the window Services, this is on the page Recovery.
? Open **Services**, double-click Gate Camera Recorder, and go to Recovery.
? Choose "Restart the service" and press OK. With the command line it is `sc.exe failure`.
? `sc.exe failure GateCam reset= 86400 actions= restart/60000` in the administrator window. Mind the spaces after the equals signs.
! [psadmin] sc.exe failure GateCam reset= 86400 actions= restart/60000
~ cmd /^sc failure/i: In PowerShell, `sc` means Set-Content. Write `sc.exe`.
# Clean up
## dep > Control them
Services need each other. Before you stop one, look at who depends on it. `RpcSs` is the extreme case: without it, nearly nothing works.
? `Get-Service` has a parameter for this: `-DependentServices`.
? `Get-Service RpcSs -DependentServices`. Which one has to do with printers?
? It is **Spooler**.
~ ans rpcss: That is the one they all depend on. Who depends on it?
## dis > Fewer is safer
Every running service is a door that could have a weakness. The kiosk in the lobby was removed last year, its helper was forgotten. **Disabled** means: nobody can start it any more, not even by hand.
? `Set-Service` changes the start type.
? In the administrator window: `Set-Service TideKiosk -StartupType Disabled`.
! [psadmin] Set-Service TideKiosk -StartupType Disabled
~ cmd /^stop-service tidekiosk/i: It is already stopped, but could be started again. Change its start type.
## odd > The rest of the story
Now look at the programs behind the services. Real Windows services run from `C:\Windows\System32`, and installed ones from `C:\Program Files`. Which one lives somewhere else?
? `Get-Service` does not show the path. `Get-CimInstance Win32_Service` does.
? `Get-CimInstance Win32_Service | Select-Object Name, PathName`. Read the paths, not the names.
? "Windows Update Helper" lives in **C:\ProgramData\WinUpd**. The real one is called wuauserv.
~ ans c:\programdata: One folder deeper. Look at the whole path.
~ ans winupdhelper: That is the name of the service. In which folder is its program?
## when > Services and attackers
Windows writes down each new service: **event 7045** in the System log, with the name, the program and the account. It is one of the most useful events for defenders.
? `Get-WinEvent -FilterHashtable @{LogName='System'; Id=7045}` shows when it happened.
? Compare the date with today, 18 November 2026.
? It was installed **2** days ago. What else happened in that hour? That would be your next question.
## gone > Remove one
First stop it, then delete the entry. Windows PowerShell 5.1 has no command for deleting, so the classic program has to help. The file stays on the disk. In a real case, you would keep it as evidence.
? `Stop-Service`, then `sc.exe delete`.
? In the administrator window: `Stop-Service WinUpdHelper`, then `sc.exe delete WinUpdHelper`.
! [psadmin] Stop-Service WinUpdHelper
! [psadmin] sc.exe delete WinUpdHelper
~ if svc(WinUpdHelper, Stopped): Stopped. It would come back after a restart. Now delete it: `sc.exe delete WinUpdHelper`.
~ cmd /^remove-service/i: That command only exists in PowerShell 6 and newer. Here you need `sc.exe delete WinUpdHelper`.
~ cmd /^sc delete/i: `sc` means Set-Content here. Write `sc.exe delete WinUpdHelper`.
