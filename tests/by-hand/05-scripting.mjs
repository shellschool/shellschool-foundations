// Tasks of Bash and PowerShell scripting that are not done by typing a command
import { report } from '../auto.mjs';
export default {
  '08-case-brute-force/rep': (u) => report(u, [['Address that got in', '198.51.100.23'], ['Account it logged in with', 'marcus'], ['Failed passwords from that address', '12'], ['Time of the successful login', '03:17:42'], ['Addresses that reached 5 failures', '3'], ['10.20.4.66 also failed and then logged in as marcus. What is it?', 'An internal address with two typos, below the threshold'], ['What exit code 1 tells the morning shift', 'At least one address reached the threshold and needs a look'], ['The next step', 'Lock marcus, block 198.51.100.23 and check what the session did']]),
};
