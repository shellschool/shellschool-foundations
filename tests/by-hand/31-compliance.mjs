// Tasks of Compliance and standards that are done in windows. The steps are in tests/mods/31-steps.mjs, where the node test uses them too.
import { STEPS, V } from '../mods/31-steps.mjs';
export default Object.fromEntries(Object.entries(STEPS).map(([k, L]) => [k, async (u, c) => { for (const [v, ...a] of L) { try { await V[v].ui(u, ...a); } catch (e) { throw new Error(`${v} ${JSON.stringify(a).slice(0, 120)}: ${e.message.slice(0, 900)}`); } } await u.sleep(60); if (c.answer.v !== undefined) await u.ans(c.id, c.answer.v); }]));
