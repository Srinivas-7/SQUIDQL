# OOP basics
Object-oriented programming builds software from **objects**: units that hold data (fields) and the code that works on it (methods).

## Why not plain procedural code
| Problem in procedural code | What OOP gives you |
| No clear structure | Classes group data and logic |
| Code is copied around | Inheritance and composition reuse it |
| Data is open to everyone | Encapsulation protects it |
| Hard to manage when large | Abstraction hides detail |

## Class and object
- A **class** is a blueprint. It defines fields and methods.
- An **object** is a real instance of that blueprint, created in memory.
- Example: `Car` is the class. A red 2000cc car is an object. Colour and engine are fields; drive and brake are methods.

```cpp
class Car {
public:
    string color;
    void drive() { cout << "Driving a " << color << " car\n"; }
};

Car a;               // on the stack, freed at end of scope
Car* b = new Car();  // on the heap, you must delete it
delete b;
```

In Java every object is made with `new` on the heap, and the garbage collector frees it.

## Advantages of OOP
- **Modularity**: code is split into classes, so it is easier to follow.
- **Reusability**: inheritance and composition reuse existing code.
- **Data hiding**: outside code sees only what it needs.
- **Maintainability**: one part can change without breaking the rest.
- **Real-world modelling**: classes match things like Student, Car or Account.
- **Scalability**: large systems can grow class by class.

## The four pillars at a glance
| Pillar | In one line | Everyday example |
| Encapsulation | Data and methods in one unit, with controlled access | Medicine inside a capsule |
| Inheritance | A child class takes over from a parent class | A child has a parent's eye colour |
| Polymorphism | Same call, different behaviour | One person is a student, a player and a son or daughter |
| Abstraction | Show the use, hide the working | Tapping a phone icon |

! Do not stop at the definition. Give one class from a project you built and say why it was a class.

Q: What are the four pillars of OOP?
A: Encapsulation (keep data and methods together and control access), abstraction (show what it does, hide how), inheritance (a class builds on another) and polymorphism (one call, different behaviour).
Q: What is the difference between a class and an object?
A: A class is the definition and exists once. An object is an instance with its own field values. You can create many objects from one class.
Q: How large is an empty class in C++?
A: 1 byte, so that two objects never share the same address.

# Access modifiers and friend
Access modifiers decide who can use a class member.

## Java
| Modifier | Class | Package | Subclass | World |
| private | Yes | No | No | No |
| default (no keyword) | Yes | Yes | Same package only | No |
| protected | Yes | Yes | Yes | No |
| public | Yes | Yes | Yes | Yes |

## C++
Only `private`, `protected` and `public` exist; there are no packages. Members of a `class` are private by default, and members of a `struct` are public by default.

## Friend class (C++ only)
A friend can read private and protected members of the class that names it.

```cpp
class Car {
    string engineNumber = "XYZ1234";
    friend class Mechanic;
};
class Mechanic {
public:
    void check(const Car& c) { cout << c.engineNumber; }
};
```

! Friendship is given, not taken. It is not mutual, not inherited and not passed on.

Q: Does a friend class break encapsulation?
A: It loosens it on purpose for one trusted class. It is better than making the field public for everyone, but use it rarely.
Q: What is the difference between default and protected in Java?
A: Both are open to the same package. Protected is also open to subclasses in other packages.

# Encapsulation
Keep data and the methods that change it in one class, and stop outside code from changing the data directly.

- Make fields `private`.
- Offer methods that check the input first.
- Real example: a capsule holds the medicine inside a shell. You take it without touching what is inside.

```java
class Student {
    private int age;

    public void setAge(int a) {
        if (a > 0) age = a;   // the rule lives in one place
    }
    public int getAge() { return age; }
}
```

! Getters and setters for every field are not real encapsulation. The value is in protecting a rule, such as "balance never goes below zero".

Q: How is encapsulation different from abstraction?
A: Encapsulation is about protection: who can touch the data. Abstraction is about design: which operations the user sees. `private` gives the first; an interface gives the second.
Q: How do you make a class immutable in Java?
A: Make the class `final`, all fields `private final`, set them only in the constructor, give no setters, and return copies of mutable fields. `String` is the common example.

# Constructors, destructors and this
## Constructor
Runs automatically once when an object is created. It has the class name and no return type. Memory is allocated first, then the constructor fills it in.

| Type | Use |
| Default | No arguments |
| Parameterised | Takes starting values |
| Copy | Builds a new object from an existing one |

```cpp
class Student {
public:
    string name;
    Student() : name("Unknown") {}
    Student(string n) : name(n) {}
    Student(const Student& s) : name(s.name) {}
};
```

