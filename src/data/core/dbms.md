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

## Scaling and speed
- **B-tree indexes** find a row in O(log n) and support ranges. **Hash indexes** find an exact match in about O(1).
- A DBMS can grow **vertically** (a bigger server) or **horizontally** (more servers) with little change to the app.
- Some copies are kept on purpose, such as indexes. That is controlled redundancy.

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

## The tiers compared
| Tier | Good | Limit |
| One | Instant setup | One user, uses local resources |
| Two | Several users, simple | Clients reach the database directly through ODBC or JDBC |
| Three | Secure, scales well, light clients | More parts to run |

Example of a distributed database: a college trust keeps each city's attendance on a local server for speed, and syncs the servers later or with distributed transactions.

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

Each level is protected from changes in the level below it.

## Where each data model fits
| Model | Best for | Example |
| Hierarchical | One-to-many chains | University → College → Department → Student |
| Network | Many-to-many links | Students linked to many clubs and events |
| Relational | General use | STUDENT, COURSE and MARKS joined by keys |
| Object-oriented | Complex objects with behaviour | A Robot object holding Sensor objects |
| ER | Early design | Student ENROLLED_IN Course |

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

## Terms
| Term | Meaning |
| Entity | One real thing, e.g. a student |
| Entity set | All entities of one kind |
| Attribute | A property: simple, composite, multivalued, derived or key |
| Relationship | A link between entities; binary joins two, ternary joins three |
| Relationship set | All links of one kind |

Crow's foot lines show cardinality: `|--|` is 1:1, `|--<` is 1:N and `>--<` is M:N.

## Specialisation choices
- **Disjoint** or **overlapping**: can one person be both Student and Instructor?
- **Total** or **partial**: must every Person belong to a subclass?

## Aggregation example
Student, Project and Guide join in `WORKS_ON`. The exam cell needs a submission status for that whole group. So wrap `WORKS_ON` and its entities in one box, and link the box to `SUBMISSION_STATUS`.

! You may be asked to design a schema live, such as Netflix or a library. Name the entities, then the relationships and cardinality, then keys. Say your assumptions aloud.

Q: How do you store a many-to-many relationship?
A: With a junction table, such as `enrollment(student_id, course_id, grade)`. Its primary key is both ids, and fields of the relationship go there too.

# ER design example: Netflix
A full design question, worked through from start to finish.

## Entities
| Entity | Main attributes |
| USER_ACCOUNT | user_id (key), first name, last name, payment reference |
| PROFILE | profile_id (key), name, creation date |
| GENRE | genre_id (key), genre name |
| MOVIE | movie_id (key), title, year, producer, duration, quality, licence expiry |
| ACTOR | actor_id (key), first name, last name |
| AWARD | award_id (key), name, year |

## Relationships
| Link | Type | Attributes on the link |
| USER_ACCOUNT has PROFILE | 1:N, at most 5 | None; every profile must have an account |
| PROFILE prefers GENRE | M:N | priority |
| MOVIE belongs to GENRE | M:N | None |
| PROFILE queues MOVIE | M:N | ranking |
| PROFILE watched MOVIE | M:N | rating 1 to 5, watch date, device |
| ACTOR stars in MOVIE | M:N | character name |
| ACTOR wins AWARD | 1:N, optional | None |

## As tables
```sql
CREATE TABLE profile (
  profile_id INT PRIMARY KEY,
  user_id    INT NOT NULL REFERENCES user_account(user_id),
  name       VARCHAR(40)
);
CREATE TABLE starred_by (
  actor_id  INT REFERENCES actor(actor_id),
  movie_id  INT REFERENCES movie(movie_id),
  character_name VARCHAR(80),
  PRIMARY KEY (actor_id, movie_id, character_name)
);
```

! Never store a raw card number. Say you would keep a token from the payment provider. Interviewers notice this.

Q: Where do you store the rating a profile gives a movie?
A: On the watched relationship, in its junction table. It belongs to neither the profile nor the movie alone.
Q: How do you enforce at most five profiles per account?
A: A foreign key cannot do it. Check in the application inside a transaction, use a trigger, or add a slot column from 1 to 5 with a unique constraint on (user_id, slot).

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

