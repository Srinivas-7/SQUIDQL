# DBMS basics
A **DBMS** is software that stores, reads, changes and protects data, for example MySQL or PostgreSQL.

## Why not plain files
If each department keeps its own spreadsheet, the same address is copied many times and soon the copies disagree. A DBMS gives you:
- **Less repetition**: one shared copy.
- **Security**: a fee clerk sees fees, the principal also sees marks.
- **Safe updates**: a change happens fully or not at all.
- **Many users at once** without breaking the data.
- **Speed** through indexes, and **recovery** after a crash.

## Types of database
| Type | Stores | Good for |
| Relational (SQL) | Tables with a fixed schema | Payments, orders |
| Document | JSON-like documents | Menus, profiles |
| Key-value | Key → value | Sessions, cache |
| Graph | Nodes and links | Fraud rings, social networks |
| Time-series | Values with timestamps | Sensors, stock prices |
| Object-oriented | Program objects | Niche, embedded use |

! For "SQL or NoSQL?", answer from the data: strong relations and transactions point to SQL; flexible shape or very large simple lookups point to NoSQL.

Q: Why would an app keep sessions in a key-value store but payments in a relational database?
A: A session is found by one key, must be very fast and can be lost. A payment touches several rows that must all change together, so it needs ACID transactions.
Q: What is the difference between a DBMS and an RDBMS?
A: An RDBMS is a DBMS that stores data in related tables and enforces keys and constraints.

# Architecture and CAP
| Tier | Layout | Example |
| One-tier | App and database on one machine | A script using SQLite |
| Two-tier | Client talks directly to the database | Lab PCs using MySQL over JDBC |
| Three-tier | Client → app server → database | A mobile app with a REST API |

Three-tier is the usual choice: rules and security live in the middle, and the database is never exposed to clients.

## Distributed databases
Data sits on several servers but looks like one database. Copies are updated at once (**strong consistency**) or a little later (**eventual consistency**).

## CAP theorem
- **Consistency**: every read sees the latest write.
- **Availability**: every request gets an answer.
- **Partition tolerance**: the system keeps working when servers cannot reach each other.

Networks do fail, so you cannot give up P. During a partition you choose between C and A.

| System | Choice | Why |
| UPI or wallet payment | CP | Refuse the payment rather than allow double spending |
| Notice board, social feed | AP | An old post is better than an error |
| Single server or one LAN | "CA" | Only while no partition happens |

! UPI is often labelled C + A by mistake. **CP is the right answer.** The C in CAP is also not the C in ACID.

Q: Which two CAP properties does a payment app need?
A: Consistency and partition tolerance. If servers cannot agree, it rejects or delays the payment instead of risking a wrong balance.
Q: What is eventual consistency?
A: Copies may differ for a short time, but they become equal once updates stop. Like counts work this way.

# Data abstraction and models
## Three levels
| Level | Shows | Who uses it |
| View | Only the part a user needs | App users |
| Logical | Tables, columns, relationships | Developers |
| Physical | Files, blocks, indexes on disk | The database engine and DBA |

## Data independence
- **Physical**: change storage, such as moving to SSD or adding an index, without changing the tables.
- **Logical**: change the tables, such as splitting an address column, without changing the apps. This one is harder.

## Data models
| Model | Structure |
| Hierarchical | A tree; each child has one parent |
| Network | A graph; a record can have many parents |
| Relational | Tables joined by keys |
| Object-oriented | Objects with data and methods |
| Entity-relationship | A diagram used for design |

Q: Which kind of data independence is harder to get, and why?
A: Logical. Apps depend directly on tables and columns, while storage is already hidden behind SQL. Views help by keeping the old shape alive.
Q: Schema or instance: what is the difference?
A: The schema is the design and rarely changes. The instance is the rows in the tables at this moment.

# ER model
An ER diagram is the design step before tables.

| Symbol | Meaning |
| Rectangle | Entity |
| Double rectangle | Weak entity |
| Ellipse | Attribute |
| Double ellipse | Multivalued attribute, e.g. phone numbers |
| Dashed ellipse | Derived attribute, e.g. age |
| Underlined name | Key |
| Diamond | Relationship |
| Double diamond | Identifying relationship of a weak entity |

