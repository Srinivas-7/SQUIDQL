# Operating system basics
An operating system sits between programs and hardware. It shares the CPU, memory and devices, and keeps programs from harming each other. Examples: Windows, Linux, macOS, Android.

## Main jobs
- Process management and CPU scheduling
- Memory management
- File system
- Devices, through drivers
- Security and protection

## Types
| Type | Idea |
| Batch | Similar jobs run together with no user input, e.g. payroll |
| Multiprogramming | Many programs in memory, so the CPU is not idle during I/O |
| Multitasking / time-sharing | Fast switching, so programs seem to run together |
| Real-time | Must answer before a deadline, e.g. airbags |
| Distributed | Many computers that look like one |

## Kernel
The kernel is the core of the OS and talks directly to the hardware.

| Structure | Idea | Example |
| Monolithic | All services in the kernel: fast, but one bug can crash it | Linux |
| Microkernel | Only the essentials in the kernel: safer, more messages | MINIX, Mach |
| Layered | Each layer uses the one below | THE |
| Modular | Parts load when needed | Linux kernel modules |

## Why we need one
Without an OS, every app would need its own hardware code, one app could take the whole CPU, and apps could overwrite each other's memory.

**Goals**: easy to use, efficient, saves energy, and needs little user effort.

| Application software | System software |
| Does a task for the user | Runs the computer and supports apps |
| Browser, editor | OS, drivers |

**History**: batch systems with punch cards → time-sharing → graphical systems such as Windows and macOS → mobile, cloud and embedded systems.

! Linux is monolithic **and** modular. Saying only one of them invites a correction.

Q: What is the difference between multiprogramming, multitasking and multiprocessing?
A: Multiprogramming keeps many programs in memory to keep the CPU busy. Multitasking switches quickly so users can use several at once. Multiprocessing uses more than one CPU or core.
Q: What does real-time mean? Is it the same as fast?
A: It means predictable, not just fast. A hard real-time system fails if it misses a deadline; a soft one only gets worse.

# User mode, kernel mode and system calls
- **User mode**: apps run here with limited rights.
- **Kernel mode**: the OS runs here with full access to hardware.

A **system call** is how a program asks the kernel to do something it cannot do itself, such as reading a file.

## What happens
1. The program calls a library function, such as `read()`.
2. A special instruction (a trap) switches the CPU to kernel mode.
3. The kernel checks the request and does the work.
4. The CPU returns to user mode with the result.

| Kind | Linux | Windows |
| Process | fork, execve, exit | CreateProcess, ExitProcess |
| File | open, read, write | CreateFile, ReadFile |
| Device | ioctl | SetConsoleMode |
| Information | getpid, uname | GetSystemInfo |
| Communication | pipe, shmget, socket | CreatePipe |

## Five kinds of system call
- **Process control**: create, run, wait, end, allocate memory.
- **File management**: create, open, read, write, delete, change attributes.
- **Device management**: request, release, read, write.
- **Information**: time, system data, process attributes.
- **Communication**: open a connection, send and receive messages.

! A mode switch is not a context switch. A system call changes the mode but often stays in the same process.

Q: What do fork() and exec() do?
A: `fork` makes a copy of the current process. It returns 0 in the child and the child's id in the parent. `exec` replaces the program in the current process with a new one. A shell uses both to run a command.
Q: How many processes exist after calling fork() three times in a row?
A: Eight: each call doubles the count, so 2³, which is 7 new ones plus the original.

# Interrupts and I/O
A device is far slower than the CPU. The question is how the CPU learns that the device is ready.

| Way | How | Use |
| Polling | The CPU asks again and again | Very fast devices, very short waits |
| Interrupt | The device tells the CPU | Keyboard, disk, network |
| DMA | A controller moves the data into RAM by itself | Large transfers |

## When an interrupt arrives
1. The CPU finishes the current instruction.
2. It saves its state and switches to kernel mode.
3. It finds the handler (**ISR**) in the interrupt vector table.
4. The handler does the urgent part and leaves the rest for later.
5. The saved state is restored and work continues.

| | Interrupt | Trap or exception |
| Comes from | Hardware, outside | The running instruction |
| Timing | Any moment (asynchronous) | Always at that instruction (synchronous) |
| Example | Key press, timer, disk ready | System call, divide by zero, page fault |

The **timer interrupt** is what makes preemptive scheduling possible: it gives control back to the OS even if a program never stops.