## Destructor (C++)
- Named `~ClassName`, with no parameters and no return type, so there is only one.
- Runs when an object leaves scope or is deleted. Use it to free memory, files and locks.
- Java has none. The garbage collector frees objects nothing can reach. `finalize()` is deprecated, so use try-with-resources for files and connections.

## this
`this` refers to the current object. It is a pointer in C++ (`this->name`) and a reference in Java (`this.name`). You need it when a parameter has the same name as a field. It does not exist inside static methods.

## Scope resolution :: (C++)
Use it to reach a global variable hidden by a local one (`::x`), define a method outside its class (`Student::show`), or name something in a namespace (`std::cout`).

## Rules for a constructor
- Called automatically, exactly once per object.
- Same name as the class, no return type (not even `void`).
- Can be overloaded, so one class can have several.

```java
class Student {
    String name;
    Student() { name = "Unknown"; }          // default
    Student(String n) { name = n; }          // parameterised
    Student(Student s) { name = s.name; }    // copy: you write it yourself in Java
}
```

## Garbage collection (Java)
The garbage collector finds objects that nothing can reach, and frees their memory. This prevents most leaks and removes the need for `delete`. You can suggest a run with `System.gc()`, but you cannot force one.

## Uses of ::
```cpp
int x = 10;                       // global
namespace A { int value = 5; }

class Student { public: void show(); };
void Student::show() { cout << "defined outside the class"; }

int main() {
    int x = 20;
    cout << x << ::x << A::value;  // 20, then 10, then 5
}
```

## this in C++ and Java
| | C++ | Java |
| What it is | A pointer | A reference |
| Access | `this->name` or `(*this).name` | `this.name` |
| In static methods | Not available | Not available |

! Constructors run from base to derived. Destructors run in the reverse order. This is a common follow-up.

Q: Why must the copy constructor take its argument by reference?
A: Passing by value would need a copy, which calls the copy constructor again, forever. The compiler rejects it.
Q: Can a constructor be private?
A: Yes. The Singleton pattern does this so that only the class can create its one object.
Q: Can a constructor be virtual?
A: Not in C++. The virtual table pointer is set up by the constructor, so there is nothing to dispatch on yet. A destructor can be virtual, and should be in a base class.

# Shallow and deep copy
| | Shallow copy | Deep copy |
| Copies | The address | The data itself |
| Memory | Shared by both objects | Separate |
| Change one | The other changes too | The other is safe |

```cpp
class Student {
public:
    int* marks;
    Student(int m) : marks(new int(m)) {}

    // Shallow would be:  marks = s.marks;
    Student(const Student& s) : marks(new int(*s.marks)) {}   // deep
    Student& operator=(const Student& s) {
        if (this != &s) *marks = *s.marks;
        return *this;
    }
    ~Student() { delete marks; }
};
```

In C++ the default copy constructor is shallow. If a class owns a raw pointer, two objects will delete the same memory and the program can crash.

Everyday picture: a shallow copy is a second key to the same room. A deep copy is a new room with the same furniture.

## The same idea in Java
```java
class Student {
    int[] marks;
    Student(int m) { marks = new int[] { m }; }

    // Shallow would be:  this.marks = s.marks;
    Student(Student s) { this.marks = s.marks.clone(); }   // deep
}

Student s1 = new Student(90);
Student s2 = new Student(s1);
s2.marks[0] = 50;
// deep: s1 still has 90.  shallow: s1 would now show 50.
```

! Know the **Rule of Three**: if you write a destructor, copy constructor or copy assignment, you probably need all three. With move operations it becomes the Rule of Five. Smart pointers let you avoid writing any of them.

Q: When is a shallow copy fine?
A: When fields are plain values or immutable objects, because sharing them cannot cause a surprise.
Q: What does clone() do in Java?
A: `Object.clone()` makes a shallow copy. For nested mutable objects you must copy them yourself. Many teams prefer a copy constructor.

# Stack, heap and smart pointers
| | Stack | Heap |
| Holds | Local variables, function calls | Objects made with `new` |
| Freed | Automatically at the end of the scope | By `delete` (C++) or the garbage collector (Java) |
| Speed | Very fast | Slower |
| Size | Small, a few MB | Large |
| Typical error | Stack overflow from deep recursion | Memory leak, out of memory |

In Java, local variables and references are on the stack, and all objects are on the heap.

## Three memory bugs in C++
- **Leak**: nobody calls `delete`, and the memory is lost until the program ends.
- **Dangling pointer**: the pointer still holds the address of freed memory.
- **Double delete**: two pointers free the same memory.