## Cardinality and participation
- **1:1** student and library card, **1:N** department and students, **M:N** students and courses.
- **Total** participation: every entity must take part. **Partial**: some may not.

## Weak entity
It has no full key of its own. It needs the owner's key plus a **partial key**. Example: bed number only makes sense inside a hostel room. Deleting the room deletes its beds.

## Other ideas
- **Generalisation** (bottom-up): Student and Instructor become Person.
- **Specialisation** (top-down): Person is split into Student and Instructor.
- **Aggregation**: treat a relationship and its entities as one unit so it can take part in another relationship.

## Turning ER into tables
| ER | Table design |
| 1:N | Foreign key on the N side |
| M:N | A new table with both keys as a composite key |
| 1:1 | Foreign key on the side with total participation |
| Multivalued attribute | A separate table |
| Weak entity | Owner's key + partial key as the primary key |

! You may be asked to design a schema live, such as Netflix or a library. Name the entities, then the relationships and cardinality, then keys. Say your assumptions aloud.

Q: How do you store a many-to-many relationship?
A: With a junction table, such as `enrollment(student_id, course_id, grade)`. Its primary key is both ids, and fields of the relationship go there too.

# Relational model and keys
- **Relation** = table, **tuple** = row, **attribute** = column, **domain** = allowed values.

## Keys
| Key | Meaning |
| Super key | Any set of columns that is unique |
| Candidate key | A super key with nothing extra |
| Primary key | The candidate key you choose; never NULL |
| Alternate key | Candidate keys you did not choose |
| Composite key | A key of two or more columns |
| Foreign key | Points to a key in another table |

Every primary key is a candidate key, and every candidate key is a super key. The reverse is not true.

**Minimality test**: remove one column. If the rest is still unique, the key was *not* minimal.

## Integrity rules
- **Key constraint**: key values never repeat.
- **Entity integrity**: no part of a primary key is NULL.
- **Referential integrity**: a foreign key must match an existing row, or be NULL if the link is optional.

! Be ready for "what happens to child rows on delete?": `RESTRICT` blocks it, `CASCADE` deletes them, `SET NULL` clears the link.

Q: What is the difference between a primary key and a unique key?
A: A table has one primary key and it cannot be NULL. It can have many unique keys, and most databases allow NULL in them.
Q: Natural key or surrogate key?
A: A natural key has meaning, like an email, but it can change. A surrogate key is a generated id: stable and small. A common choice is a surrogate primary key plus a unique constraint on the natural one.

# Normalisation
Split tables so each fact is stored once. This prevents three problems:
- **Insert anomaly**: you cannot add a course until a student joins it.
- **Update anomaly**: one change must be made in many rows.
- **Delete anomaly**: deleting the last student also deletes the course.

## Functional dependency
`X → Y` means the same X always gives the same Y. Roll number → student name.

| Type | Meaning |
| Full | Y needs all of X: (roll, course) → grade |
| Partial | Y needs only part of the key: roll → name |
| Transitive | A → B → C: course → instructor id → instructor name |
| Trivial | Y is already inside X |
| Multivalued | One key gives several independent lists |

## Normal forms
| Form | Rule | Removes |
| 1NF | One value per cell | Lists inside a cell |
| 2NF | 1NF + no partial dependency | Facts about part of the key |
| 3NF | 2NF + no transitive dependency | Facts about non-key columns |
| BCNF | For every X → Y, X is a super key | What 3NF still allows |

## Worked example
Start: `(roll, name, programme, course, course_name, instructor_id, instructor_name, grade)` with key `(roll, course)`.
1. 1NF: one course per row, not "CS101, MA102" in one cell.
2. 2NF: name depends only on roll, and course_name only on course, so move them out.
3. 3NF: instructor_name depends on instructor_id, so move it out.

```text
STUDENT    (roll PK, name, programme)
INSTRUCTOR (instructor_id PK, instructor_name)
COURSE     (course PK, course_name, instructor_id FK)
RESULT     (roll FK, course FK, grade, PK = roll + course)
```