! Interrupt handlers must be **short**. Linux splits the work: the top half answers the device, the bottom half does the slow part later.

Q: Why is DMA useful?
A: Without it, the CPU copies every word itself. With DMA the CPU starts the transfer, does other work, and gets one interrupt at the end.
Q: Is polling ever better than interrupts?
A: Yes, when data arrives so fast that interrupts would never stop. Fast network cards switch to polling under heavy load.

# Booting
What happens between the power button and the login screen:

1. The CPU starts the firmware, **BIOS** or **UEFI**, from a chip on the motherboard.
2. **POST** (power-on self-test) checks the hardware.
3. The firmware finds a boot disk and loads the **bootloader**, such as GRUB.
4. The bootloader loads the **kernel** into RAM and starts it.
5. The kernel sets up memory, drivers and the root file system.
6. It starts the first process, `init` or `systemd`, with process id 1.
7. That process starts the services and the login screen.

| | BIOS | UEFI |
| Partition table | MBR, disks up to 2 TB | GPT, much larger disks |
| Interface | Text only | Can use a mouse and graphics |
| Secure Boot | No | Yes, checks signatures |

A **cold boot** starts from power off. A **warm boot** is a restart and can skip some checks.

! The first program cannot be loaded from disk by the OS, because there is no OS yet. That is why the start code lives on a chip.

Q: What is a bootloader?
A: A small program that loads the kernel into memory and starts it. It can also let you choose between systems, such as Windows and Linux.
Q: What is special about process 1?
A: It is the first user process, it starts the other services, and it adopts orphan processes. If it dies, the Linux kernel panics.

# Processes
A **program** is a file on disk. A **process** is that program running, with its own memory and state. One program can have many processes.

## In memory
- **Text**: the code
- **Data**: global variables
- **Heap**: memory you ask for while running
- **Stack**: function calls and local variables

## Process control block (PCB)
The kernel keeps one per process: id, state, program counter, registers, memory limits and open files. The process table lists them all.

## States
New → Ready → Running → Terminated. A running process goes to **Waiting** for I/O, then back to **Ready** (not straight to Running). It also goes back to Ready when its time is up. A process can be **suspended** to disk to free memory.

## Context switch
The kernel saves the registers of one process in its PCB and loads another's. It is pure overhead: no user work is done, and caches must warm up again.

| | Program | Process |
| Nature | Passive code | Active, running |
| Stored | On disk | In main memory |
| Count | One file | Many processes can run it |

Picture: the film is the program, and each screening is a process.

## Why the PCB matters
- It tracks each process, so the OS can run many.
- It saves the exact state, so a process can pause and continue.
- It records memory, open files and devices in use.

It is kept in protected memory that user programs cannot touch.

## Why switch at all
Context switches allow multitasking, a fair share of the CPU, quick response to the user, and useful work while another process waits for I/O. The cost depends on the number of registers, memory speed and hardware support.

! Two extra terms often asked: a **zombie** has finished but its parent has not read its exit status; an **orphan** is still running but its parent has ended, so init adopts it.

Q: Why is a context switch expensive?
A: Saving registers is the small part. Changing the address space makes the TLB and CPU caches less useful, so the next process runs slowly at first.
Q: What is the difference between a CPU-bound and an I/O-bound process?
A: CPU-bound work computes most of the time, like video encoding. I/O-bound work mostly waits, like a web server. Schedulers favour I/O-bound work to stay responsive.

# Threads
A thread is the smallest unit that runs on a CPU. Threads of one process share its memory.

| Shared | Own |
| Code | Stack |
| Global data and heap | Registers |
| Open files | Program counter and thread id |

| | Process | Thread |
| Memory | Separate | Shared |
| Create and switch | Slower | Faster |
| Communicate | Needs IPC | Directly, but needs locks |
| One crashes | Others usually fine | Can end the whole process |

## User and kernel threads
| | User-level | Kernel-level |
| Managed by | A library | The OS |
| Switching | Very fast | Slower |
| One blocks | Can block all of them | Only that one waits |
| Many cores | No, on their own | Yes |

Mapping models: many-to-one, one-to-one (Linux and Windows) and many-to-many.

**Why threads**: tasks can overlap (typing, saving and spell check), they are cheap to create, they share memory without IPC, and the app stays responsive.

A process is described by a **PCB**, a thread by a **TCB** (thread control block). On one core, threads take turns. On several cores they can truly run together.

