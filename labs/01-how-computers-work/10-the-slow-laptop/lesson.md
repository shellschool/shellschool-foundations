# Case file: the slow laptop

## The situation
It is 09:14 on Wednesday. Mira from operations opened an invoice this morning. Since then the fan has not stopped and everything takes forever. You have her laptop in front of you.

This is a **capstone**: fewer instructions, more thinking. You have already used every tool you need.

## How analysts work
1. **Look before you touch.** What is running? What is unusual?
2. **Follow the chain.** For each odd process: where is the file, who started it, what is it doing?
3. **Confirm.** Do not trust names. Check the bytes, the publisher and the behaviour.
4. **Contain and remove.** Stop the whole chain, then remove what brings it back.
5. **Write it down.** A finding nobody can read is a finding nobody will fix.

## Things worth knowing
- **Lookalike names.** A zero for an o, `rn` for `m`, a capital I for a small l. Copy a name into the Hex Viewer when in doubt.
- **Watchdogs.** Malware often runs in pairs. Each one restarts the other.
- **Coin miners.** They use your CPU and electricity to earn cryptocurrency for someone else. They are noisy. Quieter malware is worse.
- **Living off the land.** Attackers like tools that are already installed, such as PowerShell, because they look normal.

## Walkthrough
1. In Task Manager, sort by CPU. `svch0st.exe` uses almost 80%.
2. Open its details: unknown publisher, in `AppData\Roaming\Updater`, started by `powershell.exe`.
3. Open the details of `powershell.exe`: started by `docwriter.exe`.
4. Right-click `svch0st.exe` and choose Open file location. Open `config.ini`: the server is 203.0.113.50.
5. Right-click the program and open it in the Hex Viewer. Search for SHELLSCHOOL.
6. In Task Manager, right-click `powershell.exe` and choose End process tree.
7. On Start-up apps, turn off System Updater.
8. In the Updater folder, delete `svch0st.exe`.
9. Open Incident Report and fill it in.

## Further reading
- [NIST SP 800-61: Computer Security Incident Handling Guide](https://csrc.nist.gov/pubs/sp/800/61/r2/final)
- [MITRE ATT&CK T1496: Resource Hijacking](https://attack.mitre.org/techniques/T1496/)
