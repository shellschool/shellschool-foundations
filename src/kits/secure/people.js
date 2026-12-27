// Fictional people of the applications, with their passwords (the learner gets them in the lab) and the stored scrypt hashes.
export const PW = { mary: 'Lantern-Quay-7', tyler: 'Copper-Gull-4', paige: 'Anchor-Tide-9', jason: 'Rope-Harbour-2', owen: 'Signal-Buoy-5', lily: 'Paper-Boat-3', martin: 'Grey-Heron-8' };
export const HASH = {
  mary: 'scrypt:32768:8:1$j61Cjaqf1LbxFHWH$04ef5dc2983318290f2d43f13a55496b40ca10d7a0facb55e659f37b6bbb32209ae9e96c04657ded6e045dcf10116ee505193b4ec9502754d0678f66058a0df9',
  tyler: 'scrypt:32768:8:1$qggwiLjC8iWkPIWD$c8b3ca7a09aaa0076fd249abd6a4be0e4cbcd2c0489492feb85e488646e8f977c6354ab44961950eea5133cd6b67c2a57546fec6e4e8d621aa0466edaae0d955',
  paige: 'scrypt:32768:8:1$jNP5JUWoJDnfz9sV$09da9b60dc2e68f86c7bbf3bcd8346ac5de8f3194ae49f37038cced8ca742edc91fd7f97ee6ddf52357fa77b7812308b7d2a08205946e871b97e81db2933f02c',
  jason: 'scrypt:32768:8:1$tFITisRchiw21BtL$b86cb5216501a9f9ccc3923f0b677704a6ebc7bda05ae0e5c91d8f091bc7db645fffde8871e9fe67775dbc1f4e4b78315c42360629af106d1cd5e3707d49a093',
  owen: 'scrypt:32768:8:1$4u6n8bmmq9q2Xl9l$779666947bce6f22718968c12c77991fa5fa4d9f8cde225fe5e3472c8454fbc0345b7f3a9b06decb4dfc2f252c33841f841d37ef1a770b7b2a9807c326ad73d4',
  lily: 'scrypt:32768:8:1$cood1rVlvOv21BA2$67df4316ea077231eb3f715153b028b56ea70f76b7e2f6688b6e2b63d2a07a4b5aca606ba2d211b36c8a764211297acd1a28b64229c0fda10b67bf22cf7dfeaa',
  martin: 'scrypt:32768:8:1$ThhqfKHplfD8sfyL$b98e5550c361b6b50cbb7b11f9bd2875ab87764f5f6e49a8f0e5d7ae5d1f97e69b7601f0647e5c1835f3bde902b425af12ef55a0950aba4e2560f10c2f3e5376',
};
export const userFile = (o) => JSON.stringify(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { ...v, password: HASH[k] }])), null, 2) + '\n';
export const login = async (tab, n) => { const r = await tab.post('/login', { user: n, password: PW[n] }); if (![302, 303].includes(r.status)) throw new Error(`${n} cannot sign in, the answer is ${r.status}`); return r; };