## Schema and instance
- **Schema** (intension): the fixed design, `STUDENT(roll_no INT PRIMARY KEY, name VARCHAR(30), programme CHAR(10))`.
- **Instance** (extension): the rows in the table right now.
- A **domain** can carry rules: `CHECK (roll_no BETWEEN 21000000 AND 21999999)`.

## Keys on real tables
| Key | Example |
| Super key | {roll_no}, {email}, {roll_no, mobile} |
| Candidate key | {roll_no}, {email} |
| Primary key | roll_no |
| Alternate key | email |
| Composite key | MARKS {roll_no, course_code} |
| Foreign key | MARKS.roll_no → STUDENT.roll_no |

No column of a composite primary key can be NULL.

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

**Non-trivial** dependency: Y is not part of X, such as roll → department. Most useful dependencies are of this kind.

## The same example with data
Before 1NF, one cell holds a list:

| Roll | Name | Programme | Courses | Grades |
| 22104567 | Ananya | BTech CSE | CS101, MA102 | 8.5, 7.0 |
| 22104612 | Rajat | BTech ECE | EC101 | 8.0 |

After 1NF, each row has one course, but the name repeats:

| Roll | Name | Programme | Course | Grade |
| 22104567 | Ananya | BTech CSE | CS101 | 8.5 |
| 22104567 | Ananya | BTech CSE | MA102 | 7.0 |
| 22104612 | Rajat | BTech ECE | EC101 | 8.0 |

The dependencies then show where to split:
- roll → name, programme
- course → course name, credits, instructor id
- instructor id → instructor name
- (roll, course) → grade

The final four tables are also in **BCNF**, because every left side is a key.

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

## Normalised or denormalised
| | Normalised | Denormalised |
| Reads | Slower, needs joins | Faster, one table |
| Writes | Fast, one place | Slower, copies to update |
| Storage | Less | More |
| Consistency | Always current | Can be stale until refresh |

More examples: a stored CGPA for a dashboard, a monthly mess total built from daily swipes, and a **star schema** (one fact table with dimension tables around it) for reports. Keep a rollback plan in case the extra copies cost too much.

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

## Good and bad sides of ACID
- **Good**: correct data, fast crash recovery, safe parallel work.
- **Bad**: logging and locking add work, the engine is complex, and strict ACID over many servers is hard.

## What each state means
| State | Meaning |
| Active | Statements are running |
| Partially committed | The last statement is done; the log is being saved |
| Committed | Saved for good |
| Failed | An error stopped it |
| Aborted | All changes are undone |

## View-serializable
The reads see the same values and the final writes are the same as in some serial order. Every conflict-serializable schedule is view-serializable, but not the reverse. The extra ones involve **blind writes** (a write with no read first).

## Bad schedules
- **Cascading**: T2 read T1's uncommitted data, so if T1 aborts, T2 must abort too.
- **Non-recoverable**: T2 read T1's uncommitted data and committed first. If T1 aborts, T2 can no longer be undone. This is a dirty commit.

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

## Set a level
```sql
-- PostgreSQL
BEGIN TRANSACTION ISOLATION LEVEL SERIALIZABLE;
UPDATE grades SET score = 85 WHERE student_id = 101;
COMMIT;
```

## Shared and exclusive locks
| Held | Another S lock | Another X lock |
| S (shared) | Allowed | Must wait |
| X (exclusive) | Must wait | Must wait |

**2PL phases**: in the growing phase a transaction only takes locks, and in the shrinking phase it only releases them.

**Snapshot isolation**: each transaction reads the data as it was when it started. It stops dirty and non-repeatable reads, but two transactions can still break a shared rule together (write skew).

Without concurrency control, users could read half-finished changes, overwrite each other, or block each other forever.

## What each level locks (with locking)
| Level | Read locks |
| Read uncommitted | None |
| Read committed | Held only while reading the row |
| Repeatable read | Held on the rows until the end |
| Serializable | Held until the end, on the rows and the range between them |

Write locks are held until the end at every level. Many databases use row versions (MVCC) for reads instead.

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