! **Concurrency** is dealing with many things at once, possible on one core. **Parallelism** is doing them at the same instant, which needs more cores.

Q: When would you choose processes over threads?
A: When isolation matters more than speed. Chrome runs sites in separate processes so one crash or attack does not reach the rest.
Q: Why use a thread pool?
A: Creating threads costs time and memory. A pool reuses a fixed number and stops the system from being flooded.

# CPU scheduling
The scheduler picks which ready process runs next. Aims: keep the CPU busy, finish more work, and cut waiting and response time.

- **Non-preemptive**: a process keeps the CPU until it ends or waits.
- **Preemptive**: the OS can take the CPU back.

## Three schedulers
| Scheduler | Job |
| Long-term | Chooses which jobs enter memory |
| Medium-term | Swaps processes out and in |
| Short-term | Chooses who gets the CPU, very often |

The **dispatcher** then does the switch to the chosen process.

## Formulas
- Turnaround time = completion time - arrival time
- Waiting time = turnaround time - burst time
- Response time = first time on the CPU - arrival time

## Algorithms
| Algorithm | Good | Bad |
| FCFS | Simple | Convoy effect: short jobs wait behind a long one |
| SJF | Lowest average waiting time | Needs burst times; long jobs can starve |
| SRTF | Preemptive SJF, even lower waiting | More switches; starvation |
| Round robin | Fair, good response | Depends on the time slice |
| Priority | Important work first | Low priority can starve; fix with aging |
| Multilevel queue | Separate queues per type | Processes cannot change queue |
| Multilevel feedback | Processes move between queues | Hard to tune |

## Queues
| Queue | Holds |
| Job queue | All submitted jobs, on disk |
| Ready queue | Processes in memory, waiting for the CPU |
| Waiting queue | Processes waiting for I/O |
| Swapped-out queue | Processes moved to disk to free memory |

The long-term scheduler also controls the **degree of multiprogramming**: how many processes are in memory. It should mix CPU-bound and I/O-bound jobs.

## What the dispatcher does
1. Switches the context.
2. Switches to user mode.
3. Jumps to the right instruction of the chosen process.

The time this takes is the **dispatch latency**.

## Other terms
- **Arrival time**: when a process enters the ready queue. **Burst time**: CPU time it needs.
- **Throughput**: processes finished per unit of time. **CPU utilisation**: share of time the CPU is busy.
- **Gantt chart**: a timeline that shows which process runs when.

## Preemptive or not
| | Non-preemptive | Preemptive |
| Good | Simple, few switches | Better response, fair |
| Bad | A long task blocks others | More overhead, harder to build |

! Round robin slice: too small wastes time on switching, too large turns it into FCFS.

Q: What is the convoy effect?
A: In FCFS, one long CPU job holds up many short ones, so average waiting time rises and devices sit idle.
Q: What is starvation and how do you fix it?
A: A process never gets its turn because others keep going first. Aging fixes it by raising priority the longer a process waits.
Q: What does Linux use?
A: A fair scheduler: CFS for many years, replaced by EEVDF from kernel 6.6. Both share CPU time fairly by weight.

# Scheduling worked example
Four processes, run through each algorithm. Work them out on paper first, then compare.

| Process | Arrival | Burst |
| P1 | 0 | 8 |
| P2 | 1 | 4 |
| P3 | 2 | 2 |
| P4 | 3 | 1 |

## FCFS
`P1 0-8 | P2 8-12 | P3 12-14 | P4 14-15`
| Process | Completion | Turnaround | Waiting | Response |
| P1 | 8 | 8 | 0 | 0 |
| P2 | 12 | 11 | 7 | 7 |
| P3 | 14 | 12 | 10 | 10 |
| P4 | 15 | 12 | 11 | 11 |
| Average | 12.25 | 10.75 | 7 | 7 |

## SJF (non-preemptive)
`P1 0-8 | P4 8-9 | P3 9-11 | P2 11-15`
| Process | Completion | Turnaround | Waiting | Response |
| P1 | 8 | 8 | 0 | 0 |
| P2 | 15 | 14 | 10 | 10 |
| P3 | 11 | 9 | 7 | 7 |
| P4 | 9 | 6 | 5 | 5 |
| Average | 10.75 | 9.25 | 5.5 | 5.5 |

