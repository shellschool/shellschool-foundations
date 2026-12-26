// Rabbit holes live beside the lab they belong to: labs/<module>/<lab>/rabbits.yaml, and labs/<module>/rabbits.yaml for those that work anywhere in a module.
// The home page only knows how many there are. Their texts arrive with the module.
import INDEX from '../gen/index.json' with { type: 'json' };
export const EGGS = {}; // every one of them, by id, with where it lives
const fill = (m) => { for (const e of m.rabbits) EGGS[e.id] = { ...e, m: m.id }; for (const l of m.labs) for (const e of l.rabbits) EGGS[e.id] = { ...e, m: m.id, lab: l.id }; };
for (const m of INDEX) fill(m); export const learnEggs = fill;
export const holesOf = (m, lab) => Object.values(EGGS).filter((e) => e.m === m && e.lab === lab);