- **Rollback** undoes uncommitted work. **Roll forward** applies committed work again from the log.
- A natural disaster is a fourth kind of failure, which is why one copy should live in another place.

Good practice: back up often, keep copies off-site, test the restore, and automate all of it.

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

## Everyday commands
```sql
CREATE TABLE student (roll_no INT PRIMARY KEY, name VARCHAR(30), programme VARCHAR(20));
ALTER TABLE student ADD COLUMN phone CHAR(10);

INSERT INTO student (roll_no, name, programme) VALUES (22105123, 'Nisha', 'BTech ECE');
UPDATE student SET programme = 'MBA' WHERE roll_no = 22105123;
DELETE FROM student WHERE roll_no = 22105123;
```

## Operators
| Kind | Operators |
| Arithmetic | `+ - * / %` |
| Comparison | `= <> > < >= <=`, `BETWEEN`, `IN`, `LIKE` |
| Logical | `AND OR NOT`, `ANY`, `ALL`, `EXISTS` |
| NULL | `IS NULL`, `IS NOT NULL`, `COALESCE(mark, 0)` |

`NULL = NULL` is not true. Always test with `IS NULL`.

## Aggregates
`COUNT`, `SUM`, `AVG`, `MAX` and `MIN` turn many rows into one value. All of them except `COUNT(*)` skip NULLs.

```sql
-- Average grade per course, only 8 and above, lowest first
SELECT course_code, AVG(grade) AS avg_grade
FROM marks
WHERE semester = 6
GROUP BY course_code
HAVING AVG(grade) >= 8
ORDER BY avg_grade
LIMIT 5;
```

## Views
A view is a saved query that acts like a table. It hides complex joins and can show only the safe columns.
```sql
CREATE VIEW toppers AS
SELECT roll_no, name, cgpa FROM student WHERE cgpa >= 9.0;
```

## Subqueries
```sql
-- Scalar: one value
SELECT name FROM student WHERE cgpa = (SELECT MAX(cgpa) FROM student);

-- Correlated: uses the outer row
SELECT roll_no, grade FROM marks m
WHERE grade > (SELECT AVG(grade) FROM marks WHERE course_code = m.course_code);

-- NOT EXISTS: students never marked absent
SELECT roll_no, name FROM student s
WHERE NOT EXISTS (SELECT 1 FROM attendance a
                  WHERE a.roll_no = s.roll_no AND a.status = 'ABSENT');
```

`UNION` needs the same number of columns with matching types in both queries.

## Rename and merge
```sql
ALTER TABLE student RENAME TO learner;
ALTER TABLE learner RENAME COLUMN phone TO mobile;

-- Update the row if it exists, insert it if not (SQL Server, Oracle, PostgreSQL 15+)
MERGE INTO learner t
USING new_learners s ON t.roll_no = s.roll_no
WHEN MATCHED THEN UPDATE SET name = s.name
WHEN NOT MATCHED THEN INSERT (roll_no, name) VALUES (s.roll_no, s.name);
```
MySQL has no `MERGE`; use `INSERT ... ON DUPLICATE KEY UPDATE`. MySQL also has `<=>`, an equals that treats two NULLs as equal. PostgreSQL writes it as `IS NOT DISTINCT FROM`.

! `NOT IN` returns nothing if the subquery contains a NULL. Use `NOT EXISTS`. This catches many people.

Q: What is a correlated subquery?
A: One that uses a value from the outer row, so logically it runs once per row. Example: marks above the average of the same course.
Q: What is the difference between RANK, DENSE_RANK and ROW_NUMBER?
A: For values 90, 90, 80: `ROW_NUMBER` gives 1, 2, 3; `RANK` gives 1, 1, 3; `DENSE_RANK` gives 1, 1, 2.

# Window functions
A window function calculates over a group of rows but **keeps every row**. `GROUP BY` folds them into one.

```sql
function() OVER (PARTITION BY group_column ORDER BY sort_column)
```

