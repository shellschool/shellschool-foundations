// Rabbit holes live beside the lab they belong to: labs/<module>/<lab>/rabbits.yaml, and labs/<module>/rabbits.yaml for those that work anywhere in a module.
import MODS from '../gen/labs.json' with { type: 'json' };
export const EGGS = {}; // every one of them, by id, with where it lives
for (const m of MODS) { for (const e of m.rabbits) EGGS[e.id] = { ...e, m: m.id }; for (const l of m.labs) for (const e of l.rabbits) EGGS[e.id] = { ...e, m: m.id, lab: l.id }; }
export const holesOf = (m, lab) => Object.values(EGGS).filter((e) => e.m === m && e.lab === lab);