## SRTF
`P1 0-1 | P2 1-2 | P3 2-4 | P4 4-5 | P2 5-8 | P1 8-15`
| Process | Completion | Turnaround | Waiting | Response |
| P1 | 15 | 15 | 7 | 0 |
| P2 | 8 | 7 | 3 | 0 |
| P3 | 4 | 2 | 0 | 0 |
| P4 | 5 | 2 | 1 | 1 |
| Average | 8 | 6.5 | 2.75 | 0.25 |

## Round robin, time slice 2
`P1 0-2 | P2 2-4 | P3 4-6 | P1 6-8 | P4 8-9 | P2 9-11 | P1 11-15`
| Process | Completion | Turnaround | Waiting | Response |
| P1 | 15 | 15 | 7 | 0 |
| P2 | 11 | 10 | 6 | 1 |
| P3 | 6 | 4 | 2 | 2 |
| P4 | 9 | 6 | 5 | 5 |
| Average | 10.25 | 8.75 | 5 | 2 |

! In non-preemptive algorithms, response time always equals waiting time. Use it to check your table. For round robin, state your rule for ties: here a new arrival joins the queue before the process whose slice just ended.

# Synchronisation
When processes or threads share data, the result can depend on who runs first. That is a **race condition**. The code that touches the shared data is the **critical section**.

## A correct solution needs
- **Mutual exclusion**: only one inside at a time.
- **Progress**: if nobody is inside, someone who wants in gets in.
- **Bounded waiting**: nobody waits forever.

## Tools
| Tool | Idea |
| Peterson's algorithm | Software only, for two processes (flag + turn) |
| Bakery algorithm | Take a number; the lowest goes first |
| Test-and-set, compare-and-swap | Atomic CPU instructions |
| Spinlock | Keep checking; good for very short waits on many cores |
| Mutex | A lock with an owner; others sleep |
| Semaphore | A counter with wait and signal |
| Monitor | A class whose methods run one at a time, with condition variables |

## Semaphore
- `wait()` lowers the counter, and blocks if nothing is available.
- `signal()` raises it and wakes one waiter.
- **Binary** has values 0 and 1. **Counting** fits N equal resources, such as 5 printers.

- **Cooperating** processes share data and need synchronisation. **Independent** ones do not.
- **Mutual exclusion** lets one in at a time. **Condition synchronisation** makes a process wait until something is true.
- Avoiding **busy waiting** (using CPU just to check) is a bonus, not a strict rule.

## Peterson's algorithm
```text
flag[i] = true          // I want to enter
turn = j                // but you may go first
while (flag[j] and turn == j) wait
   critical section
flag[i] = false
```
It works for two processes and assumes memory operations happen in order.

## Semaphore in code
```text
wait(S):   S = S - 1;  if S < 0, block this process
signal(S): S = S + 1;  if S <= 0, wake one waiting process
```
Both must be atomic. `wait` is also called P, and `signal` is also called V.

## Hardware help
| Way | Good | Bad |
| Disable interrupts | Very simple | Only one core; bad if held long |
| Test-and-set | Simple lock | Busy waiting |
| Compare-and-swap | Used for lock-free code | Can retry many times |

! Always wait on a condition variable inside a `while` loop, not an `if`. A thread can wake up when the condition is not true.

Q: What is the difference between a mutex and a binary semaphore?
A: A mutex has an owner: only the thread that locked it may unlock it. A semaphore has no owner, so one thread can signal another. Use a mutex to protect data and a semaphore to signal or count.
Q: Why is count++ not safe with two threads?
A: It is three steps: read, add, write. Two threads can read the same value, and one update is lost. Use a lock or an atomic type.
Q: What is priority inversion?
A: A low-priority task holds a lock a high-priority task needs, while a medium task keeps the low one from running. Priority inheritance fixes it by raising the lock holder's priority.

# Classic synchronisation problems
## Producer and consumer
A producer fills a buffer of size N and a consumer empties it. Use `mutex = 1`, `empty = N`, `full = 0`.

```text
Producer                 Consumer
wait(empty)              wait(full)
wait(mutex)              wait(mutex)
  add item                 take item
signal(mutex)            signal(mutex)
signal(full)             signal(empty)
```

If you swap the two waits, a producer can hold the mutex while the buffer is full, and nobody can continue.

## Dining philosophers
Five people share five forks, and each needs two. If all pick up the left fork first, everyone waits forever. Fixes:
- One person picks up the right fork first, which breaks the circle.
- Allow at most four at the table.
- Pick up both forks only if both are free.