| Function | Gives |
| `ROW_NUMBER()` | 1, 2, 3, 4: ties get different numbers |
| `RANK()` | 1, 1, 3, 4: skips after a tie |
| `DENSE_RANK()` | 1, 1, 2, 3: never skips |
| `LAG(x)`, `LEAD(x)` | The value from the row before or after |
| `SUM(x) OVER (ORDER BY d)` | A running total |
| `NTILE(4)` | Splits the rows into 4 equal parts |

## Top earner in each division
```sql
SELECT given_name, division, pay
FROM (
  SELECT s.*, DENSE_RANK() OVER (PARTITION BY division ORDER BY pay DESC) AS rnk
  FROM staff s
) t
WHERE rnk = 1;
```

## Compare with the day before
```sql
SELECT day, sales, sales - LAG(sales) OVER (ORDER BY day) AS change
FROM daily_sales;
```

Window functions run after `WHERE`, `GROUP BY` and `HAVING`, but before the final `ORDER BY`. So you cannot use them in `WHERE`. Wrap the query in a subquery or a CTE (`WITH`).

! Choose by the ties: "top 3 **people**" needs `ROW_NUMBER`, "top 3 **salaries**" needs `DENSE_RANK`. Ask which one they want.

Q: What is the difference between GROUP BY and PARTITION BY?
A: `GROUP BY` returns one row for each group. `PARTITION BY` only tells the window function which rows belong together, and all rows stay.
Q: How do you delete duplicates but keep one row?
A: Number the copies with `ROW_NUMBER() OVER (PARTITION BY the_duplicate_columns ORDER BY id)` and delete the rows where the number is above 1.

# 50 queries on one staff table
The full practice set, written for MySQL. The tables are `staff(staff_id, given_name, family_name, division, pay, hire_date)`, `role(staff_ref_id, role_name)` and `incentive(staff_ref_id)`. Cover the answer and try each one first.

## 1 to 12: columns, text and sorting
```sql
-- 1. First names under the heading EMPLOYEE_NAME
SELECT given_name AS EMPLOYEE_NAME FROM staff;
-- 2. First names in capitals
SELECT UPPER(given_name) FROM staff;
-- 3. Each division once
SELECT DISTINCT division FROM staff;
-- 4. First three letters of each first name
SELECT SUBSTRING(given_name, 1, 3) FROM staff;
-- 5. Position of the letter d in Siddharth (counting starts at 1, 0 means not found)
SELECT INSTR(given_name, 'd') FROM staff WHERE given_name = 'Siddharth';
-- 6. Remove spaces on the right
SELECT RTRIM(given_name) FROM staff;
-- 7. Remove spaces on the left
SELECT LTRIM(division) FROM staff;
-- 8. Each division with its length
SELECT DISTINCT division, LENGTH(division) FROM staff;
-- 9. Replace a with A
SELECT REPLACE(given_name, 'a', 'A') FROM staff;
-- 10. Full name in one column
SELECT CONCAT(given_name, ' ', family_name) AS full_name FROM staff;
-- 11. Sort by first name
SELECT * FROM staff ORDER BY given_name;
-- 12. First name A to Z, then division Z to A
SELECT * FROM staff ORDER BY given_name ASC, division DESC;
```

## 13 to 22: filters
```sql
-- 13. Only Arjun and Rohan
SELECT * FROM staff WHERE given_name IN ('Arjun', 'Rohan');
-- 14. Everyone else
SELECT * FROM staff WHERE given_name NOT IN ('Arjun', 'Rohan');
-- 15. Division starts with Finan
SELECT * FROM staff WHERE division LIKE 'Finan%';
-- 16. First name contains a
SELECT * FROM staff WHERE given_name LIKE '%a%';
-- 17. First name ends with a
SELECT * FROM staff WHERE given_name LIKE '%a';
-- 18. Six letters, ending in h (five underscores, then h)
SELECT * FROM staff WHERE given_name LIKE '_____h';
-- 19. Pay from 100000 to 500000, both included
SELECT * FROM staff WHERE pay BETWEEN 100000 AND 500000;
-- 20. Joined in February 2014 (a range can use an index)
SELECT * FROM staff WHERE hire_date >= '2014-02-01' AND hire_date < '2014-03-01';
-- 21. How many people work in Finance
SELECT COUNT(*) FROM staff WHERE division = 'Finance';
-- 22. Full names of people earning 50000 to 100000
SELECT CONCAT(given_name, ' ', family_name) FROM staff WHERE pay BETWEEN 50000 AND 100000;
```

