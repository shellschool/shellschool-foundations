# Decide, and write it down

Five risks, four ways to treat each of them, and somebody who has to answer for the decision. Then ask the hard question of every company - how long can we live without it?

[Open the lab](https://shellschool.net/tracks/foundations/#/m/19-security-concepts/09-risk-register) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Numbers first

### 1. Open **Risk Register**. Rate R1 and R2 by the facts, likelihood and impact

Before you decide what to do, you need to know how large each risk is. The scale is the one that you know. Read the facts of R1 and R2, and look for a word about how often, and a word about how bad.

- R1: likelihood 3, impact 4.
- R2: likelihood 4, impact 3.

### 2. One stolen laptop costs 24,000 pounds, and it happens once in 2 years. How large is the loss for each year, on average?

Points help you to sort. For the question whether a control is worth its price, you need pounds. The trick is old and simple: spread the damage over the years between two incidents.

- Multiply the damage by how often it happens in one year. Once in 2 years is one half.
- `echo $((24000 / 2))`

**Answer:** `12000`

## Four ways

### 3. Decide about R1, the laptops. Choose the treatment that makes the damage small and lets Paige work

Choose a treatment for R1, and below it a way to do it. The register calculates what is left. Be careful with the insurance: it pays for a new laptop, but the data of the customers is still on the way to a stranger.

- `Reduce`, and then `Encrypt all disks`.

### 4. Decide about R2, the photo contest

The photo contest is a classic: a good idea from years ago, and nobody switched it off. You could spend 1,800 pounds a year to look after it. Before that, ask one question.

- `Avoid`, and then `Delete the website and the data`.

### 5. Rate and decide about R3, the falling load

Here, everything that is reasonable has been done. The ropes are checked, the drivers are trained. A rest remains, and it is very rare and very expensive. Harbours have solved this in the same way for more than 300 years.

- Likelihood 2, impact 5.
- Then `Share`, with `A liability insurance up to 5 million pounds`.

### 6. Rate R4 and accept it. Whoever accepts a risk also needs an owner, and a day to look at it again

Not every risk deserves money. But to accept is a decision, and not a shrug: it needs a person with a name who carries it, and a day on which you look again. The world changes, and one day this screen may show something important.

- Likelihood 2, impact 1, `Accept`, owner `Tyler Marsh`, and look at it again `In one year`.

### 7. Rate R5, and find a treatment after which it is within our limit of 8

The largest one. Three possible controls stand in the list, and an insurance. After each choice, look at the line `What is left`. The limit of the company is 8 points. If it is still above, the treatment is not enough.

- Likelihood 4, impact 5 (or 4).
- `Reduce`, and `Updates and separate backups together`.
- This leaves 6.

### 8. Look at the **Matrix** after the treatment. How many points has the largest risk now?

Now show Mary the result in one picture. The matrix can switch between before and after. Ideally, nothing is left in the top right corner. And nothing is at zero: some risk always remains.

- Open the tab `Matrix`, and press `After treatment`.
- All five risks must have a treatment, or they are missing in this picture.

**Answer:** `6`

## How long can we live without it?

### 9. Open **Business impact**. Read what the owners say, and choose RTO and RPO for the bookings, the crane plan and the salaries

Now you ask in another way: not what could happen, but what it means if something stands still. Two numbers for each process. RTO: how long may it be away? RPO: how much work may be lost? The owners tell you, if you read closely.

- Bookings: RTO `4 hours`, RPO `1 hour`.
- Crane plan: RTO `1 hour`, RPO `1 day`.
- Salaries: RTO `1 week`, RPO `1 day`.

### 10. Paige can lose the bookings of 1 hour. How many hours can she lose with the backups that we have?

A wish on paper is not a copy on a disk. Look at when the backups really run. Then imagine the worst moment for a failure: just before the next one begins. Everything since the last one is gone.

- `cat ~/numbers/backup.log`
- There is one backup each night, at one o'clock.

**Answer:** `24`

### 11. Martin has tried to bring the portal back. How many minutes did it take, from the start until customers could book again?

Martin did something that few companies do: he tried it. With a clock. The copying was only a part of it. The rest was a drive, a search and an old mail. You find such things only in a test, or on the worst day of the year.

- `cat ~/numbers/restore-test.log`
- From 10:05 to 15:50. Count the hours, times 60, and add the minutes.

**Answer:** `345`

### 12. Everything is down. What do you bring back first?

Three people stand in front of your desk, and each of them says that his system is the most important one. Do not listen to the loudest. Look at what the others need, before they can work at all.

- In Business impact, look at the column `Needs`.
- The bookings, the crane plan and the salaries all need the same thing.

**Answer:** `network and sign-in`
