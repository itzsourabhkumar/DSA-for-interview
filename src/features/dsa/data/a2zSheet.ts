/**
 * Striver's A2Z DSA Sheet — topic order and problem list.
 *
 * Order matters: the scheduler assigns target dates by walking this structure
 * top to bottom. Question IDs are derived from position (step.subStep.index),
 * so append new questions at the end of a sub-step rather than inserting in the
 * middle if you want to keep existing saved progress aligned.
 */

export interface RawSubStep {
  title: string;
  questions: string[];
}

export interface RawStep {
  title: string;
  subSteps: RawSubStep[];
}

export const SHEET_URL = 'https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2';

export const A2Z_SHEET: RawStep[] = [
  {
    title: 'Learn the Basics',
    subSteps: [
      {
        title: 'Things to Know in C++/Java/Python or any language',
        questions: [
          'User Input / Output',
          'Data Types',
          'If Else statements',
          'Switch Statement',
          'What are arrays, strings?',
          'For loops',
          'While loops',
          'Functions (Pass by Reference and Value)',
          'Time Complexity [Learn Basics, and then analyse in next Steps]',
        ],
      },
      {
        title: 'Build-up Logical Thinking',
        questions: ['Patterns'],
      },
      {
        title: 'Learn STL / Java-Collections or similar thing in your language',
        questions: ['C++ STL', 'Java Collections'],
      },
      {
        title: 'Know Basic Maths',
        questions: [
          'Count Digits',
          'Reverse a Number',
          'Check Palindrome',
          'GCD Or HCF',
          'Armstrong Numbers',
          'Print all Divisors',
          'Check for Prime',
        ],
      },
      {
        title: 'Learn Basic Recursion',
        questions: [
          'Understand recursion by print something N times',
          'Print name N times using recursion',
          'Print 1 to N using recursion',
          'Print N to 1 using recursion',
          'Sum of first N Natural Numbers',
          'Factorial of N numbers',
          'Reverse an array',
          'Check if a string is palindrome or not',
          'Fibonacci Number',
        ],
      },
      {
        title: 'Learn Basic Hashing',
        questions: [
          'Hashing Theory',
          'Counting frequencies of array elements',
          'Find the highest/lowest frequency element',
        ],
      },
    ],
  },
  {
    title: 'Learn Important Sorting Techniques',
    subSteps: [
      {
        title: 'Sorting-I',
        questions: ['Selection Sort', 'Bubble Sort', 'Insertion Sort'],
      },
      {
        title: 'Sorting-II',
        questions: ['Merge Sort', 'Recursive Bubble Sort', 'Recursive Insertion Sort', 'Quick Sort'],
      },
    ],
  },
  {
    title: 'Solve Problems on Arrays [Easy → Medium → Hard]',
    subSteps: [
      {
        title: 'Easy',
        questions: [
          'Largest Element in an Array',
          'Second Largest Element in an Array without sorting',
          'Check if the array is sorted',
          'Remove duplicates from Sorted array',
          'Left Rotate an array by one place',
          'Left rotate an array by D places',
          'Move Zeros to end',
          'Linear Search',
          'Find the Union',
          'Find missing number in an array',
          'Maximum Consecutive Ones',
          'Find the number that appears once, and other numbers twice',
          'Longest subarray with given sum K (positives)',
          'Longest subarray with sum K (Positives + Negatives)',
        ],
      },
      {
        title: 'Medium',
        questions: [
          '2Sum Problem',
          "Sort an array of 0's, 1's and 2's",
          'Majority Element (>n/2 times)',
          "Kadane's Algorithm, maximum subarray sum",
          'Print subarray with maximum subarray sum (extended version of above problem)',
          'Stock Buy and Sell',
          'Rearrange the array in alternating positive and negative items',
          'Next Permutation',
          'Leaders in an Array problem',
          'Longest Consecutive Sequence in an Array',
          'Set Matrix Zeros',
          'Rotate Matrix by 90 degrees',
          'Print the matrix in spiral manner',
          'Count subarrays with given sum',
        ],
      },
      {
        title: 'Hard',
        questions: [
          "Pascal's Triangle",
          'Majority Element (n/3 times)',
          '3-Sum Problem',
          '4-Sum Problem',
          'Largest Subarray with 0 Sum',
          'Count number of subarrays with given XOR K',
          'Merge Overlapping Subintervals',
          'Merge two Sorted Arrays Without Extra Space',
          'Find the repeating and missing number',
          'Count Inversions',
          'Reverse Pairs',
          'Maximum Product Subarray',
        ],
      },
    ],
  },
  {
    title: 'Binary Search [1D, 2D Arrays, Search Space]',
    subSteps: [
      {
        title: 'BS on 1D Arrays',
        questions: [
          'Binary Search to find X in sorted array',
          'Implement Lower Bound',
          'Implement Upper Bound',
          'Search Insert Position',
          'Floor / Ceil in Sorted Array',
          'Find the first or last occurrence of a given number in a sorted array',
          'Count occurrences of a number in a sorted array with duplicates',
          'Search in Rotated Sorted Array I',
          'Search in Rotated Sorted Array II',
          'Find minimum in Rotated Sorted Array',
          'Find out how many times has an array been rotated',
          'Single element in a Sorted Array',
          'Find peak element',
        ],
      },
      {
        title: 'BS on Answers',
        questions: [
          'Find square root of a number in log n',
          'Find the Nth root of a number using binary search',
          'Koko Eating Bananas',
          'Minimum days to make M bouquets',
          'Find the smallest Divisor',
          'Capacity to Ship Packages within D Days',
          'Kth Missing Positive Number',
          'Aggressive Cows',
          'Book Allocation Problem',
          'Split array - Largest Sum',
          "Painter's partition",
          'Minimize Max Distance to Gas Station',
          'Median of 2 sorted arrays',
          'Kth element of 2 sorted arrays',
        ],
      },
      {
        title: 'BS on 2D Arrays',
        questions: [
          "Find the row with maximum number of 1's",
          'Search in a 2D matrix',
          'Search in a row and column wise sorted matrix',
          'Find Peak Element (2D Matrix)',
          'Matrix Median',
        ],
      },
    ],
  },
  {
    title: 'Strings [Basic and Medium]',
    subSteps: [
      {
        title: 'Basic and Easy String Problems',
        questions: [
          'Remove outermost Parentheses',
          'Reverse words in a given string / Palindrome Check',
          'Largest odd number in a string',
          'Longest Common Prefix',
          'Isomorphic String',
          'Check whether one string is a rotation of another',
          'Check if two strings are anagram of each other',
        ],
      },
      {
        title: 'Medium String Problems',
        questions: [
          'Sort Characters by frequency',
          'Maximum Nesting Depth of Parentheses',
          'Roman Number to Integer and vice versa',
          'Implement Atoi',
          'Count Number of Substrings',
          'Longest Palindromic Substring [Do it without DP]',
          'Sum of Beauty of all substrings',
          'Reverse Every Word in A String',
        ],
      },
    ],
  },
  {
    title: 'Learn LinkedList [Single LL, Double LL, Medium, Hard Problems]',
    subSteps: [
      {
        title: 'Learn 1D LinkedList',
        questions: [
          'Introduction to LinkedList',
          'Inserting a node in LinkedList',
          'Deleting a node in LinkedList',
          'Find the length of the LinkedList',
          'Search an element in the LL',
        ],
      },
      {
        title: 'Learn Doubly LinkedList',
        questions: ['Introduction to DLL', 'Insert a node in DLL', 'Delete a node in DLL', 'Reverse a DLL'],
      },
      {
        title: 'Medium Problems of LL',
        questions: [
          'Middle of a LinkedList [Tortoise-Hare Method]',
          'Reverse a LinkedList [Iterative]',
          'Reverse a LL [Recursive]',
          'Detect a loop in LL',
          'Find the starting point in LL',
          'Length of Loop in LL',
          'Check if LL is palindrome or not',
          'Segregate odd and even nodes in LL',
          'Remove Nth node from the back of the LL',
          'Delete the middle node of LL',
          'Sort LL',
          "Sort a LL of 0's, 1's and 2's by changing links",
          'Find the intersection point of Y LL',
          'Add 1 to a number represented by LL',
          'Add 2 numbers in LL',
        ],
      },
      {
        title: 'Medium Problems of DLL',
        questions: [
          'Delete all occurrences of a key in DLL',
          'Find pairs with given sum in DLL',
          'Remove duplicates from sorted DLL',
        ],
      },
      {
        title: 'Hard Problems of LL',
        questions: [
          'Reverse LL in group of given size K',
          'Rotate a LL',
          'Flattening of LL',
          'Clone a Linked List with random and next pointer',
        ],
      },
    ],
  },
  {
    title: 'Recursion [Pattern-wise]',
    subSteps: [
      {
        title: 'Get a Strong Hold',
        questions: [
          'Recursive Implementation of atoi()',
          'Pow(x, n)',
          'Count Good Numbers',
          'Sort a stack using recursion',
          'Reverse a stack using recursion',
        ],
      },
      {
        title: 'Subsequences Pattern',
        questions: [
          'Generate all binary strings',
          'Generate Parentheses',
          'Print all subsequences / Power Set',
          'Learn All Patterns of Subsequences (Theory)',
          'Count all subsequences with sum K',
          'Check if there exists a subsequence with sum K',
          'Combination Sum',
          'Combination Sum-II',
          'Subset Sum-I',
          'Subset Sum-II',
          'Combination Sum - III',
          'Letter Combinations of a Phone number',
        ],
      },
      {
        title: 'Trying out all Combos / Hard',
        questions: [
          'Palindrome Partitioning',
          'Word Search',
          'N Queen',
          'Rat in a Maze',
          'Word Break',
          'M Coloring Problem',
          'Sudoku Solver',
          'Expression Add Operators',
        ],
      },
    ],
  },
  {
    title: 'Bit Manipulation [Concepts & Problems]',
    subSteps: [
      {
        title: 'Learn Bit Manipulation',
        questions: [
          'Introduction to Bit Manipulation [Theory]',
          'Check if the i-th bit is set or not',
          'Check if a number is odd or not',
          'Check if a number is power of 2 or not',
          'Count the number of set bits',
          'Set / Unset the rightmost unset bit',
          'Swap two numbers',
          'Divide two integers without using multiplication, division and mod operator',
        ],
      },
      {
        title: 'Interview Problems',
        questions: [
          'Count number of bits to be flipped to convert A to B',
          'Find the number that appears odd number of times',
          'Power Set',
          'Find XOR of numbers from L to R',
          'Find the two numbers appearing odd number of times',
        ],
      },
      {
        title: 'Advanced Maths',
        questions: [
          'Print Prime Factors of a Number',
          'All Divisors of a Number',
          'Sieve of Eratosthenes',
          'Find Prime Factorisation of a Number using Sieve',
          'Power(n, x)',
        ],
      },
    ],
  },
  {
    title: 'Stack and Queues [Learning, Pre-In-Post-fix, Monotonic Stack, Implementation]',
    subSteps: [
      {
        title: 'Learning',
        questions: [
          'Implement Stack using Arrays',
          'Implement Queue using Arrays',
          'Implement Stack using Queue',
          'Implement Queue using Stack',
          'Implement Stack using LinkedList',
          'Implement Queue using LinkedList',
          'Check for balanced parentheses',
          'Implement Min Stack',
        ],
      },
      {
        title: 'Prefix, Infix, PostFix Conversion Problems',
        questions: [
          'Infix to Postfix Conversion using Stack',
          'Prefix to Infix Conversion',
          'Prefix to Postfix Conversion',
          'Postfix to Prefix Conversion',
          'Postfix to Infix',
          'Convert Infix To Prefix Notation',
        ],
      },
      {
        title: 'Monotonic Stack / Queue Problems [VVV. Imp]',
        questions: [
          'Next Greater Element',
          'Next Greater Element 2',
          'Next Smaller Element',
          'Number of NGEs to the right',
          'Trapping Rainwater',
          'Sum of subarray minimum',
          'Asteroid Collision',
          'Sum of subarray ranges',
          'Remove K Digits',
          'Largest rectangle in a histogram',
          'Maximal Rectangles',
        ],
      },
      {
        title: 'Implementation Problems',
        questions: [
          'Sliding Window maximum',
          'Stock span problem',
          'The Celebrity Problem',
          'LRU cache (IMPORTANT)',
          'LFU cache',
        ],
      },
    ],
  },
  {
    title: 'Sliding Window & Two Pointer Combined Problems',
    subSteps: [
      {
        title: 'Medium Problems',
        questions: [
          'Longest Substring Without Repeating Characters',
          'Max Consecutive Ones III',
          'Fruit Into Baskets',
          'Longest Repeating Character Replacement',
          'Binary Subarrays With Sum',
          'Count number of nice subarrays',
          'Number of substrings containing all three characters',
          'Maximum points you can obtain from cards',
        ],
      },
      {
        title: 'Hard Problems',
        questions: [
          'Longest Substring with At Most K Distinct Characters',
          'Subarrays with K Different Integers',
          'Minimum Window Substring',
          'Minimum Window Subsequence',
        ],
      },
    ],
  },
  {
    title: 'Heaps [Learning, Medium, Hard Problems]',
    subSteps: [
      {
        title: 'Learning',
        questions: [
          'Introduction to Priority Queues using Binary Heaps',
          'Min Heap and Max Heap Implementation',
          'Check if an array represents a min-heap or not',
          'Convert min Heap to max Heap',
        ],
      },
      {
        title: 'Medium Problems',
        questions: [
          'K-th Largest element in an array [use priority queue]',
          'Kth smallest element',
          'Sort K sorted array',
          'Merge M sorted Lists',
          'Replace each array element by its corresponding rank',
          'Task Scheduler',
          'Hands of Straights',
        ],
      },
      {
        title: 'Hard Problems',
        questions: [
          'Design Twitter',
          'Connect N ropes with minimal cost',
          'Kth largest element in a stream of running integers',
          'Maximum Sum Combination',
          'Find Median from Data Stream',
          'K most frequent elements',
        ],
      },
    ],
  },
  {
    title: 'Greedy Algorithms [Easy, Medium/Hard]',
    subSteps: [
      {
        title: 'Easy Problems',
        questions: [
          'Assign Cookies',
          'Fractional Knapsack Problem',
          'Greedy algorithm to find minimum number of coins',
          'Lemonade Change',
          'Valid Parenthesis Checker',
        ],
      },
      {
        title: 'Medium / Hard',
        questions: [
          'N meetings in one room',
          'Jump Game',
          'Jump Game 2',
          'Minimum number of platforms required for a railway',
          'Job sequencing Problem',
          'Candy',
          'Program for Shortest Job First (SJF) CPU Scheduling',
          'Program for Least Recently Used (LRU) Page Replacement Algorithm',
          'Insert Interval',
          'Merge Intervals',
          'Non-overlapping Intervals',
        ],
      },
    ],
  },
  {
    title: 'Binary Trees [Traversals, Medium and Hard Problems]',
    subSteps: [
      {
        title: 'Traversals',
        questions: [
          'Introduction to Trees',
          'Binary Tree Representation in C++',
          'Binary Tree Representation in Java',
          'Binary Tree Traversals in Binary Tree',
          'Preorder Traversal of Binary Tree',
          'Inorder Traversal of Binary Tree',
          'Post-order Traversal of Binary Tree',
          'Level order Traversal / Level order traversal in spiral form',
          'Iterative Preorder Traversal of Binary Tree',
          'Iterative Inorder Traversal of Binary Tree',
          'Post-order Traversal of Binary Tree using 2 stacks',
          'Post-order Traversal of Binary Tree using 1 stack',
          'Preorder, Inorder, and Postorder Traversal in one Traversal',
        ],
      },
      {
        title: 'Medium Problems',
        questions: [
          'Height of a Binary Tree',
          'Check if the Binary Tree is height-balanced or not',
          'Diameter of Binary Tree',
          'Maximum path sum',
          'Check if two trees are identical or not',
          'Zig Zag Traversal of Binary Tree',
          'Boundary Traversal of Binary Tree',
          'Vertical Order Traversal of Binary Tree',
          'Top View of Binary Tree',
          'Bottom View of Binary Tree',
          'Right / Left View of Binary Tree',
          'Symmetric Binary Tree',
        ],
      },
      {
        title: 'Hard Problems',
        questions: [
          'Root to Node Path in Binary Tree',
          'LCA in Binary Tree',
          'Maximum width of a Binary Tree',
          'Check for Children Sum Property',
          'Print all the Nodes at a distance of K in a Binary Tree',
          'Minimum time taken to BURN the Binary Tree from a Node',
          'Count total Nodes in a COMPLETE Binary Tree',
          'Requirements needed to construct a Unique Binary Tree | Theory',
          'Construct Binary Tree from Inorder and Preorder',
          'Construct the Binary Tree from Postorder and Inorder Traversal',
          'Serialize and Deserialize Binary Tree',
          'Morris Preorder Traversal of a Binary Tree',
          'Morris Inorder Traversal of a Binary Tree',
          'Flatten Binary Tree to LinkedList',
        ],
      },
    ],
  },
  {
    title: 'Binary Search Trees [Concept and Problems]',
    subSteps: [
      {
        title: 'Concepts',
        questions: [
          'Introduction to Binary Search Tree',
          'Search in a Binary Search Tree',
          'Find Min / Max in BST',
        ],
      },
      {
        title: 'Practice Problems',
        questions: [
          'Ceil in a Binary Search Tree',
          'Floor in a Binary Search Tree',
          'Insert a given Node in Binary Search Tree',
          'Delete a Node in Binary Search Tree',
          'Find K-th smallest / largest element in BST',
          'Check if a tree is a BST or BT',
          'LCA in Binary Search Tree',
          'Construct a BST from a preorder traversal',
          'Inorder Successor / Predecessor in BST',
          'BST Iterator',
          "Merge 2 BST's",
          'Two Sum in BST | Check if there exists a pair with Sum K',
          'Recover BST | Correct BST with two nodes swapped',
          'Largest BST in Binary Tree',
        ],
      },
    ],
  },
  {
    title: 'Graphs [Concepts & Problems]',
    subSteps: [
      {
        title: 'Learning',
        questions: [
          'Graph and Types',
          'Graph Representation | C++',
          'Graph Representation | Java',
          'Connected Components | Logic Explanation',
          'BFS',
          'DFS',
        ],
      },
      {
        title: 'Problems on BFS / DFS',
        questions: [
          'Number of Provinces',
          'Connected Components Problem in Matrix',
          'Rotten Oranges',
          'Flood Fill',
          'Cycle Detection in Undirected Graph (BFS)',
          'Cycle Detection in Undirected Graph (DFS)',
          '0/1 Matrix (BFS Problem)',
          'Surrounded Regions (DFS)',
          'Number of Enclaves [Flood fill implementation - multisource]',
          'Word Ladder - 1',
          'Word Ladder - 2',
          'Number of Distinct Islands [DFS multisource]',
          'Bipartite Graph (DFS)',
          'Cycle Detection in Directed Graph (DFS)',
        ],
      },
      {
        title: 'Topo Sort and Problems',
        questions: [
          'Topo Sort',
          "Kahn's Algorithm",
          'Cycle Detection in Directed Graph (BFS)',
          'Course Schedule - I',
          'Course Schedule - II',
          'Find eventual safe states',
          'Alien Dictionary',
        ],
      },
      {
        title: 'Shortest Path Algorithms and Problems',
        questions: [
          'Shortest Path in UG with unit weights',
          'Shortest Path in DAG',
          "Dijkstra's Algorithm",
          "Why Priority Queue is used in Dijkstra's Algorithm",
          'Shortest path in a binary maze',
          'Path with minimum effort',
          'Cheapest flights within K stops',
          'Network Delay Time',
          'Number of ways to arrive at destination',
          'Minimum steps to reach end from start by performing multiplication and mod operations with array elements',
          'Bellman Ford Algorithm',
          'Floyd Warshall Algorithm',
          'Find the city with the smallest number of neighbors in a threshold distance',
        ],
      },
      {
        title: 'Minimum Spanning Tree / Disjoint Set and Problems',
        questions: [
          'Minimum Spanning Tree',
          "Prim's Algorithm",
          'Disjoint Set [Union by Rank]',
          'Disjoint Set [Union by Size]',
          "Kruskal's Algorithm",
          'Number of operations to make network connected',
          'Most stones removed with same rows or columns',
          'Accounts Merge',
          'Number of Islands II',
          'Making a Large Island',
          'Swim in Rising Water',
        ],
      },
      {
        title: 'Other Algorithms',
        questions: ['Bridges in Graph', 'Articulation Point in Graph', "Kosaraju's Algorithm"],
      },
    ],
  },
  {
    title: 'Dynamic Programming [Patterns and Problems]',
    subSteps: [
      {
        title: 'Introduction to DP',
        questions: ['Dynamic Programming Introduction'],
      },
      {
        title: '1D DP',
        questions: [
          'Climbing Stairs',
          'Frog Jump (DP-3)',
          'Frog Jump with K distances (DP-4)',
          'Maximum sum of non-adjacent elements (DP-5)',
          'House Robber (DP-6)',
        ],
      },
      {
        title: '2D / 3D DP and DP on Grids',
        questions: [
          "Ninja's Training (DP-7)",
          'Grid Unique Paths: DP on Grids (DP-8)',
          'Unique Paths II (DP-9)',
          'Minimum path sum in Grid (DP-10)',
          'Minimum path sum in Triangular Grid (DP-11)',
          'Minimum / Maximum Falling Path Sum (DP-12)',
          '3-D DP: Ninja and his friends (DP-13)',
        ],
      },
      {
        title: 'DP on Subsequences',
        questions: [
          'Subset sum equal to target (DP-14)',
          'Partition Equal Subset Sum (DP-15)',
          'Partition Set Into 2 Subsets With Min Absolute Sum Diff (DP-16)',
          'Count Subsets with Sum K (DP-17)',
          'Count Partitions with Given Difference (DP-18)',
          '0/1 Knapsack (DP-19)',
          'Minimum Coins (DP-20)',
          'Target Sum (DP-21)',
          'Coin Change 2 (DP-22)',
          'Unbounded Knapsack (DP-23)',
          'Rod Cutting Problem (DP-24)',
        ],
      },
      {
        title: 'DP on Strings',
        questions: [
          'Longest Common Subsequence (DP-25)',
          'Print Longest Common Subsequence (DP-26)',
          'Longest Common Substring (DP-27)',
          'Longest Palindromic Subsequence (DP-28)',
          'Minimum insertions to make string palindrome (DP-29)',
          'Minimum Insertions / Deletions to Convert String (DP-30)',
          'Shortest Common Supersequence (DP-31)',
          'Distinct Subsequences (DP-32)',
          'Edit Distance (DP-33)',
          'Wildcard Matching (DP-34)',
        ],
      },
      {
        title: 'DP on Stocks',
        questions: [
          'Best Time to Buy and Sell Stock (DP-35)',
          'Buy and Sell Stock - II (DP-36)',
          'Buy and Sell Stocks III (DP-37)',
          'Buy and Sell Stock IV (DP-38)',
          'Buy and Sell Stocks With Cooldown (DP-39)',
          'Buy and Sell Stocks With Transaction Fee (DP-40)',
        ],
      },
      {
        title: 'DP on LIS',
        questions: [
          'Longest Increasing Subsequence (DP-41)',
          'Printing Longest Increasing Subsequence (DP-42)',
          'Longest Increasing Subsequence (DP-43) [Binary Search]',
          'Largest Divisible Subset (DP-44)',
          'Longest String Chain (DP-45)',
          'Longest Bitonic Subsequence (DP-46)',
          'Number of Longest Increasing Subsequences (DP-47)',
        ],
      },
      {
        title: 'MCM DP | Partition DP',
        questions: [
          'Matrix Chain Multiplication (DP-48)',
          'Matrix Chain Multiplication | Bottom-Up (DP-49)',
          'Minimum Cost to Cut the Stick (DP-50)',
          'Burst Balloons (DP-51)',
          'Evaluate Boolean Expression to True (DP-52)',
          'Palindrome Partitioning - II (DP-53)',
          'Partition Array for Maximum Sum (DP-54)',
        ],
      },
      {
        title: 'DP on Squares',
        questions: [
          "Maximum Rectangle Area with all 1's (DP-55)",
          'Count Square Submatrices with All Ones (DP-56)',
        ],
      },
    ],
  },
  {
    title: 'Tries',
    subSteps: [
      {
        title: 'Theory',
        questions: ['Implement TRIE | INSERT | SEARCH | STARTSWITH'],
      },
      {
        title: 'Problems',
        questions: [
          'Implement Trie - 2 (Prefix Tree)',
          'Longest String with All Prefixes',
          'Number of Distinct Substrings in a String',
          'Power Set (this is very important)',
          'Maximum XOR of two numbers in an array',
          'Maximum XOR with an element from an array',
        ],
      },
    ],
  },
  {
    title: 'Strings [Advanced / Hard]',
    subSteps: [
      {
        title: 'Hard Problems',
        questions: [
          'Minimum number of bracket reversals needed to make an expression balanced',
          'Count and Say',
          'Hashing in Strings | Theory',
          'Rabin Karp',
          'Z-Function',
          'KMP Algorithm / LPS (pi) array',
          'Shortest Palindrome',
          'Longest Happy Prefix',
        ],
      },
    ],
  },
];