## 23 to 31: groups, joins and copies
```sql
-- 23. Headcount per division, largest first
SELECT division, COUNT(*) AS total_staff FROM staff GROUP BY division ORDER BY total_staff DESC;
-- 24. Staff who are supervisors
SELECT s.* FROM staff s JOIN role r ON r.staff_ref_id = s.staff_id WHERE r.role_name = 'Supervisor';
-- 25. Roles held by more than one person
SELECT role_name, COUNT(*) AS cnt FROM role GROUP BY role_name HAVING COUNT(*) > 1;
-- 26. Odd ids
SELECT * FROM staff WHERE MOD(staff_id, 2) <> 0;
-- 27. Even ids
SELECT * FROM staff WHERE MOD(staff_id, 2) = 0;
-- 28. Copy a table with its data
CREATE TABLE staff_copy LIKE staff;
INSERT INTO staff_copy SELECT * FROM staff;
-- 29. Rows in both tables
SELECT s.* FROM staff s JOIN staff_copy c ON c.staff_id = s.staff_id;
-- 30. Rows only in the first table
SELECT s.* FROM staff s LEFT JOIN staff_copy c ON c.staff_id = s.staff_id WHERE c.staff_id IS NULL;
-- 31. Today's date, and the date with time
SELECT CURDATE(), NOW();
```

## 32 to 38: salaries and ranking
```sql
-- 32. Top five earners
SELECT * FROM staff ORDER BY pay DESC LIMIT 5;
-- 33. Fifth highest salary with LIMIT
SELECT DISTINCT pay FROM staff ORDER BY pay DESC LIMIT 1 OFFSET 4;
-- 34. Fifth highest salary without LIMIT
SELECT DISTINCT pay FROM staff s1
WHERE 4 = (SELECT COUNT(DISTINCT s2.pay) FROM staff s2 WHERE s2.pay > s1.pay);
-- 35. People who share a salary with someone
SELECT DISTINCT s1.* FROM staff s1 JOIN staff s2 ON s1.pay = s2.pay AND s1.staff_id <> s2.staff_id;
-- 36. Second highest salary
SELECT MAX(pay) FROM staff WHERE pay < (SELECT MAX(pay) FROM staff);
-- 37. Every row twice
SELECT * FROM staff UNION ALL SELECT * FROM staff ORDER BY staff_id;
-- 38. Staff with no bonus (safe with NULLs)
SELECT staff_id FROM staff s
WHERE NOT EXISTS (SELECT 1 FROM incentive i WHERE i.staff_ref_id = s.staff_id);
```

## 39 to 50: rows, divisions and totals
```sql
-- 39. First half of the rows
SELECT * FROM (
  SELECT s.*, NTILE(2) OVER (ORDER BY staff_id) AS half FROM staff s
) t WHERE half = 1;
-- 40. Divisions with fewer than four people
SELECT division, COUNT(*) AS headcount FROM staff GROUP BY division HAVING COUNT(*) < 4;
-- 41. Every division with its headcount
SELECT division, COUNT(*) AS headcount FROM staff GROUP BY division;
-- 42. Last row (largest id)
SELECT * FROM staff WHERE staff_id = (SELECT MAX(staff_id) FROM staff);
-- 43. First row (smallest id)
SELECT * FROM staff WHERE staff_id = (SELECT MIN(staff_id) FROM staff);
-- 44. Last five rows, in normal order
SELECT * FROM (SELECT * FROM staff ORDER BY staff_id DESC LIMIT 5) t ORDER BY staff_id;
-- 45. Top earner or earners in each division
SELECT s.division, s.given_name, s.pay FROM staff s
JOIN (SELECT division, MAX(pay) AS top_pay FROM staff GROUP BY division) t
  ON t.division = s.division AND t.top_pay = s.pay;
-- 46. Three highest different salaries
SELECT DISTINCT pay FROM staff s1
WHERE 3 > (SELECT COUNT(DISTINCT s2.pay) FROM staff s2 WHERE s2.pay > s1.pay) ORDER BY pay DESC;
-- 47. Three lowest different salaries
SELECT DISTINCT pay FROM staff s1
WHERE 3 > (SELECT COUNT(DISTINCT s2.pay) FROM staff s2 WHERE s2.pay < s1.pay) ORDER BY pay;
-- 48. N-th highest salary: put N in place of :n
SELECT DISTINCT pay FROM staff s1
WHERE :n - 1 = (SELECT COUNT(DISTINCT s2.pay) FROM staff s2 WHERE s2.pay > s1.pay);
-- 49. Total pay per division, highest first
SELECT division, SUM(pay) AS total_pay FROM staff GROUP BY division ORDER BY total_pay DESC;
-- 50. Everyone who earns the top salary
SELECT given_name, family_name, pay FROM staff WHERE pay = (SELECT MAX(pay) FROM staff);
```

