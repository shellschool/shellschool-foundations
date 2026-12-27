export default String.raw`
#Packages
needrestart|find services that still run on old files|needrestart [-r l\|a] [-b]|-r l~only list them;-r a~restart them;-b~short output for scripts|sudo needrestart -r l~Which services wait for a restart?;sudo needrestart -b~Kernel and services, short
unattended-upgrade|install security updates without a person|unattended-upgrade [--dry-run] [-v] [-d]|--dry-run~only show what would happen;-v~say what it does;-d~say everything, also why a package is left out|sudo unattended-upgrade --dry-run -d~Try the settings without changing anything
#Services and logs
reboot|restart the computer|reboot||sudo reboot~Restart now
shutdown|restart or switch off at a given time|shutdown [-r] [time]|-r~restart;-c~cancel;--show~show what is planned|sudo shutdown -r 22:00~Restart tonight;sudo shutdown -c~Cancel it
`;