## Readers and writers
Many can read together, but a writer needs to be alone. The first reader locks out writers and the last reader lets them in. Reader priority can starve writers; a fair queue avoids that.

| Problem | Goal | Semaphores |
| Producer-consumer | Do not overfill or read an empty buffer | mutex, empty, full |
| Dining philosophers | No deadlock, no starvation | mutex, one per philosopher |
| Readers-writers | Many readers or one writer | mutex, write lock, reader count |

## Readers and writers in code
```text
Reader                              Writer
wait(mutex)                         wait(writeLock)
readCount = readCount + 1             write
if readCount == 1: wait(writeLock)  signal(writeLock)
signal(mutex)
  read
wait(mutex)
readCount = readCount - 1
if readCount == 0: signal(writeLock)
signal(mutex)
```

In the philosophers solution, each one is THINKING, HUNGRY or EATING, and eats only when neither neighbour is eating.

! Interviewers may ask you to code producer and consumer. In Java, mention `BlockingQueue` first, then show the version with `wait` and `notifyAll`.

Q: Where does producer-consumer appear in real systems?
A: Message queues such as Kafka, print spoolers, logging and thread pools.

# Deadlock
Each process holds something another one needs, so all of them wait forever.

## Four conditions, all needed
1. **Mutual exclusion**: the resource cannot be shared.
2. **Hold and wait**: holding one while waiting for another.
3. **No preemption**: it cannot be taken away.
4. **Circular wait**: a closed chain of waiting.

## Resource allocation graph
P → R means a request; R → P means it is assigned. With one instance per resource, a cycle means deadlock. With several instances, a cycle only means it is possible.

## Four ways to handle it
| Way | How | Cost |
| Prevention | Break one condition, e.g. always lock in the same order | Lower use of resources |
| Avoidance | Banker's algorithm; stay in a safe state | Must know maximum needs |
| Detection and recovery | Find it, then kill or roll back | Work is lost |
| Ignore (ostrich) | Reboot if it happens | Fine when very rare |

## Banker's algorithm
`Need = Max - Allocation`
1. Set Work = Available and mark every process unfinished.
2. Find an unfinished process whose Need ≤ Work.
3. Let it finish: Work = Work + its Allocation.
4. Repeat. If all can finish, the state is **safe**.

For a new request, pretend to grant it and run this check. If the result is unsafe, make the process wait.

## Breaking each condition
| Condition | How to break it |
| Mutual exclusion | Use sharable resources where possible |
| Hold and wait | Ask for everything at once |
| No preemption | Allow a resource to be taken back |
| Circular wait | Number the resources and request them in order |

**Detection** uses a wait-for graph for single instances, and a check like the Banker's safety test for several. **Recovery** ends processes, or takes resources and rolls back.

## Banker's data
`Available[m]`, `Max[n][m]`, `Allocation[n][m]` and `Need[n][m]` for n processes and m resource types. A request must satisfy two checks first: Request ≤ Need (otherwise it is an error) and Request ≤ Available (otherwise wait).

Its limits: maximum needs must be known in advance, and the check is slow for large systems.

## Banker's: when a request arrives
1. If Request > Need, it is an error.
2. If Request > Available, the process waits.
3. Pretend to grant it: `Available -= Request`, `Allocation += Request`, `Need -= Request`.
4. Run the safety check. If the state is safe, grant it. If not, undo step 3 and make the process wait.

! An unsafe state is not a deadlock. It means a deadlock could happen.

Q: How do you avoid deadlock in your own code?
A: Take locks in one fixed order everywhere, hold them briefly, use a timeout such as `tryLock`, and avoid calling unknown code while holding a lock.
Q: What is the difference between deadlock, livelock and starvation?
A: Deadlock: everyone is blocked. Livelock: they keep reacting to each other but make no progress. Starvation: the system works, but one process never gets its turn.

# Inter-process communication
Processes have separate memory, so they need a way to exchange data.

| Method | Idea | Use |
| Shared memory | Both map the same memory; fastest, needs locks | Video, large data |
| Message passing | Send and receive through the kernel | Safer, works across machines |
| Pipe | One-way, usually parent and child | `ls | grep txt` in a shell |
| Named pipe (FIFO) | A pipe with a name, for unrelated processes | Local tools |
| Message queue | Messages wait in a queue | Task queues |
| Socket | Two-way, also over a network | Web servers, chat |
| Signal | A small notice such as "please stop" | SIGTERM, Ctrl+C |

