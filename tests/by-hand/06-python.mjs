// Tasks of Python for security that are not done by typing a command
import { report } from '../auto.mjs';
export default {
  '03-decisions-and-loops/stop': async (u) => { await u.app('terminal'); await u.raw('python3 beacon.py'); await u.sleep(1200); await u.key('Control+c'); await u.sleep(300); },
  '16-case-night-visitor/rep': (u) => report(u, [['Address of the intruder', '198.51.100.23'], ['Account that was used', 'martin'], ['Time of the login', '02:16:40'], ['203.0.113.45 failed even more often. What about it?', 'Guessing that never worked: block it, but it is not our intruder'], ['How did updater.py get onto the server?', 'Uploaded on the admin page at 02:19:05'], ['The hidden server', '203.0.113.77'], ['What did it want to take?', '/srv/ships/customers.db'], ['10.20.4.17 connects to 10.20.4.60 every 15 minutes. What is it?', 'The normal copy to our own backup server'], ['How much went to the hidden server, in million bytes?', '117'], ['The next steps', 'Take web01 off the network, lock martin, block both addresses, tell the data protection officer']]),
};
