import type { Challenge } from '../types';

export const WORKOUT_50_CHALLENGES: Challenge[] = [
  // ==========================================
  // LEVEL 1: FOUNDATION MODE (Problems 1-10)
  // ==========================================
  {
    id: 1,
    title: 'Employees Above Average Salary',
    difficulty: 'Easy',
    level: 1,
    levelTitle: 'LEVEL 1: Foundation Mode',
    section: 'LEVEL 1: Foundation Mode',
    concepts: ['AVG()', 'Subquery', 'WHERE'],
    xp: 100,
    description: 'The Employee table lists each employee and their salary. First work out the average salary across the whole company, then keep only the employees who earn more than that average.\n\nReturn: id, name, salary.',
    explanation: 'The average of 40000, 60000, 80000 and 50000 is 57500. Only Priya (60000) and Arjun (80000) earn more than that.',
    schemaDescription: 'Employee (id, name, salary)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT id, name, salary FROM Employee WHERE salary > (SELECT AVG(salary) FROM Employee);',
    tables: [
      {
        name: 'Employee',
        description: 'Employee compensation records',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'salary', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', salary: 40000 },
          { id: 2, name: 'Priya', salary: 60000 },
          { id: 3, name: 'Arjun', salary: 80000 },
          { id: 4, name: 'Neha', salary: 50000 }
        ]
      }
    ],
    hints: [
      'Calculate the overall average salary first using a subquery (SELECT AVG(salary) FROM Employee).',
      'Filter employees whose salary is strictly greater than that subquery result.'
    ]
  },
  {
    id: 2,
    title: 'Department Employee Count',
    difficulty: 'Easy',
    level: 1,
    levelTitle: 'LEVEL 1: Foundation Mode',
    section: 'LEVEL 1: Foundation Mode',
    concepts: ['GROUP BY', 'COUNT()'],
    xp: 100,
    description: 'Each row in Employee is one employee and the department they belong to. Count how many employees there are in each department.\n\nReturn: department_id, employee_count.',
    explanation: 'Department 10 has Ravi and Priya (2). Department 20 has Arjun, Neha and Kiran (3).',
    schemaDescription: 'Employee (id, name, department_id)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT department_id, COUNT(*) AS employee_count FROM Employee GROUP BY department_id;',
    tables: [
      {
        name: 'Employee',
        description: 'Department assignments',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'department_id', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', department_id: 10 },
          { id: 2, name: 'Priya', department_id: 10 },
          { id: 3, name: 'Arjun', department_id: 20 },
          { id: 4, name: 'Neha', department_id: 20 },
          { id: 5, name: 'Kiran', department_id: 20 }
        ]
      }
    ],
    hints: [
      'Use GROUP BY department_id.',
      'Use COUNT(*) to count how many employees exist in each group.'
    ]
  },
  {
    id: 3,
    title: 'Departments With More Than 2 Employees',
    difficulty: 'Easy',
    level: 1,
    levelTitle: 'LEVEL 1: Foundation Mode',
    section: 'LEVEL 1: Foundation Mode',
    concepts: ['GROUP BY', 'HAVING', 'COUNT()'],
    xp: 100,
    description: 'Count the employees in each department, then keep only the departments that have more than 2 employees.\n\nReturn: department_id, employee_count.',
    explanation: 'Department 10 has 2 employees, which is not more than 2, so it is left out. Department 20 has 3 and stays.',
    schemaDescription: 'Employee (id, name, department_id)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT department_id, COUNT(*) AS employee_count FROM Employee GROUP BY department_id HAVING COUNT(*) > 2;',
    tables: [
      {
        name: 'Employee',
        description: 'Department assignments',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'department_id', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', department_id: 10 },
          { id: 2, name: 'Priya', department_id: 10 },
          { id: 3, name: 'Arjun', department_id: 20 },
          { id: 4, name: 'Neha', department_id: 20 },
          { id: 5, name: 'Kiran', department_id: 20 }
        ]
      }
    ],
    hints: [
      'Use GROUP BY department_id.',
      'Use HAVING COUNT(*) > 2 to filter aggregated groups.'
    ]
  },
  {
    id: 4,
    title: 'Highest Salary',
    difficulty: 'Easy',
    level: 1,
    levelTitle: 'LEVEL 1: Foundation Mode',
    section: 'LEVEL 1: Foundation Mode',
    concepts: ['MAX()', 'WHERE', 'Subquery'],
    xp: 100,
    description: 'Find the employee who earns the most. If several employees share the top salary, return all of them.\n\nReturn: id, name, salary.',
    explanation: 'The top salary is 80000, and both Priya and Arjun earn it, so both are returned.',
    schemaDescription: 'Employee (id, name, salary)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT id, name, salary FROM Employee WHERE salary = (SELECT MAX(salary) FROM Employee);',
    tables: [
      {
        name: 'Employee',
        description: 'Compensation figures',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'salary', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', salary: 50000 },
          { id: 2, name: 'Priya', salary: 80000 },
          { id: 3, name: 'Arjun', salary: 80000 },
          { id: 4, name: 'Neha', salary: 60000 }
        ]
      }
    ],
    hints: [
      'Subquery: (SELECT MAX(salary) FROM Employee).',
      'Select rows WHERE salary equals that maximum.'
    ]
  },
  {
    id: 5,
    title: 'Second Highest Salary',
    difficulty: 'Medium',
    level: 1,
    levelTitle: 'LEVEL 1: Foundation Mode',
    section: 'LEVEL 1: Foundation Mode',
    concepts: ['MAX()', 'Subquery', 'DISTINCT'],
    xp: 120,
    description: 'Find the second-highest salary in the company. Count each salary value only once: if two people share the top salary, the second-highest is the next smaller value.\n\nReturn a single value named second_highest_salary.',
    explanation: 'The distinct salaries are 80000, 70000 and 50000. 80000 appears twice but counts once, so the second-highest is 70000.',
    schemaDescription: 'Employee (id, name, salary)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT MAX(salary) AS second_highest_salary FROM Employee WHERE salary < (SELECT MAX(salary) FROM Employee);',
    tables: [
      {
        name: 'Employee',
        description: 'Salary distribution',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'salary', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', salary: 50000 },
          { id: 2, name: 'Priya', salary: 80000 },
          { id: 3, name: 'Arjun', salary: 70000 },
          { id: 4, name: 'Neha', salary: 80000 }
        ]
      }
    ],
    hints: [
      'Find the maximum salary strictly less than the overall maximum salary.'
    ]
  },
  {
    id: 6,
    title: 'Employees in a Salary Range',
    difficulty: 'Easy',
    level: 1,
    levelTitle: 'LEVEL 1: Foundation Mode',
    section: 'LEVEL 1: Foundation Mode',
    concepts: ['BETWEEN', 'ORDER BY'],
    xp: 100,
    description: 'Find the employees whose salary is between 30,000 and 60,000. Both ends count: someone earning exactly 30,000 or 60,000 is included. List them from the highest salary to the lowest.\n\nReturn: id, name, salary.',
    explanation: 'Priya (40000) and Arjun (60000) fall inside the range; 60000 counts because the range is inclusive. Ravi (25000) and Neha (75000) are outside it.',
    schemaDescription: 'Employee (id, name, salary)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT id, name, salary FROM Employee WHERE salary BETWEEN 30000 AND 60000 ORDER BY salary DESC;',
    tables: [
      {
        name: 'Employee',
        description: 'Employee pay records',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'salary', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', salary: 25000 },
          { id: 2, name: 'Priya', salary: 40000 },
          { id: 3, name: 'Arjun', salary: 60000 },
          { id: 4, name: 'Neha', salary: 75000 }
        ]
      }
    ],
    hints: [
      'Use BETWEEN 30000 AND 60000.',
      'Add ORDER BY salary DESC.'
    ]
  },
  {
    id: 7,
    title: 'Duplicate Emails',
    difficulty: 'Easy',
    level: 1,
    levelTitle: 'LEVEL 1: Foundation Mode',
    section: 'LEVEL 1: Foundation Mode',
    concepts: ['GROUP BY', 'HAVING', 'COUNT()'],
    xp: 100,
    description: 'The Person table stores email addresses, and some addresses were entered more than once. Find every email that appears more than once and how many times it appears.\n\nReturn: email, occurrence_count.',
    explanation: 'a@mail.com and b@mail.com each appear twice. c@mail.com appears once, so it is not a duplicate.',
    schemaDescription: 'Person (id, email)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT email, COUNT(*) AS occurrence_count FROM Person GROUP BY email HAVING COUNT(*) > 1;',
    tables: [
      {
        name: 'Person',
        description: 'User email directory',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'email', type: 'VARCHAR' }
        ],
        seedData: [
          { id: 1, email: 'a@mail.com' },
          { id: 2, email: 'b@mail.com' },
          { id: 3, email: 'a@mail.com' },
          { id: 4, email: 'c@mail.com' },
          { id: 5, email: 'b@mail.com' }
        ]
      }
    ],
    hints: [
      'GROUP BY email and use HAVING COUNT(*) > 1.'
    ]
  },
  {
    id: 8,
    title: 'Average Salary by Department',
    difficulty: 'Easy',
    level: 1,
    levelTitle: 'LEVEL 1: Foundation Mode',
    section: 'LEVEL 1: Foundation Mode',
    concepts: ['AVG()', 'GROUP BY'],
    xp: 100,
    description: 'Work out the average salary of the employees in each department.\n\nReturn: department_id, average_salary.',
    explanation: 'Department 10: (40000 + 60000) / 2 = 50000. Department 20: (80000 + 70000) / 2 = 75000.',
    schemaDescription: 'Employee (id, name, department_id, salary)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT department_id, AVG(salary) AS average_salary FROM Employee GROUP BY department_id;',
    tables: [
      {
        name: 'Employee',
        description: 'Department compensation table',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'department_id', type: 'INTEGER' },
          { name: 'salary', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', department_id: 10, salary: 40000 },
          { id: 2, name: 'Priya', department_id: 10, salary: 60000 },
          { id: 3, name: 'Arjun', department_id: 20, salary: 80000 },
          { id: 4, name: 'Neha', department_id: 20, salary: 70000 }
        ]
      }
    ],
    hints: [
      'GROUP BY department_id and select AVG(salary).'
    ]
  },
  {
    id: 9,
    title: 'Departments With High Average Salary',
    difficulty: 'Easy',
    level: 1,
    levelTitle: 'LEVEL 1: Foundation Mode',
    section: 'LEVEL 1: Foundation Mode',
    concepts: ['AVG()', 'GROUP BY', 'HAVING'],
    xp: 100,
    description: 'Work out the average salary of each department, then keep only the departments where that average is greater than 50,000.\n\nReturn: department_id, average_salary.',
    explanation: 'Department 10 averages exactly 50000, which is not greater than 50000, so it is left out. Department 20 averages 75000.',
    schemaDescription: 'Employee (id, name, department_id, salary)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT department_id, AVG(salary) AS average_salary FROM Employee GROUP BY department_id HAVING AVG(salary) > 50000;',
    tables: [
      {
        name: 'Employee',
        description: 'Department compensation records',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'department_id', type: 'INTEGER' },
          { name: 'salary', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', department_id: 10, salary: 40000 },
          { id: 2, name: 'Priya', department_id: 10, salary: 60000 },
          { id: 3, name: 'Arjun', department_id: 20, salary: 80000 },
          { id: 4, name: 'Neha', department_id: 20, salary: 70000 }
        ]
      }
    ],
    hints: [
      'Use HAVING AVG(salary) > 50000.'
    ]
  },
  {
    id: 10,
    title: 'Employee Count by Job Title',
    difficulty: 'Easy',
    level: 1,
    levelTitle: 'LEVEL 1: Foundation Mode',
    section: 'LEVEL 1: Foundation Mode',
    concepts: ['COUNT()', 'GROUP BY'],
    xp: 100,
    description: 'Each employee has a job title. Count how many employees hold each job title.\n\nReturn: job_title, employee_count.',
    explanation: 'Ravi, Priya and Neha are Developers (3). Arjun is the only Tester (1).',
    schemaDescription: 'Employee (id, name, job_title)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT job_title, COUNT(*) AS employee_count FROM Employee GROUP BY job_title;',
    tables: [
      {
        name: 'Employee',
        description: 'Employee job titles',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'job_title', type: 'VARCHAR' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', job_title: 'Developer' },
          { id: 2, name: 'Priya', job_title: 'Developer' },
          { id: 3, name: 'Arjun', job_title: 'Tester' },
          { id: 4, name: 'Neha', job_title: 'Developer' }
        ]
      }
    ],
    hints: [
      'GROUP BY job_title and COUNT(*).'
    ]
  },

  // ==========================================
  // LEVEL 2: JOIN DETECTIVE (Problems 11-20)
  // ==========================================
  {
    id: 11,
    title: 'Employee and Department',
    difficulty: 'Easy',
    level: 2,
    levelTitle: 'LEVEL 2: JOIN Detective',
    section: 'LEVEL 2: JOIN Detective',
    concepts: ['INNER JOIN', 'ON'],
    xp: 110,
    description: 'Employee stores a department_id, and Department maps that id to a readable name. For each employee, look up the name of the department they work in.\n\nReturn: employee_name, department_name.',
    explanation: 'Ravi and Arjun have department_id 10, which is IT. Priya has department_id 20, which is HR.',
    schemaDescription: 'Employee (id, name, department_id), Department (id, department_name)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT e.name AS employee_name, d.department_name FROM Employee e JOIN Department d ON e.department_id = d.id;',
    tables: [
      {
        name: 'Employee',
        description: 'Employee assignments',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'department_id', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', department_id: 10 },
          { id: 2, name: 'Priya', department_id: 20 },
          { id: 3, name: 'Arjun', department_id: 10 }
        ]
      },
      {
        name: 'Department',
        description: 'Department registry',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'department_name', type: 'VARCHAR' }
        ],
        seedData: [
          { id: 10, department_name: 'IT' },
          { id: 20, department_name: 'HR' }
        ]
      }
    ],
    hints: [
      'Perform an INNER JOIN between Employee and Department on department_id = id.'
    ]
  },
  {
    id: 12,
    title: 'Employees Without a Department',
    difficulty: 'Easy',
    level: 2,
    levelTitle: 'LEVEL 2: JOIN Detective',
    section: 'LEVEL 2: JOIN Detective',
    concepts: ['IS NULL', 'WHERE'],
    xp: 110,
    description: 'Some employees have no department yet: their department_id is NULL. Find those employees.\n\nReturn: id, name.',
    explanation: 'Priya is the only employee whose department_id is NULL.',
    schemaDescription: 'Employee (id, name, department_id)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT id, name FROM Employee WHERE department_id IS NULL;',
    tables: [
      {
        name: 'Employee',
        description: 'Employee roster',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'department_id', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', department_id: 10 },
          { id: 2, name: 'Priya', department_id: null },
          { id: 3, name: 'Arjun', department_id: 20 }
        ]
      },
      {
        name: 'Department',
        description: 'Departments',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'department_name', type: 'VARCHAR' }
        ],
        seedData: [
          { id: 10, department_name: 'IT' },
          { id: 20, department_name: 'HR' }
        ]
      }
    ],
    hints: [
      'Filter where department_id IS NULL.'
    ]
  },
  {
    id: 13,
    title: 'Departments Without Employees',
    difficulty: 'Easy',
    level: 2,
    levelTitle: 'LEVEL 2: JOIN Detective',
    section: 'LEVEL 2: JOIN Detective',
    concepts: ['LEFT JOIN', 'IS NULL'],
    xp: 110,
    description: 'Find the departments that nobody works in, meaning no employee has that department_id.\n\nReturn: id, department_name.',
    explanation: 'Ravi works in IT (10) and Priya in HR (20). No one works in Sales (30).',
    schemaDescription: 'Department (id, department_name), Employee (id, name, department_id)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT d.id, d.department_name FROM Department d LEFT JOIN Employee e ON d.id = e.department_id WHERE e.id IS NULL;',
    tables: [
      {
        name: 'Department',
        description: 'Company departments',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'department_name', type: 'VARCHAR' }
        ],
        seedData: [
          { id: 10, department_name: 'IT' },
          { id: 20, department_name: 'HR' },
          { id: 30, department_name: 'Sales' }
        ]
      },
      {
        name: 'Employee',
        description: 'Active staff',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'department_id', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', department_id: 10 },
          { id: 2, name: 'Priya', department_id: 20 }
        ]
      }
    ],
    hints: [
      'LEFT JOIN Department with Employee on d.id = e.department_id WHERE e.id IS NULL.'
    ]
  },
  {
    id: 14,
    title: 'Employee and Manager',
    difficulty: 'Easy',
    level: 2,
    levelTitle: 'LEVEL 2: JOIN Detective',
    section: 'LEVEL 2: JOIN Detective',
    concepts: ['Self-Join', 'INNER JOIN'],
    xp: 110,
    description: 'In Employee, manager_id points to the id of another employee: that person is the manager. List each employee next to their manager\'s name. Skip employees who have no manager.\n\nReturn: employee_name, manager_name.',
    explanation: 'Priya and Arjun report to Ravi (id 1), and Neha reports to Priya (id 2). Ravi has no manager, so Ravi is not listed.',
    schemaDescription: 'Employee (id, name, manager_id)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT e.name AS employee_name, m.name AS manager_name FROM Employee e JOIN Employee m ON e.manager_id = m.id;',
    tables: [
      {
        name: 'Employee',
        description: 'Management hierarchy',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'manager_id', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', manager_id: null },
          { id: 2, name: 'Priya', manager_id: 1 },
          { id: 3, name: 'Arjun', manager_id: 1 },
          { id: 4, name: 'Neha', manager_id: 2 }
        ]
      }
    ],
    hints: [
      'Self-join Employee on e.manager_id = m.id.'
    ]
  },
  {
    id: 15,
    title: 'All Employees and Their Managers',
    difficulty: 'Easy',
    level: 2,
    levelTitle: 'LEVEL 2: JOIN Detective',
    section: 'LEVEL 2: JOIN Detective',
    concepts: ['Self-Join', 'LEFT JOIN'],
    xp: 110,
    description: 'List every employee next to their manager\'s name. This time keep employees who have no manager too: show NULL as their manager_name.\n\nReturn: employee_name, manager_name.',
    explanation: 'Same pairs as before, plus Ravi with a NULL manager_name because Ravi\'s manager_id is NULL.',
    schemaDescription: 'Employee (id, name, manager_id)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT e.name AS employee_name, m.name AS manager_name FROM Employee e LEFT JOIN Employee m ON e.manager_id = m.id;',
    tables: [
      {
        name: 'Employee',
        description: 'Organization chart',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'manager_id', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', manager_id: null },
          { id: 2, name: 'Priya', manager_id: 1 },
          { id: 3, name: 'Arjun', manager_id: 1 },
          { id: 4, name: 'Neha', manager_id: 2 }
        ]
      }
    ],
    hints: [
      'Use a LEFT JOIN from Employee e to Employee m on e.manager_id = m.id.'
    ]
  },
  {
    id: 16,
    title: 'Customers and Orders',
    difficulty: 'Easy',
    level: 2,
    levelTitle: 'LEVEL 2: JOIN Detective',
    section: 'LEVEL 2: JOIN Detective',
    concepts: ['LEFT JOIN'],
    xp: 110,
    description: 'List every customer with each of their orders. A customer who has never ordered must still appear once, with NULL for order_id and amount.\n\nReturn: name, order_id, amount.',
    explanation: 'Ravi has two orders, so Ravi appears twice. Priya has one. Arjun has no orders, so Arjun appears once with NULLs.',
    schemaDescription: 'Customer (customer_id, name), Order (order_id, customer_id, amount)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT c.name, o.order_id, o.amount FROM Customer c LEFT JOIN "Order" o ON c.customer_id = o.customer_id;',
    tables: [
      {
        name: 'Customer',
        description: 'Customer directory',
        columns: [
          { name: 'customer_id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' }
        ],
        seedData: [
          { customer_id: 1, name: 'Ravi' },
          { customer_id: 2, name: 'Priya' },
          { customer_id: 3, name: 'Arjun' }
        ]
      },
      {
        name: 'Order',
        description: 'Purchases ledger',
        columns: [
          { name: 'order_id', type: 'INTEGER', primaryKey: true },
          { name: 'customer_id', type: 'INTEGER' },
          { name: 'amount', type: 'INTEGER' }
        ],
        seedData: [
          { order_id: 101, customer_id: 1, amount: 500 },
          { order_id: 102, customer_id: 1, amount: 300 },
          { order_id: 103, customer_id: 2, amount: 700 }
        ]
      }
    ],
    hints: [
      'Use LEFT JOIN on customer_id.'
    ]
  },
  {
    id: 17,
    title: 'Customers Who Never Ordered',
    difficulty: 'Easy',
    level: 2,
    levelTitle: 'LEVEL 2: JOIN Detective',
    section: 'LEVEL 2: JOIN Detective',
    concepts: ['LEFT JOIN', 'IS NULL'],
    xp: 110,
    description: 'Find the customers who have never placed an order, meaning their customer_id does not appear in the Order table.\n\nReturn: customer_id, name.',
    explanation: 'Ravi (1) and Priya (2) both have orders. Arjun (3) has none.',
    schemaDescription: 'Customer (customer_id, name), Order (order_id, customer_id, amount)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT c.customer_id, c.name FROM Customer c LEFT JOIN "Order" o ON c.customer_id = o.customer_id WHERE o.order_id IS NULL;',
    tables: [
      {
        name: 'Customer',
        description: 'Registered users',
        columns: [
          { name: 'customer_id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' }
        ],
        seedData: [
          { customer_id: 1, name: 'Ravi' },
          { customer_id: 2, name: 'Priya' },
          { customer_id: 3, name: 'Arjun' }
        ]
      },
      {
        name: 'Order',
        description: 'Order transactions',
        columns: [
          { name: 'order_id', type: 'INTEGER', primaryKey: true },
          { name: 'customer_id', type: 'INTEGER' },
          { name: 'amount', type: 'INTEGER' }
        ],
        seedData: [
          { order_id: 101, customer_id: 1, amount: 500 },
          { order_id: 102, customer_id: 2, amount: 300 }
        ]
      }
    ],
    hints: [
      'LEFT JOIN Customer with "Order" WHERE o.order_id IS NULL.'
    ]
  },
  {
    id: 18,
    title: 'Products Never Sold',
    difficulty: 'Easy',
    level: 2,
    levelTitle: 'LEVEL 2: JOIN Detective',
    section: 'LEVEL 2: JOIN Detective',
    concepts: ['LEFT JOIN', 'IS NULL'],
    xp: 110,
    description: 'OrderItem records which products were sold. Find the products that have never been sold, meaning their product_id never appears in OrderItem.\n\nReturn: product_id, name.',
    explanation: 'Laptop (1) and Mouse (2) appear in OrderItem. Keyboard (3) does not.',
    schemaDescription: 'Product (product_id, name), OrderItem (order_id, product_id, quantity)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT p.product_id, p.name FROM Product p LEFT JOIN OrderItem oi ON p.product_id = oi.product_id WHERE oi.product_id IS NULL;',
    tables: [
      {
        name: 'Product',
        description: 'Product catalog',
        columns: [
          { name: 'product_id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' }
        ],
        seedData: [
          { product_id: 1, name: 'Laptop' },
          { product_id: 2, name: 'Mouse' },
          { product_id: 3, name: 'Keyboard' }
        ]
      },
      {
        name: 'OrderItem',
        description: 'Order lines',
        columns: [
          { name: 'order_id', type: 'INTEGER' },
          { name: 'product_id', type: 'INTEGER' },
          { name: 'quantity', type: 'INTEGER' }
        ],
        seedData: [
          { order_id: 101, product_id: 1, quantity: 2 },
          { order_id: 102, product_id: 2, quantity: 5 }
        ]
      }
    ],
    hints: [
      'LEFT JOIN Product with OrderItem and filter WHERE oi.product_id IS NULL.'
    ]
  },
  {
    id: 19,
    title: 'Employee Department Salary',
    difficulty: 'Easy',
    level: 2,
    levelTitle: 'LEVEL 2: JOIN Detective',
    section: 'LEVEL 2: JOIN Detective',
    concepts: ['INNER JOIN'],
    xp: 110,
    description: 'Show each employee\'s name, the name of their department, and their salary. Only include employees whose department exists in the Department table.\n\nReturn: employee_name, department_name, salary.',
    explanation: 'Ravi and Arjun are in IT (10) and Priya is in HR (20); each row carries that employee\'s salary.',
    schemaDescription: 'Employee (id, name, department_id, salary), Department (id, department_name)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT e.name AS employee_name, d.department_name, e.salary FROM Employee e JOIN Department d ON e.department_id = d.id;',
    tables: [
      {
        name: 'Employee',
        description: 'Staff payroll',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'department_id', type: 'INTEGER' },
          { name: 'salary', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', department_id: 10, salary: 50000 },
          { id: 2, name: 'Priya', department_id: 20, salary: 60000 },
          { id: 3, name: 'Arjun', department_id: 10, salary: 55000 }
        ]
      },
      {
        name: 'Department',
        description: 'Corporate units',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'department_name', type: 'VARCHAR' }
        ],
        seedData: [
          { id: 10, department_name: 'IT' },
          { id: 20, department_name: 'HR' }
        ]
      }
    ],
    hints: [
      'Use INNER JOIN Employee and Department on department_id = d.id.'
    ]
  },
  {
    id: 20,
    title: 'Employees Earning More Than Their Manager',
    difficulty: 'Medium',
    level: 2,
    levelTitle: 'LEVEL 2: JOIN Detective',
    section: 'LEVEL 2: JOIN Detective',
    concepts: ['Self-Join', 'WHERE'],
    xp: 130,
    description: 'Each employee\'s manager_id points to another employee. Find the employees who earn more than their own manager.\n\nReturn: employee_name, employee_salary, manager_name, manager_salary.',
    explanation: 'Priya (80000) out-earns manager Ravi (70000), and Neha (90000) out-earns manager Priya (80000). Arjun (60000) earns less than Ravi.',
    schemaDescription: 'Employee (id, name, salary, manager_id)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT e.name AS employee_name, e.salary AS employee_salary, m.name AS manager_name, m.salary AS manager_salary FROM Employee e JOIN Employee m ON e.manager_id = m.id WHERE e.salary > m.salary;',
    tables: [
      {
        name: 'Employee',
        description: 'Compensation and manager mapping',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'salary', type: 'INTEGER' },
          { name: 'manager_id', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', salary: 70000, manager_id: null },
          { id: 2, name: 'Priya', salary: 80000, manager_id: 1 },
          { id: 3, name: 'Arjun', salary: 60000, manager_id: 1 },
          { id: 4, name: 'Neha', salary: 90000, manager_id: 2 }
        ]
      }
    ],
    hints: [
      'Self JOIN Employee e and Employee m on e.manager_id = m.id WHERE e.salary > m.salary.'
    ]
  },

  // ==========================================
  // LEVEL 3: SUBQUERY SENSE (Problems 21-30)
  // ==========================================
  {
    id: 21,
    title: 'Employees Above Company Average',
    difficulty: 'Easy',
    level: 3,
    levelTitle: 'LEVEL 3: Subquery Sense',
    section: 'LEVEL 3: Subquery Sense',
    concepts: ['AVG()', 'Subquery'],
    xp: 120,
    description: 'Find the employees who earn more than the average salary of the whole company.\n\nReturn: id, name, salary.',
    explanation: 'The company average is 57500, so only Priya (60000) and Arjun (80000) are above it.',
    schemaDescription: 'Employee (id, name, salary)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT id, name, salary FROM Employee WHERE salary > (SELECT AVG(salary) FROM Employee);',
    tables: [
      {
        name: 'Employee',
        description: 'Company workforce',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'salary', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', salary: 40000 },
          { id: 2, name: 'Priya', salary: 60000 },
          { id: 3, name: 'Arjun', salary: 80000 },
          { id: 4, name: 'Neha', salary: 50000 }
        ]
      }
    ],
    hints: [
      'WHERE salary > (SELECT AVG(salary) FROM Employee).'
    ]
  },
  {
    id: 22,
    title: 'Highest Paid Employee',
    difficulty: 'Easy',
    level: 3,
    levelTitle: 'LEVEL 3: Subquery Sense',
    section: 'LEVEL 3: Subquery Sense',
    concepts: ['MAX()', 'Subquery'],
    xp: 120,
    description: 'Find the highest salary in the company and return every employee who earns exactly that amount.\n\nReturn: id, name, salary.',
    explanation: 'The maximum is 80000, earned by both Priya and Arjun.',
    schemaDescription: 'Employee (id, name, salary)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT id, name, salary FROM Employee WHERE salary = (SELECT MAX(salary) FROM Employee);',
    tables: [
      {
        name: 'Employee',
        description: 'Payroll numbers',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'salary', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', salary: 50000 },
          { id: 2, name: 'Priya', salary: 80000 },
          { id: 3, name: 'Arjun', salary: 80000 },
          { id: 4, name: 'Neha', salary: 60000 }
        ]
      }
    ],
    hints: [
      'Filter WHERE salary = (SELECT MAX(salary) FROM Employee).'
    ]
  },
  {
    id: 23,
    title: 'Second Highest Salary Using a Subquery',
    difficulty: 'Medium',
    level: 3,
    levelTitle: 'LEVEL 3: Subquery Sense',
    section: 'LEVEL 3: Subquery Sense',
    concepts: ['MAX()', 'Subquery'],
    xp: 130,
    description: 'Find the second-highest distinct salary. Use a subquery: for example, find the largest salary that is smaller than the maximum.\n\nReturn a single value named second_highest_salary.',
    explanation: 'The maximum is 80000; the largest salary below it is 70000.',
    schemaDescription: 'Employee (id, name, salary)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT MAX(salary) AS second_highest_salary FROM Employee WHERE salary < (SELECT MAX(salary) FROM Employee);',
    tables: [
      {
        name: 'Employee',
        description: 'Salary list',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'salary', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', salary: 50000 },
          { id: 2, name: 'Priya', salary: 80000 },
          { id: 3, name: 'Arjun', salary: 70000 },
          { id: 4, name: 'Neha', salary: 60000 }
        ]
      }
    ],
    hints: [
      'SELECT MAX(salary) FROM Employee WHERE salary < (SELECT MAX(salary) FROM Employee).'
    ]
  },
  {
    id: 24,
    title: 'Employees Above Their Department Average',
    difficulty: 'Medium',
    level: 3,
    levelTitle: 'LEVEL 3: Subquery Sense',
    section: 'LEVEL 3: Subquery Sense',
    concepts: ['Correlated Subquery', 'AVG()'],
    xp: 140,
    description: 'Compare each employee with the people in their own department: find the employees who earn more than their department\'s average salary.\n\nReturn: id, name, department_id, salary.',
    explanation: 'Department 10 averages 55000, so Priya (70000) is above it. Department 20 averages 55000, so Neha (60000) is above it.',
    schemaDescription: 'Employee (id, name, department_id, salary)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT e.id, e.name, e.department_id, e.salary FROM Employee e WHERE e.salary > (SELECT AVG(salary) FROM Employee WHERE department_id = e.department_id);',
    tables: [
      {
        name: 'Employee',
        description: 'Department compensation table',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'department_id', type: 'INTEGER' },
          { name: 'salary', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', department_id: 10, salary: 40000 },
          { id: 2, name: 'Priya', department_id: 10, salary: 70000 },
          { id: 3, name: 'Arjun', department_id: 20, salary: 50000 },
          { id: 4, name: 'Neha', department_id: 20, salary: 60000 }
        ]
      }
    ],
    hints: [
      'Use a correlated subquery: WHERE e.salary > (SELECT AVG(salary) FROM Employee WHERE department_id = e.department_id).'
    ]
  },
  {
    id: 25,
    title: 'Department With Highest Average Salary',
    difficulty: 'Medium',
    level: 3,
    levelTitle: 'LEVEL 3: Subquery Sense',
    section: 'LEVEL 3: Subquery Sense',
    concepts: ['AVG()', 'GROUP BY', 'HAVING'],
    xp: 140,
    description: 'Work out the average salary of every department, then return the department with the highest average. If several departments tie for the highest, return all of them.\n\nReturn: department_id, average_salary.',
    explanation: 'Department 10 averages 50000 and department 20 averages 75000, so department 20 wins.',
    schemaDescription: 'Employee (id, name, department_id, salary)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT department_id, AVG(salary) AS average_salary FROM Employee GROUP BY department_id HAVING AVG(salary) = (SELECT MAX(avg_sal) FROM (SELECT AVG(salary) AS avg_sal FROM Employee GROUP BY department_id));',
    tables: [
      {
        name: 'Employee',
        description: 'Department salaries',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'department_id', type: 'INTEGER' },
          { name: 'salary', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', department_id: 10, salary: 40000 },
          { id: 2, name: 'Priya', department_id: 10, salary: 60000 },
          { id: 3, name: 'Arjun', department_id: 20, salary: 80000 },
          { id: 4, name: 'Neha', department_id: 20, salary: 70000 }
        ]
      }
    ],
    hints: [
      'Find the maximum department average salary with a nested subquery and match in HAVING.'
    ]
  },
  {
    id: 26,
    title: 'Customers With Above-Average Spending',
    difficulty: 'Medium',
    level: 3,
    levelTitle: 'LEVEL 3: Subquery Sense',
    section: 'LEVEL 3: Subquery Sense',
    concepts: ['SUM()', 'AVG()', 'GROUP BY', 'HAVING'],
    xp: 140,
    description: 'Add up how much each customer has spent across all their orders. Then work out the average of those totals (only customers with orders count). Return the customers whose total is above that average.\n\nReturn: customer_id, name, total_spending.',
    explanation: 'Totals: Ravi 400, Priya 200, Arjun 100. Their average is about 233.3, and only Ravi is above it.',
    schemaDescription: 'Customer (customer_id, name), Order (order_id, customer_id, amount)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT c.customer_id, c.name, SUM(o.amount) AS total_spending FROM Customer c JOIN "Order" o ON c.customer_id = o.customer_id GROUP BY c.customer_id, c.name HAVING SUM(o.amount) > (SELECT AVG(spend) FROM (SELECT SUM(amount) AS spend FROM "Order" GROUP BY customer_id));',
    tables: [
      {
        name: 'Customer',
        description: 'Buyer accounts',
        columns: [
          { name: 'customer_id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' }
        ],
        seedData: [
          { customer_id: 1, name: 'Ravi' },
          { customer_id: 2, name: 'Priya' },
          { customer_id: 3, name: 'Arjun' }
        ]
      },
      {
        name: 'Order',
        description: 'Order transactions',
        columns: [
          { name: 'order_id', type: 'INTEGER', primaryKey: true },
          { name: 'customer_id', type: 'INTEGER' },
          { name: 'amount', type: 'INTEGER' }
        ],
        seedData: [
          { order_id: 101, customer_id: 1, amount: 100 },
          { order_id: 102, customer_id: 1, amount: 300 },
          { order_id: 103, customer_id: 2, amount: 200 },
          { order_id: 104, customer_id: 3, amount: 100 }
        ]
      }
    ],
    hints: [
      'Calculate average total spend per customer and filter in HAVING SUM(amount) > avg.'
    ]
  },
  {
    id: 27,
    title: 'Products More Expensive Than Average',
    difficulty: 'Easy',
    level: 3,
    levelTitle: 'LEVEL 3: Subquery Sense',
    section: 'LEVEL 3: Subquery Sense',
    concepts: ['AVG()', 'Subquery'],
    xp: 120,
    description: 'Find the products whose price is higher than the average price of all products.\n\nReturn: product_id, name, price.',
    explanation: 'The average price is (500 + 1000 + 5000 + 300) / 4 = 1700. Only the Monitor (5000) costs more.',
    schemaDescription: 'Product (product_id, name, price)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT product_id, name, price FROM Product WHERE price > (SELECT AVG(price) FROM Product);',
    tables: [
      {
        name: 'Product',
        description: 'Product catalog',
        columns: [
          { name: 'product_id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'price', type: 'INTEGER' }
        ],
        seedData: [
          { product_id: 1, name: 'Mouse', price: 500 },
          { product_id: 2, name: 'Keyboard', price: 1000 },
          { product_id: 3, name: 'Monitor', price: 5000 },
          { product_id: 4, name: 'Cable', price: 300 }
        ]
      }
    ],
    hints: [
      'WHERE price > (SELECT AVG(price) FROM Product).'
    ]
  },
  {
    id: 28,
    title: 'Employees in the IT Department',
    difficulty: 'Easy',
    level: 3,
    levelTitle: 'LEVEL 3: Subquery Sense',
    section: 'LEVEL 3: Subquery Sense',
    concepts: ['Subquery', 'WHERE'],
    xp: 120,
    description: 'Find the employees who work in the department named \'IT\'. Look the department up by its name; do not type its id (10) into your query, because the id can differ in other datasets.\n\nReturn: id, name.',
    explanation: 'IT has id 10, and Ravi and Arjun both have department_id 10.',
    schemaDescription: 'Employee (id, name, department_id), Department (id, department_name)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT id, name FROM Employee WHERE department_id = (SELECT id FROM Department WHERE department_name = \'IT\');',
    tables: [
      {
        name: 'Employee',
        description: 'Employees',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'department_id', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', department_id: 10 },
          { id: 2, name: 'Priya', department_id: 20 },
          { id: 3, name: 'Arjun', department_id: 10 }
        ]
      },
      {
        name: 'Department',
        description: 'Departments',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'department_name', type: 'VARCHAR' }
        ],
        seedData: [
          { id: 10, department_name: 'IT' },
          { id: 20, department_name: 'HR' }
        ]
      }
    ],
    hints: [
      'Use department_id = (SELECT id FROM Department WHERE department_name = \'IT\').'
    ]
  },
  {
    id: 29,
    title: 'Customers With At Least One Order',
    difficulty: 'Medium',
    level: 3,
    levelTitle: 'LEVEL 3: Subquery Sense',
    section: 'LEVEL 3: Subquery Sense',
    concepts: ['EXISTS', 'Correlated Subquery'],
    xp: 130,
    description: 'Find the customers who have placed at least one order. Solve it with EXISTS: keep a customer if a matching row exists in Order.\n\nReturn: customer_id, name.',
    explanation: 'Ravi and Priya each have an order. Arjun has none, so Arjun is left out.',
    schemaDescription: 'Customer (customer_id, name), Order (order_id, customer_id, amount)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT c.customer_id, c.name FROM Customer c WHERE EXISTS (SELECT 1 FROM "Order" o WHERE o.customer_id = c.customer_id);',
    tables: [
      {
        name: 'Customer',
        description: 'Customer list',
        columns: [
          { name: 'customer_id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' }
        ],
        seedData: [
          { customer_id: 1, name: 'Ravi' },
          { customer_id: 2, name: 'Priya' },
          { customer_id: 3, name: 'Arjun' }
        ]
      },
      {
        name: 'Order',
        description: 'Order receipts',
        columns: [
          { name: 'order_id', type: 'INTEGER', primaryKey: true },
          { name: 'customer_id', type: 'INTEGER' },
          { name: 'amount', type: 'INTEGER' }
        ],
        seedData: [
          { order_id: 101, customer_id: 1, amount: 500 },
          { order_id: 102, customer_id: 2, amount: 300 }
        ]
      }
    ],
    hints: [
      'WHERE EXISTS (SELECT 1 FROM "Order" o WHERE o.customer_id = c.customer_id).'
    ]
  },
  {
    id: 30,
    title: 'Customers With No Orders',
    difficulty: 'Medium',
    level: 3,
    levelTitle: 'LEVEL 3: Subquery Sense',
    section: 'LEVEL 3: Subquery Sense',
    concepts: ['NOT EXISTS', 'Correlated Subquery'],
    xp: 130,
    description: 'Find the customers who have never placed an order. Solve it with NOT EXISTS: keep a customer only if no matching row exists in Order.\n\nReturn: customer_id, name.',
    explanation: 'Arjun is the only customer with no row in Order.',
    schemaDescription: 'Customer (customer_id, name), Order (order_id, customer_id, amount)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT c.customer_id, c.name FROM Customer c WHERE NOT EXISTS (SELECT 1 FROM "Order" o WHERE o.customer_id = c.customer_id);',
    tables: [
      {
        name: 'Customer',
        description: 'Customer records',
        columns: [
          { name: 'customer_id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' }
        ],
        seedData: [
          { customer_id: 1, name: 'Ravi' },
          { customer_id: 2, name: 'Priya' },
          { customer_id: 3, name: 'Arjun' }
        ]
      },
      {
        name: 'Order',
        description: 'Orders history',
        columns: [
          { name: 'order_id', type: 'INTEGER', primaryKey: true },
          { name: 'customer_id', type: 'INTEGER' },
          { name: 'amount', type: 'INTEGER' }
        ],
        seedData: [
          { order_id: 101, customer_id: 1, amount: 500 },
          { order_id: 102, customer_id: 2, amount: 300 }
        ]
      }
    ],
    hints: [
      'WHERE NOT EXISTS (SELECT 1 FROM "Order" o WHERE o.customer_id = c.customer_id).'
    ]
  },

  // ==========================================
  // LEVEL 4: QUERY BUILDER (Problems 31-40)
  // ==========================================
  {
    id: 31,
    title: 'Highest Spending Customer',
    difficulty: 'Medium',
    level: 4,
    levelTitle: 'LEVEL 4: Query Builder',
    section: 'LEVEL 4: Query Builder',
    concepts: ['SUM()', 'GROUP BY', 'HAVING', 'MAX()'],
    xp: 150,
    description: 'Add up each customer\'s orders to get their total spending, then return the customer who spent the most. If several customers tie, return all of them.\n\nReturn: customer_id, name, total_spending.',
    explanation: 'Totals: Ravi 800, Priya 1000, Arjun 200. Priya spent the most.',
    schemaDescription: 'Customer (customer_id, name), Order (order_id, customer_id, amount)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT c.customer_id, c.name, SUM(o.amount) AS total_spending FROM Customer c JOIN "Order" o ON c.customer_id = o.customer_id GROUP BY c.customer_id, c.name HAVING SUM(o.amount) = (SELECT MAX(total_val) FROM (SELECT SUM(amount) AS total_val FROM "Order" GROUP BY customer_id));',
    tables: [
      {
        name: 'Customer',
        description: 'Client profiles',
        columns: [
          { name: 'customer_id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' }
        ],
        seedData: [
          { customer_id: 1, name: 'Ravi' },
          { customer_id: 2, name: 'Priya' },
          { customer_id: 3, name: 'Arjun' }
        ]
      },
      {
        name: 'Order',
        description: 'Customer transactions',
        columns: [
          { name: 'order_id', type: 'INTEGER', primaryKey: true },
          { name: 'customer_id', type: 'INTEGER' },
          { name: 'amount', type: 'INTEGER' }
        ],
        seedData: [
          { order_id: 101, customer_id: 1, amount: 500 },
          { order_id: 102, customer_id: 1, amount: 300 },
          { order_id: 103, customer_id: 2, amount: 1000 },
          { order_id: 104, customer_id: 3, amount: 200 }
        ]
      }
    ],
    hints: [
      'GROUP BY customer_id and match max total in HAVING.'
    ]
  },
  {
    id: 32,
    title: 'Number of Orders Per Customer',
    difficulty: 'Easy',
    level: 4,
    levelTitle: 'LEVEL 4: Query Builder',
    section: 'LEVEL 4: Query Builder',
    concepts: ['LEFT JOIN', 'COUNT()', 'GROUP BY'],
    xp: 130,
    description: 'Count the orders placed by every customer. Customers who have never ordered must still be listed, with an order_count of 0.\n\nReturn: customer_id, name, order_count.',
    explanation: 'Ravi has 2 orders and Priya has 1. Arjun has none, so Arjun appears with 0.',
    schemaDescription: 'Customer (customer_id, name), Order (order_id, customer_id, amount)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT c.customer_id, c.name, COUNT(o.order_id) AS order_count FROM Customer c LEFT JOIN "Order" o ON c.customer_id = o.customer_id GROUP BY c.customer_id, c.name;',
    tables: [
      {
        name: 'Customer',
        description: 'Accounts directory',
        columns: [
          { name: 'customer_id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' }
        ],
        seedData: [
          { customer_id: 1, name: 'Ravi' },
          { customer_id: 2, name: 'Priya' },
          { customer_id: 3, name: 'Arjun' }
        ]
      },
      {
        name: 'Order',
        description: 'Order registry',
        columns: [
          { name: 'order_id', type: 'INTEGER', primaryKey: true },
          { name: 'customer_id', type: 'INTEGER' },
          { name: 'amount', type: 'INTEGER' }
        ],
        seedData: [
          { order_id: 101, customer_id: 1, amount: 500 },
          { order_id: 102, customer_id: 1, amount: 300 },
          { order_id: 103, customer_id: 2, amount: 1000 }
        ]
      }
    ],
    hints: [
      'Use LEFT JOIN and COUNT(o.order_id) to get 0 for customers without orders.'
    ]
  },
  {
    id: 33,
    title: 'Customers With More Than 3 Orders',
    difficulty: 'Medium',
    level: 4,
    levelTitle: 'LEVEL 4: Query Builder',
    section: 'LEVEL 4: Query Builder',
    concepts: ['GROUP BY', 'HAVING', 'COUNT()'],
    xp: 140,
    description: 'Count each customer\'s orders and return the customers who have placed more than 3.\n\nReturn: customer_id, name, order_count.',
    explanation: 'Ravi has 4 orders (101 to 104), which is more than 3. Priya has only 1.',
    schemaDescription: 'Customer (customer_id, name), Order (order_id, customer_id)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT c.customer_id, c.name, COUNT(o.order_id) AS order_count FROM Customer c JOIN "Order" o ON c.customer_id = o.customer_id GROUP BY c.customer_id, c.name HAVING COUNT(o.order_id) > 3;',
    tables: [
      {
        name: 'Customer',
        description: 'Client roster',
        columns: [
          { name: 'customer_id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' }
        ],
        seedData: [
          { customer_id: 1, name: 'Ravi' },
          { customer_id: 2, name: 'Priya' }
        ]
      },
      {
        name: 'Order',
        description: 'Orders history',
        columns: [
          { name: 'order_id', type: 'INTEGER', primaryKey: true },
          { name: 'customer_id', type: 'INTEGER' }
        ],
        seedData: [
          { order_id: 101, customer_id: 1 },
          { order_id: 102, customer_id: 1 },
          { order_id: 103, customer_id: 1 },
          { order_id: 104, customer_id: 1 },
          { order_id: 105, customer_id: 2 }
        ]
      }
    ],
    hints: [
      'GROUP BY customer_id and HAVING COUNT(order_id) > 3.'
    ]
  },
  {
    id: 34,
    title: 'Department With Most Employees',
    difficulty: 'Medium',
    level: 4,
    levelTitle: 'LEVEL 4: Query Builder',
    section: 'LEVEL 4: Query Builder',
    concepts: ['COUNT()', 'MAX()', 'GROUP BY', 'HAVING'],
    xp: 150,
    description: 'Count the employees in each department and return the department with the most. If several departments tie for the most, return all of them.\n\nReturn: department_id, employee_count.',
    explanation: 'Department 10 has 2 employees and department 20 has 3, so department 20 is returned.',
    schemaDescription: 'Employee (id, name, department_id)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT department_id, COUNT(*) AS employee_count FROM Employee GROUP BY department_id HAVING COUNT(*) = (SELECT MAX(cnt) FROM (SELECT COUNT(*) AS cnt FROM Employee GROUP BY department_id));',
    tables: [
      {
        name: 'Employee',
        description: 'Employee department data',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'department_id', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', department_id: 10 },
          { id: 2, name: 'Priya', department_id: 10 },
          { id: 3, name: 'Arjun', department_id: 20 },
          { id: 4, name: 'Neha', department_id: 20 },
          { id: 5, name: 'Kiran', department_id: 20 }
        ]
      }
    ],
    hints: [
      'Compare COUNT(*) in HAVING with the MAX(COUNT(*)).'
    ]
  },
  {
    id: 35,
    title: 'Department With Highest Total Salary',
    difficulty: 'Medium',
    level: 4,
    levelTitle: 'LEVEL 4: Query Builder',
    section: 'LEVEL 4: Query Builder',
    concepts: ['SUM()', 'MAX()', 'GROUP BY', 'HAVING'],
    xp: 150,
    description: 'Add up the salaries of each department\'s employees and return the department with the largest total. If several departments tie, return all of them.\n\nReturn: department_id, total_salary.',
    explanation: 'Department 10 totals 110000 and department 20 totals 170000.',
    schemaDescription: 'Employee (id, name, department_id, salary)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT department_id, SUM(salary) AS total_salary FROM Employee GROUP BY department_id HAVING SUM(salary) = (SELECT MAX(tot) FROM (SELECT SUM(salary) AS tot FROM Employee GROUP BY department_id));',
    tables: [
      {
        name: 'Employee',
        description: 'Department compensation numbers',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'department_id', type: 'INTEGER' },
          { name: 'salary', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', department_id: 10, salary: 50000 },
          { id: 2, name: 'Priya', department_id: 10, salary: 60000 },
          { id: 3, name: 'Arjun', department_id: 20, salary: 90000 },
          { id: 4, name: 'Neha', department_id: 20, salary: 80000 }
        ]
      }
    ],
    hints: [
      'GROUP BY department_id and check SUM(salary) = MAX(SUM(salary)).'
    ]
  },
  {
    id: 36,
    title: 'Products Sold More Than 100 Times',
    difficulty: 'Medium',
    level: 4,
    levelTitle: 'LEVEL 4: Query Builder',
    section: 'LEVEL 4: Query Builder',
    concepts: ['SUM()', 'JOIN', 'GROUP BY', 'HAVING'],
    xp: 140,
    description: 'Each OrderItem row records a quantity sold of one product. Add up the quantity per product and return the products that sold more than 100 units in total.\n\nReturn: product_id, name, total_quantity.',
    explanation: 'Laptop sold 60 + 50 = 110 units. Mouse sold 20 + 30 = 50. Keyboard sold nothing.',
    schemaDescription: 'Product (product_id, name), OrderItem (order_id, product_id, quantity)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT p.product_id, p.name, SUM(oi.quantity) AS total_quantity FROM Product p JOIN OrderItem oi ON p.product_id = oi.product_id GROUP BY p.product_id, p.name HAVING SUM(oi.quantity) > 100;',
    tables: [
      {
        name: 'Product',
        description: 'Inventory items',
        columns: [
          { name: 'product_id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' }
        ],
        seedData: [
          { product_id: 1, name: 'Laptop' },
          { product_id: 2, name: 'Mouse' },
          { product_id: 3, name: 'Keyboard' }
        ]
      },
      {
        name: 'OrderItem',
        description: 'Sold units ledger',
        columns: [
          { name: 'order_id', type: 'INTEGER' },
          { name: 'product_id', type: 'INTEGER' },
          { name: 'quantity', type: 'INTEGER' }
        ],
        seedData: [
          { order_id: 101, product_id: 1, quantity: 60 },
          { order_id: 102, product_id: 1, quantity: 50 },
          { order_id: 103, product_id: 2, quantity: 20 },
          { order_id: 104, product_id: 2, quantity: 30 }
        ]
      }
    ],
    hints: [
      'JOIN Product and OrderItem, GROUP BY product_id, HAVING SUM(quantity) > 100.'
    ]
  },
  {
    id: 37,
    title: 'Average Order Value Per Customer',
    difficulty: 'Easy',
    level: 4,
    levelTitle: 'LEVEL 4: Query Builder',
    section: 'LEVEL 4: Query Builder',
    concepts: ['AVG()', 'GROUP BY'],
    xp: 130,
    description: 'Work out the average order amount for each customer who has placed orders.\n\nReturn: customer_id, average_order_value.',
    explanation: 'Ravi: (100 + 300) / 2 = 200. Priya: 500. Arjun has no orders, so there is no average and is not listed.',
    schemaDescription: 'Customer (customer_id, name), Order (order_id, customer_id, amount)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT customer_id, AVG(amount) AS average_order_value FROM "Order" GROUP BY customer_id;',
    tables: [
      {
        name: 'Customer',
        description: 'Buyer accounts',
        columns: [
          { name: 'customer_id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' }
        ],
        seedData: [
          { customer_id: 1, name: 'Ravi' },
          { customer_id: 2, name: 'Priya' },
          { customer_id: 3, name: 'Arjun' }
        ]
      },
      {
        name: 'Order',
        description: 'Transactions',
        columns: [
          { name: 'order_id', type: 'INTEGER', primaryKey: true },
          { name: 'customer_id', type: 'INTEGER' },
          { name: 'amount', type: 'INTEGER' }
        ],
        seedData: [
          { order_id: 101, customer_id: 1, amount: 100 },
          { order_id: 102, customer_id: 1, amount: 300 },
          { order_id: 103, customer_id: 2, amount: 500 }
        ]
      }
    ],
    hints: [
      'GROUP BY customer_id on the Order table and calculate AVG(amount).'
    ]
  },
  {
    id: 38,
    title: 'Customers Who Bought More Than One Product',
    difficulty: 'Medium',
    level: 4,
    levelTitle: 'LEVEL 4: Query Builder',
    section: 'LEVEL 4: Query Builder',
    concepts: ['COUNT(DISTINCT)', 'JOIN', 'GROUP BY', 'HAVING'],
    xp: 150,
    description: 'Order links a customer to an order, and OrderItem lists the products in each order. Find the customers who have bought at least two different products across all their orders.\n\nReturn: customer_id, name.',
    explanation: 'Ravi\'s orders contain products 10 and 20, two different products. Priya only bought product 10.',
    schemaDescription: 'Customer (customer_id, name), Order (order_id, customer_id), OrderItem (order_id, product_id)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT c.customer_id, c.name FROM Customer c JOIN "Order" o ON c.customer_id = o.customer_id JOIN OrderItem oi ON o.order_id = oi.order_id GROUP BY c.customer_id, c.name HAVING COUNT(DISTINCT oi.product_id) >= 2;',
    tables: [
      {
        name: 'Customer',
        description: 'Shoppers',
        columns: [
          { name: 'customer_id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' }
        ],
        seedData: [
          { customer_id: 1, name: 'Ravi' },
          { customer_id: 2, name: 'Priya' },
          { customer_id: 3, name: 'Arjun' }
        ]
      },
      {
        name: 'Order',
        description: 'Orders',
        columns: [
          { name: 'order_id', type: 'INTEGER', primaryKey: true },
          { name: 'customer_id', type: 'INTEGER' }
        ],
        seedData: [
          { order_id: 101, customer_id: 1 },
          { order_id: 102, customer_id: 1 },
          { order_id: 103, customer_id: 2 }
        ]
      },
      {
        name: 'OrderItem',
        description: 'Order products',
        columns: [
          { name: 'order_id', type: 'INTEGER' },
          { name: 'product_id', type: 'INTEGER' }
        ],
        seedData: [
          { order_id: 101, product_id: 10 },
          { order_id: 101, product_id: 20 },
          { order_id: 102, product_id: 10 },
          { order_id: 103, product_id: 10 }
        ]
      }
    ],
    hints: [
      'Join Customer, Order, and OrderItem. Use HAVING COUNT(DISTINCT oi.product_id) >= 2.'
    ]
  },
  {
    id: 39,
    title: 'Employees in High-Paying Departments',
    difficulty: 'Medium',
    level: 4,
    levelTitle: 'LEVEL 4: Query Builder',
    section: 'LEVEL 4: Query Builder',
    concepts: ['IN', 'Subquery', 'AVG()'],
    xp: 140,
    description: 'Find the departments whose average salary is above 60,000, then list every employee who works in one of those departments.\n\nReturn: id, name, department_id, salary.',
    explanation: 'Department 10 averages 45000 and department 20 averages 85000, so only Arjun and Neha (department 20) are returned.',
    schemaDescription: 'Employee (id, name, department_id, salary)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT id, name, department_id, salary FROM Employee WHERE department_id IN (SELECT department_id FROM Employee GROUP BY department_id HAVING AVG(salary) > 60000);',
    tables: [
      {
        name: 'Employee',
        description: 'Employee compensation',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'department_id', type: 'INTEGER' },
          { name: 'salary', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', department_id: 10, salary: 40000 },
          { id: 2, name: 'Priya', department_id: 10, salary: 50000 },
          { id: 3, name: 'Arjun', department_id: 20, salary: 80000 },
          { id: 4, name: 'Neha', department_id: 20, salary: 90000 }
        ]
      }
    ],
    hints: [
      'Use department_id IN (SELECT department_id FROM Employee GROUP BY department_id HAVING AVG(salary) > 60000).'
    ]
  },
  {
    id: 40,
    title: 'Departments With No Employees',
    difficulty: 'Medium',
    level: 4,
    levelTitle: 'LEVEL 4: Query Builder',
    section: 'LEVEL 4: Query Builder',
    concepts: ['LEFT JOIN', 'GROUP BY', 'HAVING'],
    xp: 140,
    description: 'Find the departments that have no employees. Try it with a LEFT JOIN and GROUP BY instead of NOT EXISTS.\n\nReturn: id, department_name.',
    explanation: 'Sales (30) has no matching employees, so its employee count is 0.',
    schemaDescription: 'Department (id, department_name), Employee (id, name, department_id)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT d.id, d.department_name FROM Department d LEFT JOIN Employee e ON d.id = e.department_id GROUP BY d.id, d.department_name HAVING COUNT(e.id) = 0;',
    tables: [
      {
        name: 'Department',
        description: 'Corporate divisions',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'department_name', type: 'VARCHAR' }
        ],
        seedData: [
          { id: 10, department_name: 'IT' },
          { id: 20, department_name: 'HR' },
          { id: 30, department_name: 'Sales' }
        ]
      },
      {
        name: 'Employee',
        description: 'Staff allocation',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'department_id', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', department_id: 10 },
          { id: 2, name: 'Priya', department_id: 20 }
        ]
      }
    ],
    hints: [
      'Use LEFT JOIN with GROUP BY and HAVING COUNT(e.id) = 0.'
    ]
  },

  // ==========================================
  // LEVEL 5: INTERVIEW ARENA (Problems 41-50)
  // ==========================================
  {
    id: 41,
    title: 'Employees With the Same Salary',
    difficulty: 'Hard',
    level: 5,
    levelTitle: 'LEVEL 5: Interview Arena',
    section: 'LEVEL 5: Interview Arena',
    concepts: ['Self-Join', 'JOIN ON'],
    xp: 160,
    description: 'Find pairs of different employees who earn exactly the same salary. List each pair only once: put the employee with the smaller id first.\n\nReturn: employee1, employee2, salary.',
    explanation: 'Ravi (id 1) and Arjun (id 3) both earn 50000. The pair is listed once, as Ravi then Arjun.',
    schemaDescription: 'Employee (id, name, salary)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT e1.name AS employee1, e2.name AS employee2, e1.salary FROM Employee e1 JOIN Employee e2 ON e1.salary = e2.salary AND e1.id < e2.id;',
    tables: [
      {
        name: 'Employee',
        description: 'Salary pairings',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'salary', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', salary: 50000 },
          { id: 2, name: 'Priya', salary: 60000 },
          { id: 3, name: 'Arjun', salary: 50000 },
          { id: 4, name: 'Neha', salary: 70000 }
        ]
      }
    ],
    hints: [
      'Self-join with e1.salary = e2.salary AND e1.id < e2.id to prevent duplicate and self-pairs.'
    ]
  },
  {
    id: 42,
    title: 'Duplicate Student Emails',
    difficulty: 'Easy',
    level: 5,
    levelTitle: 'LEVEL 5: Interview Arena',
    section: 'LEVEL 5: Interview Arena',
    concepts: ['GROUP BY', 'HAVING', 'COUNT()'],
    xp: 130,
    description: 'Some students registered with an email address that another student also used. Find each email used more than once, and how many times it was used.\n\nReturn: email, count.',
    explanation: 'a@mail.com is used by Ravi and Arjun. Every other address is used once.',
    schemaDescription: 'Student (id, name, email)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT email, COUNT(*) AS count FROM Student GROUP BY email HAVING COUNT(*) > 1;',
    tables: [
      {
        name: 'Student',
        description: 'Student registration records',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'email', type: 'VARCHAR' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', email: 'a@mail.com' },
          { id: 2, name: 'Priya', email: 'b@mail.com' },
          { id: 3, name: 'Arjun', email: 'a@mail.com' },
          { id: 4, name: 'Neha', email: 'c@mail.com' }
        ]
      }
    ],
    hints: [
      'GROUP BY email HAVING COUNT(*) > 1.'
    ]
  },
  {
    id: 43,
    title: 'First Order of Every Customer',
    difficulty: 'Medium',
    level: 5,
    levelTitle: 'LEVEL 5: Interview Arena',
    section: 'LEVEL 5: Interview Arena',
    concepts: ['MIN()', 'GROUP BY'],
    xp: 140,
    description: 'Find the date of each customer\'s first (earliest) order.\n\nReturn: customer_id, first_order_date.',
    explanation: 'Customer 1\'s earliest order is on 2026-01-05 and customer 2\'s is on 2026-01-20.',
    schemaDescription: 'Order (order_id, customer_id, order_date)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT customer_id, MIN(order_date) AS first_order_date FROM "Order" GROUP BY customer_id;',
    tables: [
      {
        name: 'Order',
        description: 'Customer order history',
        columns: [
          { name: 'order_id', type: 'INTEGER', primaryKey: true },
          { name: 'customer_id', type: 'INTEGER' },
          { name: 'order_date', type: 'DATE' }
        ],
        seedData: [
          { order_id: 101, customer_id: 1, order_date: '2026-01-05' },
          { order_id: 102, customer_id: 1, order_date: '2026-02-10' },
          { order_id: 103, customer_id: 2, order_date: '2026-01-20' },
          { order_id: 104, customer_id: 2, order_date: '2026-03-01' }
        ]
      }
    ],
    hints: [
      'Use MIN(order_date) GROUP BY customer_id.'
    ]
  },
  {
    id: 44,
    title: 'Latest Order of Every Customer',
    difficulty: 'Hard',
    level: 5,
    levelTitle: 'LEVEL 5: Interview Arena',
    section: 'LEVEL 5: Interview Arena',
    concepts: ['MAX()', 'JOIN', 'Subquery'],
    xp: 160,
    description: 'Find each customer\'s most recent order. Return the whole order, not just the date, so you need to know which order_id has the latest date.\n\nReturn: customer_id, order_id, order_date.',
    explanation: 'Customer 1\'s latest is order 102 (2026-02-10) and customer 2\'s is order 104 (2026-03-01).',
    schemaDescription: 'Order (order_id, customer_id, order_date)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT o.customer_id, o.order_id, o.order_date FROM "Order" o JOIN (SELECT customer_id, MAX(order_date) AS max_date FROM "Order" GROUP BY customer_id) m ON o.customer_id = m.customer_id AND o.order_date = m.max_date;',
    tables: [
      {
        name: 'Order',
        description: 'Order timeline',
        columns: [
          { name: 'order_id', type: 'INTEGER', primaryKey: true },
          { name: 'customer_id', type: 'INTEGER' },
          { name: 'order_date', type: 'DATE' }
        ],
        seedData: [
          { order_id: 101, customer_id: 1, order_date: '2026-01-05' },
          { order_id: 102, customer_id: 1, order_date: '2026-02-10' },
          { order_id: 103, customer_id: 2, order_date: '2026-01-20' },
          { order_id: 104, customer_id: 2, order_date: '2026-03-01' }
        ]
      }
    ],
    hints: [
      'Subquery for MAX(order_date) per customer_id, then join back to the Order table.'
    ]
  },
  {
    id: 45,
    title: 'Employees Who Joined Before Their Manager',
    difficulty: 'Hard',
    level: 5,
    levelTitle: 'LEVEL 5: Interview Arena',
    section: 'LEVEL 5: Interview Arena',
    concepts: ['Self-Join', 'DATE Comparison'],
    xp: 160,
    description: 'manager_id points to another employee. Find the employees who joined the company before their own manager did.\n\nReturn: employee_name, employee_joining_date, manager_name, manager_joining_date.',
    explanation: 'Arjun joined in 2019, before manager Ravi (2020). Priya and Neha joined after their managers.',
    schemaDescription: 'Employee (id, name, manager_id, joining_date)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT e.name AS employee_name, e.joining_date AS employee_joining_date, m.name AS manager_name, m.joining_date AS manager_joining_date FROM Employee e JOIN Employee m ON e.manager_id = m.id WHERE e.joining_date < m.joining_date;',
    tables: [
      {
        name: 'Employee',
        description: 'Staff tenure tracking',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'manager_id', type: 'INTEGER' },
          { name: 'joining_date', type: 'DATE' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', manager_id: null, joining_date: '2020-01-01' },
          { id: 2, name: 'Priya', manager_id: 1, joining_date: '2021-01-01' },
          { id: 3, name: 'Arjun', manager_id: 1, joining_date: '2019-01-01' },
          { id: 4, name: 'Neha', manager_id: 2, joining_date: '2022-01-01' }
        ]
      }
    ],
    hints: [
      'Self-join Employee on e.manager_id = m.id WHERE e.joining_date < m.joining_date.'
    ]
  },
  {
    id: 46,
    title: 'Second Highest Salary in Each Department',
    difficulty: 'Hard',
    level: 5,
    levelTitle: 'LEVEL 5: Interview Arena',
    section: 'LEVEL 5: Interview Arena',
    concepts: ['Correlated Subquery', 'MAX()'],
    xp: 170,
    description: 'Within each department, find the second-highest distinct salary and return the employee or employees who earn it. A department with only one distinct salary has no second-highest and is left out.\n\nReturn: department_id, name, salary.',
    explanation: 'Department 10 salaries are 70000, 60000, 50000, so Arjun (60000) is second. Department 20 has 90000 and 80000, so Kiran is second.',
    schemaDescription: 'Employee (id, name, department_id, salary)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT e.department_id, e.name, e.salary FROM Employee e WHERE e.salary = (SELECT MAX(salary) FROM Employee WHERE department_id = e.department_id AND salary < (SELECT MAX(salary) FROM Employee WHERE department_id = e.department_id));',
    tables: [
      {
        name: 'Employee',
        description: 'Department salaries',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'department_id', type: 'INTEGER' },
          { name: 'salary', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', department_id: 10, salary: 50000 },
          { id: 2, name: 'Priya', department_id: 10, salary: 70000 },
          { id: 3, name: 'Arjun', department_id: 10, salary: 60000 },
          { id: 4, name: 'Neha', department_id: 20, salary: 90000 },
          { id: 5, name: 'Kiran', department_id: 20, salary: 80000 }
        ]
      }
    ],
    hints: [
      'Correlated subquery finding the maximum salary in that department strictly less than that department\'s overall maximum.'
    ]
  },
  {
    id: 47,
    title: 'Customers Who Bought Every Product',
    difficulty: 'Hard',
    level: 5,
    levelTitle: 'LEVEL 5: Interview Arena',
    section: 'LEVEL 5: Interview Arena',
    concepts: ['COUNT(DISTINCT)', 'HAVING', 'Subquery'],
    xp: 170,
    description: 'Purchase records which products each customer bought. Find the customers who have bought every product listed in the Product table.\n\nReturn: customer_id, name.',
    explanation: 'There are 3 products. Ravi bought all 3; Priya bought 2 and Arjun bought 1.',
    schemaDescription: 'Customer (customer_id, name), Product (product_id, name), Purchase (customer_id, product_id)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT c.customer_id, c.name FROM Customer c JOIN Purchase p ON c.customer_id = p.customer_id GROUP BY c.customer_id, c.name HAVING COUNT(DISTINCT p.product_id) = (SELECT COUNT(*) FROM Product);',
    tables: [
      {
        name: 'Customer',
        description: 'Client ledger',
        columns: [
          { name: 'customer_id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' }
        ],
        seedData: [
          { customer_id: 1, name: 'Ravi' },
          { customer_id: 2, name: 'Priya' },
          { customer_id: 3, name: 'Arjun' }
        ]
      },
      {
        name: 'Product',
        description: 'Product catalog',
        columns: [
          { name: 'product_id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' }
        ],
        seedData: [
          { product_id: 10, name: 'Mouse' },
          { product_id: 20, name: 'Keyboard' },
          { product_id: 30, name: 'Monitor' }
        ]
      },
      {
        name: 'Purchase',
        description: 'Customer item purchases',
        columns: [
          { name: 'customer_id', type: 'INTEGER' },
          { name: 'product_id', type: 'INTEGER' }
        ],
        seedData: [
          { customer_id: 1, product_id: 10 },
          { customer_id: 1, product_id: 20 },
          { customer_id: 1, product_id: 30 },
          { customer_id: 2, product_id: 10 },
          { customer_id: 2, product_id: 20 },
          { customer_id: 3, product_id: 10 }
        ]
      }
    ],
    hints: [
      'GROUP BY customer_id HAVING COUNT(DISTINCT product_id) = (SELECT COUNT(*) FROM Product).'
    ]
  },
  {
    id: 48,
    title: 'Consecutive Login Days',
    difficulty: 'Hard',
    level: 5,
    levelTitle: 'LEVEL 5: Interview Arena',
    section: 'LEVEL 5: Interview Arena',
    concepts: ['Self-Join', 'julianday()', 'DISTINCT'],
    xp: 170,
    description: 'Find the users who logged in on two days in a row (for example 2026-01-01 and 2026-01-02). List each such user only once.\n\nReturn: user_id.',
    explanation: 'User 1 logged in on January 1 and 2, back to back. User 2 logged in on January 1 and 3, with a gap.',
    schemaDescription: 'Login (user_id, login_date)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT DISTINCT l1.user_id FROM Login l1 JOIN Login l2 ON l1.user_id = l2.user_id AND julianday(l2.login_date) = julianday(l1.login_date) + 1;',
    tables: [
      {
        name: 'Login',
        description: 'Login timestamps',
        columns: [
          { name: 'user_id', type: 'INTEGER' },
          { name: 'login_date', type: 'DATE' }
        ],
        seedData: [
          { user_id: 1, login_date: '2026-01-01' },
          { user_id: 1, login_date: '2026-01-02' },
          { user_id: 1, login_date: '2026-01-05' },
          { user_id: 2, login_date: '2026-01-01' },
          { user_id: 2, login_date: '2026-01-03' }
        ]
      }
    ],
    hints: [
      'Self-join Login l1 and l2 on user_id where julianday(l2.login_date) = julianday(l1.login_date) + 1.'
    ]
  },
  {
    id: 49,
    title: 'Employees in the Top 3 Salaries',
    difficulty: 'Medium',
    level: 5,
    levelTitle: 'LEVEL 5: Interview Arena',
    section: 'LEVEL 5: Interview Arena',
    concepts: ['IN', 'LIMIT', 'DISTINCT', 'ORDER BY'],
    xp: 150,
    description: 'Find the three highest distinct salary values, then return every employee who earns one of them. Employees who share a salary count as one value.\n\nReturn: id, name, salary.',
    explanation: 'The top three distinct salaries are 90000, 80000 and 70000. Priya and Arjun share 80000, so four employees are returned.',
    schemaDescription: 'Employee (id, name, salary)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT id, name, salary FROM Employee WHERE salary IN (SELECT DISTINCT salary FROM Employee ORDER BY salary DESC LIMIT 3);',
    tables: [
      {
        name: 'Employee',
        description: 'Payroll table',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'salary', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', salary: 90000 },
          { id: 2, name: 'Priya', salary: 80000 },
          { id: 3, name: 'Arjun', salary: 80000 },
          { id: 4, name: 'Neha', salary: 70000 },
          { id: 5, name: 'Kiran', salary: 60000 }
        ]
      }
    ],
    hints: [
      'WHERE salary IN (SELECT DISTINCT salary FROM Employee ORDER BY salary DESC LIMIT 3).'
    ]
  },
  {
    id: 50,
    title: 'Department Salary Champion',
    difficulty: 'Hard',
    level: 5,
    levelTitle: 'LEVEL 5: Interview Arena',
    section: 'LEVEL 5: Interview Arena',
    concepts: ['Correlated Subquery', 'MAX()'],
    xp: 170,
    description: 'Find the highest salary in each department and return the employee or employees who earn it. If two people in the same department share the top salary, return both.\n\nReturn: department_id, name, salary.',
    explanation: 'Priya tops department 10 with 70000. In department 20, Arjun and Neha tie at 60000, so both are returned.',
    schemaDescription: 'Employee (id, name, department_id, salary)',
    initialQuery: '-- Write query here',
    solutionQuery: 'SELECT e.department_id, e.name, e.salary FROM Employee e WHERE e.salary = (SELECT MAX(salary) FROM Employee WHERE department_id = e.department_id);',
    tables: [
      {
        name: 'Employee',
        description: 'Department compensation table',
        columns: [
          { name: 'id', type: 'INTEGER', primaryKey: true },
          { name: 'name', type: 'VARCHAR' },
          { name: 'department_id', type: 'INTEGER' },
          { name: 'salary', type: 'INTEGER' }
        ],
        seedData: [
          { id: 1, name: 'Ravi', department_id: 10, salary: 50000 },
          { id: 2, name: 'Priya', department_id: 10, salary: 70000 },
          { id: 3, name: 'Arjun', department_id: 20, salary: 60000 },
          { id: 4, name: 'Neha', department_id: 20, salary: 60000 }
        ]
      }
    ],
    hints: [
      'Correlated subquery finding MAX(salary) for each department.'
    ]
  }
];