**Where it is needed**: client and server, apps built from several services, parallel work, shared data, and transactions with many steps.

- A pipe is one-way, so two-way talk needs two pipes.
- **TCP sockets** are reliable. **UDP sockets** are faster with no guarantee.
- Message queues can give some messages priority, and the messages can outlive the process that sent them.
- Signals can arrive at any time and carry very little information.

! SIGTERM asks a process to stop and can be handled. **SIGKILL** and **SIGSTOP** cannot be caught or ignored.

Q: Why is shared memory faster than message passing?
A: After setup, data is read and written directly. Message passing copies data into the kernel and out again, with system calls each time.

# Memory management
The OS gives memory to processes, takes it back, and keeps them apart.

Hierarchy, fastest to slowest: registers → cache → RAM → SSD or disk. Faster memory is smaller and costs more.

## Logical and physical address
A program uses **logical** (virtual) addresses. The **MMU**, a piece of hardware, turns them into **physical** addresses in RAM and blocks access outside the process.

## Fragmentation
| | Internal | External |
| Where | Inside a block | Between blocks |
| Example | 8 KB given, 6 KB used | 100 MB free in small pieces |
| Fix | Smaller or variable blocks | Paging or compaction |

## Contiguous allocation
- **Fixed partitions** cause internal fragmentation.
- **Variable partitions** cause external fragmentation.

| Method | Picks |
| First fit | The first hole that is big enough |
| Next fit | Like first fit, from the last position |
| Best fit | The smallest hole that fits |
| Worst fit | The largest hole |

**Compaction** moves blocks together to make one large hole. It is slow.

**What the OS does here**: allocates and takes back memory, tracks free space, keeps processes apart, and supports virtual memory.

| | Logical address | Physical address |
| Made by | The CPU | The MMU, after translation |
| Seen by | The program | The hardware only |
| Example | 0x000004 | 0x1F0004 |

## Swapping
A whole inactive process moves to disk to free RAM, and comes back later. It allows more processes but disk is slow.

## Protection
Each process has its own address space. The MMU stops access outside it, pages have read, write and execute rights, and user mode limits what a program can do. A bad access causes a trap to the OS.

## Overlays
An old way to run a program larger than memory: the programmer splits it into parts and loads one at a time. Virtual memory replaced it.

## Caching
Keep often-used data in faster storage. CPU caches do this for RAM, and a browser cache does it for web pages.

## Allocation example
Free blocks are 10, 20 and 15 KB, and the request is 12 KB. First fit takes 20, best fit takes 15, worst fit takes 20.

Compaction needs programs that can be moved while running, and it is not suitable for real-time systems.

Q: Does paging remove all fragmentation?
A: No. It removes external fragmentation, but the last page of a process is often partly empty, which is internal fragmentation. Many notes say paging removes both, so be careful.

# Paging, segmentation and TLB
## Paging
Memory is cut into fixed **frames** and a process into **pages** of the same size. The **page table** says which frame holds each page. An address is a page number plus an offset.

| Kind | Idea | Cost |
| Multilevel | A page table of page tables; saves memory | More lookups |
| Inverted | One table for all of RAM | Slower search |

## Segmentation
The process is cut by meaning: code, stack, heap, data. Each has a base and a limit. It fits how programs are built and is easy to share, but causes external fragmentation. Segmented paging splits each segment into pages.

## TLB
A page table lookup costs an extra memory access. The **TLB** is a small, very fast cache of recent translations.
- **Hit**: the address is known at once.
- **Miss**: read the page table, then store the entry in the TLB.

| | Paging | Segmentation |
| Unit size | Fixed | Varies |
| Split by | Size only | Meaning |
| Fragmentation | Internal | External |
| Address | Page number + offset | Segment number + offset |

An inverted table entry stores the process id and page number for each physical frame.

! Know this formula with one page-table level: average time = hit rate × (TLB + memory) + miss rate × (TLB + 2 × memory).

Q: What is the average access time with TLB 10 ns, memory 100 ns and an 80% hit rate?
A: 0.8 × 110 + 0.2 × 210 = 88 + 42 = 130 ns.
Q: Page size is 4 KB. How many offset bits?
A: 12, because 2¹² = 4096. With 32-bit addresses, the other 20 bits are the page number.

# Virtual memory and page replacement
Virtual memory lets a program use more memory than there is RAM. Only the needed pages stay in RAM; the rest wait on disk.