! Questions 33, 34 and 48 are the ones asked most. Say whether ties count once, then choose between `DISTINCT` and `DENSE_RANK`.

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

# Procedures, functions and triggers
All three are code stored inside the database.

| | Procedure | Function | Trigger |
| Started by | `CALL` | Used inside a query | Runs by itself on a change |
| Returns | Nothing, or OUT values | A value or a table | Nothing |
| Good for | A job with several steps | A calculation | Audit logs, special rules |

```sql
-- MySQL: keep a history of every price change
CREATE TRIGGER log_price
AFTER UPDATE ON items
FOR EACH ROW
INSERT INTO price_log (item_id, old_price, new_price, changed_at)
VALUES (OLD.id, OLD.price, NEW.price, NOW());
```

- `BEFORE` triggers can check or change the new row. `AFTER` triggers react to it.
- `OLD` is the row before the change and `NEW` is the row after it.
- A **cursor** goes through a result one row at a time. It is slow, so use one set-based statement when you can.

| Good | Bad |
| Fewer network trips | Harder to test and keep in version control |
| One rule for every app | Different syntax in each database |
| Users can run it without rights on the tables | Uses CPU of the database, which is hard to scale |

! Say where you would put business logic: usually in the application, because it is easier to test. Use the database for constraints and audit.

Q: What is the difference between a procedure and a function?
A: A function returns a value and can be used in `SELECT`. A procedure is called on its own and can change data and, in most databases, control transactions.
Q: What are the risks of triggers?
A: They are invisible to the person who writes the query, they slow each write, and one can start another. Bugs become hard to trace.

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

- **Filter early**: put conditions in `WHERE` so big joins see fewer rows. Optimisers often do this for you, but clear conditions help.
- A PostgreSQL plan that says `Seq Scan` on a large table is a sign that an index may be missing.

## Which tool for which goal
| Goal | Tool |
| Find one row by key | B+ tree on the primary key |
| Find a range | Secondary B+ tree index |
| Heavy reads of the same report | Denormalised table or materialised view |
| Sudden rise in readers | Read replica |
| Data split by campus or region | Sharding on that column |
| Many writes | Partitioning and batch inserts |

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

- **Shard**: one independent piece of the data. **Shard key**: the column that decides the piece.
- **Shared-nothing**: each shard has its own CPU, memory and disk.

A poor key: "courses completed". As students progress, they all move into the last shard and overload it.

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

## RBAC example
| Role | Can do |
| Student | Read own marks, pay fees |
| Faculty | Add and change marks for own courses |
| Admin | Everything |

## More kinds of masking
| Masking | Idea |
| Non-deterministic | A different mask each time; do not use on join keys |
| Format-preserving | Keeps the shape, such as two letters and seven digits |
| Redaction | Blacks out the value completely |
| Nulling out | Replaces the value with NULL |

! Be ready for **SQL injection**. Never build SQL by joining strings; use prepared statements with parameters.

Q: How should you store passwords?
A: Never encrypted or in plain text. Store a salted hash from a slow algorithm such as bcrypt or Argon2.