## Good decomposition
- **Lossless join**: joining the parts gives back exactly the original rows. Always required.
- **Dependency preserving**: every rule can be checked without a join. BCNF sometimes loses this; 3NF never has to.

! An easy way to remember it: every non-key column depends on **the key** (1NF), **the whole key** (2NF) and **nothing but the key** (3NF).

Q: When is a table in 3NF but not BCNF?
A: When a dependency starts from something that is not a super key but ends in part of a candidate key. Example: `(student, subject, teacher)` where each teacher teaches one subject. Teacher → subject breaks BCNF.
Q: If a table has a single-column primary key, can it break 2NF?
A: Not through that key, because a partial dependency needs a composite key. Check the other candidate keys too.

# Denormalisation
Add controlled repetition so common reads need fewer joins.

- **Good for**: many reads and few writes, repeated totals, reports and dashboards.
- **Ways**: a flat table, a stored total, or a materialised view.
- **Cost**: more storage, slower writes, and copies that can go stale.

Example: the exam office reads student + result + course + instructor all day in result season. A `RESULT_FLAT` table refreshed each night turns four tables into one.

## Do it safely
1. Measure first with `EXPLAIN`.
2. Change only the slow path.
3. Keep the normalised tables as the source of truth.
4. Automate the refresh, and write down which columns are copies.

! Say "normalise first, denormalise when measured". Jumping to denormalisation sounds like guessing.

Q: How is a view different from a materialised view?
A: A view stores only the query and runs it each time. A materialised view stores the result, so it is fast to read but must be refreshed.

# Transactions and ACID
A transaction is a group of steps that must succeed or fail as one. Money leaves one account and reaches another, or neither happens.

| Property | Promise | How databases do it |
| Atomicity | All or nothing | Undo information in the log |
| Consistency | Rules hold before and after | Constraints plus correct app code |
| Isolation | Parallel work does not interfere | Locks or MVCC |
| Durability | A commit survives a crash | Write-ahead log on disk |

## States
Active → partially committed → **committed**. On an error: active → failed → **aborted**, and the changes are undone.

## Schedules
- **Serial**: one transaction after another. Safe but slow.
- **Serializable**: steps are mixed, but the result equals some serial order.
- **Conflict-serializable test**: draw T1 → T2 when T1 touches a row before T2 and at least one of them writes it. No cycle means it is safe.

| Schedule | Rule |
| Recoverable | Commit only after the transactions you read from commit |
| Cascadeless | Read only committed data |
| Strict | Do not read or overwrite uncommitted data |

Strict implies cascadeless, and cascadeless implies recoverable.

! Use the bank transfer to explain all four letters. Then add **how** each is done (log, locks), because that is the part most people miss.

Q: What does a write-ahead log do?
A: The change is written to a log on disk before the data pages. After a crash the database redoes committed work and undoes the rest.
Q: What conflicts count in a conflict-serializability graph?
A: Read-write, write-read and write-write on the same item by different transactions. Two reads never conflict.

# Isolation and concurrency control
## Read problems
| Problem | What happens |
| Dirty read | You read a change that is later rolled back |
| Non-repeatable read | You read the same row twice and it changed |
| Phantom read | You run the same query twice and new rows appear |
| Lost update | Two people save, and one change disappears |

## Isolation levels
| Level | Dirty | Non-repeatable | Phantom |
| Read uncommitted | Possible | Possible | Possible |
| Read committed | Stopped | Possible | Possible |
| Repeatable read | Stopped | Stopped | Possible |
| Serializable | Stopped | Stopped | Stopped |

A higher level is safer but allows less parallel work.

## Techniques
- **Locks**: a shared lock lets many read; an exclusive lock lets one write.
- **Two-phase locking (2PL)**: first only take locks, then only release them. This gives serializability. **Strict 2PL** also holds write locks until commit, which stops cascading aborts.
- **Timestamp ordering**: transactions follow the order they started; one that breaks the order restarts.
- **Optimistic**: work without locks and check for conflicts at commit. Good when clashes are rare.
- **MVCC**: keep several versions of a row, so readers do not block writers. PostgreSQL and MySQL InnoDB use it.

