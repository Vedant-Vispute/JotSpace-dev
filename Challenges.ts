export const challenges = {
  "C++": [
    [
      "Write swapEnds(int& a, int& b). Prove it also works when both parameters refer to the same variable.",
      "Save a in a local int before either write. Assign a=b and b=temp. Test (2,7) and swapEnds(x,x). Avoid XOR swap because aliased inputs would be zeroed.",
    ],
    [
      "Implement int* findFirst(int* data, size_t n, int target) without allocating. Return nullptr for no match.",
      "Walk indices below n and return data+i at the first match. For n=0 return nullptr without touching data. Callers must keep the original buffer alive.",
    ],
    [
      "Build a bounded counter that cannot leave [0, limit], even after repeated increment and decrement.",
      "Reject a negative limit in the constructor. Keep the value private and check bounds before changing it. Test limit=0, extra decrements and repeated increments.",
    ],
    [
      "Implement a Shape interface and two derived shapes. Sum their areas through base pointers without slicing.",
      "Use a pure virtual const area method and virtual destructor. Store unique_ptr<Shape> in a vector and call area through each pointer. Compare a 2×3 rectangle and a 2×2 square against a total of 10.",
    ],
    [
      "Write a generic maximum over a pair with a caller-supplied comparison. Preserve the first on ties.",
      "A by-value template can return less(a,b) ? b : a. Test numbers and strings ordered by length. Returning by value prevents a reference to a destroyed temporary.",
    ],
  ],
  Java: [
    [
      "Copy a mutable Box containing an int array. Changing the copy must leave the original unchanged.",
      "Create a new Box and clone its array. Test identity and change element zero in one box. Copying just the reference shares the original array.",
    ],
    [
      "Create a base Ticket class with two price policies. Calculate totals without type tests.",
      "Override price in each subclass. Iterate a List<Ticket> and use ticket.price(). Test both through the base type. Keep currency as integer cents.",
    ],
    [
      "Sum valid integers from an array of strings and count rejected values without stopping at the first failure.",
      "Put parseInt inside the loop and catch NumberFormatException per element. Use a long total. For 4, bad, 6 expect a sum of 10 and one rejection.",
    ],
    [
      "Write a generic method to copy from a list of a subtype into a list of a supertype.",
      "Use <T> void copy(List<? extends T> src,List<? super T> dst). Iterate and add each element. Test Integer into Number with distinct lists.",
    ],
    [
      "Run two threads that each increment the same counter 1,000 times. Ensure the final value is always 2,000.",
      "Use AtomicInteger.incrementAndGet or synchronize each update. Start both workers before joining both. Joining alone does not make a read-modify-write atomic.",
    ],
  ],
  Python: [
    [
      "Build a function that appends to a supplied list or creates a new list if omitted. Preserve an explicitly supplied empty list.",
      "Use items=None and test items is None. Append and return items. Two calls without a list should return different objects. Avoid items or [] when identity matters.",
    ],
    [
      "Create two independent account instances with deposit and withdrawal. Reject invalid operations without mutating balances.",
      "Initialise self.balance in __init__. Validate positive amounts first and reject overdrafts. Test a failed withdrawal and compare both balances.",
    ],
    [
      "Extend an account class to charge a fee only when a withdrawal succeeds.",
      "Override withdraw and validate the requested amount. Use super().withdraw(amount + fee) once. On failure the balance must be unchanged.",
    ],
    [
      "Implement a loader that reports each invalid integer with its line number while allowing file errors to propagate.",
      "Open with a context manager and enumerate lines starting at 1. Catch ValueError narrowly around int conversion. Keep errors and successful numbers in separate lists.",
    ],
    [
      "Build a decorator that counts successful calls while preserving arguments and function metadata.",
      "Use functools.wraps and a wrapper accepting *args and **kwargs. Increment wrapper.calls after the original returns. Verify failed calls do not increase the count.",
    ],
  ],
  JavaScript: [
    [
      "Update a nested profile name without mutating the original object or copying unrelated branches.",
      "Return {...state, profile:{...state.profile,name}}. Verify that the profile identity changes, the old name stays intact and an unrelated array keeps its identity.",
    ],
    [
      "Design a counter class whose increment function still works as a detached callback.",
      "Bind the method in the constructor or declare it as an arrow field. Instantiate two counters, extract one callback and verify only the first changes.",
    ],
    [
      "Implement once(fn) that caches the first successful result even if it is undefined.",
      "Use separate done and result bindings in the closure. Call fn.apply(this,args) before setting done. A thrown error should allow a retry.",
    ],
    [
      "Implement a promise chain that doubles a value and recovers from a rejection with a default of zero.",
      "Return the chain and place catch after then. A resolved 4 yields 8 and an upstream rejection yields 0. Do not swallow errors before the multiplication unintentionally.",
    ],
    [
      "Run two independent asynchronous jobs and report both results even if one rejects.",
      "Start both jobs and await Promise.allSettled. Inspect each status before reading value or reason. Test a slower first job and a rejected second job. Output order should match input order.",
    ],
  ],
};