## Smart pointers
| Pointer | Owners | Use |
| `unique_ptr` | One; can be moved, not copied | The default choice |
| `shared_ptr` | Many, with a counter | When several parts really share an object |
| `weak_ptr` | None; only looks | To break cycles between shared pointers |

```cpp
auto car = make_unique<Car>();        // freed at the end of the scope
auto other = move(car);               // car is now empty, other owns it

shared_ptr<Car> a = make_shared<Car>();
shared_ptr<Car> b = a;                // counter is 2
```

**RAII**: tie a resource to the life of an object. The constructor takes it and the destructor gives it back, even when an exception is thrown. Smart pointers, `lock_guard` and file streams all work this way.

! Say "I use `unique_ptr` by default, and `shared_ptr` only when ownership is really shared". It shows judgement, not just definitions.

Q: Can Java have a memory leak?
A: Yes. The garbage collector frees only what nothing can reach. A static list that keeps growing, or a listener that is never removed, keeps objects reachable forever.
Q: What is the difference between a pointer and a reference in C++?
A: A pointer can be null and can point to something else later. A reference must be set when it is created, cannot be changed to another object, and should never be null.
Q: What does std::move do?
A: By itself it moves nothing. It marks an object as one whose contents may be taken, so the move constructor can take over its memory and not copy it.

# Inheritance
A child class takes the fields and methods of a parent class, and can add or change behaviour. Use it for an **is-a** relationship: a Car is a Vehicle.

```java
class Vehicle { void start() { System.out.println("Started"); } }
class Car extends Vehicle { void drive() { System.out.println("Driving"); } }
```

## Types
| Type | Shape | Java classes |
| Single | A → B | Yes |
| Multilevel | A → B → C | Yes |
| Hierarchical | A → B, A → C | Yes |
| Multiple | A, B → C | Only with interfaces |
| Hybrid | A mix of the above | Only with interfaces |

## Modes in C++
| Base member | public | protected | private |
| public | public | protected | private |
| protected | protected | protected | private |
| private | Not accessible | Not accessible | Not accessible |

Private members still exist inside the child object. The child just cannot name them directly. Java inheritance is always public.

## Has-a relationships
| Relation | Meaning | Example |
| Association | They know each other | Teacher and Student |
| Aggregation | Has-a, part can live alone | Team and Player |
| Composition | Owns, part dies with the whole | House and Room |

## The types in code (C++)
```cpp
class A {};
class B : public A {};              // single:        A -> B
class C : public B {};              // multilevel:    A -> B -> C
class D : public A {};              // hierarchical:  B and D share the parent A
class X {};
class E : public A, public X {};    // multiple:      two parents
// hybrid: any mix of these, for example the diamond
```

## Multiple inheritance with Java interfaces
```java
interface A { void showA(); }
interface B { void showB(); }

class C implements A, B {
    public void showA() { System.out.println("From A"); }
    public void showB() { System.out.println("From B"); }
}
```
An **interface** is a contract: it lists what a class must do, and the class decides how.

! "Prefer composition over inheritance" is a favourite topic. Inheritance ties the child to the parent's internals, while composition lets you swap a part at runtime.

Q: Why does Java not allow multiple inheritance of classes?
A: Two parents could have the same method with different bodies, and the child would not know which to use. Interfaces avoid most of this, and if two default methods clash the class must override the method.
Q: Which things are not inherited?
A: Constructors are not inherited in the usual sense, and private members are not accessible. `final` classes cannot be extended at all.

# The diamond problem
B and C both inherit from A, and D inherits from both B and C. In C++, D then holds **two copies** of A, so `d.show()` is ambiguous.

```cpp
class A { public: void show() { cout << "A"; } };
class B : virtual public A {};
class C : virtual public A {};
class D : public B, public C {};

D d;
d.show();   // fine: virtual inheritance keeps one shared A
```

Without `virtual` you would have to write `d.B::show()` or `d.C::show()`.

Java avoids it for classes because a class has one parent. With interfaces, D must write its own version if two default methods clash:

```java
class D implements B, C {
    public void show() { B.super.show(); }   // choose one explicitly
}
```

! Draw the diamond while you explain it, then name the fix for both languages.

Q: Who constructs the shared base in virtual inheritance?
A: The most derived class, D. Calls to A's constructor from B and C are ignored when building a D.

# Polymorphism
One name, many behaviours.

| | Overloading | Overriding |
| When it is decided | Compile time (static binding) | Runtime (dynamic binding) |
| Where | Usually the same class | Parent and child |
| Parameters | Must differ | Must match |
| Return type | Can differ, but not on its own | Same or covariant |

