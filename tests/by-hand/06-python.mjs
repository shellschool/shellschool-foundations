// Tasks of Python for security that are not done by typing a command
import { report } from '../auto.mjs';
export default {
  '03-decisions-and-loops/stop': async (u) => { await u.app('terminal'); await u.raw('python3 beacon.py'); await u.sleep(1200); await u.key('Control+c'); await u.sleep(300); },
};
void report;
