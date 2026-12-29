import React, { useState } from "react";
import { CodePanel } from "./CodePanel";
import { DryRun } from "./CourseReader";

// The two sides of each ~ are the original and changed value in the same operation.
const basics = [
  [
    "Hello",
    "World",
    "A quoted literal is data. The output instruction evaluates its argument, writes its characters and then continues. Quotes tell the parser where the string begins and ends. They do not form part of the output.",
    "Hello~World|Read the quoted literal.",
    "Hello~World|Send those characters to standard output.",
  ],
  [
    "+= 3",
    "+= 8",
    "A declaration introduces a name. A later assignment changes what that name holds. The += operation reads the old value, adds the right operand, then saves the result. It is different from replacing the variable by the operand alone.",
    "x:4|Initialize x once.",
    "4 + 3~8|Evaluate the right operand using the old value.",
    "x:7~12|Store and print the new value.",
  ],
  [
    ">=",
    ">",
    "Write a small truth table before coding a boundary. A test has two results, true or false, and only the selected branch is evaluated. Equality is often the one input that distinguishes two nearly identical tests.",
    "x:5|Read the threshold case.",
    "5 ≥~> 5|The inclusive test accepts equality. The strict one rejects it.",
    "yes~no|Only the selected string is printed.",
  ],
  [
    "4",
    "5",
    "A counting loop has an initial value, a condition and an update. The upper bound is excluded here. At the start of a pass, the total includes every earlier value but not the current one. Check the last iteration by hand.",
    "0|Start at zero.",
    "0 + 1 = 1|First pass.",
    "1 + 2 = 3|Second pass.",
    "3 + 3 = 6|Third pass.",
    "6~10|A bound of 4 stops before adding 4. A bound of 5 includes it.",
  ],
  [
    "triple(4)",
    "triple(7)",
    "A function definition describes a computation. A call starts it. The argument is evaluated by the caller and passed to a local parameter. A return ends the call and substitutes its result into the expression that made it.",
    "x:4~7|Bind the argument to the parameter.",
    "4~7 × 3|Multiply the local value.",
    "12~21|Return the result to the print instruction.",
  ],
  [
    "[1]",
    "[2]",
    "An index is a displacement from the beginning. Index zero means no displacement. A three-element array has valid offsets 0, 1 and 2. The length itself is outside the array. Indexing a sequence is different from searching for a value.",
    "4 9 2|Build the sequence in order.",
    "index:1~2|Count offsets from zero.",
    "9~2|Return the value at the chosen position.",
  ],
];
const advanced = {
  "C++": [
    [
      "int& y",
      "int y",
      "A reference is another name for an existing object. A value copy starts equal but occupies separate storage. Ask which object the assignment writes to, then which object cout reads. References must not outlive the objects they designate.",
      "x:3|Create x.",
      "alias~copy|Bind y to x or initialize an independent y.",
      "x:5~3|Adding two changes x only in the alias case.",
    ],
    [
      "*p+=1",
      "*p+=4",
      "The address operator locates an object. Dereferencing a pointer accesses the object at that address. Changing the pointed-to integer differs from moving the pointer itself. Only dereference a valid pointer while its target is alive.",
      "x:6|Allocate a local integer.",
      "p→x|Store its address in p.",
      "x:7~10|The write through p changes x itself.",
    ],
    [
      "c.inc();",
      "c.inc(); c.inc();",
      "A class combines data with operations on that data. Each instance owns its own nonstatic fields. A member function receives the current instance implicitly, so two calls on one counter share the value from the previous call.",
      "n:2|Construct c.",
      "n:3|The first call increments c.n.",
      "3~4|Read the field after one or two calls.",
    ],
    [
      "A& a=b",
      "A a=b",
      "A virtual call through a base reference consults the dynamic type of the object. Copying just the base portion of a derived value into a base object removes the derived part. This is called slicing.",
      "B|Construct the derived object.",
      "reference~copy|A reference preserves the dynamic type. A base copy does not.",
      "2~1|Select the override or base implementation accordingly.",
    ],
    [
      "twice(8)",
      "twice(11)",
      "A function template describes a family of functions. The compiler deduces T from the supplied argument and checks that the operations are valid for that type. Doubling an integer adds numbers. Doubling a string may concatenate and copy characters.",
      "T:int|Deduce the type from the literal.",
      "8~11 + 8~11|Evaluate addition for two integers.",
      "16~22|Return and print the sum.",
    ],
  ],
  Java: [
    [
      "Box b=a",
      "Box b=new Box()",
      "An object variable stores a reference. Assigning the reference to another name does not copy the fields. Drawing a box for each new expression tells you whether a write through one name is visible through another.",
      "a.x:4|Allocate the first box.",
      "shared~separate|Bind b to the same object or allocate a second one.",
      "a.x:5~4|Increment b.x and inspect a.x.",
    ],
    [
      "new B()",
      "new A()",
      "The declared variable type determines which methods are accessible. Overridden instance methods are selected using the actual object at runtime. The same call can therefore return different results for two legal assignments.",
      "A|Declare the reference type.",
      "B~A|Construct the runtime object.",
      "3~2|Dispatch f to that object’s method.",
    ],
    [
      "print(7)",
      "print(9)",
      "Parsing text may fail before a value exists. A thrown exception transfers control to the nearest matching handler. Catch the specific conversion error and choose a meaningful recovery value. Code after the failing call in the try block is skipped.",
      "x|Read a nonnumeric string.",
      "NumberFormatException|Parsing fails and control enters catch.",
      "7~9|Print the chosen fallback.",
    ],
    [
      "get(1)",
      "get(0)",
      "A generic type records what the collection may contain. List<Integer> contains integer objects. get retrieves by zero-based position. List.of creates an unmodifiable list, so reading works but an attempt to replace an element fails.",
      "3 7|Create a two-element list.",
      "index:1~0|Select the requested position.",
      "7~3|Read the stored Integer.",
    ],
    [
      "{2}",
      "{8}",
      "Starting a thread permits its work to run concurrently. join waits until that thread terminates and makes its writes visible to the waiting thread. It does not make several simultaneous increments atomic. This example has one writer.",
      "x:2~8|Create a shared array.",
      "x:3~9|The worker increments its first cell.",
      "3~9|After join, main reads the completed write.",
    ],
  ],
  Python: [
    [
      "scale(2)",
      "scale(2, 5)",
      "Default parameters supply omitted arguments. A provided argument replaces the default for that call. Defaults are evaluated when the function is defined, so a mutable default can accidentally carry changes between calls.",
      "x:2|Bind the first argument.",
      "factor:3~5|Choose the default or the explicit argument.",
      "6~10|Multiply x by factor.",
    ],
    [
      "Box(4)",
      "Box(7)",
      "A constructor call creates an instance and runs its initializer. self refers to that instance. Assigning self.x creates an instance attribute that remains available after the local parameter disappears.",
      "x:4~7|Pass a constructor argument.",
      "self.x:4~7|Store it on this object.",
      "4~7|Look up the object attribute.",
    ],
    [
      "f()+1",
      "f()+3",
      "A subclass can reuse the next method in its method resolution order with super(). In this single-inheritance example that method is on the parent. Its return value is used by the override, instead of recursively invoking the override again.",
      "B.f|Call the child implementation.",
      "A.f→4|Ask the parent for its result.",
      "5~7|Add the child adjustment.",
    ],
    [
      "print(2)",
      "print(8)",
      "Conversion can fail for invalid input. When int raises ValueError the nearest matching except block takes over. Keep the protected block narrow so that unrelated failures do not get mistaken for bad input.",
      "x|Read invalid digits.",
      "ValueError|Transfer control to the handler.",
      "2~8|Print the fallback.",
    ],
    [
      "return 5",
      "return 9",
      "A decorator receives a function and returns a replacement callable. The wrapper closes over the original function and can transform its result. Applying @twice rebinds the name once. The original function runs later when the wrapper calls it.",
      "value→run|Bind the decorated name to its wrapper.",
      "5~9|Inside run, call the original function.",
      "10~18|Double its result and return.",
    ],
  ],
  JavaScript: [
    [
      "const b=a",
      "const b={...a}",
      "const prevents reassigning a binding. It does not freeze the referenced object. Two names can share the same fields. Spread creates a new shallow object, so nested objects could still be shared.",
      "a.n:3|Create the object.",
      "alias~copy|Assign b a shared or shallow-copied value.",
      "a.n:4~3|Increment through b and then inspect a.",
    ],
    [
      "Box(5)",
      "Box(7)",
      "new constructs an instance and calls the constructor with this bound to it. A parameter exists for the call. A field assigned on this persists for the lifetime of the instance.",
      "x:5~7|Pass an argument to new.",
      "this.x:5~7|Save it on the instance.",
      "5~7|Read the property.",
    ],
    [
      "f(); console",
      "f(); f(); console",
      "A closure retains access to the lexical environment where it was created. Calls to the same returned function share n. A new call to counter would create a different n. The prefix increment returns the updated value.",
      "n:0|Create a closure.",
      "n:1|Call it once.",
      "n:2~3|Print the result of the final call.",
    ],
    [
      "x+2",
      "x+5",
      "A promise represents a future outcome. Even for an already fulfilled promise, then schedules a later callback. Returning a value fulfills the next promise with that value. A thrown exception instead rejects it.",
      "3|Resolve the first promise.",
      "3 + 2~5|The first callback transforms the value.",
      "5~8|The next callback prints the transformed result.",
    ],
    [
      "resolve(3)",
      "resolve(7)",
      "An async function returns a promise. await suspends just that function. Promise.all collects results in input order, even if completion order differs. If one member rejects, handle the rejection instead of using a partial result.",
      "2 3~7|Build the input pair.",
      "2 3~7|Await both values before resuming.",
      "5~9|Return the sum and print it in then.",
    ],
  ],
};
function row(lang, i) {
  return i < 6 ? basics[i] : advanced[lang][i - 6];
}
function costs(lang, i) {
  if (i === 0)
    return "Writing m characters takes O(m) time and O(1) extra working space, excluding the output buffer.";
  if (i === 3)
    return "For n iterations, time is O(n) and the running total uses O(1) extra space.";
  if (i === 5 || (lang === "Java" && i === 9))
    return "Creating a sequence of n entries takes O(n) time and storage. Reading one indexed element takes O(1) time and extra space.";
  if (lang === "JavaScript" && i === 10)
    return "Collecting n results takes O(n) bookkeeping and space. Waiting time depends on the tasks.";
  if (lang === "Java" && i === 10)
    return "There is one increment and one extra thread. Actual wait time depends on scheduling.";
  return "For the fixed-size values in this example, the work and extra storage are both O(1).";
}
export function LanguageTheory({ lang, i }) {
  return (
    <>
      <p>{row(lang, i)[2]}</p>
      <h3>Time and space</h3>
      <p>{costs(lang, i)}</p>
    </>
  );
}
export function LanguageWalk({ lang, i, code }) {
  const [alternate, change] = useState(false);
  const [a, b, description, ...states] = row(lang, i);
  const steps = states.map((s) =>
    s.replace(/([^ |~:]+)~([^ |~]+)/g, (_, x, y) => (alternate ? y : x)),
  );
  return (
    <div className="readingText">
      <div className="wrap examplePicker">
        <button aria-pressed={!alternate} onClick={() => change(false)}>
          Original
        </button>
        <button aria-pressed={alternate} onClick={() => change(true)}>
          Change one detail
        </button>
      </div>
      {alternate && (
        <p>
          Replace <code>{a}</code> with <code>{b}</code>. Predict the result
          first.
        </p>
      )}
      <CodePanel lang={lang}>{alternate ? code.replace(a, b) : code}</CodePanel>
      <p>{description}</p>
      <DryRun key={String(alternate)} steps={steps} />
      <p>{costs(lang, i)}</p>
    </div>
  );
}