## Operator overloading (C++ only)
```cpp
Complex operator+(const Complex& o) const {
    return Complex(real + o.real, imag + o.imag);
}
```
Java does not allow it. Its `+` for strings is built in.

## Virtual functions
Without `virtual`, C++ picks the method from the pointer type. With it, C++ picks from the real object.

```cpp
class Animal {
public:
    virtual void speak() { cout << "..."; }
    virtual ~Animal() = default;      // needed to delete through Animal*
};
class Dog : public Animal {
public:
    void speak() override { cout << "Woof"; }
};

Animal* a = new Dog();
a->speak();   // Woof
delete a;
```

In Java, normal instance methods are virtual already. `static`, `final` and `private` methods are not overridden.

## Compile-time: overloading
```java
class Calculator {
    int add(int a, int b)          { return a + b; }
    double add(double a, double b) { return a + b; }
    int add(int a, int b, int c)   { return a + b + c; }
}
```
- The name is the same and the parameters differ in number, type or order.
- The compiler picks the method. This is also called **early** or **static** binding.
- No inheritance is needed.

## Runtime: overriding
- Same name and same parameters, in a parent and a child.
- The real object decides which one runs. This is called **late** binding or **dynamic method dispatch**.
- In Java, add `@Override` so the compiler catches spelling mistakes. The child cannot use a stricter access level than the parent.

Everyday picture: you call `makeSound()` on an Animal. A dog barks and a cat meows.

! Say how it works inside: each class with virtual functions has a **vtable** of function addresses, and each object holds a hidden **vptr** to it. The cost is one extra lookup per call.

Q: What happens if the base destructor is not virtual?
A: Deleting a child through a base pointer is undefined behaviour. In practice only the base destructor usually runs, so the child's resources leak.
Q: What is object slicing?
A: Assigning a child object to a base object by value copies only the base part. Use a pointer or reference to keep the full object.
Q: Can you override a static method in Java?
A: No. A static method with the same signature in the child hides the parent's version, and the call depends on the reference type.
Q: Can you overload by return type only?
A: No. The compiler could not tell which one a call means.

# Abstraction, abstract classes and interfaces
Show only what the user needs, and hide how it works. You tap an app icon without knowing the code behind it.

## C++
A class with at least one **pure virtual function** (`= 0`) is abstract and cannot be instantiated.

```cpp
class Shape {
public:
    virtual double area() const = 0;
    virtual ~Shape() = default;
};
class Circle : public Shape {
    double r;
public:
    Circle(double r) : r(r) {}
    double area() const override { return 3.14159 * r * r; }
};
```

## Java
| | Abstract class | Interface |
| Keyword | extends (one) | implements (many) |
| Constructor | Yes | No |
| Fields | Any | Only public static final |
| Methods with a body | Yes | default, static and private methods |
| Use when | Related classes share code or state | Unrelated classes share an ability |

## Java abstract class
```java
abstract class Animal {
    String name;
    Animal(String name) { this.name = name; }
    public abstract void makeSound();                 // child must write it
    public void sleep() { System.out.println(name + " is sleeping"); }
}
```

## Java interface
```java
interface Flyable {
    void fly();                                       // abstract
    default void land() { System.out.println("Landing..."); }
    static void info() { System.out.println("Flyable interface"); }
}
```
Neither can be created with `new`. Interface methods are `public` unless you write `private`.

! Give a deciding rule: need shared state or a constructor, use an abstract class; need only a contract, use an interface.

Q: Can an abstract class have no abstract methods?
A: Yes in Java. It only stops people from creating objects of it. In C++ it needs at least one pure virtual function.
Q: Why does an abstract class have a constructor if you cannot create it?
A: The child's constructor calls it to set up the shared fields.
Q: Why were default methods added to interfaces?
A: So new methods could be added to existing interfaces without breaking every class that implements them.

# Static members
- A **static field** belongs to the class. There is one copy, shared by every object.
- A **static method** runs without an object, so it has no `this` and can only use static members directly.
- Call it with `ClassName::method()` in C++ or `ClassName.method()` in Java.

```java
class Student {
    static int count = 0;
    Student() { count++; }
    static void showCount() { System.out.println(count); }
}
```

- Static data exists before any object is created, and it is allocated once.
- In C++, a static data member is usually also defined outside the class: `int Student::count = 0;`. Since C++17 you can write `inline static int count = 0;` inside it.
- A static method cannot use normal fields directly, because it does not know which object to use.

! Shared static data is not thread-safe on its own. `count++` from two threads can lose an update.

