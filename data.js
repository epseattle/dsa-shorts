/* DSA Shorts — sample content deck.
 * All prompts are ORIGINAL paraphrases (no LeetCode text reproduced); each card links out.
 * Schema matches the design spec so a larger generated deck can drop in unchanged.
 *
 *   slug         leetcode problem slug (builds the URL)
 *   title        canonical problem name (hidden on the question side)
 *   num          leetcode number
 *   difficulty   Easy | Medium | Hard
 *   category     NeetCode-style group (for filtering)
 *   patterns     CORRECT DSA/pattern label(s) — the answer key (multi-select)
 *   paraphrase   our own wording of the task
 *   signals      phrases in the prompt that hint the pattern (teaches "how to read it")
 *   whyTagsFit   per-correct-pattern explanation
 *   whyNot       per-distractor explanation for common confusions (optional)
 *   approach     one-line canonical approach
 *   complexity   target time/space
 */
window.DSA_DATA = {
  version: "0.1.0",

  // Chip vocabulary — distractors are sampled from here.
  patternPool: [
    "Hash Map / Set", "Two Pointers", "Sliding Window", "Binary Search",
    "Stack", "Monotonic Stack", "Heap / Priority Queue", "Linked List",
    "Fast & Slow Pointers", "Trees (DFS)", "BFS", "Backtracking",
    "Graphs (DFS/BFS)", "Topological Sort", "Union Find", "Trie",
    "Dynamic Programming", "Greedy", "Intervals", "Prefix Sum",
    "Bit Manipulation", "Matrix", "Dijkstra", "Sorting"
  ],

  cards: [
    {
      slug: "two-sum", title: "Two Sum", num: 1, difficulty: "Easy",
      example: { input: 'nums = [2,7,11,15], target = 9', output: '[0, 1]', note: 'nums[0] + nums[1] = 9' },
      category: "Arrays & Hashing", patterns: ["Hash Map / Set"],
      paraphrase: "Given an array of integers and a target, return the indices of the two entries that add up to the target. Exactly one valid pair exists and you can't reuse an element.",
      signals: ["“return indices” → must keep original order", "“two numbers add up to target” → pair sum", "needs O(1) complement lookup"],
      whyTagsFit: { "Hash Map / Set": "Scan once, store value→index; for each x check if target−x was already seen in O(1)." },
      whyNot: {
        "Two Pointers": "That needs a sorted array; sorting would destroy the indices the problem asks for (that's Two Sum II).",
        "Binary Search": "Would be O(n log n) and also loses the original indices."
      },
      approach: "One-pass hash map of value→index; look up target−x.",
      complexity: "O(n) time, O(n) space"
    },
    {
      slug: "contains-duplicate", title: "Contains Duplicate", num: 217, difficulty: "Easy",
      example: { input: 'nums = [1,2,3,1]', output: 'true', note: '1 appears twice' },
      category: "Arrays & Hashing", patterns: ["Hash Map / Set"],
      paraphrase: "Return true if any value in the array appears at least twice, and false if every element is distinct.",
      signals: ["“appears at least twice” → detect repeats", "membership test while scanning", "distinct vs duplicate"],
      whyTagsFit: { "Hash Map / Set": "Insert into a set as you scan; the first value already present is a duplicate." },
      whyNot: { "Sorting": "Sorting then scanning neighbors works but is O(n log n) vs a one-pass set." },
      approach: "Add each value to a set; report on first repeat.",
      complexity: "O(n) time, O(n) space"
    },
    {
      slug: "valid-anagram", title: "Valid Anagram", num: 242, difficulty: "Easy",
      example: { input: 's = "anagram", t = "nagaram"', output: 'true', note: 'same letters, reordered' },
      category: "Arrays & Hashing", patterns: ["Hash Map / Set"],
      paraphrase: "Decide whether two strings are anagrams — i.e., one is a rearrangement of the other's letters.",
      signals: ["“anagram / rearrangement” → compare letter counts", "order doesn't matter, multiplicity does"],
      whyTagsFit: { "Hash Map / Set": "Count each character (a 26-slot map) and compare the two count tables." },
      whyNot: { "Sorting": "Sorting both strings works (O(n log n)) but a count map is O(n)." },
      approach: "Tally character frequencies and compare.",
      complexity: "O(n) time, O(1) space (fixed alphabet)"
    },
    {
      slug: "valid-palindrome", title: "Valid Palindrome", num: 125, difficulty: "Easy",
      example: { input: 's = "A man, a plan, a canal: Panama"', output: 'true', note: 'reads the same backwards' },
      category: "Two Pointers", patterns: ["Two Pointers"],
      paraphrase: "Check whether a string reads the same forwards and backwards, considering only letters/digits and ignoring case.",
      signals: ["“palindrome” → compare from both ends", "in-place, O(1) space", "skip non-alphanumerics"],
      whyTagsFit: { "Two Pointers": "One pointer at each end moving inward compares mirrored characters in O(1) space." },
      whyNot: { "Stack": "A stack/reverse copy works but uses O(n) extra space instead of O(1)." },
      approach: "Converge left/right pointers, skipping non-alphanumerics.",
      complexity: "O(n) time, O(1) space"
    },
    {
      slug: "two-sum-ii-input-array-is-sorted", title: "Two Sum II", num: 167, difficulty: "Medium",
      example: { input: 'numbers = [2,7,11,15], target = 9', output: '[1, 2]', note: '1-indexed positions' },
      category: "Two Pointers", patterns: ["Two Pointers"],
      paraphrase: "Given a sorted array, return the 1-indexed positions of two numbers that add up to a target. Use constant extra space.",
      signals: ["input is “sorted”", "“O(1) space” rules out a hash map", "pair summing to target"],
      whyTagsFit: { "Two Pointers": "Because it's sorted, move the right pointer in when the sum is too big and the left pointer out when too small." },
      whyNot: { "Hash Map / Set": "Works but costs O(n) space; the sorted input enables an O(1)-space two-pointer scan." },
      approach: "Left/right pointers adjust based on sum vs target.",
      complexity: "O(n) time, O(1) space"
    },
    {
      slug: "3sum", title: "3Sum", num: 15, difficulty: "Medium",
      example: { input: 'nums = [-1,0,1,2,-1,-4]', output: '[[-1,-1,2],[-1,0,1]]', note: 'unique triplets summing to 0' },
      category: "Two Pointers", patterns: ["Two Pointers"],
      paraphrase: "Find every unique triplet in an array that sums to zero.",
      signals: ["“triplets” summing to a value", "“no duplicate” triplets → sort + skip equals", "reduces to repeated two-sum"],
      whyTagsFit: { "Two Pointers": "Sort, fix one element, then two-pointer the remainder to find pairs hitting the needed sum." },
      whyNot: { "Hash Map / Set": "Usable for the inner pair, but sorting + two pointers handles duplicates more cleanly." },
      approach: "Sort; fix i; converge two pointers; skip duplicates.",
      complexity: "O(n²) time, O(1) extra"
    },
    {
      slug: "longest-substring-without-repeating-characters", title: "Longest Substring Without Repeating Characters", num: 3, difficulty: "Medium",
      example: { input: 's = "abcabcbb"', output: '3', note: 'the substring "abc"' },
      category: "Sliding Window", patterns: ["Sliding Window", "Hash Map / Set"],
      paraphrase: "Find the length of the longest contiguous block of a string that contains no repeated characters.",
      signals: ["“longest contiguous substring” → window", "“without repeating” → window validity rule"],
      whyTagsFit: {
        "Sliding Window": "Grow a window from the right; when a repeat enters, shrink from the left until valid. Window size tracks the answer.",
        "Hash Map / Set": "A set / last-seen-index map detects a repeat inside the window in O(1)."
      },
      whyNot: { "Dynamic Programming": "No optimal-subproblem recurrence here; it's a moving window over the string." },
      approach: "Expand right; on duplicate, advance left past its last index; track max length.",
      complexity: "O(n) time, O(min(n, charset)) space"
    },
    {
      slug: "best-time-to-buy-and-sell-stock", title: "Best Time to Buy and Sell Stock", num: 121, difficulty: "Easy",
      example: { input: 'prices = [7,1,5,3,6,4]', output: '5', note: 'buy at 1, sell at 6' },
      category: "Sliding Window", patterns: ["Sliding Window"],
      paraphrase: "Given daily prices, find the maximum profit from a single buy followed by a later sell.",
      signals: ["“max profit”, buy before sell → order matters", "track the minimum so far"],
      whyTagsFit: { "Sliding Window": "A widening window from the cheapest day to today; track lowest price and best profit if selling now." },
      whyNot: { "Dynamic Programming": "Can be framed as DP, but a single min-tracking pass is the simplest correct view." },
      approach: "Track min price so far; best = max(best, price − min).",
      complexity: "O(n) time, O(1) space"
    },
    {
      slug: "valid-parentheses", title: "Valid Parentheses", num: 20, difficulty: "Easy",
      example: { input: 's = "([{}])"', output: 'true', note: 'every bracket matched in order' },
      category: "Stack", patterns: ["Stack"],
      paraphrase: "Given a string of brackets ()[]{}, decide whether they're opened and closed correctly and in the right nesting order.",
      signals: ["“matching / balanced” brackets", "most-recent open must close first → LIFO", "nesting"],
      whyTagsFit: { "Stack": "Push each opening bracket; on a closing bracket the top of the stack must be its match." },
      whyNot: { "Hash Map / Set": "A map pairs brackets, but you still need a stack to enforce order/nesting." },
      approach: "Push opens; pop and match on closes; stack must end empty.",
      complexity: "O(n) time, O(n) space"
    },
    {
      slug: "daily-temperatures", title: "Daily Temperatures", num: 739, difficulty: "Medium",
      example: { input: 'temperatures = [73,74,75,71,69,72,76,73]', output: '[1,1,4,2,1,1,0,0]', note: 'days to wait for a warmer day' },
      category: "Stack", patterns: ["Monotonic Stack"],
      paraphrase: "For each day, report how many days until a warmer temperature (0 if it never gets warmer).",
      signals: ["“next greater” element", "“days until warmer”", "resolve earlier items when a bigger value arrives"],
      whyTagsFit: { "Monotonic Stack": "Keep a decreasing stack of indices; when a warmer day comes, pop and record the day gap." },
      whyNot: { "Stack": "Right family, but it must be a monotonic (decreasing) stack, not a plain one." },
      approach: "Decreasing stack of indices; pop while current temp is higher.",
      complexity: "O(n) time, O(n) space"
    },
    {
      slug: "binary-search", title: "Binary Search", num: 704, difficulty: "Easy",
      example: { input: 'nums = [-1,0,3,5,9,12], target = 9', output: '4', note: 'nums[4] == 9' },
      category: "Binary Search", patterns: ["Binary Search"],
      paraphrase: "Given a sorted array and a target, return its index or −1, in O(log n).",
      signals: ["input is “sorted”", "“O(log n)” required", "halve the search space each step"],
      whyTagsFit: { "Binary Search": "Compare the middle element to the target and discard half the range each iteration." },
      whyNot: { "Two Pointers": "Two pointers scan O(n); the sorted input + O(log n) requirement demands halving." },
      approach: "Maintain lo/hi; move bounds by comparing mid to target.",
      complexity: "O(log n) time, O(1) space"
    },
    {
      slug: "koko-eating-bananas", title: "Koko Eating Bananas", num: 875, difficulty: "Medium",
      example: { input: 'piles = [3,6,7,11], h = 8', output: '4', note: 'smallest speed to finish within 8 hours' },
      category: "Binary Search", patterns: ["Binary Search"],
      paraphrase: "Pick the smallest eating speed so all banana piles are finished within h hours.",
      signals: ["“minimum rate such that” a condition holds", "answer is monotonic (feasible above a threshold)", "search over the answer, not the array"],
      whyTagsFit: { "Binary Search": "Binary-search the speed k over its value range; for each candidate test whether it finishes in time." },
      whyNot: { "Greedy": "There's no single greedy choice; you binary-search the answer and verify feasibility." },
      approach: "Binary search k in [1, maxPile]; check hours needed ≤ h.",
      complexity: "O(n log maxPile) time"
    },
    {
      slug: "number-of-islands", title: "Number of Islands", num: 200, difficulty: "Medium",
      example: { input: 'grid = [[1,1,0],[0,1,0],[0,0,1]]', output: '2', note: 'two separate land masses' },
      category: "Graphs", patterns: ["Graphs (DFS/BFS)"],
      paraphrase: "Count the islands in a grid of '1' (land) and '0' (water), where land connects horizontally and vertically.",
      signals: ["“count connected regions” in a grid", "flood the whole region from a cell", "mark visited"],
      whyTagsFit: { "Graphs (DFS/BFS)": "Each cell is a node connected to its 4 neighbors; flood-fill (DFS/BFS) each unvisited land cell to consume an island." },
      whyNot: { "Union Find": "Also valid (union adjacent land), but a flood fill is the most direct." },
      approach: "Scan grid; on unvisited land, DFS/BFS its whole island; count++.",
      complexity: "O(m·n) time"
    },
    {
      slug: "course-schedule", title: "Course Schedule", num: 207, difficulty: "Medium",
      example: { input: 'numCourses = 2, prerequisites = [[1,0]]', output: 'true', note: 'take 0, then 1' },
      category: "Graphs", patterns: ["Topological Sort", "Graphs (DFS/BFS)"],
      paraphrase: "Given courses and prerequisite pairs (to take a you must finish b first), decide whether you can finish all courses.",
      signals: ["“prerequisites / dependencies”", "“can you finish” = is it acyclic?", "directed edges"],
      whyTagsFit: {
        "Topological Sort": "A valid ordering exists iff the directed graph has no cycle — exactly what a topological sort detects.",
        "Graphs (DFS/BFS)": "You traverse a directed graph (Kahn's BFS on in-degrees, or DFS for back-edges)."
      },
      whyNot: { "Union Find": "Detects undirected cycles but ignores edge direction, which matters here." },
      approach: "Kahn's BFS on in-degrees; if processed < n there's a cycle → false.",
      complexity: "O(V + E) time"
    },
    {
      slug: "climbing-stairs", title: "Climbing Stairs", num: 70, difficulty: "Easy",
      example: { input: 'n = 3', output: '3', note: '1+1+1, 1+2, 2+1' },
      category: "1-D DP", patterns: ["Dynamic Programming"],
      paraphrase: "Count the distinct ways to climb n stairs taking 1 or 2 steps at a time.",
      signals: ["“how many ways” to reach n", "ways(n) = ways(n−1) + ways(n−2)", "overlapping subproblems"],
      whyTagsFit: { "Dynamic Programming": "Each step's count is the sum of the previous two — a Fibonacci recurrence built bottom-up." },
      whyNot: { "Backtracking": "Enumerating every path is exponential; DP reuses subresults in O(n)." },
      approach: "Roll two variables: cur = a + b.",
      complexity: "O(n) time, O(1) space"
    },
    {
      slug: "coin-change", title: "Coin Change", num: 322, difficulty: "Medium",
      example: { input: 'coins = [1,2,5], amount = 11', output: '3', note: '5 + 5 + 1' },
      category: "1-D DP", patterns: ["Dynamic Programming"],
      paraphrase: "Find the fewest coins needed to make a target amount given unlimited coins of each denomination; −1 if impossible.",
      signals: ["“fewest / minimum” to reach an amount", "unlimited reuse → unbounded knapsack", "build amounts 0..target"],
      whyTagsFit: { "Dynamic Programming": "dp[a] = 1 + min over coins of dp[a−coin]; subproblems overlap heavily." },
      whyNot: { "Greedy": "Largest-coin-first fails for denominations like [1,3,4] making 6 — you need DP." },
      approach: "Bottom-up dp over amounts 0..target.",
      complexity: "O(amount · coins) time"
    },
    {
      slug: "invert-binary-tree", title: "Invert Binary Tree", num: 226, difficulty: "Easy",
      example: { input: 'root = [4,2,7,1,3,6,9]', output: '[4,7,2,9,6,3,1]', note: 'left/right swapped everywhere' },
      category: "Trees", patterns: ["Trees (DFS)"],
      paraphrase: "Invert a binary tree so every left/right child pair is swapped (its mirror image).",
      signals: ["mirror / invert a tree", "do the same thing to every node", "recursion on children"],
      whyTagsFit: { "Trees (DFS)": "Recurse to each node and swap its left and right subtrees." },
      whyNot: { "BFS": "A level-order pass also works, but simple recursion (DFS) is the canonical solution." },
      approach: "Recursively swap children at every node.",
      complexity: "O(n) time"
    },
    {
      slug: "binary-tree-level-order-traversal", title: "Binary Tree Level Order Traversal", num: 102, difficulty: "Medium",
      example: { input: 'root = [3,9,20,null,null,15,7]', output: '[[3],[9,20],[15,7]]', note: 'values grouped by depth' },
      category: "Trees", patterns: ["BFS"],
      paraphrase: "Return the node values grouped level by level, from top to bottom.",
      signals: ["“level by level / level order”", "process all nodes at one depth together", "queue"],
      whyTagsFit: { "BFS": "A queue processes one full level at a time (using the current queue size as the level width)." },
      whyNot: { "Trees (DFS)": "DFS can do it with a depth index, but level grouping is naturally a BFS." },
      approach: "Queue; for each level pop its current size, collect, enqueue children.",
      complexity: "O(n) time"
    },
    {
      slug: "merge-intervals", title: "Merge Intervals", num: 56, difficulty: "Medium",
      example: { input: 'intervals = [[1,3],[2,6],[8,10]]', output: '[[1,6],[8,10]]', note: '[1,3] & [2,6] overlap' },
      category: "Intervals", patterns: ["Intervals"],
      paraphrase: "Merge all overlapping intervals in a list and return the non-overlapping result.",
      signals: ["“merge overlapping intervals”", "sort by start first", "extend current end on overlap"],
      whyTagsFit: { "Intervals": "Sort by start, then merge each interval into the last when its start ≤ the last end." },
      whyNot: { "Heap / Priority Queue": "Useful for room-counting variants, but plain sort+merge suffices here." },
      approach: "Sort by start; fold overlaps into the previous interval.",
      complexity: "O(n log n) time"
    },
    {
      slug: "single-number", title: "Single Number", num: 136, difficulty: "Easy",
      example: { input: 'nums = [4,1,2,1,2]', output: '4', note: 'duplicates cancel via XOR' },
      category: "Bit Manipulation", patterns: ["Bit Manipulation"],
      paraphrase: "Every element appears twice except one. Find the single element using O(1) extra space.",
      signals: ["“every element twice except one”", "“O(1) space” rules out a set", "pairs should cancel"],
      whyTagsFit: { "Bit Manipulation": "XOR of all numbers cancels duplicate pairs to 0, leaving the unique value." },
      whyNot: { "Hash Map / Set": "Counting works but needs O(n) space; XOR is O(1)." },
      approach: "Fold XOR across the array.",
      complexity: "O(n) time, O(1) space"
    }
  ]
};
