// The accounts of Harbour ID. Tests are done with the account of Mary, who gave her permission.
export const PEOPLE = () => ({
  mary: { pass: 'Lantern-Quay-7', name: 'Mary Oakley', role: 'staff', dept: 'office', email: 'mary@harbourline.lab', phone: '+44 7700 900142', sub: '7f3a91c2' },
  paige: { pass: 'North-Depot-52', name: 'Paige Riley', role: 'admin', dept: 'it', email: 'paige@harbourline.lab', phone: '+44 7700 900118', sub: 'b05e44d9' },
  martin: { pass: 'Crane-Rust-31', name: 'Martin Olson', role: 'staff', dept: 'yard', email: 'martin@harbourline.lab', phone: '+44 7700 900167', sub: '2c8810fe' },
  lily: { pass: 'Tide-Table-88', name: 'Lily Bright', role: 'staff', dept: 'customs', email: 'lily@harbourline.lab', phone: '+44 7700 900103', sub: 'e6d2075b' },
  jason: { pass: 'Old-Anchor-09', name: 'Jason Cole', role: 'staff', dept: 'finance', email: 'jason@harbourline.lab', phone: '+44 7700 900185', sub: '914bc3a7' },
  tyler: { pass: 'Gangway-Blue-6', name: 'Tyler Marsh', role: 'staff', dept: 'yard', email: 'tyler@harbourline.lab', phone: '+44 7700 900129', sub: '58a0fe31' },
  owen: { pass: 'Pallet-Storm-44', name: 'Owen Price', role: 'staff', dept: 'yard', email: 'owen@harbourline.lab', phone: '+44 7700 900176', sub: 'c1970d6e' },
});
export const LEAKED = new Set('123456 password 12345678 qwerty 123456789 dragon letmein lighthouse sunshine football monkey iloveyou admin welcome shadow master harbour harbour2024 harbour2025 harbour2026 harbourline1 password1 password123 summer2025 winter2026 autumn2026 passwordpassword qwertyuiopasdfg 123456789012345 correcthorsebatterystaple iloveyouiloveyou'.split(' '));
export const leaked = (p) => LEAKED.has(String(p).toLowerCase()) || LEAKED.has(String(p).toLowerCase().replace(/[!.?]+$/, ''));