## Demand paging and page faults
1. The process touches a page that is not in RAM.
2. The MMU raises a **page fault** and the OS takes over.
3. The OS checks that the address is valid, or ends the process (segmentation fault).
4. It finds a free frame, or evicts a page. A changed page is written to disk first.
5. It loads the page, updates the page table and runs the instruction again.

## Which page to remove
| Algorithm | Removes | Notes |
| FIFO | The oldest | Simple; can suffer Belady's anomaly |
| LRU | Not used for the longest time | Good, but exact tracking is costly |
| Optimal | Not needed for the longest time ahead | Impossible in practice; used to compare |
| LIFO, random | The newest, or any | Rarely used |

**Belady's anomaly**: with FIFO, adding frames can cause *more* page faults. LRU and optimal never do this.

## Thrashing
Too many processes with too little RAM spend their time moving pages. **CPU use drops**, and the OS may add even more processes and make it worse. Fixes: run fewer processes, give each its working set, or add RAM.

**Good**: larger programs, more of them, and isolation. **Bad**: disk is far slower than RAM, and overuse leads to thrashing. With pure demand paging a process starts with no pages, so the first accesses all fault.

## Worked example, 3 frames
Reference string: 1, 2, 3, 4, 1, 2, 5

| Step | 1 | 2 | 3 | 4 | 1 | 2 | 5 | Faults |
| FIFO | 1 | 1 2 | 1 2 3 | 2 3 4 | 3 4 1 | 4 1 2 | 1 2 5 | 7 |
| LRU | 1 | 1 2 | 1 2 3 | 2 3 4 | 3 4 1 | 4 1 2 | 1 2 5 | 7 |
| Optimal | 1 | 1 2 | 1 2 3 | 1 2 4 | hit | hit | 1 2 5 | 5 |

Optimal removes 3 at step 4, because 3 is never used again.

! Some notes say CPU use is high during thrashing. The right answer is that it **falls**, because processes are waiting for the disk.

Q: How would you build an LRU cache?
A: A hash map plus a doubly linked list, for O(1) get and put. It is also in the DSA Sheet. Real systems use cheaper approximations such as the clock algorithm.
Q: What is copy-on-write?
A: After `fork`, parent and child share the same pages, marked read-only. A page is copied only when one of them writes to it. That makes fork fast.

# Virtual machines and containers
Both run several isolated apps on one server. They differ in **what** they virtualise.

| | Virtual machine | Container |
| Virtualises | The hardware | The operating system |
| Kernel | Its own | Shared with the host |
| Size | Gigabytes | Megabytes |
| Start | Tens of seconds or more | About a second or less |
| Isolation | Stronger | Weaker, because the kernel is shared |
| Example | VMware, VirtualBox, KVM | Docker, containerd |

## Hypervisors
- **Type 1** runs directly on the hardware: ESXi, Hyper-V, Xen. Used in data centres.
- **Type 2** runs as an app on a normal OS: VirtualBox. Used on laptops.

## What makes a container
A container is a normal process with limits. Linux gives it:
- **Namespaces**: what it can see (its own process ids, network and files).
- **Cgroups**: how much CPU and memory it can use.
- **Image layers**: read-only files shared between containers, with a thin writable layer on top.

An **image** is the template, and a **container** is a running copy of it, like a class and an object.

! On Windows and macOS, Linux containers run inside a small hidden Linux VM, because they need a Linux kernel.

Q: Why does a container start faster than a VM?
A: It does not boot an operating system. The kernel is already running, so only a process has to start.
Q: When would you still choose a VM?
A: When you need another kernel or OS, or when strong isolation matters, such as running code from different customers.

# File systems
A file system organises data on storage. Examples: NTFS, ext4, FAT32.

## Terms
- **Metadata**: size, times, owner, permissions.
- **Inode** (Unix): holds a file's metadata and block pointers, but **not its name**. The name lives in the directory.
- **File descriptor**: a number a process uses for an open file.
- **Mounting**: attaching a file system to a folder.

## Access and directories
Access can be sequential (one after another), direct (jump to a block) or indexed. Directories can be single-level, two-level (one per user), a tree, or an acyclic graph that allows shared files.

## How blocks are given to files
| | Contiguous | Linked | Indexed |
| Direct access | Fast | Slow | Fast |
| External fragmentation | Yes | No | No |
| Growing a file | Hard | Easy | Easy |
| Extra space | None | A pointer per block | An index block |

Free space is tracked with a **bitmap**, a linked free list, grouping or counting.

