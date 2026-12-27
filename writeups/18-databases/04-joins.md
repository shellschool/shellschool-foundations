# Joining tables

The answer is nearly always spread over several tables. Put them together with joins, see which rows get lost on the way, and find the things that have no partner.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/18-databases/04-joins) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Two tables

### 1. Open the diagram of the tables in Tablewright. To how many different tables does `shipments` point?

A **foreign key** is a column whose number points to a row in another table. The diagram draws each one as a line. It is the map for every join, so look at it before you write one.

- Open Tablewright and press the button **Diagram** in the bar at the top.
- Find the box `shipments`. Its columns with the letters FK have lines. Two of them end at the same table.

**Answer:** `3`

### 2. Show the `ref` of every shipment with the `name` of its customer

`JOIN` puts two rows next to each other when the condition after `ON` is true. Here it is: the id of the customer is the number that stands in the shipment. The table name in front of a column says where it comes from.

```
psql harbour
SELECT s.ref, c.name FROM shipments s JOIN customers c ON c.id = s.customer_id;
```

### 3. Run `SELECT id FROM shipments JOIN customers ON customers.id = customer_id;`. The column `id` is... what?

Both tables have a column with the name `id`. The server does not guess, it stops. You see this error whenever you forget the name of the table in a join.

- Type the statement exactly like that and read the first line of the answer.
- The error says: column reference "id" is ...

**Answer:** `ambiguous`

### 4. Show the `ref` of all shipments on the ship with the name `Osprey`

After the join, you can use the columns of both tables. So you can ask for the **name** of the ship, although a shipment knows only its number. Nobody has to look up the number first.

```
SELECT s.ref FROM shipments s JOIN ships x ON x.id = s.ship_id WHERE x.name = 'Osprey';
```

## More tables

### 5. For everything that is `at sea`: show `ref`, the name of the customer and the name of the ship

A second `JOIN` adds a third table to the result of the first one. Write one join after the other, each with its own `ON`. Two of the tables have a column `name`, so the alias in front matters.

```
SELECT s.ref, c.name, x.name FROM shipments s
JOIN customers c ON c.id = s.customer_id
JOIN ships x ON x.id = s.ship_id
WHERE s.status = 'at sea';
```

### 6. For everything with the status `loading`: show `ref`, the name of the port of origin and the name of the port of destination

A shipment points to `ports` two times. Join the table two times as well, under two names. For the server these are two separate copies, and each one finds its own row.

```
SELECT s.ref, o.name, d.name FROM shipments s
JOIN ports o ON o.code = s.origin
JOIN ports d ON d.code = s.destination
WHERE s.status = 'loading';
```

## Lost and found

### 7. There are 150 shipments. How many rows are left when you join them with `ships`?

An inner join keeps only pairs. A shipment without a ship has no partner, so it is gone, without a warning. Count before and after a join. If the numbers differ, know why.

- Use `count(*)` and join shipments with ships.
- `SELECT count(*) FROM shipments s JOIN ships x ON x.id = s.ship_id;`

**Answer:** `138`

### 8. Show `ref` and the name of the ship for the shipments that are `loading` or `booked`, also when there is no ship yet

`LEFT JOIN` keeps every row of the table that you named first. Where there is no partner, the columns of the other table are NULL. For a list of work that is not done yet, those are the important lines.

```
SELECT s.ref, x.name FROM shipments s LEFT JOIN ships x ON x.id = s.ship_id WHERE s.status IN ('loading', 'booked');
```

### 9. Show the `name` of the customers who have never sent anything

Keep all customers with a left join, then keep only those where the right side stayed empty. The same query finds servers without an owner and accounts without a person. Remember it, you will use it often.

```
SELECT c.name FROM customers c LEFT JOIN shipments s ON s.customer_id = c.id WHERE s.id IS NULL;
```

## Special cases

### 10. Show the `first_name` of every employee next to the `first_name` of the manager. The managing director has none, but must be in the list

The manager is also an employee, so the number points back into the same table. Give the table two names: one for the employee, one for the manager. A left join keeps Mary, who has nobody above her.

```
SELECT e.first_name, m.first_name AS manager FROM staff e LEFT JOIN staff m ON m.id = e.manager_id;
```

### 11. Forget the condition once: how many rows does `SELECT * FROM customers, ships;` give?

Without a condition, every row meets every other row. 19 times 9 is harmless. With two large tables, the same mistake fills the memory of the server. A comma between two tables in `FROM` is the usual way to do it by accident.

- Let the server count, so that you do not have to scroll.
- `SELECT count(*) FROM customers, ships;`

**Answer:** `171`

### 12. Save a view `open_shipments` with `ref`, the customer and the ship, for all 12 shipments that are neither `delivered` nor `cancelled`

A **view** is a query with a name. Others can read it like a table and do not have to know the join. It stores no rows, so it is always up to date. The customer and the ship both have a column `name`, and a view needs different names.

```
CREATE VIEW open_shipments AS SELECT s.ref, c.name AS customer, x.name AS ship
FROM shipments s JOIN customers c ON c.id = s.customer_id
LEFT JOIN ships x ON x.id = s.ship_id
WHERE s.status NOT IN ('delivered', 'cancelled');
SELECT * FROM open_shipments;
```
