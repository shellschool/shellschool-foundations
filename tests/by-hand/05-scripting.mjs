// Tasks of module 5 that are not done by typing a command
import { report } from '../auto.mjs';
export default {
  '12-case-morning-audit/rep': (u) => report(u, [['Which account is an administrator but should not be?', 'tmp_support'], ['Which service should be running but is not?', 'HLBackup'], ['Which Run key entry starts a program from a Temp folder?', 'PrintHelper'], ['Which scheduled task runs a program from the Public folder?', 'Printer Status Check'], ['Who is the author of that task?', 'tmp_support'], ['How many sign-ins failed in the last day?', '18'], ['Which account did most of them try?', 'Administrator'], ['From which computer did they come?', 'KIOSK-3'], ['What is wrong with Defender?', 'Its signatures are 9 days old'], ['What did your script do when it could not read the Security log?', 'It reported a finding and carried on with the next check']]),
};
