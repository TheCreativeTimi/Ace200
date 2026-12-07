/* Past exam questions (LASUSTECH 2023/24 and 2024/25) with model answers written for Ace200. */
window.ACE_PAST=[
{
"id": "csc1",
"course": "CSC203",
"paper": "2023/24",
"n": "Q1a",
"marks": 4,
"topic": "csc-logic",
"q": "Explain the following: (i) Propositional Logic (ii) Logically Valid (iii) Logical Relationship (iv) Truth Tables (v) Logical properties.",
"a": "<p><b>Propositional logic:</b> the branch of logic that studies propositions (statements that are true or false) and how connectives (¬, ∧, ∨, →, ↔) combine them.</p>\n<p><b>Logically valid:</b> an argument is valid if, whenever all its premises are true, the conclusion must also be true. There is no case with true premises and a false conclusion.</p>\n<p><b>Logical relationship:</b> how two statements relate by truth value, for example equivalence (same truth table), implication (p entails q), contradiction (never both true) and independence.</p>\n<p><b>Truth table:</b> a table listing every combination of truth values of the variables (2<sup>n</sup> rows for n variables) and the resulting value of the compound statement.</p>\n<p><b>Logical properties:</b> tautology (always true), contradiction (always false), contingency (sometimes true, sometimes false), plus the laws: commutative, associative, distributive, De Morgan, identity, idempotent and double negation.</p>"
},
{
"id": "csc2",
"course": "CSC203",
"paper": "2023/24",
"n": "Q1b",
"marks": 11,
"topic": "csc-code",
"q": "Given the first term (a) and common difference (d) and an integer N of an arithmetic progression, write a program (Python, Java or any language) to implement the Nth term using T<sub>N</sub> = a<sub>1</sub> + (N−1)·d.",
"a": "<p>Formula: T<sub>N</sub> = a + (N − 1)d.</p><p><b>Python</b></p><pre>def nth_term(a, d, n):\n    return a + (n - 1) * d\n\na = float(input(\"First term a: \"))\nd = float(input(\"Common difference d: \"))\nn = int(input(\"N: \"))\nprint(\"T\", n, \"=\", nth_term(a, d, n))</pre>\n<p><b>Java</b></p><pre>import java.util.Scanner;\npublic class AP {\n    static double nthTerm(double a, double d, int n) {\n        return a + (n - 1) * d;\n    }\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        double a = in.nextDouble(), d = in.nextDouble();\n        int n = in.nextInt();\n        System.out.println(\"T\" + n + \" = \" + nthTerm(a, d, n));\n    }\n}</pre><p>Check: a = 3, d = 4, N = 10 gives 39.</p>"
},
{
"id": "csc3",
"course": "CSC203",
"paper": "2023/24",
"n": "Q1c",
"marks": 9,
"topic": "csc-seq",
"q": "Find the first six terms (n ≥ 0) of: (i) H(n) = n²(n+1)²/4 (ii) G(n) = 2ⁿ − 1 (iii) F(n) = (−1)ⁿ·2ⁿ − 3ⁿ.",
"a": "<p>Substitute n = 0, 1, 2, 3, 4, 5.</p>\n<p><b>(i) H(n) = n²(n+1)²/4:</b> 0, 1, 9, 36, 100, 225. (n = 2: 4×9/4 = 9. n = 3: 9×16/4 = 36.)</p>\n<p><b>(ii) G(n) = 2ⁿ − 1:</b> 0, 1, 3, 7, 15, 31.</p>\n<p><b>(iii) F(n) = (−1)ⁿ·2ⁿ − 3ⁿ:</b> n = 0: 1 − 1 = 0. n = 1: −2 − 3 = −5. n = 2: 4 − 9 = −5. n = 3: −8 − 27 = −35. n = 4: 16 − 81 = −65. n = 5: −32 − 243 = −275.<br>So 0, −5, −5, −35, −65, −275.</p>"
},
{
"id": "csc4",
"course": "CSC203",
"paper": "2023/24",
"n": "Q2a",
"marks": 6,
"topic": "csc-pred",
"q": "Define Predicate Logic and represent all its symbols.",
"a": "<p><b>Predicate logic</b> (first-order logic) extends propositional logic with <b>predicates</b> (statements about objects, like P(x): “x is even”), <b>variables</b> and <b>quantifiers</b>, so it can talk about “all” and “some” objects in a domain.</p>\n<p><b>Symbols:</b></p><ul><li>∀ : for all (universal quantifier)</li><li>∃ : there exists (existential quantifier)</li><li>¬ not, ∧ and, ∨ or, → implies, ↔ if and only if</li><li>Variables x, y, z; constants a, b, c; predicates P(x), Q(x, y); functions f(x)</li><li>= equality, and parentheses ( )</li></ul>"
},
{
"id": "csc5",
"course": "CSC203",
"paper": "2023/24",
"n": "Q2b",
"marks": 6,
"topic": "csc-sets",
"q": "Differentiate between a Set and a Function conceptually.",
"a": "<p>A <b>set</b> is an unordered collection of distinct objects (elements). It only says what is in the collection, e.g. A = {1, 2, 3}.</p>\n<p>A <b>function</b> f: A → B is a rule that assigns <b>exactly one</b> element of B to <b>every</b> element of A. It is a relationship between two sets (a set of ordered pairs where no input repeats with two different outputs).</p>\n<p>So a set stores elements, while a function maps inputs to outputs. Order does not matter in a set, but a function is built from ordered pairs (input, output).</p>"
},
{
"id": "csc6",
"course": "CSC203",
"paper": "2023/24",
"n": "Q2c",
"marks": 4,
"topic": "csc-seq",
"q": "Discuss Sequence.",
"a": "<p>A <b>sequence</b> is an ordered list of terms a<sub>1</sub>, a<sub>2</sub>, a<sub>3</sub>, … where each term has a position. Unlike a set, order matters and repeats are allowed. It is a function from the positive integers (or non-negative integers) to the terms.</p>\n<p>Types: <b>finite</b> (has a last term) and <b>infinite</b> (goes on forever). Common kinds: arithmetic (add d), geometric (multiply by r) and recursive sequences such as Fibonacci. A sequence can be defined by a formula (a<sub>n</sub> = 2n + 1) or by a recurrence.</p>"
},
{
"id": "csc7",
"course": "CSC203",
"paper": "2023/24",
"n": "Q2d",
"marks": 6,
"topic": "csc-code",
"q": "Formulate a sequence for the series 0, 4, 4, 8, 12, 20, 32, … up to N where N is 200.",
"a": "<p>Each term is the sum of the two before it: 4 + 4 = 8, 4 + 8 = 12, 8 + 12 = 20, 12 + 20 = 32.</p>\n<p><b>Recurrence:</b> a<sub>n</sub> = a<sub>n−1</sub> + a<sub>n−2</sub>, with a<sub>0</sub> = 0 and a<sub>1</sub> = 4.</p>\n<p>Continuing: 52, 84, 136, 220. Since 220 &gt; 200, the series up to 200 is:<br><b>0, 4, 4, 8, 12, 20, 32, 52, 84, 136.</b></p>\n<p>(It is 4 times the Fibonacci numbers: 4 × (0, 1, 1, 2, 3, 5, 8, 13, 21, 34).)</p>"
},
{
"id": "csc8",
"course": "CSC203",
"paper": "2023/24",
"n": "Q2e",
"marks": 8,
"topic": "csc-code",
"q": "Write a formal algorithm for the sequence above.",
"a": "<pre>Algorithm GenerateSeries(N)\n1. Start\n2. Set a = 0, b = 4\n3. Print a\n4. While b ≤ N do\n5.     Print b\n6.     Set next = a + b\n7.     Set a = b\n8.     Set b = next\n9. End While\n10. Stop</pre><p>With N = 200 this prints 0, 4, 4, 8, 12, 20, 32, 52, 84, 136.</p>\n<p>In Python: <code>a, b = 0, 4; print(a); while b &lt;= N: print(b); a, b = b, a + b</code></p>"
},
{
"id": "csc9",
"course": "CSC203",
"paper": "2023/24",
"n": "Q3a",
"marks": 20,
"topic": "csc-seq",
"q": "Describe the following: (i) Sequences and Subsequence (ii) Finite Sequence of Elements (iii) Infinite Sequence of Elements (iv) Arithmetic Progression.",
"a": "<p><b>Sequence:</b> an ordered list of terms, e.g. 2, 4, 6, 8, …<br><b>Subsequence:</b> a sequence formed by deleting some terms of a sequence without changing the order of the rest. From 2, 4, 6, 8, 10, one subsequence is 2, 6, 10.</p>\n<p><b>Finite sequence:</b> has a first and a last term, e.g. 1, 3, 5, 7, 9.</p>\n<p><b>Infinite sequence:</b> never ends, e.g. 1, 2, 4, 8, 16, …</p>\n<p><b>Arithmetic progression (AP):</b> a sequence where the difference between consecutive terms is a constant d. The nth term is a<sub>n</sub> = a<sub>1</sub> + (n − 1)d, and the sum of n terms is n(first + last)/2. Example: 3, 7, 11, 15, … has d = 4.</p>"
},
{
"id": "csc10",
"course": "CSC203",
"paper": "2023/24",
"n": "Q3b",
"marks": 10,
"topic": "csc-seq",
"q": "Consider the sequence S = Σ (k = 1 to 20) of (3k + 5). What is the value of this summation?",
"a": "<p>Split the sum: Σ(3k + 5) = 3Σk + Σ5.</p>\n<p>Σk from 1 to 20 = 20 × 21 / 2 = 210.<br>Σ5 over 20 terms = 5 × 20 = 100.</p>\n<p>S = 3 × 210 + 100 = 630 + 100 = <b>730</b>.</p>\n<p>Check with the AP formula: first term 8, last term 65, 20 terms: 20 × (8 + 65)/2 = 730.</p>"
},
{
"id": "csc11",
"course": "CSC203",
"paper": "2023/24",
"n": "Q4a(i)",
"marks": 10,
"topic": "csc-count",
"q": "The Pigeonhole sorting class below (loop with min and max elements, “for(int a=0; a&lt;n; (n-1) a++)”, missing braces and no sorting step) is meant to sort lists. Identify the errors and rewrite it.",
"a": "<p><b>Errors:</b></p><ul><li>The loop update <code>(n-1) a++</code> is invalid. It should be <code>a++</code>.</li><li>The two <code>if</code> statements are not inside the loop body (no braces), so they do not run per element.</li><li>Parentheses/braces are unbalanced; there is a stray closing brace.</li><li>The method never computes the range, never builds the “holes” array, never fills the holes and never writes the sorted values back, so it does not sort.</li></ul>\n<p><b>Corrected version:</b></p><pre>public static void pigeonhole_sorting(int my_arr[], int n) {\n    int min_element = my_arr[0];\n    int max_element = my_arr[0];\n    for (int a = 1; a &lt; n; a++) {\n        if (my_arr[a] &gt; max_element)\n            max_element = my_arr[a];\n        if (my_arr[a] &lt; min_element)\n            min_element = my_arr[a];\n    }\n    int my_range = max_element - min_element + 1;\n    int[] holes = new int[my_range];\n    for (int i = 0; i &lt; n; i++)\n        holes[my_arr[i] - min_element]++;\n    int index = 0;\n    for (int j = 0; j &lt; my_range; j++)\n        while (holes[j]-- &gt; 0)\n            my_arr[index++] = j + min_element;\n}</pre>"
},
{
"id": "csc12",
"course": "CSC203",
"paper": "2023/24",
"n": "Q4a(ii)",
"marks": 5,
"topic": "csc-count",
"q": "State the advantages and disadvantages of Pigeonhole sort.",
"a": "<p><b>Advantages:</b></p><ul><li>Very fast, O(n + range), when the range of values is small compared with n.</li><li>Simple to implement.</li><li>No comparisons between elements are needed.</li></ul>\n<p><b>Disadvantages:</b></p><ul><li>Works only for integers (or keys that map to integers).</li><li>Needs extra memory, O(range). It is wasteful if the range is large.</li><li>Poor when the range is much bigger than n.</li></ul>"
},
{
"id": "csc13",
"course": "CSC203",
"paper": "2023/24",
"n": "Q4a(iii)",
"marks": 5,
"topic": "csc-count",
"q": "List the step-by-step approach to Pigeonhole sorting.",
"a": "<ol><li>Find the minimum and maximum values in the array.</li><li>Compute the range = max − min + 1.</li><li>Create an array of “holes” of that size, all set to 0.</li><li>For each element x, put it in hole (x − min), by adding 1 to that hole’s count.</li><li>Go through the holes in order. For each hole with count &gt; 0, write its value (index + min) back to the array that many times.</li><li>The array is now sorted.</li></ol>"
},
{
"id": "csc14",
"course": "CSC203",
"paper": "2023/24",
"n": "Q5a–b",
"marks": 18,
"topic": "csc-proof",
"q": "Explain proof techniques, and discuss any four (4) methods of proof.",
"a": "<p>A <b>proof</b> is a logical argument that shows a statement is true in every case. <b>Proof techniques</b> are the standard methods for building such arguments.</p>\n<p><b>1. Direct proof:</b> to prove p → q, assume p and reason step by step to q. (If n is even, n = 2k, so n² = 2(2k²) is even.)</p>\n<p><b>2. Proof by contrapositive:</b> prove ¬q → ¬p instead, which is equivalent. (To show n² even ⇒ n even, show n odd ⇒ n² odd.)</p>\n<p><b>3. Proof by contradiction:</b> assume the statement is false and derive an impossibility, so it must be true. (√2 is irrational.)</p>\n<p><b>4. Mathematical induction:</b> prove the base case P(1), then prove P(k) ⇒ P(k+1). (1 + 2 + … + n = n(n+1)/2.)</p>\n<p>Others: proof by cases, and disproof by counterexample.</p>"
},
{
"id": "csc15",
"course": "CSC203",
"paper": "2023/24",
"n": "Q5c",
"marks": 12,
"topic": "csc-count",
"q": "Define the following: (i) Binomial Theorem (ii) Probability Theorem (iii) Polynomial Theorem.",
"a": "<p><b>(i) Binomial theorem:</b> for any non-negative integer n,<br>(x + y)<sup>n</sup> = Σ<sub>k=0..n</sub> C(n, k) x<sup>n−k</sup> y<sup>k</sup>, where C(n, k) = n! / (k!(n−k)!). Example: (x + y)³ = x³ + 3x²y + 3xy² + y³.</p>\n<p><b>(ii) Probability theorem:</b> for an event E in a sample space S, P(E) = (number of favourable outcomes) / (total outcomes), with 0 ≤ P(E) ≤ 1. Also P(not E) = 1 − P(E), and P(A ∪ B) = P(A) + P(B) − P(A ∩ B).</p>\n<p><b>(iii) Polynomial theorem:</b> the paper does not say which one. The usual ones are the <b>Remainder theorem</b> (dividing a polynomial f(x) by (x − a) leaves remainder f(a)), the <b>Factor theorem</b> ((x − a) is a factor exactly when f(a) = 0) and the <b>Fundamental Theorem of Algebra</b> (a polynomial of degree n has exactly n roots, counting multiplicity, in the complex numbers). If your lecturer used another name, follow the lecturer’s definition.</p>"
},
{
"id": "cos16",
"course": "COS201",
"paper": "2023/24",
"n": "Q1a–c",
"marks": 10,
"topic": "cos-fund",
"q": "(a) Define computer programming. (b) What is a functional program? (c) Differentiate between a functional program and a declarative program.",
"a": "<p><b>(a) Computer programming:</b> writing a set of instructions in a programming language that tells a computer how to perform a task.</p>\n<p><b>(b) Functional program:</b> a program built from functions that take inputs and return outputs, with little or no changing state. It composes functions and avoids side effects.</p>\n<p><b>(c) Difference:</b> a <b>functional</b> program describes the computation as the evaluation of mathematical-style functions (Haskell, Lisp). A <b>declarative</b> program states <i>what</i> result is wanted and leaves <i>how</i> to the system (SQL, HTML, Prolog). Functional programming is one kind of declarative programming, whereas an imperative program lists the steps one by one.</p>"
},
{
"id": "cos17",
"course": "COS201",
"paper": "2023/24",
"n": "Q1d",
"marks": 5,
"topic": "cos-prog",
"q": "Write a sample program that will generate the area of a rectangle given area = length × breadth.",
"a": "<pre>#include &lt;iostream&gt;\nusing namespace std;\n\nint main() {\n    double length, breadth, area;\n    cout &lt;&lt; \"Enter length: \";\n    cin &gt;&gt; length;\n    cout &lt;&lt; \"Enter breadth: \";\n    cin &gt;&gt; breadth;\n    area = length * breadth;\n    cout &lt;&lt; \"Area = \" &lt;&lt; area &lt;&lt; endl;\n    return 0;\n}</pre>"
},
{
"id": "cos18",
"course": "COS201",
"paper": "2023/24",
"n": "Q2a–b",
"marks": 9,
"topic": "cos-fund",
"q": "(a) What is a script language? (b) Explain: (i) Assignment statements (ii) Operators (iii) Operand (iv) Expression.",
"a": "<p><b>Script language:</b> a programming language that is interpreted at run time (not compiled to a separate executable first), usually used to automate tasks or control other software. Examples: JavaScript, Python, PHP, Bash.</p>\n<p><b>(i) Assignment statement:</b> stores a value in a variable, using =. Example: <code>x = 5;</code></p>\n<p><b>(ii) Operator:</b> a symbol that performs an action on values: arithmetic (+ − * / %), relational (&lt; &gt; ==), logical (&amp;&amp; || !) and assignment (=).</p>\n<p><b>(iii) Operand:</b> the value or variable an operator works on. In <code>a + b</code>, a and b are operands.</p>\n<p><b>(iv) Expression:</b> a combination of operands and operators that produces a value, e.g. <code>(a + b) * 2</code>.</p>"
},
{
"id": "cos19",
"course": "COS201",
"paper": "2023/24",
"n": "Q2c",
"marks": 4,
"topic": "cos-prog",
"q": "Write a C++ program to implement the expression to add three variables and multiply them.",
"a": "<p>The question is worded loosely. This program reads three numbers, then prints both their sum and their product.</p>\n<pre>#include &lt;iostream&gt;\nusing namespace std;\n\nint main() {\n    double a, b, c;\n    cout &lt;&lt; \"Enter three numbers: \";\n    cin &gt;&gt; a &gt;&gt; b &gt;&gt; c;\n    double sum = a + b + c;\n    double product = a * b * c;\n    cout &lt;&lt; \"Sum = \" &lt;&lt; sum &lt;&lt; endl;\n    cout &lt;&lt; \"Product = \" &lt;&lt; product &lt;&lt; endl;\n    return 0;\n}</pre>"
},
{
"id": "cos20",
"course": "COS201",
"paper": "2023/24",
"n": "Q3a–b",
"marks": 9,
"topic": "cos-oop2",
"q": "(a) What are the advantages of object-oriented programming? (b) Define: (i) Class (ii) Polymorphism (iii) Inheritance.",
"a": "<p><b>(a) Advantages of OOP:</b></p><ul><li>Code reuse through inheritance.</li><li>Data hiding and security through encapsulation.</li><li>Easier maintenance, since programs are split into objects.</li><li>Models real-world things naturally.</li><li>Flexibility through polymorphism.</li></ul>\n<p><b>(i) Class:</b> a blueprint that defines the data (attributes) and functions (methods) of a kind of object. Objects are created from it.</p>\n<p><b>(ii) Polymorphism:</b> “many forms”: the same function name or call behaves differently depending on the object or arguments (overloading, overriding).</p>\n<p><b>(iii) Inheritance:</b> a new class (derived class) acquires the members of an existing class (base class), so code is reused. <code>class Graduate : public Student</code></p>"
},
{
"id": "cos21",
"course": "COS201",
"paper": "2023/24",
"n": "Q3c",
"marks": 6,
"topic": "cos-prog",
"q": "Write a C++ program that reads an article number, a quantity and a unit price from the keyboard and outputs the data on screen.",
"a": "<pre>#include &lt;iostream&gt;\nusing namespace std;\n\nint main() {\n    int articleNumber, quantity;\n    double unitPrice;\n    cout &lt;&lt; \"Article number: \";\n    cin &gt;&gt; articleNumber;\n    cout &lt;&lt; \"Quantity: \";\n    cin &gt;&gt; quantity;\n    cout &lt;&lt; \"Unit price: \";\n    cin &gt;&gt; unitPrice;\n    cout &lt;&lt; \"Article number: \" &lt;&lt; articleNumber &lt;&lt; endl;\n    cout &lt;&lt; \"Quantity: \" &lt;&lt; quantity &lt;&lt; endl;\n    cout &lt;&lt; \"Unit price: \" &lt;&lt; unitPrice &lt;&lt; endl;\n    cout &lt;&lt; \"Total: \" &lt;&lt; quantity * unitPrice &lt;&lt; endl;\n    return 0;\n}</pre>"
},
{
"id": "cos22",
"course": "COS201",
"paper": "2023/24",
"n": "Q4a",
"marks": 10,
"topic": "cos-flow",
"q": "What is a control structure? Write the syntax for: (i) FOR-NEXT (ii) DO WHILE LOOP (iii) DO UNTIL LOOP (iv) DO-LOOP WHILE (v) DO-LOOP UNTIL.",
"a": "<p>A <b>control structure</b> decides the order in which statements run: sequence, selection (if/switch) or repetition (loops).</p>\n<p>These names come from Visual Basic. The C++ forms are:</p>\n<p><b>(i) FOR-NEXT</b> (C++ <code>for</code>):</p><pre>for (initialisation; condition; update) {\n    statements;\n}</pre>\n<p><b>(ii) DO WHILE (test first)</b> (C++ <code>while</code>):</p><pre>while (condition) {\n    statements;\n}</pre>\n<p><b>(iii) DO UNTIL (test first, stops when true)</b>: C++ has no until. Write it as <code>while (!condition)</code>:</p><pre>while (!condition) {\n    statements;\n}</pre>\n<p><b>(iv) DO-LOOP WHILE (test last)</b> (C++ <code>do…while</code>):</p><pre>do {\n    statements;\n} while (condition);</pre>\n<p><b>(v) DO-LOOP UNTIL (test last, stops when true)</b>:</p><pre>do {\n    statements;\n} while (!condition);</pre>"
},
{
"id": "cos23",
"course": "COS201",
"paper": "2023/24",
"n": "Q4b",
"marks": 3,
"topic": "cos-prog",
"q": "Write a C++ program that defines two variables for floating-point numbers and initialises them with the values 123.456 and 76.543.",
"a": "<pre>#include &lt;iostream&gt;\nusing namespace std;\n\nint main() {\n    float a = 123.456;\n    float b = 76.543;\n    cout &lt;&lt; a &lt;&lt; \" \" &lt;&lt; b &lt;&lt; endl;\n    return 0;\n}</pre><p>Use <code>double</code> for more precision. Floating-point types are float and double.</p>"
},
{
"id": "cos24",
"course": "COS201",
"paper": "2023/24",
"n": "Q5a",
"marks": 6,
"topic": "cos-fund",
"q": "(i) Describe the compiler (Code::Blocks). (ii) What do you understand by a console program?",
"a": "<p><b>(i) Compiler / Code::Blocks:</b> a compiler translates source code written by the programmer into machine code the computer can run. <b>Code::Blocks</b> is a free IDE (integrated development environment) for C and C++ that includes an editor, a compiler (usually MinGW/GCC) and a debugger.</p>\n<p><b>(ii) Console program:</b> a program that takes input from the keyboard and shows output as text in a console (terminal/command window), with no graphical windows.</p>"
},
{
"id": "cos25",
"course": "COS201",
"paper": "2023/24",
"n": "Q5b",
"marks": 5,
"topic": "cos-fund",
"q": "(i) Examine the snippet (// my first program in C++, #include &lt;iostream&gt;, int main(), { std::cout &lt;&lt; \"Hello World!\"; }) and state what each line represents. (ii) State the two types of comment in C++ with examples.",
"a": "<p><b>(i) Line by line:</b></p><ul>\n<li><code>// my first program in C++</code>: a single-line comment, ignored by the compiler.</li>\n<li><code>#include &lt;iostream&gt;</code>: tells the preprocessor to include the input/output library, so cout can be used.</li>\n<li><code>int main()</code>: the main function, where the program starts. It returns an int.</li>\n<li><code>{ … }</code>: the braces mark the start and end of the body of main.</li>\n<li><code>std::cout &lt;&lt; \"Hello World!\";</code>: prints Hello World! to the screen. The semicolon ends the statement.</li></ul>\n<p><b>(ii) Comments:</b></p><p>Single line: <code>// this is a comment</code><br>Multi-line: <code>/* this is a<br>multi-line comment */</code></p>"
},
{
"id": "cos26",
"course": "COS201",
"paper": "2023/24",
"n": "Q5c",
"marks": 4,
"topic": "cos-fund",
"q": "Highlight the procedure to launch the C++ compiler Code::Blocks.",
"a": "<ol><li>Open Code::Blocks from the Start menu or desktop icon.</li><li>Click <b>File → New → Project</b> (or Empty file) and choose <b>Console application</b>.</li><li>Choose <b>C++</b> as the language and give the project a name and folder.</li><li>Open <b>main.cpp</b> and type or edit the code.</li><li>Click <b>Build and Run</b> (F9) to compile and run. The output appears in a console window.</li></ol>"
},
{
"id": "cos27",
"course": "COS201",
"paper": "2023/24",
"n": "Q6a–e",
"marks": 15,
"topic": "cos-arr",
"q": "(a) Define an array. (b) State the rules for naming an array. (c) Implement a one-dimensional array using a control structure. (d) Implement a two-dimensional array. (e) Distinguish between a finite array and an infinite array.",
"a": "<p><b>(a) Array:</b> a collection of elements of the same type stored in consecutive memory locations and accessed by an index starting at 0.</p>\n<p><b>(b) Naming rules:</b> must start with a letter or underscore; can contain letters, digits and underscores only; no spaces or special symbols; cannot be a reserved word (like int or class); case sensitive.</p>\n<p><b>(c) One-dimensional:</b></p><pre>int marks[5];\nfor (int i = 0; i &lt; 5; i++) {\n    cout &lt;&lt; \"Enter mark \" &lt;&lt; i + 1 &lt;&lt; \": \";\n    cin &gt;&gt; marks[i];\n}\nfor (int i = 0; i &lt; 5; i++)\n    cout &lt;&lt; marks[i] &lt;&lt; \" \";</pre>\n<p><b>(d) Two-dimensional (2 × 3):</b></p><pre>int m[2][3];\nfor (int r = 0; r &lt; 2; r++)\n    for (int c = 0; c &lt; 3; c++)\n        cin &gt;&gt; m[r][c];\nfor (int r = 0; r &lt; 2; r++) {\n    for (int c = 0; c &lt; 3; c++)\n        cout &lt;&lt; m[r][c] &lt;&lt; \" \";\n    cout &lt;&lt; endl;\n}</pre>\n<p><b>(e) Finite vs infinite:</b> a <b>finite array</b> has a fixed, known size (int a[10]), which is what C++ arrays are. An “infinite” array is only a concept: an array with no fixed upper limit. In real programs the nearest idea is a dynamic structure (like vector) that grows as needed, always limited by memory.</p>"
},
{
"id": "cos28",
"course": "COS201",
"paper": "2024/25",
"n": "Q1a",
"marks": 8,
"topic": "cos-fund",
"q": "(i) What is an identifier in C++? (ii) Write a program that will produce the correct size of various data types, using C++.",
"a": "<p><b>(i) Identifier:</b> the name given to a variable, function, class or other item. It must start with a letter or underscore, contain only letters, digits and underscores, and not be a keyword.</p>\n<p><b>(ii) Sizes of data types:</b></p><pre>#include &lt;iostream&gt;\nusing namespace std;\n\nint main() {\n    cout &lt;&lt; \"char: \"   &lt;&lt; sizeof(char)   &lt;&lt; \" byte(s)\" &lt;&lt; endl;\n    cout &lt;&lt; \"int: \"    &lt;&lt; sizeof(int)    &lt;&lt; \" byte(s)\" &lt;&lt; endl;\n    cout &lt;&lt; \"float: \"  &lt;&lt; sizeof(float)  &lt;&lt; \" byte(s)\" &lt;&lt; endl;\n    cout &lt;&lt; \"double: \" &lt;&lt; sizeof(double) &lt;&lt; \" byte(s)\" &lt;&lt; endl;\n    cout &lt;&lt; \"bool: \"   &lt;&lt; sizeof(bool)   &lt;&lt; \" byte(s)\" &lt;&lt; endl;\n    cout &lt;&lt; \"long: \"   &lt;&lt; sizeof(long)   &lt;&lt; \" byte(s)\" &lt;&lt; endl;\n    return 0;\n}</pre><p>Typical output: char 1, int 4, float 4, double 8, bool 1 (long is 4 or 8, depending on the system).</p>"
},
{
"id": "cos29",
"course": "COS201",
"paper": "2024/25",
"n": "Q1b",
"marks": 7,
"topic": "cos-oop2",
"q": "(i) List the four (4) pillars of object-oriented programming. (ii) List ten (10) examples of object-oriented programming languages you know.",
"a": "<p><b>(i) Four pillars:</b> encapsulation, abstraction, inheritance, polymorphism.</p>\n<p><b>(ii) Ten OOP languages:</b> C++, Java, Python, C#, Ruby, PHP, Swift, Kotlin, Scala, Smalltalk. (Also: JavaScript, Objective-C, Eiffel.)</p>"
},
{
"id": "cos30",
"course": "COS201",
"paper": "2024/25",
"n": "Q2b",
"marks": 7,
"topic": "cos-prog",
"q": "Write a C++ program to compute the average of five courses.",
"a": "<pre>#include &lt;iostream&gt;\nusing namespace std;\n\nint main() {\n    double score, total = 0;\n    for (int i = 1; i &lt;= 5; i++) {\n        cout &lt;&lt; \"Enter score for course \" &lt;&lt; i &lt;&lt; \": \";\n        cin &gt;&gt; score;\n        total += score;\n    }\n    cout &lt;&lt; \"Average = \" &lt;&lt; total / 5 &lt;&lt; endl;\n    return 0;\n}</pre>"
},
{
"id": "cos31",
"course": "COS201",
"paper": "2024/25",
"n": "Q3a–b",
"marks": 15,
"topic": "cos-flow",
"q": "Code can be executed sequentially, selectively (if or switch), or repetitively (for, while or do-while). Briefly discuss each, and write the syntax for each control structure.",
"a": "<p><b>Sequential:</b> statements run one after another in the order written.</p>\n<p><b>Selective:</b> chooses which code runs.</p><pre>if (condition) { ... } else { ... }\n\nswitch (value) {\n    case 1: ...; break;\n    case 2: ...; break;\n    default: ...;\n}</pre>\n<p><b>Repetitive:</b> repeats code.</p><pre>for (int i = 0; i &lt; n; i++) { ... }\n\nwhile (condition) { ... }\n\ndo { ... } while (condition);</pre>\n<p>Use <b>for</b> when the number of repeats is known, <b>while</b> when it depends on a condition, and <b>do-while</b> when the body must run at least once.</p>"
},
{
"id": "cos32",
"course": "COS201",
"paper": "2024/25",
"n": "Q4a",
"marks": 10,
"topic": "cos-oop2",
"q": "Define the following object-oriented programming concepts: (i) Class (ii) Polymorphism (iii) Inheritance (iv) Abstraction (v) Encapsulation.",
"a": "<p><b>Class:</b> a blueprint for objects, defining their data and functions.</p>\n<p><b>Polymorphism:</b> one name or call, many behaviours, depending on the object or arguments.</p>\n<p><b>Inheritance:</b> a derived class reuses the members of a base class.</p>\n<p><b>Abstraction:</b> showing only the essential features and hiding the implementation details.</p>\n<p><b>Encapsulation:</b> bundling data with the functions that use it and restricting direct access (private members, public functions).</p>"
},
{
"id": "cos33",
"course": "COS201",
"paper": "2024/25",
"n": "Q5a",
"marks": 5,
"topic": "cos-fn",
"q": "(i) Explain the concept of functions in the C programming language. (ii) Show by example how a function is defined.",
"a": "<p><b>(i) Function:</b> a named block of code that performs one task. It can take inputs (parameters) and return a value. Functions make programs shorter, reusable and easier to test.</p>\n<p><b>(ii) Example:</b></p><pre>#include &lt;stdio.h&gt;\n\nint add(int x, int y) {      /* definition */\n    return x + y;\n}\n\nint main() {\n    int r = add(3, 4);       /* call */\n    printf(\"%d\", r);         /* prints 7 */\n    return 0;\n}</pre><p>Parts: return type (int), name (add), parameters (int x, int y), body in braces, and a return statement.</p>"
},
{
"id": "cos34",
"course": "COS201",
"paper": "2024/25",
"n": "Q5b",
"marks": 10,
"topic": "cos-prog",
"q": "With the help of a function, write a program in C that accepts Employee ID number, name, grade level, basic salary, allowances and cooperative deductions, and calculates net salary. Net = (Basic + Allowances) − Deductions. Allowances = HRA + Transport + Learned Society. Deductions = Cooperative + Taxes. Tax = 15% of Basic. HRA by grade level: 7 = 100%, 6 = 60%, 5 = 50%, 4 = 30%, 3 = 25%, 2 = 15%, 1 = 10% (of basic).",
"a": "<p>The question gives HRA as a percentage of basic salary by grade level. Transport and Learned Society allowances are read from the user. This is one reading of the question. State your assumptions in the exam.</p>\n<pre>#include &lt;stdio.h&gt;\n\ndouble hraRate(int grade) {\n    switch (grade) {\n        case 7: return 1.00;\n        case 6: return 0.60;\n        case 5: return 0.50;\n        case 4: return 0.30;\n        case 3: return 0.25;\n        case 2: return 0.15;\n        case 1: return 0.10;\n        default: return 0;\n    }\n}\n\ndouble netSalary(double basic, int grade, double transport,\n                 double society, double coop) {\n    double hra = hraRate(grade) * basic;\n    double allowances = hra + transport + society;\n    double tax = 0.15 * basic;\n    double deductions = coop + tax;\n    return (basic + allowances) - deductions;\n}\n\nint main() {\n    int id, grade;\n    char name[50];\n    double basic, transport, society, coop;\n    printf(\"ID: \");            scanf(\"%d\", &amp;id);\n    printf(\"Name: \");          scanf(\"%49s\", name);\n    printf(\"Grade level: \");   scanf(\"%d\", &amp;grade);\n    printf(\"Basic salary: \");  scanf(\"%lf\", &amp;basic);\n    printf(\"Transport allowance: \");     scanf(\"%lf\", &amp;transport);\n    printf(\"Learned society allowance: \"); scanf(\"%lf\", &amp;society);\n    printf(\"Cooperative deduction: \");   scanf(\"%lf\", &amp;coop);\n\n    printf(\"Employee %d (%s), Grade %d\\n\", id, name, grade);\n    printf(\"Net salary = %.2f\\n\",\n           netSalary(basic, grade, transport, society, coop));\n    return 0;\n}</pre>"
},
{
"id": "cos35",
"course": "COS201",
"paper": "2024/25",
"n": "Q6a",
"marks": 4,
"topic": "cos-fund",
"q": "Explain each of the following: (i) the standard input/output media (ii) input/output through files.",
"a": "<p><b>(i) Standard I/O:</b> the default devices a program uses: the <b>keyboard</b> for input (stdin, cin, scanf) and the <b>screen</b> for output (stdout, cout, printf).</p>\n<p><b>(ii) File I/O:</b> reading from and writing to files on disk instead of the keyboard and screen. In C++ use <code>ifstream</code> to read and <code>ofstream</code> to write (#include &lt;fstream&gt;). In C use <code>fopen</code>, <code>fprintf/fscanf</code> and <code>fclose</code>. Data stays after the program ends.</p>"
},
{
"id": "cos36",
"course": "COS201",
"paper": "2024/25",
"n": "Q6b",
"marks": 5,
"topic": "cos-fund",
"q": "State the likely output of the C program: int a = 10; float b = 24.678; char ch = 'A'; printf(\"integer data = %d\", a); printf(\"float data = %f\", b); printf(\"character = %c\", ch); printf(\"This prints the string\"); printf(\" %s\", \"This also prints a string\");",
"a": "<p>There are no newline characters, so everything prints on one line:</p>\n<pre>integer data = 10float data = 24.678000character = AThis prints the string This also prints a string</pre>\n<p>Notes: <code>%f</code> prints 6 decimal places, so 24.678 shows as 24.678000. <code>%d</code> prints the int, <code>%c</code> the character, and <code>%s</code> a string.</p>"
},
{
"id": "cos37",
"course": "COS201",
"paper": "2024/25",
"n": "Q6c",
"marks": 6,
"topic": "cos-arr",
"q": "Write a program in C to sort the elements of the array Array_Score [10, 40, 90, 60, 70].",
"a": "<p>Bubble sort (ascending):</p><pre>#include &lt;stdio.h&gt;\n\nint main() {\n    int score[] = {10, 40, 90, 60, 70};\n    int n = 5, temp;\n\n    for (int i = 0; i &lt; n - 1; i++) {\n        for (int j = 0; j &lt; n - 1 - i; j++) {\n            if (score[j] &gt; score[j + 1]) {\n                temp = score[j];\n                score[j] = score[j + 1];\n                score[j + 1] = temp;\n            }\n        }\n    }\n    for (int i = 0; i &lt; n; i++)\n        printf(\"%d \", score[i]);\n    return 0;\n}</pre><p>Output: 10 40 60 70 90</p>"
},
{
"id": "ift1",
"course": "IFT211",
"paper": "2023/24",
"n": "Q1a",
"marks": 5,
"topic": "ift-kmap",
"q": "Define and describe K-Map.",
"a": "<p>A <b>Karnaugh map (K-map)</b> is a grid method for simplifying Boolean expressions without long algebra. It has 2<sup>n</sup> cells for n variables, one cell per minterm.</p><p>Rows and columns are labelled in <b>Gray code</b> (00, 01, 11, 10) so that neighbouring cells differ in exactly one variable. This lets you spot and merge adjacent 1s to drop variables.</p>"
},
{
"id": "ift2",
"course": "IFT211",
"paper": "2023/24",
"n": "Q1b",
"marks": 6,
"topic": "ift-kmap",
"q": "List the algorithm for using K-Map for Sum-of-Product (SOP) minimization.",
"a": "<ol><li>Draw a map with 2<sup>n</sup> cells, labelled in Gray code.</li><li>Fill a 1 in each cell whose minterm makes the function 1 (and X for don't-cares).</li><li>Group adjacent 1s in rectangles of size 1, 2, 4, 8 ... (powers of 2). Make groups as large as possible. Wrap-around edges count as adjacent. Don't-cares may be used if they enlarge a group.</li><li>Cover every 1 at least once using the fewest groups. Groups may overlap.</li><li>For each group, write the product of the variables that do <b>not</b> change inside it (true form if 1, complemented if 0).</li><li>OR (add) all the products to get the minimal SOP.</li></ol>"
},
{
"id": "ift21",
"course": "IFT211",
"paper": "2023/24",
"n": "Q1c",
"marks": 9,
"topic": "ift-kmap",
"q": "Use your knowledge of K-Map minimization approach to simplify (in SOP) the digital function shown in the logic circuit (inputs A, B, C; output Z) (The paper shows a circuit. In words: NOT gates on A, B and C; a NAND of A′ and C′; one 3-input AND of A, B′ and the NAND output; one 3-input AND of A, B and C; and an OR gate joining the two AND outputs to give Z.)",
"a": "<p><b>Reading the circuit</b> (inputs A, B, C; gates left to right):</p><ul><li>NOT gates give A′, C′ and B′.</li><li>A NAND of A′ and C′ gives (A′C′)′ = A + C (De Morgan).</li><li>Upper 3-input AND: A · B′ · (A′C′)′.</li><li>Lower 3-input AND: A · B · C.</li><li>An OR gate joins the two AND outputs.</li></ul><p>F = A·B′·(A′C′)′ + ABC = A·B′·(A + C) + ABC</p><p>A·B′·(A + C) = AB′ + AB′C = AB′, so F = AB′ + ABC, which as minterms is Σm(4, 5, 7).</p><p><b>K-map</b> (rows A, columns BC in Gray order):</p><table><tr><th>A \\ BC</th><th>00</th><th>01</th><th>11</th><th>10</th></tr><tr><th>0</th><td>0</td><td>0</td><td>0</td><td>0</td></tr><tr><th>1</th><td>1</td><td>1</td><td>1</td><td>0</td></tr></table><p>Group the pair m4, m5 (BC = 00, 01): B′ is the same, C changes, giving <b>AB′</b>. Group the pair m5, m7 (BC = 01, 11): C is the same, B changes, giving <b>AC</b>.</p><p><b>F = AB′ + AC</b> (= A(B′ + C)), two AND gates and one OR gate instead of the original seven.</p><p><i>Note:</i> this follows the printed wiring. The handwritten labels on the photo are hard to read, so check your own copy of the circuit against the gates listed above.</p>"
},
{
"id": "ift3",
"course": "IFT211",
"paper": "2023/24",
"n": "Q2",
"marks": 20,
"topic": "ift-comb",
"q": "Given the two digital functions X and Y such that X = ABT<sub>1</sub> + A′B′T<sub>2</sub> and Y = AT<sub>1</sub> + B′T<sub>2</sub>, where T<sub>1</sub> and T<sub>2</sub> are the timing controls. Use the truth table approach to determine all the input combinations for which the two functions will be disabled at the same time.",
"a": "<p>Disabled means output = 0. Build the truth table for A B T<sub>1</sub> T<sub>2</sub> and compute both functions:</p><pre>A B T1 T2 | X Y\n0 0 0  0  | 0 0  *\n0 0 0  1  | 1 1\n0 0 1  0  | 0 0  *\n0 0 1  1  | 1 1\n0 1 0  0  | 0 0  *\n0 1 0  1  | 0 0  *\n0 1 1  0  | 0 0  *\n0 1 1  1  | 0 0  *\n1 0 0  0  | 0 0  *\n1 0 0  1  | 0 1\n1 0 1  0  | 0 1\n1 0 1  1  | 0 1\n1 1 0  0  | 0 0  *\n1 1 0  1  | 0 0  *\n1 1 1  0  | 1 1\n1 1 1  1  | 1 1</pre><p>X = ABT<sub>1</sub> + A′B′T<sub>2</sub> and Y = AT<sub>1</sub> + B′T<sub>2</sub>. Both are 0 (rows marked *) for ABT<sub>1</sub>T<sub>2</sub> =</p><p><b>0000, 0010, 0100, 0101, 0110, 0111, 1000, 1100, 1101</b> (9 combinations).</p>"
},
{
"id": "ift4",
"course": "IFT211",
"paper": "2023/24",
"n": "Q3a",
"marks": 10,
"topic": "ift-seq",
"q": "In a tabular form, distinguish between combinational circuit and sequential circuit. Give four (4) examples each.",
"a": "<table><tr><th>Combinational</th><th>Sequential</th></tr><tr><td>Output depends only on the present inputs</td><td>Output depends on present inputs and the stored past state</td></tr><tr><td>No memory</td><td>Has memory (flip-flops / latches)</td></tr><tr><td>Usually no clock</td><td>Usually clocked</td></tr><tr><td>Faster and simpler</td><td>More complex, slower</td></tr><tr><td>Built from gates only</td><td>Gates plus feedback / storage</td></tr><tr><td>Examples: half and full adder, multiplexer, decoder, encoder, comparator</td><td>Examples: flip-flop, latch, register, counter, memory</td></tr></table>"
},
{
"id": "ift5",
"course": "IFT211",
"paper": "2023/24",
"n": "Q3b(i)",
"marks": 2,
"topic": "ift-num",
"q": "What do you understand by Parity Check?",
"a": "<p>A <b>parity check</b> is a simple error-detection method. One extra bit (the parity bit) is added to a group of data bits so that the total number of 1s is even (even parity) or odd (odd parity).</p>"
},
{
"id": "ift6",
"course": "IFT211",
"paper": "2023/24",
"n": "Q3b(ii)",
"marks": 3,
"topic": "ift-num",
"q": "How can it be used to detect error in data transmission?",
"a": "<p>The sender computes and attaches the parity bit. The receiver counts the 1s in the received word. If the count no longer matches the agreed parity, at least one bit was flipped in transit, so an error is reported and the data can be re-sent.</p><p>Limits: it detects any <b>odd</b> number of flipped bits but misses an even number, and it cannot say which bit is wrong.</p>"
},
{
"id": "ift7",
"course": "IFT211",
"paper": "2023/24",
"n": "Q3b(iii)",
"marks": 5,
"topic": "ift-num",
"q": "A 7-bit ASCII character is being transmitted using even parity. The binary representation of the character is 0101101. Show how the parity bit is computed for odd parity.",
"a": "<p>Count the 1s in 0101101: there are <b>four</b> 1s (even).</p><ul><li><b>Even parity:</b> already even, so the parity bit = 0 → 0101101<b>0</b>.</li><li><b>Odd parity:</b> need an odd total, so the parity bit = <b>1</b> → 0101101<b>1</b> (five 1s).</li></ul><p>Parity bit for odd parity = NOT(XOR of the data bits) = 1.</p>"
},
{
"id": "ift8",
"course": "IFT211",
"paper": "2023/24",
"n": "Q4a(i)",
"marks": 2,
"topic": "ift-reg",
"q": "A 4-bit shift register (SIPO) initially contains all 1s. The data nibble 0111 is waiting to enter. After four clock pulses, what will be the content of the register?",
"a": "<p>Each clock pulse shifts the register by one place and brings in one new bit. After 4 pulses all four old 1s have been shifted out and the four new bits fill the register.</p><p>Content = <b>0111</b> (the nibble that was entered).</p>"
},
{
"id": "ift9",
"course": "IFT211",
"paper": "2023/24",
"n": "Q4a(ii)",
"marks": 2,
"topic": "ift-reg",
"q": "With a 200 kHz clock frequency, what is the time required to enter eight bits word serially into a shift register?",
"a": "<p>Clock period T = 1/f = 1/200 000 = 5 µs.</p><p>Eight bits need 8 pulses: 8 × 5 µs = <b>40 µs</b>.</p>"
},
{
"id": "ift10",
"course": "IFT211",
"paper": "2023/24",
"n": "Q4a(iii)",
"marks": 2,
"topic": "ift-reg",
"q": "Assume that a 4-bit shift register (SISO) is initially clear. If we wish to store the nibble 1100, what will be the 4-bit pattern after the second clock pulse? (Right-most bit first).",
"a": "<p>Bits go in right-most first: 0, 0, 1, 1. The register starts at 0000 and shifts right with the new bit entering at the left.</p><p>After pulse 1: 0000 (entered 0). After pulse 2: <b>0000</b> (entered 0). The 1s only appear on pulses 3 and 4, giving 1000 then 1100.</p>"
},
{
"id": "ift11",
"course": "IFT211",
"paper": "2023/24",
"n": "Q4b",
"marks": 5,
"topic": "ift-reg",
"q": "A digital circuit has a switching speed of 10 nanoseconds (ns). If it receives a clock signal with a frequency of 100 MHz, how many clock cycles are required for a complete switch from one state to another?",
"a": "<p>Clock period = 1/100 MHz = 10 ns.</p><p>Switching time 10 ns ÷ 10 ns per cycle = <b>1 clock cycle</b>.</p>"
},
{
"id": "ift12",
"course": "IFT211",
"paper": "2023/24",
"n": "Q4c(i)",
"marks": 3,
"topic": "ift-cpu",
"q": "Define what an instruction format is in the context of computer architecture.",
"a": "<p>An <b>instruction format</b> is the layout of the bits of a machine instruction: how the bits are divided into fields such as the operation code, the operands and the addressing mode.</p>"
},
{
"id": "ift13",
"course": "IFT211",
"paper": "2023/24",
"n": "Q4c(ii)",
"marks": 3,
"topic": "ift-cpu",
"q": "Explain the purpose of having different instruction formats in a computer's instruction set architecture (ISA).",
"a": "<p>Different operations need different information (arithmetic needs two or three registers, a branch needs an address, a load needs a memory address or constant). Several formats let the ISA:</p><ul><li>fit each instruction in the fewest bits,</li><li>support many addressing modes and operand types,</li><li>keep decoding simple and fast, and</li><li>save memory while allowing a rich instruction set.</li></ul>"
},
{
"id": "ift14",
"course": "IFT211",
"paper": "2023/24",
"n": "Q4c(iii)",
"marks": 3,
"topic": "ift-cpu",
"q": "Describe the components of a typical instruction format, including opcode, operand specifier, and addressing mode field.",
"a": "<ul><li><b>Opcode:</b> tells the CPU which operation to perform (ADD, LOAD, JUMP ...).</li><li><b>Operand specifier(s):</b> say where the data is: a register number, a memory address or an immediate constant, including the destination.</li><li><b>Addressing mode field:</b> says how to interpret the operand (immediate, direct, indirect, register, indexed ...).</li></ul><pre>| Opcode | Mode | Operand 1 | Operand 2 |</pre>"
},
{
"id": "ift15",
"course": "IFT211",
"paper": "2023/24",
"n": "Q5a",
"marks": 7,
"topic": "ift-num",
"q": "What do you understand by (i) Trit (ii) LST (iii) MST?",
"a": "<ul><li><b>Trit:</b> a ternary digit, which can be 0, 1 or 2 (or −1, 0, +1 in balanced ternary). It is to base 3 what a bit is to base 2.</li><li><b>LST:</b> Least Significant Trit, the right-most trit, with the smallest weight (3<sup>0</sup>).</li><li><b>MST:</b> Most Significant Trit, the left-most trit, with the largest weight.</li></ul>"
},
{
"id": "ift16",
"course": "IFT211",
"paper": "2023/24",
"n": "Q5b",
"marks": 10,
"topic": "ift-num",
"q": "Complete the multiplication table for an unbalanced ternary numeral system shown below (rows and columns 1 to 5 are decimal values).",
"a": "<p>Multiply in decimal, then write the product in base 3:</p><table><tr><th>×</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr><tr><th>1</th><td>1</td><td>2</td><td>10</td><td>11</td><td>12</td></tr><tr><th>2</th><td>2</td><td>11</td><td>20</td><td>22</td><td>101</td></tr><tr><th>3</th><td>10</td><td>20</td><td>100</td><td>110</td><td>120</td></tr><tr><th>4</th><td>11</td><td>22</td><td>110</td><td>121</td><td>202</td></tr></table><p>Example: 2 × 5 = 10 = 1·9 + 0·3 + 1 → 101. And 4 × 5 = 20 = 2·9 + 0·3 + 2 → 202.</p>"
},
{
"id": "ift17",
"course": "IFT211",
"paper": "2023/24",
"n": "Q5c",
"marks": 3,
"topic": "ift-num",
"q": "Convert the unbalanced ternary number to a balanced ternary number: 12021",
"a": "<p>Decimal value: 1·81 + 2·27 + 0·9 + 2·3 + 1 = <b>142</b>.</p><p>Balanced ternary uses digits T (−1), 0, 1. Divide by 3 repeatedly; a remainder of 2 becomes T with a carry of 1:</p><pre>142 → rem 1\n 47 → rem 2 → T, next = 16\n 16 → rem 1\n  5 → rem 2 → T, next = 2\n  2 → rem 2 → T, next = 1\n  1 → 1</pre><p>Reading upward: <b>1 T T 1 T 1</b> (check: 243 − 81 − 27 + 9 − 3 + 1 = 142 ✓).</p>"
},
{
"id": "ift18",
"course": "IFT211",
"paper": "2023/24",
"n": "Q6a(i)",
"marks": 4,
"topic": "ift-cpu",
"q": "What do you understand by Register Transfer Logic (RTL)?",
"a": "<p><b>Register Transfer Logic</b> describes a digital system as the movement of data between registers and the operations done on that data (micro-operations) under control signals and clock pulses.</p>"
},
{
"id": "ift19",
"course": "IFT211",
"paper": "2023/24",
"n": "Q6a(ii)",
"marks": 4,
"topic": "ift-cpu",
"q": "What do you understand by register transfer language?",
"a": "<p>The <b>register transfer language</b> is the symbolic notation used to write those micro-operations, for example <code>P: R2 ← R1</code>. It shows the source, destination and control condition in a compact form.</p>"
},
{
"id": "ift20",
"course": "IFT211",
"paper": "2023/24",
"n": "Q6b",
"marks": 12,
"topic": "ift-cpu",
"q": "Interpret the following register transfer language syntax: (i) S: A ← B, B ← B (ii) P: X ← Y (iii) A ← A + 1 (iv) Y ← Y′ (v) Y ← Y′ + 1 (vi) A ← A + B′ + 1",
"a": "<ol><li><b>S: A ← B, B ← B:</b> when control S = 1, A is loaded with B and B keeps its own value. (If it were B ← A the two registers would swap at the same clock edge.)</li><li><b>P: X ← Y:</b> when P = 1, copy the contents of Y into X.</li><li><b>A ← A + 1:</b> increment A by one.</li><li><b>Y ← Y′:</b> complement every bit of Y (1's complement).</li><li><b>Y ← Y′ + 1:</b> 2's complement of Y, i.e. negate Y.</li><li><b>A ← A + B′ + 1:</b> A plus the 2's complement of B, which is subtraction: A ← A − B.</li></ol>"
},
{"id": "mth1", "course": "MTH201", "paper": "2025/26", "n": "Q1a", "marks": 8, "topic": "mth-motion", "q": "A particle moves in a straight line according to s = t³ − 6t² + 9t, the units being metres and seconds. Locate the particle with respect to its initial position (t = 0) at O, find its direction and velocity, and determine whether its speed is increasing or decreasing when: (i) t = 0.5, (ii) t = 1.5, (iii) t = 2.5.", "a": "<p>s = t³ − 6t² + 9t, v = ds/dt = 3t² − 12t + 9, a = dv/dt = 6t − 12.</p><table><tr><th>t</th><th>s (m)</th><th>v (m/s)</th><th>a (m/s²)</th><th>Result</th></tr><tr><td>0.5</td><td>3.125 right of O</td><td>3.75 (forward)</td><td>−9</td><td>v and a opposite signs → speed <b>decreasing</b></td></tr><tr><td>1.5</td><td>3.375 right of O</td><td>−2.25 (backward)</td><td>−3</td><td>same signs → speed <b>increasing</b></td></tr><tr><td>2.5</td><td>0.625 right of O</td><td>−2.25 (backward)</td><td>3</td><td>opposite signs → speed <b>decreasing</b></td></tr></table><p>Rule: speed increases when v and a have the same sign, decreases when they differ.</p>"},
{"id": "mth2", "course": "MTH201", "paper": "2025/26", "n": "Q1b", "marks": 5, "topic": "mth-area", "q": "Find the area between the curve y = x³ − 6x² + 8x and the x-axis.", "a": "<p>y = x(x − 2)(x − 4), so the curve crosses the axis at x = 0, 2, 4. It is above the axis on [0, 2] and below on [2, 4], so split it.</p><p>Antiderivative F = x⁴/4 − 2x³ + 4x².</p><p>F(0) = 0, F(2) = 4, F(4) = 0.</p><p>Area = |F(2) − F(0)| + |F(4) − F(2)| = 4 + 4 = <b>8 square units</b>.</p>"},
{"id": "mth3", "course": "MTH201", "paper": "2025/26", "n": "Q1c", "marks": 5, "topic": "mth-area", "q": "Find the volume generated by revolving the area cut off from the parabola y = 4x − x² by the x-axis about the line y = 6.", "a": "<p>The parabola meets the x-axis at x = 0 and 4. The area lies between the parabola and the axis. Revolving about y = 6 gives washers: outer radius 6 (to the x-axis), inner radius 6 − y.</p><p>V = π∫₀⁴ [6² − (6 − 4x + x²)²] dx = <b>1408π/15 ≈ 294.9 cubic units</b>.</p>"},
{"id": "mth4", "course": "MTH201", "paper": "2025/26", "n": "Q1d", "marks": 5, "topic": "mth-tan", "q": "Find the equation of the tangents at the points of inflexion of y = f(x) = x⁴ − 6x³ + 12x² − 8x.", "a": "<p>f′ = 4x³ − 18x² + 24x − 8, f″ = 12x² − 36x + 24 = 12(x − 1)(x − 2). f″ = 0 and changes sign at x = 1 and x = 2.</p><p><b>x = 1:</b> f(1) = −1, f′(1) = 2 → y + 1 = 2(x − 1) → <b>y = 2x − 3</b>.</p><p><b>x = 2:</b> f(2) = 0, f′(2) = 0 → <b>y = 0</b>.</p>"},
{"id": "mth5", "course": "MTH201", "paper": "2025/26", "n": "Q2a", "marks": 7, "topic": "mth-int", "q": "Integrate ∫ 1 / (x²√(9 + x²)) dx", "a": "<p>Let x = 3tan θ, dx = 3sec²θ dθ, √(9 + x²) = 3secθ.</p><p>∫ 3sec²θ / (9tan²θ · 3secθ) dθ = (1/9)∫ cosθ / sin²θ dθ = −(1/9)cosecθ + C.</p><p>cosecθ = √(9 + x²)/x, so the answer is <b>−√(9 + x²)/(9x) + C</b>.</p>"},
{"id": "mth6", "course": "MTH201", "paper": "2025/26", "n": "Q2b", "marks": 9, "topic": "mth-int", "q": "Integrate ∫ (2x + 3) / (x² + 1)² dx", "a": "<p>Split: ∫ 2x/(x² + 1)² dx + 3∫ 1/(x² + 1)² dx.</p><p>First: u = x² + 1 → −1/(x² + 1).</p><p>Second: x = tanθ gives ∫cos²θ dθ = θ/2 + sin2θ/4, i.e. ½arctan x + x/(2(x² + 1)).</p><p>Total: <b>−1/(x² + 1) + 3x/(2(x² + 1)) + (3/2)arctan x + C</b>.</p>"},
{"id": "mth7", "course": "MTH201", "paper": "2025/26", "n": "Q2c", "marks": 7, "topic": "mth-int", "q": "If d²y/dx² = 9x − 6, find dy/dx given that dy/dx = 6 when x = 0; if y = 0 when x = 0, find y.", "a": "<p>dy/dx = 9x²/2 − 6x + C, and 6 = C, so <b>dy/dx = 9x²/2 − 6x + 6</b>.</p><p>y = 3x³/2 − 3x² + 6x + D, and y = 0 at x = 0 gives D = 0.</p><p><b>y = 3x³/2 − 3x² + 6x</b>.</p>"},
{"id": "mth8", "course": "MTH201", "paper": "2025/26", "n": "Q3a", "marks": 8, "topic": "mth-tan", "q": "Find the slope of the curve x = y² − 4y at the points where it crosses the y-axis.", "a": "<p>It crosses the y-axis where x = 0: y² − 4y = 0 → y = 0 or y = 4.</p><p>dx/dy = 2y − 4, so dy/dx = 1/(2y − 4).</p><p>At y = 0: <b>−1/4</b>. At y = 4: <b>1/4</b>.</p>"},
{"id": "mth9", "course": "MTH201", "paper": "2025/26", "n": "Q3b", "marks": 6, "topic": "mth-tech", "q": "A point moves along the curve y = x³ − 3x + 5 so that x = ½√t + 3, where t is time. At what rate is y changing when t = 4?", "a": "<p>dx/dt = 1/(4√t) = 1/8 at t = 4. At t = 4, x = ½(2) + 3 = 4.</p><p>dy/dx = 3x² − 3 = 45 at x = 4.</p><p>dy/dt = (dy/dx)(dx/dt) = 45 × 1/8 = <b>45/8 = 5.625 units per second</b>.</p>"},
{"id": "mth10", "course": "MTH201", "paper": "2025/26", "n": "Q3c", "marks": 9, "topic": "mth-tan", "q": "Find the equation of the tangent and normal to the curve 7 = x² − y² at the point (4, −3).", "a": "<p>Differentiate: 0 = 2x − 2y·y′ → y′ = x/y = 4/(−3) = −4/3.</p><p><b>Tangent:</b> y + 3 = −(4/3)(x − 4) → <b>4x + 3y = 7</b>.</p><p><b>Normal</b> (slope 3/4): y + 3 = (3/4)(x − 4) → <b>3x − 4y = 24</b>.</p>"},
{"id": "mth11", "course": "MTH201", "paper": "2025/26", "n": "Q4a(i)", "marks": 4, "topic": "mth-tech", "q": "Find dy/dx for y = (x³ + 2x + 1)/(x² + 3).", "a": "<p>Quotient rule: [(3x² + 2)(x² + 3) − (x³ + 2x + 1)(2x)] / (x² + 3)².</p><p>Numerator: 3x⁴ + 11x² + 6 − 2x⁴ − 4x² − 2x = x⁴ + 7x² − 2x + 6.</p><p><b>dy/dx = (x⁴ + 7x² − 2x + 6)/(x² + 3)²</b>.</p>"},
{"id": "mth12", "course": "MTH201", "paper": "2025/26", "n": "Q4a(ii)", "marks": 4, "topic": "mth-tech", "q": "Find dy/dx for y = arccos 2x.", "a": "<p>d/du(arccos u) = −1/√(1 − u²), with u = 2x and du/dx = 2.</p><p><b>dy/dx = −2/√(1 − 4x²)</b>.</p>"},
{"id": "mth13", "course": "MTH201", "paper": "2025/26", "n": "Q4b", "marks": 7, "topic": "mth-diff", "q": "Compute Δy, dy and Δy − dy, given y = ½x² + 3x, x = 2, dx = 0.5.", "a": "<p>Δy = f(2.5) − f(2) = (3.125 + 7.5) − (2 + 6) = <b>2.625</b>.</p><p>dy = f′(x)dx = (x + 3)(0.5) = 5(0.5) = <b>2.5</b>.</p><p>Δy − dy = <b>0.125</b>.</p>"},
{"id": "mth14", "course": "MTH201", "paper": "2025/26", "n": "Q4c", "marks": 8, "topic": "mth-mvt", "q": "Use the law of the mean to show x/(1 + x) < ln(1 + x) < x for −1 < x < 0 and for x > 0.", "a": "<p>Let f(t) = ln(1 + t), f′(t) = 1/(1 + t). By the Mean Value Theorem on the interval between 0 and x there is a c between them with</p><p>ln(1 + x) − ln 1 = f′(c)·x, i.e. <b>ln(1 + x) = x/(1 + c)</b>.</p><p><b>Case x &gt; 0:</b> 0 &lt; c &lt; x so 1 &lt; 1 + c &lt; 1 + x. Dividing x by a number between 1 and 1 + x gives x/(1 + x) &lt; x/(1 + c) &lt; x.</p><p><b>Case −1 &lt; x &lt; 0:</b> x &lt; c &lt; 0 so 1 + x &lt; 1 + c &lt; 1. Since x is negative, dividing by a smaller positive number makes it more negative, so x/(1 + x) &lt; x/(1 + c) &lt; x.</p><p>In both cases x/(1 + x) &lt; ln(1 + x) &lt; x. ∎</p>"},
{"id": "mth15", "course": "MTH201", "paper": "2025/26", "n": "Q5a", "marks": 8, "topic": "mth-pd", "q": "Find all second partial derivatives of z, given that z = arctan(y/x).", "a": "<p>zₓ = −y/(x² + y²), z_y = x/(x² + y²).</p><p><b>zₓₓ = 2xy/(x² + y²)²</b></p><p><b>z_yy = −2xy/(x² + y²)²</b></p><p><b>zₓy = z_yx = (y² − x²)/(x² + y²)²</b></p><p>Check: zₓₓ + z_yy = 0.</p>"},
{"id": "mth16", "course": "MTH201", "paper": "2025/26", "n": "Q5b", "marks": 8, "topic": "mth-line", "q": "Find the mass of a wire in kg/m along the line segment from (0, 0) to (5, 12) with density ρ(x, y) = x² + y².", "a": "<p>Parametrise: x = 5t, y = 12t, 0 ≤ t ≤ 1, ds = √(25 + 144) dt = 13 dt.</p><p>ρ = 25t² + 144t² = 169t².</p><p>Mass = ∫₀¹ 169t² · 13 dt = 2197/3 ≈ <b>732.3</b>.</p>"},
{"id": "mth17", "course": "MTH201", "paper": "2025/26", "n": "Q5c", "marks": 7, "topic": "mth-multi", "q": "Compute the triple integral of F(x, y, z) = z over the region R in the first octant bounded by the planes y = 0, z = 0, x + y = 2, 2y + x = 6 and the cylinder x² + y² = 4.", "a": "<p><b>Note:</b> as printed, the region has no upper bound for z (the cylinder x² + y² = 4 does not limit z), so the question cannot be finished exactly as written. Check the wording with your lecturer. The most likely intended cylinder is x² + z² = 4, which is the version solved here.</p><p>Floor region in the xy-plane: x from 0 to 2, y from 2 − x (line x + y = 2) up to (6 − x)/2 (line x + 2y = 6). The cylinder gives z from 0 to √(4 − x²).</p><pre>∫₀² ∫_{2−x}^{3−x/2} ∫₀^{√(4−x²)} z dz dy dx\n= ∫₀² (1 + x/2)(4 − x²)/2 dx\n= 1/2 [4x − x³/3 + x² − x⁴/8]₀²\n= 11/3</pre><p>Answer (with that reading): <b>11/3</b>. Method: floor shadow first, then the top and bottom heights.</p>"}
];