Q: Why is main static in Java?
A: So the JVM can call it without first creating an object of the class.
Q: What is the difference between final, finally and finalize?
A: `final` stops change (variable, method or class). `finally` is a block that runs after try/catch. `finalize` was a cleanup hook before garbage collection and is deprecated.

# Exception handling
An exception separates the normal path from the error path. Code that finds a problem **throws**, and code that knows what to do **catches**.

## What happens
1. `throw` stops the normal code.
2. The runtime checks each caller for a matching `catch`. This is **stack unwinding**.
3. In C++, destructors of local objects run on the way.
4. The first matching `catch` runs. If there is none, the program ends.

```java
try (FileReader r = new FileReader("a.txt")) {   // closed automatically
    read(r);
} catch (FileNotFoundException e) {              // specific first
    showMessage("No such file");
} catch (IOException e) {                        // general later
    log(e);
} finally {
    System.out.println("always runs");
}
```

## Kinds in Java
| Kind | Example | Must handle? |
| Checked | IOException, SQLException | Yes, or declare with `throws` |
| Unchecked | NullPointerException, IllegalArgumentException | No; usually a bug |
| Error | OutOfMemoryError, StackOverflowError | Do not try to |

| `throw` | `throws` |
| Throws one exception now | Declares what a method may throw |
| Inside the body | In the method signature |

In C++, throw by value and catch by `const` reference, so the object is not sliced. A destructor should never throw.

! Never leave a `catch` block empty. Either handle it, add detail and throw again, or let it pass.

Q: When does finally not run?
A: When the JVM stops first, for example after `System.exit()` or a crash, or when the thread never leaves the try block.
Q: What happens if both try and finally return a value?
A: The one in `finally` wins and hides the other, even an exception. That is why you should not return from finally.
Q: Checked or unchecked for your own exception?
A: Checked if the caller can really do something about it, unchecked if it is a mistake in the code. Many modern frameworks use unchecked only.

# Comparing objects: equals() and hashCode()
In Java, `==` on objects compares **references**: is it the same object? `equals()` compares **meaning**, if the class overrides it.

```java
class Student {
    final int roll;
    Student(int roll) { this.roll = roll; }

    @Override public boolean equals(Object o) {
        return o instanceof Student s && s.roll == roll;
    }
    @Override public int hashCode() { return Integer.hashCode(roll); }
}
```

## The contract
- Equal objects must have the **same** hash code.
- Objects with the same hash code may be different. That is a collision.
- `equals` must be reflexive, symmetric, transitive and consistent, and `x.equals(null)` is false.

## How a HashMap uses them
1. `hashCode()` chooses the bucket.
2. `equals()` finds the right key inside the bucket.
3. If a bucket gets long (8 or more, in a large enough table), Java 8+ turns it into a tree, so the worst case is O(log n).

| | Comparable | Comparator |
| Method | `compareTo(o)` | `compare(a, b)` |
| Where | Inside the class | Outside it |
| Orders | One, the natural order | As many as you like |

! Always override both, and use the same fields in both. A key whose fields change after it was put in a map can no longer be found.

Q: Why does "hi" == "hi" give true in Java?
A: Literals are kept once in the string pool, so both names refer to the same object. `new String("hi")` makes a new one, so `==` gives false. Use `equals()`.
Q: Why is String immutable?
A: So it can be shared in the pool, used safely by many threads, keep its hash code, and not be changed after a security check.
Q: What if hashCode always returns 1?
A: It is still correct, but every key lands in one bucket, so the map becomes slow.

# SOLID and design patterns
Interviewers often move from the four pillars to design.

| Letter | Principle | In simple words |
| S | Single responsibility | One class, one reason to change |
| O | Open/closed | Add new behaviour without editing old code |
| L | Liskov substitution | A child must work wherever the parent works |
| I | Interface segregation | Many small interfaces, not one big one |
| D | Dependency inversion | Depend on interfaces, not concrete classes |

## Patterns to know
- **Singleton**: one shared object, such as app settings.
- **Factory**: one method decides which class to create.
- **Observer**: subscribers are told when something changes.
- **Strategy**: swap an algorithm at runtime, such as payment methods.

! For Liskov, use the Square and Rectangle example: if Square extends Rectangle, setting the width also changes the height and breaks code that expects a rectangle.

Q: How do you make a Singleton thread-safe in Java?
A: Use an enum with one value, or a static inner holder class. Double-checked locking also works if the field is `volatile`.
Q: Which SOLID rule does a long if-else on type break?
A: Open/closed. Each new type means editing that block. Polymorphism or a strategy removes it.