! Mention real defaults: PostgreSQL and Oracle use read committed, MySQL InnoDB uses repeatable read.

Q: Two users buy the last ticket at the same moment. How do you stop a double sale?
A: Lock the row with `SELECT ... FOR UPDATE`, or do one safe update: `UPDATE seats SET sold = 1 WHERE id = 7 AND sold = 0` and check that one row changed.
Q: Does 2PL prevent deadlock?
A: No. Two transactions can each hold a lock the other wants. The database finds the cycle and rolls one back; your app should retry it.
Q: What is the difference between optimistic and pessimistic locking?
A: Pessimistic locks the row before working. Optimistic keeps a version number and fails the save if someone else changed it first.

# Recovery
| Failure | Example |
| Transaction | Constraint error or deadlock |
| System | Power loss or crash |
| Media | Disk damage |

- **Log-based recovery**: redo committed work, undo unfinished work.
- **Checkpoint**: a saved point, so recovery does not replay the whole log.
- **Shadow paging**: change a copy of the page and switch to it on commit.
- **Backups**: keep some off-site, and practise restoring them.

Q: Why do databases take checkpoints?
A: To shorten recovery. Everything before the checkpoint is already on disk, so only the log after it matters.
Q: Is a replica a backup?
A: No. A wrong `DELETE` is copied to the replica too. A backup lets you go back in time.

# SQL essentials
| Family | Commands |
| DDL (structure) | CREATE, ALTER, DROP, TRUNCATE |
| DML (rows) | INSERT, UPDATE, DELETE, and SELECT (sometimes called DQL) |
| DCL (access) | GRANT, REVOKE |
| TCL (transactions) | COMMIT, ROLLBACK, SAVEPOINT |

## Written order and real order
You write `SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT`.
The database logically runs **FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT**. That is why `WHERE` cannot use an alias made in `SELECT`.

## Joins
| Join | Returns |
| INNER | Only matching rows |
| LEFT | All left rows, NULL where there is no match |
| RIGHT | All right rows |
| FULL | All rows from both sides |
| CROSS | Every combination |
| SELF | A table joined to itself, e.g. employee and manager |

## Often compared
| | DELETE | TRUNCATE | DROP |
| Removes | Chosen rows | All rows | The table itself |
| WHERE | Yes | No | No |
| Speed | Slower, logs each row | Fast | Fast |

- `WHERE` filters rows before grouping; `HAVING` filters groups after.
- `UNION` removes duplicates; `UNION ALL` keeps them and is faster.
- `COUNT(*)` counts rows; `COUNT(col)` skips NULLs.

! `NOT IN` returns nothing if the subquery contains a NULL. Use `NOT EXISTS`. This catches many people.

Q: What is a correlated subquery?
A: One that uses a value from the outer row, so logically it runs once per row. Example: marks above the average of the same course.
Q: What is the difference between RANK, DENSE_RANK and ROW_NUMBER?
A: For values 90, 90, 80: `ROW_NUMBER` gives 1, 2, 3; `RANK` gives 1, 1, 3; `DENSE_RANK` gives 1, 1, 2.

# SQL queries to practise
These are asked most often. They use the table `staff(staff_id, given_name, division, pay)`.

## Second highest salary
```sql
SELECT MAX(pay) FROM staff
WHERE pay < (SELECT MAX(pay) FROM staff);
```

## N-th highest salary
```sql
-- Here N = 5. Ties count once.
SELECT DISTINCT pay FROM (
  SELECT pay, DENSE_RANK() OVER (ORDER BY pay DESC) AS rnk
  FROM staff
) t
WHERE rnk = 5;

-- Without window functions: exactly N - 1 higher salaries exist
SELECT DISTINCT pay FROM staff s1
WHERE 4 = (SELECT COUNT(DISTINCT s2.pay)
           FROM staff s2 WHERE s2.pay > s1.pay);
```

## Top earner in each division
```sql
SELECT s.division, s.given_name, s.pay
FROM staff s
JOIN (SELECT division, MAX(pay) AS top_pay
      FROM staff GROUP BY division) t
  ON t.division = s.division AND t.top_pay = s.pay;
```

