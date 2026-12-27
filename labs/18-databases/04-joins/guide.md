# Two tables
## dia > Keys
A **foreign key** is a column whose number points to a row in another table. The diagram draws each one as a line. It is the map for every join, so look at it before you write one.
? Open Tablewright and press the button **Diagram** in the bar at the top.
? Find the box `shipments`. Its columns with the letters FK have lines. Two of them end at the same table.
? The four lines end at customers, ships and ports, so it is **3** tables.
~ ans 4: Four columns point somewhere, but `origin` and `destination` both point to `ports`.
~ ans 1: Look at the box `shipments`. It has four columns marked FK.
## inner > JOIN
`JOIN` puts two rows next to each other when the condition after `ON` is true. Here it is: the id of the customer is the number that stands in the shipment. The table name in front of a column says where it comes from.
? Start with `FROM shipments`, and add the second table with `JOIN`.
? The two columns that belong together are `customers.id` and `shipments.customer_id`.
? `SELECT s.ref, c.name FROM shipments s JOIN customers c ON c.id = s.customer_id;`
! psql harbour
! SELECT s.ref, c.name FROM shipments s JOIN customers c ON c.id = s.customer_id;
~ cmd /on\s+(s|shipments)\.id\s*=\s*(c|customers)\.id/i: Those are two numbers that have nothing to do with each other. The shipment has a column `customer_id`.
~ cmd /join\s+customers\s*(c)?\s*;/i: Without `ON` the server does not know which rows belong together.
## amb > JOIN
Both tables have a column with the name `id`. The server does not guess, it stops. You see this error whenever you forget the name of the table in a join.
? Type the statement exactly like that and read the first line of the answer.
? The error says: column reference "id" is ...
? The word is **ambiguous**. It means that there is more than one possible meaning.
! SELECT id FROM shipments JOIN customers ON customers.id = customer_id;
~ ans error: Look at the words after the name of the column in the first line.
## where > JOIN
After the join, you can use the columns of both tables. So you can ask for the **name** of the ship, although a shipment knows only its number. Nobody has to look up the number first.
? Join `ships` this time. What links the two tables?
? `JOIN ships x ON x.id = s.ship_id`, and then a condition on the name.
? `SELECT s.ref FROM shipments s JOIN ships x ON x.id = s.ship_id WHERE x.name = 'Osprey';`
! SELECT s.ref FROM shipments s JOIN ships x ON x.id = s.ship_id WHERE x.name = 'Osprey';
~ cmd /where\s+(s\.)?ship_id\s*=\s*1\b/i: Right rows, but you had to know the number. The point is to ask for the name, with a join.
~ cmd /where\s+name\s*=\s*osprey/i: The name of the ship is a text: `'Osprey'`.
# More tables
## three > More than two
A second `JOIN` adds a third table to the result of the first one. Write one join after the other, each with its own `ON`. Two of the tables have a column `name`, so the alias in front matters.
? You need shipments, customers and ships.
? Write the join with customers first. Then a second line with `JOIN ships x ON x.id = s.ship_id`.
? `SELECT s.ref, c.name, x.name FROM shipments s JOIN customers c ON c.id = s.customer_id JOIN ships x ON x.id = s.ship_id WHERE s.status = 'at sea';`
! SELECT s.ref, c.name, x.name FROM shipments s
! JOIN customers c ON c.id = s.customer_id
! JOIN ships x ON x.id = s.ship_id
! WHERE s.status = 'at sea';
~ cmd /'at_sea'|'At sea'/: The status is written `'at sea'`, small and with a space.
~ cmd /on .* and x\.id/i: Give each `JOIN` its own `ON`.
## twice > More than two
A shipment points to `ports` two times. Join the table two times as well, under two names. For the server these are two separate copies, and each one finds its own row.
? One alias for the port where it starts, one for the port where it ends.
? `JOIN ports o ON o.code = s.origin` and `JOIN ports d ON d.code = s.destination`.
? `SELECT s.ref, o.name, d.name FROM shipments s JOIN ports o ON o.code = s.origin JOIN ports d ON d.code = s.destination WHERE s.status = 'loading';`
! SELECT s.ref, o.name, d.name FROM shipments s
! JOIN ports o ON o.code = s.origin
! JOIN ports d ON d.code = s.destination
! WHERE s.status = 'loading';
~ cmd /origin\s+and\s+\w*\.?code\s*=\s*\w*\.?destination/i: One port cannot be both. Join `ports` two times, with two aliases.
~ cmd /join\s+ports\s+on.*join\s+ports\s+on/i: The table is there twice, so each one needs its own name, for example `o` and `d`.
# Lost and found
## lost > Which rows survive
An inner join keeps only pairs. A shipment without a ship has no partner, so it is gone, without a warning. Count before and after a join. If the numbers differ, know why.
? Use `count(*)` and join shipments with ships.
? `SELECT count(*) FROM shipments s JOIN ships x ON x.id = s.ship_id;`
? The query shows **138**. The other 12 have no ship in the table.
! SELECT count(*) FROM shipments s JOIN ships x ON x.id = s.ship_id;
~ ans 12: That is how many are missing. The question asks how many are left.
~ ans 150: That is the number without the join.
## left > Which rows survive
`LEFT JOIN` keeps every row of the table that you named first. Where there is no partner, the columns of the other table are NULL. For a list of work that is not done yet, those are the important lines.
? Take the join with ships, and change one word.
? `LEFT JOIN ships x ON x.id = s.ship_id`, with a condition on the status of the shipment.
? `SELECT s.ref, x.name FROM shipments s LEFT JOIN ships x ON x.id = s.ship_id WHERE s.status IN ('loading', 'booked');`
! SELECT s.ref, x.name FROM shipments s LEFT JOIN ships x ON x.id = s.ship_id WHERE s.status IN ('loading', 'booked');
~ cmd /from\s+ships\s+\w+\s+left/i: Left is the table that comes first. Start with `shipments`.
~ cmd /shipments\s+s\s+join\s+ships/i: This one drops the shipments without a ship. Write `LEFT JOIN`.
## anti > Rows without a partner
Keep all customers with a left join, then keep only those where the right side stayed empty. The same query finds servers without an owner and accounts without a person. Remember it, you will use it often.
? Which table must be on the left, if every customer has to survive?
? `FROM customers c LEFT JOIN shipments s ON s.customer_id = c.id`, and then look for the empty ones.
? `SELECT c.name FROM customers c LEFT JOIN shipments s ON s.customer_id = c.id WHERE s.id IS NULL;`
! SELECT c.name FROM customers c LEFT JOIN shipments s ON s.customer_id = c.id WHERE s.id IS NULL;
~ cmd /s\.\w+\s*=\s*null/i: A comparison with NULL is never true. Write `IS NULL`.
~ cmd /c\.id\s+is\s+null/i: The customer is always there. Look for a missing **shipment**: `s.id IS NULL`.
# Special cases
## self > A table with itself
The manager is also an employee, so the number points back into the same table. Give the table two names: one for the employee, one for the manager. A left join keeps Mary, who has nobody above her.
? You need `staff` twice, with two aliases.
? `ON m.id = e.manager_id`, and a `LEFT JOIN`, because one person has no manager.
? `SELECT e.first_name, m.first_name FROM staff e LEFT JOIN staff m ON m.id = e.manager_id;`
! SELECT e.first_name, m.first_name AS manager FROM staff e LEFT JOIN staff m ON m.id = e.manager_id;
~ cmd /staff\s+\w+\s+join\s+staff/i: Nearly. Mary is missing, because she has no manager. Use `LEFT JOIN`.
~ cmd /on\s+e\.id\s*=\s*m\.manager_id/i: That turns it around: it lists each manager with the people below. Compare the id of the **manager** with `e.manager_id`.
## cross > Which rows survive
Without a condition, every row meets every other row. 19 times 9 is harmless. With two large tables, the same mistake fills the memory of the server. A comma between two tables in `FROM` is the usual way to do it by accident.
? Let the server count, so that you do not have to scroll.
? `SELECT count(*) FROM customers, ships;`
? 19 customers times 9 ships make **171** rows.
! SELECT count(*) FROM customers, ships;
~ ans 28: That is 19 plus 9. Every customer is combined with every ship, so multiply.
## view > Saving a query as a view
A **view** is a query with a name. Others can read it like a table and do not have to know the join. It stores no rows, so it is always up to date. The customer and the ship both have a column `name`, and a view needs different names.
? Write the query first and check that it has 12 rows. Then put `CREATE VIEW open_shipments AS` in front.
? Three of these 12 have no ship yet, so you need a `LEFT JOIN` for the ships. Give the names an alias: `c.name AS customer`.
? `CREATE VIEW open_shipments AS SELECT s.ref, c.name AS customer, x.name AS ship FROM shipments s JOIN customers c ON c.id = s.customer_id LEFT JOIN ships x ON x.id = s.ship_id WHERE s.status NOT IN ('delivered', 'cancelled');`
! CREATE VIEW open_shipments AS SELECT s.ref, c.name AS customer, x.name AS ship
! FROM shipments s JOIN customers c ON c.id = s.customer_id
! LEFT JOIN ships x ON x.id = s.ship_id
! WHERE s.status NOT IN ('delivered', 'cancelled');
! SELECT * FROM open_shipments;
~ if sql(SELECT count(*) = 9 FROM open_shipments): The view has 9 rows. The three shipments without a ship are missing. Use a `LEFT JOIN`, and `CREATE OR REPLACE VIEW` to change it.
~ if sql(SELECT count(*) = 12 FROM open_shipments): The view has 12 rows, but it must show the `ref`, the **name** of the customer and the **name** of the ship. Join the two tables, and use `CREATE OR REPLACE VIEW` or `DROP VIEW` first.
~ if failedLike(/specified more than once/): Two columns have the same name. Give them aliases: `c.name AS customer`, `x.name AS ship`.
~ if sql(SELECT count(*) = 150 FROM open_shipments): That view has all shipments. Add the condition on the status.