Unix layout: boot block, superblock (facts about the file system), inode table, data blocks.

**Properties**: data persists, access is controlled, it scales, and it can recover from errors. **Costs**: space for metadata, fragmentation and complexity.

## File attributes
Name, type, size, location, timestamps, permissions and owner. A **pathname** gives the place of a file in the directory tree.

## File types
Text files, binary files, directories, and special files that stand for devices, such as `/dev/null`.

## Directory structures
| Structure | Good | Bad |
| Single-level | Simple | Names clash |
| Two-level | One directory per user | Hard to share |
| Tree | Organised, grows well | Longer paths |
| Acyclic graph | Files can be shared | Deleting is tricky |

In linked allocation, one broken pointer can lose the rest of the file. For very large files, indexed allocation needs several levels of index.

## Free space
| Way | Idea |
| Bitmap | One bit per block |
| Linked list | Each free block points to the next |
| Grouping | A free block stores the addresses of many others |
| Counting | Store a start address and how many blocks follow |

To **mount**: the user asks, the OS checks the file system type, then updates the mount table. A USB drive may appear under `/media/usb`.

## Unix File System (UFS)
| Part | Holds |
| Boot block | The code that starts the system |
| Superblock | Facts about the file system: size, free space |
| Inode table | Details of each file: owner, rights, size, block addresses |
| Data blocks | The contents of files |

An inode does **not** store the file name. The directory does, which is why one file can have several names (hard links). An inode points to some blocks directly, and to more through single, double and triple indirect blocks. This is a **multi-level index**.

! Hard link or soft link is a popular question. A hard link is another name for the same inode; a soft link is a small file that holds a path and breaks if the target is removed.

Q: You delete a large file but disk space does not come back. Why?
A: A process still has it open. The blocks are freed only when the link count is zero and no process holds it.

# Disk scheduling
A hard disk has platters, tracks, sectors and a moving head.

`Access time = seek time + rotational delay + transfer time`

Seek time, moving the head, is usually the largest part, so algorithms reduce head movement.

## Example: head at 50, moving right, disk 0-199
Requests: 82, 170, 43, 140, 24, 16, 190

| Algorithm | Order | Total movement |
| FCFS | 82, 170, 43, 140, 24, 16, 190 | 642 |
| SSTF | 43, 24, 16, 82, 140, 170, 190 | 208 |
| SCAN | 82, 140, 170, 190, (199), 43, 24, 16 | 332 |
| C-SCAN | 82, 140, 170, 190, (199), (0), 16, 24, 43 | 391 |
| LOOK | 82, 140, 170, 190, 43, 24, 16 | 314 |
| C-LOOK | 82, 140, 170, 190, 16, 24, 43 | 341 |

- **SSTF** goes to the nearest request; far ones can starve.
- **SCAN** goes to the end of the disk, then turns back, like a lift.
- **C-SCAN** serves one direction only, then jumps to the start. Waiting is more even.
- **LOOK** and **C-LOOK** turn at the last request, not at the end of the disk.

## Parts of a disk
| Part | What it is |
| Platter | A round plate; both sides hold data |
| Spindle | Spins all platters together, e.g. 7200 RPM |
| Read/write head | One per surface |
| Actuator arm | Moves all heads together |
| Track | One circle on a surface |
| Sector | A piece of a track; 512 bytes or 4 KB |
| Cylinder | The same track on every platter; no head movement needed |
| Block | A group of sectors used by the file system |
| Cache | Fast memory inside the disk |

## What disk management covers
Partitioning, formatting, space allocation, scheduling, defragmentation, and finding bad sectors.

## Terms
- **Seek time**: move the head to the track. **Rotational latency**: wait for the sector to come round. **Transfer time**: move the data.
- Average rotational latency is half a turn. At 7200 RPM one turn is 8.33 ms, so about 4.17 ms.

| Algorithm | Good | Bad |
| FCFS | Fair, simple | A lot of movement |
| SSTF | Less movement | Far requests can starve |
| SCAN | More even waiting | Requests at the edge may wait |
| C-SCAN | Most even waiting | Long return jump |
| LOOK, C-LOOK | No wasted travel to the end | A little more complex |

! SSDs have no moving head, so seek order hardly matters there. Say this to show you know current hardware.

Q: What is the real difference between SCAN and LOOK?
A: SCAN moves to the physical end of the disk even with no requests there. LOOK turns back at the last request.
