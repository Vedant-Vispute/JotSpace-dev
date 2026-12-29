import { LanguageTheory, LanguageWalk } from "./LanguageWalk";
import { challenges } from "./Challenges";
import { cppMastery } from "./Patterns";
import React, { useState, useEffect } from "react";
import { languages, lesson } from "./languages";
import { Lecture } from "./Lecture";
import { CodePanel } from "./CodePanel";
import { Check, ArrowRight } from "lucide-react";
const names = [
  "First program",
  "Variables & types",
  "Decisions",
  "Loops",
  "Functions",
  "Arrays & lists",
];
const levels = ["Beginner", "Intermediate", "Advanced", "Expert"];
const end = [4, 7, 9, 11];
const info = [
  "A program runs instructions in order. Send a short message to standard output. A quoted value is text, while an unquoted number can take part in arithmetic.",
  "Give a value a name. Read the right side before replacing the old value on the left. Test a single change before combining multiple operations.",
  "A condition chooses one branch. The boundary matters. Try values below, equal to and above the threshold before trusting a comparison.",
  "A loop repeats a block while its condition holds. Identify the starting state, stopping condition and update. A running total starts at zero.",
  "Parameters receive inputs. A return value lets another expression use the result. Keep calculation separate from printing so the function is easy to test.",
  "The first element is at index zero. For a sequence of length n, the last element is at n−1. Decide what an empty sequence should do before indexing it.",
];
const common = [
  [
    "Hello",
    "What gets printed without the quotation marks?",
    "Why are quotes necessary?",
    "They distinguish literal text from a variable name.",
  ],
  [
    "7",
    "What is the final value of x?",
    "What happens if the increment runs twice?",
    "The original value is 4. Adding 3 twice gives 10.",
  ],
  [
    "yes",
    "Which branch runs for 5?",
    "What would changing >= to > print?",
    "At equality the strict comparison fails, so the other branch prints no.",
  ],
  [
    "6",
    "What sum is printed?",
    "How would you include 4?",
    "Increase the exclusive upper bound to 5. The sum becomes 10.",
  ],
  [
    "12",
    "What does triple(4) return?",
    "What does triple(triple(2)) return?",
    "The inner call returns 6, which the outer call multiplies by 3.",
  ],
  [
    "9",
    "Which value is at index 1?",
    "How do you access the last item?",
    "Use the length minus one as the index. Python also accepts -1.",
  ],
];
const basics = {
  "C++": [
    'cout << "Hello";',
    "int x = 4; x += 3; cout << x;",
    'int x = 5;\ncout << (x >= 5 ? "yes" : "no");',
    "int sum = 0;\nfor(int i = 1; i < 4; ++i) sum += i;\ncout << sum;",
    "int triple(int x) { return x * 3; }",
    "int a[] = {4,9,2}; cout << a[1];",
  ],
  Java: [
    'System.out.println("Hello");',
    "int x = 4; x += 3; System.out.println(x);",
    'int x = 5;\nSystem.out.println(x >= 5 ? "yes" : "no");',
    "int sum = 0;\nfor(int i=1; i<4; ++i) sum += i;\nSystem.out.println(sum);",
    "static int triple(int x) { return x * 3; }",
    "int[] a = {4,9,2}; System.out.println(a[1]);",
  ],
  Python: [
    'print("Hello")',
    "x = 4\nx += 3\nprint(x)",
    'x = 5\nprint("yes" if x >= 5 else "no")',
    "total = 0\nfor i in range(1,4):\n    total += i\nprint(total)",
    "def triple(x):\n    return x * 3\nprint(triple(4))",
    "a = [4,9,2]\nprint(a[1])",
  ],
  JavaScript: [
    'console.log("Hello");',
    "let x = 4; x += 3; console.log(x);",
    'const x = 5;\nconsole.log(x >= 5 ? "yes" : "no");',
    "let sum = 0;\nfor(let i=1; i<4; i++) sum += i;\nconsole.log(sum);",
    "function triple(x) { return x * 3; }\nconsole.log(triple(4));",
    "const a = [4,9,2]; console.log(a[1]);",
  ],
};
const advanced = {
  "C++": [
    [
      "References",
      "A reference aliases an existing object. A change through either name is visible through both. Use const references for read-only access without copying.",
      "int x=3; int& y=x; y+=2; cout<<x;",
      "5",
      "What does x become?",
      "What if y is a copy?",
      "Removing & creates a separate int. x remains 3.",
    ],
    [
      "Pointers & lifetime",
      "A pointer stores an address. Dereference only a live object. Losing the lifetime guarantee leaves a dangling pointer even if the address looks unchanged.",
      "int x=6; int* p=&x; *p+=1; cout<<x;",
      "7",
      "What value is stored in x?",
      "Can you return a pointer to a local int?",
      "That object dies when the function returns. Return the value instead.",
    ],
    [
      "Classes",
      "A class joins state and behaviour. Keep data private and expose operations that preserve a valid state. A struct defaults to public access.",
      "struct Counter { int n=2; void inc(){ ++n; } };\nCounter c; c.inc(); cout<<c.n;",
      "3",
      "What is the new count?",
      "What if inc is called twice?",
      "The object stores its state between calls. The second call leaves 4.",
    ],
    [
      "Virtual dispatch",
      "A virtual method called through a base reference selects the implementation of the actual object. Passing by value instead may slice away the derived part.",
      "struct A { virtual int f(){return 1;} };\nstruct B:A { int f() override{return 2;} };\nB b; A& a=b; cout<<a.f();",
      "2",
      "Which number is printed?",
      "What happens with A a=b instead?",
      "The copy has type A. Its virtual call returns 1.",
    ],
    [
      "Templates",
      "Template argument deduction builds a concrete function for the supplied type. Every operation in the body must work for that type. Consider overflow and ambiguous mixed types.",
      "template<class T> T twice(T x){ return x+x; }\n// In main\ncout<<twice(8);",
      "16",
      "What value is produced?",
      'What happens with std::string("ab")?',
      "The string overload concatenates and returns abab.",
    ],
  ],
  Java: [
    [
      "Objects",
      "A variable holding an object stores a reference. Assigning it to a second variable keeps the same object. Mutations are shared.",
      "class Box { int x=4; }\nBox a=new Box(); Box b=a; b.x++;\nSystem.out.println(a.x);",
      "5",
      "What is a.x?",
      "What if b is a new Box?",
      "The boxes are separate. a.x stays 4.",
    ],
    [
      "Inheritance",
      "Overridden instance methods dispatch on the actual object. Declared types control which methods you can call at compile time.",
      "class A { int f(){return 2;} }\nclass B extends A { int f(){return 3;} }\nA a=new B(); System.out.println(a.f());",
      "3",
      "What number does f return?",
      "Can A call a method declared only in B?",
      "An A reference does not expose B-only methods without a checked downcast.",
    ],
    [
      "Exceptions",
      "Catch a specific exception near a recovery point. When an exception escapes a statement, later statements in the same try block are skipped.",
      'try { Integer.parseInt("x"); }\ncatch(NumberFormatException e){ System.out.print(7); }',
      "7",
      "What does the catch block print?",
      "What happens if x is replaced by 8?",
      "The parse succeeds and nothing is printed.",
    ],
    [
      "Generics",
      "A type argument constrains what a container can hold. Generic types are invariant. Use extends to read from producers and super to write to consumers.",
      "java.util.List<Integer> a = java.util.List.of(3,7);\nSystem.out.println(a.get(1));",
      "7",
      "What value is returned?",
      "Can you append to List.of?",
      "Its list is unmodifiable. Copy into an ArrayList before appending.",
    ],
    [
      "Threads & visibility",
      "start launches work on another thread. join waits for completion and establishes visibility of its writes. Concurrent increments still need coordination.",
      "// main declares throws InterruptedException\nint[] x={2}; Thread t=new Thread(()->x[0]++);\nt.start(); t.join(); System.out.println(x[0]);",
      "3",
      "What is visible after join?",
      "What if join is removed?",
      "The print may observe 2 or 3. Scheduling alone provides no ordering guarantee.",
    ],
  ],
  Python: [
    [
      "Default arguments",
      "A default is evaluated when the function is defined. Immutable values are convenient. Mutable defaults can accidentally share state across calls.",
      "def scale(x, factor=3):\n    return x*factor\nprint(scale(2))",
      "6",
      "What does scale(2) return?",
      "How do you avoid a shared list default?",
      "Use None as the default and create a list inside the function.",
    ],
    [
      "Classes",
      "self refers to the receiving instance. Each instance can keep its own attributes while sharing method definitions.",
      "class Box:\n    def __init__(self,x):\n        self.x=x\nprint(Box(4).x)",
      "4",
      "What does the instance store?",
      "Does another Box(8) affect it?",
      "No. Each constructor writes to its own instance.",
    ],
    [
      "Inheritance",
      "A subclass can extend an inherited implementation with super. The lookup follows the method resolution order.",
      "class A:\n    def f(self): return 4\nclass B(A):\n    def f(self): return super().f()+1\nprint(B().f())",
      "5",
      "What does B().f() return?",
      "What if B does not override f?",
      "The method resolves to A.f and returns 4.",
    ],
    [
      "Exception handling",
      "Handle only errors you expect. else runs on success and finally handles cleanup on either path.",
      'try:\n    int("x")\nexcept ValueError:\n    print(2)',
      "2",
      "What is printed?",
      "Would int(None) use this handler?",
      "It raises TypeError. The ValueError handler does not match.",
    ],
    [
      "Decorators",
      "A decorator receives a function and returns a replacement. A wrapper can add checks or instrumentation. Preserve metadata with functools.wraps.",
      "def twice(f):\n    def run(): return 2*f()\n    return run\n@twice\ndef value(): return 5\nprint(value())",
      "10",
      "What does the decorated call return?",
      "What if the decorator is applied twice?",
      "Two nested wrappers multiply by four. The result is 20.",
    ],
  ],
  JavaScript: [
    [
      "Objects",
      "An object associates keys and values. Two variables can refer to the same object. const prevents rebinding, not property updates.",
      "const a={n:3}; const b=a; b.n++;\nconsole.log(a.n);",
      "4",
      "What is a.n?",
      "Does spreading the object copy nested objects?",
      "Spread makes a shallow copy. Nested references remain shared.",
    ],
    [
      "Classes",
      "A constructor sets up a new instance. A method uses this to access its receiver. Detached methods can lose the receiver.",
      "class Box { constructor(x){this.x=x} }\nconsole.log(new Box(5).x);",
      "5",
      "What does x hold?",
      "What does new create?",
      "It creates an instance linked to the prototype and invokes the constructor.",
    ],
    [
      "Closures",
      "An inner function retains access to its lexical bindings after the outer call ends. Separate invocations can keep independent state.",
      "function counter(){let n=0; return ()=>++n}\nconst f=counter(); f(); console.log(f());",
      "2",
      "What does the second call return?",
      "What does a fresh counter()() return?",
      "A new lexical environment starts at zero. The first call returns 1.",
    ],
    [
      "Promises",
      "A then callback runs in a later microtask. Returning a value resolves the next promise with that value. Throwing rejects it.",
      "Promise.resolve(3).then(x=>x+2).then(console.log);",
      "5",
      "What number is logged?",
      "Does a synchronous log after this line run first?",
      "Yes. Promise jobs wait for the current synchronous code to finish.",
    ],
    [
      "Async control flow",
      "await pauses this async function, allowing other work to continue. Launch independent operations together and await the group. Handle rejection explicitly.",
      "async function f(){\n  const a=await Promise.all([2,Promise.resolve(3)]);\n  return a[0]+a[1];\n}\nf().then(console.log);",
      "5",
      "What number is logged?",
      "Does completion order change the resulting array?",
      "Promise.all preserves input order. A rejection rejects the group.",
    ],
  ],
};
export function unit(lang, i) {
  if (i >= 6) {
    const row = [...advanced[lang][i - 6]];
    if (lang === "C++") {
      const [defs, body] = i === 10 ? row[2].split("// In main") : ["", row[2]];
      row[2] =
        "#include <iostream>\nusing namespace std;\n" +
        defs +
        "int main(){\n" +
        body +
        "\n}";
    }
    if (lang === "Java")
      row[2] =
        "class Main {\n public static void main(String[] args) throws InterruptedException {\n" +
        row[2] +
        "\n }\n}";
    return row;
  }
  let text = basics[lang][i];
  if (lang === "C++")
    text =
      "#include <iostream>\nusing namespace std;\n" +
      (i === 4 ? text + "\n" : "") +
      "int main(){\n  " +
      (i === 4 ? "cout << triple(4);" : text) +
      "\n}";
  if (lang === "Java")
    text =
      "class Main {\n" +
      (i === 4 ? text + "\n" : "") +
      "public static void main(String[] args){\n  " +
      (i === 4 ? "System.out.println(triple(4));" : text) +
      "\n}}";
  return [names[i], info[i], text, ...common[i]];
}
const harder = [
  [
    "Print two lines without extra spaces.",
    "Check exact newlines, punctuation and the empty string.",
  ],
  [
    "Swap two integer values and preserve both originals.",
    "Test equal and negative inputs. A temporary variable avoids arithmetic overflow.",
  ],
  [
    "Classify scores into three bands with cutoffs 40 and 75.",
    "Test 39, 40, 74, 75. Check the highest threshold first.",
  ],
  [
    "Compute the sum of multiples of 3 below n without a loop.",
    "For n > 0 let k = floor((n−1)/3). The result is 3k(k+1)/2. Handle n ≤ 0.",
  ],
  [
    "Compose triple with itself and design a test that exposes overflow or loss of precision.",
    "Compare with exact 9x. Check the largest exact integer in the chosen representation.",
  ],
  [
    "Return the second largest distinct value in one pass.",
    "Keep two distinct maxima. Test duplicates, negative numbers and all-equal inputs.",
  ],
];
export function Foundations({ c, s, api, initial = null, tick = null }) {
  const [lang, L] = useState(initial?.lang || c.lang),
    [stop, B] = useState(
      Math.max(
        +localStorage.getItem("stop" + (initial?.lang || c.lang)) || 2,
        initial ? end.findIndex((x) => x > (initial.i ?? 0)) + 1 : 1,
      ),
    ),
    [i, I] = useState(initial?.i ?? 0),
    [tab, T] = useState(initial?.tab || (initial ? "Practice" : "Lecture")),
    [diff, D] = useState(initial?.diff || "Easy"),
    [answer, A] = useState(""),
    [result, R] = useState(""),
    [stlIdx, setStlIdx] = useState(0),
    [stlDiff, setStlDiff] = useState("Easy"),
    [stlAns, setStlAns] = useState(""),
    [stlRes, setStlRes] = useState("");
  useEffect(() => {
    if (!initial) return;
    L(initial.lang);
    B((prev) =>
      Math.max(
        +localStorage.getItem("stop" + initial.lang) || prev || 2,
        end.findIndex((x) => x > (initial.i ?? 0)) + 1,
      ),
    );
    if (initial.i != null) I(initial.i);
    if (initial.diff) D(initial.diff);
    T(initial.tab || "Practice");
    A("");
    R("");
  }, [initial]);
  const todayLangTask = s.days
    .at(-1)
    ?.items.find(
      (x) =>
        x.id === (tab === "CP & STL" ? "lang-stl" : "lang-" + i) &&
        lang === c.lang,
    );
  const [title, why, code, out, question, extra, solution] = unit(lang, i);
  const id = "language-" + languages.indexOf(lang) + "-" + i,
    done = s.notes[id] === "complete";
  const change = (n) => {
    requestAnimationFrame(() =>
      document
        .querySelector(".foundation .lessonCore")
        ?.scrollIntoView({ block: "start" }),
    );
    I(n);
    T("Lecture");
    A("");
    R("");
  };
  const hard = harder[i] || challenges[lang][i - 6];
  const q = diff === "Easy" ? question : diff === "Medium" ? extra : hard[0];
  const review = diff === "Easy" ? out : diff === "Medium" ? solution : hard[1];
  const idx = "drill-" + id + "-" + diff;
  const due = Array.from({ length: end[stop - 1] }, (_, j) => j).filter(
    (j) => s.notes["retry-language-" + languages.indexOf(lang) + "-" + j],
  );
  const retry = "retry-" + id;
  function drill(n, d) {
    change(n);
    D(d);
    T("Practice");
  }
  return (
    <div className="desk studyDesk foundation">
      <section className="pathPanel">
        <label>
          Programming language
          <select
            value={lang}
            onChange={(e) => {
              L(e.target.value);
              B(+localStorage.getItem("stop" + e.target.value) || 2);
              change(0);
            }}
          >
            {languages.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <label>
          Study through
          <select
            value={stop}
            onChange={(e) => {
              B(+e.target.value);
              localStorage.setItem("stop" + lang, e.target.value);
              change(Math.min(i, end[+e.target.value - 1] - 1));
            }}
          >
            {levels.map((x, j) => (
              <option key={x} value={j + 1}>
                {x}
              </option>
            ))}
          </select>
        </label>
        {Array.from({ length: end[stop - 1] }, (_, j) => (
          <React.Fragment key={j}>
            {[0, 4, 7, 9].includes(j) && (
              <h3>{levels[[0, 4, 7, 9].indexOf(j)]}</h3>
            )}
            <button
              className="pathBtn"
              aria-pressed={i === j}
              onClick={() => change(j)}
            >
              <span>
                {s.notes["language-" + languages.indexOf(lang) + "-" + j] ===
                "complete" ? (
                  <Check />
                ) : (
                  j + 1
                )}
              </span>
              {unit(lang, j)[0]}
            </button>
          </React.Fragment>
        ))}
      </section>
      <section className="lessonCore">
        <div className="lessonBand">
          <small>
            {lang}　/　{levels[end.findIndex((x) => x > i)]}
          </small>
          <h2>{title}</h2>
        </div>
        <div className="lessonTabs">
          {[
            "Lecture",
            "Theory",
            "Examples",
            "Practice",
            ...(lang === "C++" ? ["CP & STL"] : []),
          ].map((x) => (
            <button key={x} aria-pressed={x === tab} onClick={() => T(x)}>
              {x}
            </button>
          ))}
        </div>
        {tab === "CP & STL" ? (
          <div className="patternsList">
            <Lecture
              i={10}
              c={c}
              subject="C++"
              chaptersOverride={lesson(0, c, "C++").stlChapters}
            />
            <p>
              Master C++17 STL idioms and competitive programming pitfalls, then
              complete the Easy, Medium, and Hard drills for each module.
            </p>
            <div className="wrap">
              {cppMastery.map((m, idx) => (
                <button
                  key={m.title}
                  aria-pressed={stlIdx === idx}
                  onClick={() => {
                    setStlIdx(idx);
                    setStlAns("");
                    setStlRes("");
                  }}
                >
                  {idx + 1}. {m.title.split(" (")[0]}
                  {s.notes["stl-" + idx + "-Hard"] ? " ✓" : ""}
                </button>
              ))}
            </div>
            {(() => {
              const m = cppMastery[stlIdx];
              const q =
                stlDiff === "Easy"
                  ? m.easyQ
                  : stlDiff === "Medium"
                    ? m.medQ
                    : m.hardQ;
              const sol =
                stlDiff === "Easy"
                  ? m.out
                  : stlDiff === "Medium"
                    ? m.medA
                    : m.hardA;
              const noteKey = "stl-" + stlIdx + "-" + stlDiff;
              return (
                <div className="callout">
                  <h3>{m.title}</h3>
                  <p>{m.summary}</p>
                  <CodePanel lang="C++">{m.code}</CodePanel>
                  <p>
                    <b>Watch out:</b> {m.pitfall}
                  </p>
                  <div className="wrap">
                    {["Easy", "Medium", "Hard"].map((d) => (
                      <button
                        key={d}
                        aria-pressed={stlDiff === d}
                        onClick={() => {
                          setStlDiff(d);
                          setStlAns("");
                          setStlRes("");
                        }}
                      >
                        {d} drill{" "}
                        {s.notes["stl-" + stlIdx + "-" + d] ? "✓" : ""}
                      </button>
                    ))}
                  </div>
                  <h4>{q}</h4>
                  <label>
                    Your STL answer
                    <textarea
                      maxLength={8000}
                      rows={stlDiff === "Hard" ? 5 : 3}
                      value={stlAns}
                      onChange={(e) => {
                        setStlAns(e.target.value);
                        setStlRes("");
                      }}
                    />
                  </label>
                  <div className="wrap">
                    <button
                      disabled={!stlAns.trim()}
                      onClick={() =>
                        setStlRes(
                          stlDiff === "Easy"
                            ? stlAns.trim() === m.out
                              ? "Correct"
                              : "Try again"
                            : "Compare with reference",
                        )
                      }
                    >
                      {stlDiff === "Easy" ? "Check output" : "Show reference"}
                    </button>
                    {stlRes && stlRes !== "Try again" && (
                      <button
                        onClick={() =>
                          api("note", {
                            id: noteKey,
                            value: stlAns.slice(0, 8000),
                          })
                        }
                      >
                        Save STL drill
                      </button>
                    )}
                  </div>
                  {stlRes && (
                    <p>
                      <b>{stlRes}</b>
                      {stlDiff !== "Easy" ? " · " + sol : ""}
                    </p>
                  )}
                </div>
              );
            })()}
          </div>
        ) : tab === "Lecture" ? (
          <Lecture i={i} c={c} subject={lang} />
        ) : tab === "Theory" ? (
          <>
            <h3>How it works</h3>
            <p>{why}</p>
            <LanguageTheory i={i} lang={lang} />
            <h3>Think it through</h3>
            <p>{extra}</p>
            <details>
              <summary>Show explanation</summary>
              {solution}
            </details>
          </>
        ) : tab === "Examples" ? (
          <>
            <p>{why}</p>
            <LanguageWalk key={lang + i} lang={lang} i={i} code={code} />
          </>
        ) : (
          <>
            <div className="wrap">
              {["Easy", "Medium", "Hard"].map((d) => (
                <button
                  key={d}
                  aria-pressed={d === diff}
                  onClick={() => {
                    D(d);
                    A("");
                    R("");
                  }}
                >
                  {d}
                </button>
              ))}
            </div>
            <h3>{q}</h3>
            <CodePanel lang={lang}>{code}</CodePanel>
            <label>
              Your answer
              <textarea
                maxLength={8000}
                rows={diff === "Hard" ? 7 : 3}
                value={answer}
                onChange={(e) => {
                  A(e.target.value);
                  R("");
                }}
              />
            </label>
            <button
              disabled={!answer.trim()}
              onClick={() =>
                R(
                  diff === "Easy"
                    ? answer.trim() === out
                      ? "Correct"
                      : "Try again"
                    : "Compare your work",
                )
              }
            >
              {diff === "Easy" ? "Check answer" : "Show solution notes"}
            </button>
            {result && (
              <div className="callout">
                <b>{result}</b>
                {diff !== "Easy" && <p>{review}</p>}
                {result !== "Try again" && (
                  <button
                    onClick={() =>
                      api("note", { id: idx, value: answer.slice(0, 8000) })
                    }
                  >
                    Save attempt
                  </button>
                )}
              </div>
            )}
            <div className="wrap">
              <button
                onClick={() =>
                  api("note", { id: retry, value: s.notes[retry] ? "" : diff })
                }
              >
                {s.notes[retry] ? "Remove from revision" : "Save for revision"}
              </button>
              <button onClick={() => drill((i + 1) % end[stop - 1], diff)}>
                Next {diff.toLowerCase()} drill
              </button>
            </div>
            {s.notes[idx] && (
              <details>
                <summary>Last saved attempt</summary>
                <p style={{ whiteSpace: "pre-wrap" }}>{s.notes[idx]}</p>
              </details>
            )}
          </>
        )}
        <div className="wrap">
          <button
            onClick={() => api("note", { id, value: done ? "" : "complete" })}
          >
            {done ? "Completed ✓" : "Mark complete"}
          </button>
          {i + 1 < end[stop - 1] ? (
            <button className="primary" onClick={() => change(i + 1)}>
              Next lesson <ArrowRight />
            </button>
          ) : (
            <b>End of your selected level</b>
          )}
        </div>
      </section>
      <div className="rail">
        {todayLangTask && tick && (
          <section className="lessonDone">
            <div className="wrap">
              <b className="grow">
                Today’s language lesson · {todayLangTask.min} min
              </b>
              <button
                onClick={() =>
                  tick(todayLangTask, { done: !todayLangTask.done })
                }
              >
                {todayLangTask.done ? (
                  <>
                    <Check />
                    Completed
                  </>
                ) : (
                  "Mark complete"
                )}
              </button>
            </div>
          </section>
        )}
        <section>
          <h2>Language practice</h2>
          <p>
            Predict a result, explain a change or write a solution. Easy answers
            are checked locally. Longer answers use self-review.
          </p>
          {["Easy", "Medium", "Hard"].map((d) => (
            <button
              className="pathBtn"
              key={d}
              onClick={() => {
                drill(i, d);
              }}
            >
              {d} ·{" "}
              {
                ["Predict output", "Explain behaviour", "Write code"][
                  ["Easy", "Medium", "Hard"].indexOf(d)
                ]
              }
              {s.notes["drill-" + id + "-" + d] && <Check />}
            </button>
          ))}
        </section>
        <section>
          <h3>Language revision</h3>
          {due.length ? (
            due.map((n) => (
              <button
                key={n}
                className="pathBtn"
                onClick={() =>
                  drill(
                    n,
                    s.notes[
                      "retry-language-" + languages.indexOf(lang) + "-" + n
                    ],
                  )
                }
              >
                {unit(lang, n)[0]} ·{" "}
                {s.notes["retry-language-" + languages.indexOf(lang) + "-" + n]}
              </button>
            ))
          ) : (
            <p>Save a drill here to repeat it later.</p>
          )}
        </section>
        <section>
          <h3>Your path</h3>
          <p>
            {
              Object.keys(s.notes).filter(
                (k) =>
                  k.startsWith("language-" + languages.indexOf(lang) + "-") &&
                  +k.split("-").at(-1) < end[stop - 1],
              ).length
            }{" "}
            / {end[stop - 1]} lessons completed
          </p>
          <p>
            Stop at {levels[stop - 1].toLowerCase()} or extend your path at any
            time.
          </p>
        </section>
      </div>
    </div>
  );
}