## Divisions with fewer than four people
```sql
SELECT division, COUNT(*) AS headcount
FROM staff
GROUP BY division
HAVING COUNT(*) < 4;
```

## Find and delete duplicates
```sql
SELECT given_name, COUNT(*) FROM staff
GROUP BY given_name HAVING COUNT(*) > 1;

DELETE FROM staff WHERE staff_id NOT IN (
  SELECT MIN(staff_id) FROM staff GROUP BY given_name
);
-- MySQL needs the subquery wrapped in one more SELECT
```

## Rows in one table but not the other
```sql
SELECT s.* FROM staff s
LEFT JOIN staff_copy c ON c.staff_id = s.staff_id
WHERE c.staff_id IS NULL;
```

! Before you write, ask about ties and NULLs: "If two people share the top salary, do you want both?" It shows care and changes the query.

# Indexing and query speed
An index is a separate sorted structure that lets the database jump to rows instead of scanning the table, like the index of a book.

| Type | Meaning |
| Clustered | The table itself is stored in key order; only one per table |
| Secondary | A separate structure that points to the rows; many allowed |
| Composite | An index on several columns, in order |
| Hash | Very fast for `=`, no use for ranges |

## B-tree and B+ tree
- **B-tree**: keys and row pointers in all nodes.
- **B+ tree**: row pointers only in the leaves, and leaves are linked. Range queries just walk along the leaves. Most databases use this.
- Nodes are wide, so even millions of rows need only 3 or 4 levels, which means few disk reads.

## Make a query faster
- Run `EXPLAIN` and look for full table scans.
- Index columns used in `WHERE`, `JOIN` and `ORDER BY`.
- Do not wrap an indexed column in a function: `UPPER(name) = 'ANANYA'` skips the normal index.
- Select only the columns you need, and use `LIMIT`.

! **Leftmost prefix rule**: an index on `(a, b, c)` helps filters on a, on a and b, or on all three, but not on b alone.

Q: Why not index every column?
A: Each insert, update and delete must also change every index, and indexes use storage. Columns with few distinct values, like gender, gain little.
Q: What is a covering index?
A: One that holds every column the query needs, so the database never reads the table.
Q: Why B+ tree and not a hash or a binary tree?
A: A hash cannot do ranges or sorting. A binary tree is deep, so it needs many disk reads. A B+ tree is shallow and good at both.

# Scaling and sharding
- **Vertical scaling**: a bigger machine. Simple, but has a limit.
- **Horizontal scaling**: more machines. Harder, but grows further.
- **Replication**: copies of the same data. Helps reads and failover.
- **Sharding**: different rows on different servers. Helps writes and size.

| Method | Good | Bad |
| Range | Simple, good for range queries | Uneven load |
| Hash | Even spread | Adding servers moves data; consistent hashing reduces it |
| Directory | Flexible | The lookup table can fail |
| Geographic | Close to users | Uneven if users are |

## Choosing a shard key
Pick a column with many distinct values, no very popular value, and not always increasing. A timestamp sends every new row to the same shard.

! Offer the cheap steps first: indexes, caching, read replicas, and only then sharding. Sharding makes joins and transactions across shards hard.

Q: What is the difference between partitioning and sharding?
A: Partitioning splits a table, often inside one server. Sharding is partitioning across several servers.

# Security
- **RBAC**: give permissions to roles (student, faculty, admin), then give roles to users.
- **Encryption at rest** protects a stolen disk, **in transit** (TLS) protects the network, and **column-level** protects very sensitive fields.
- **Masking** hides real values in test copies or on screen, such as showing only the last four digits.

| Masking | Idea |
| Static | Change values permanently in a copy |
| Dynamic | Hide values while reading; the data stays the same |
| Deterministic | The same input always gives the same mask, so joins still work |
| Shuffling | Mix real values between rows |

! Be ready for **SQL injection**. Never build SQL by joining strings; use prepared statements with parameters.

Q: How should you store passwords?
A: Never encrypted or in plain text. Store a salted hash from a slow algorithm such as bcrypt or Argon2.
