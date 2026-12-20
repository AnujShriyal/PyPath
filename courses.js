const tracks = []
function track(title,level,symbol,description,start=lessons.length){
 tracks.push({title,level,symbol,description,start})
}
function section(name,symbol){units.push([name,symbol,lessons.length])}
function exercise(title,idea,task,body,answer,hint,...cases){
 const [[x,y]]=cases
 const program=body+'\n\nprint(solve('+JSON.stringify(x)+'))'
 lessons.push([title,idea,task,program,String(y),hint,'cases:'+JSON.stringify(cases),program.replace('___',answer)])
}
track('Python Basics','Beginner','sprout','Start with your first line of code. Learn variables, loops and functions, then build two mini projects.',0)
track('Python Essentials','Intermediate','braces','Work with collections, handle errors and build reusable Python classes.')
section('Collections','layers')
exercise('Dictionaries','A dictionary maps unique keys to values. The |get(key, default)| method returns a fallback when a key is missing.','Look up the price of a fruit. Return 0 for unknown fruits.',
`def solve(fruit):
    prices = {"apple": 4, "pear": 3}
    return ___`,'prices.get(fruit, 0)','Call get on prices with fruit and a default of 0.',['apple',4],['pear',3],['lime',0])
exercise('Sets','A set stores each distinct value once. Converting a list to a set removes duplicates without preserving positions.','Count the unique entries in a list.',
`def solve(items):
    unique = ___
    return len(unique)`,'set(items)','Use set() with the list as its argument.',[[1,1,4],2],[[],0],[[2,2,2],1])
exercise('Tuples','A tuple groups values in fixed positions. Unpacking assigns each value to a matching name in one step.','Unpack a point into x and y. Return the difference x minus y.',
`def solve(point):
    x, y = ___
    return x - y`,'tuple(point)','Convert point into a tuple with tuple(point).',[[7,3],4],[[1,4],-3])
exercise('List comprehensions','A comprehension builds a new list. In |[n + 1 for n in nums if n > 0]| the condition selects positive values before adding one.','Return the squares of only the even numbers, keeping their order.',
`def solve(nums):
    return [___]`,'n*n for n in nums if n % 2 == 0','Use n*n as the expression and check n % 2 == 0.',[[1,2,4],'[4, 16]'],[[],'[]'],[[-2,3,0],'[4, 0]'])
section('Control & errors','shield-check')
exercise('While loops','A |while| loop repeats as long as its condition stays true. Change the value being tested so the loop eventually stops.','Count the digits in a positive integer by removing its last digit on every pass.',
`def solve(n):
    count = 0
    while n > 0:
        count += 1
        n = ___
    return count`,'n // 10','Floor division by 10 drops the last digit.',[365,3],[4,1],[1000,4])
exercise('Handling errors','A |try| block runs code that can fail. Catch a specific exception with |except| to recover from that error.','Convert text to an integer. Catch ValueError so invalid text returns 0.',
`def solve(text):
    try:
        return int(text)
    except ___:
        return 0`,'ValueError','Replace the blank with the exception class ValueError.',['oops',0],['42',42],['-4',-4])
exercise('Modules','A module is a collection of reusable Python definitions. After |import math| you can call functions such as |math.sqrt(9)|.','Use math.ceil to round a number up to the nearest integer.',
`import math

def solve(n):
    return ___`,'math.ceil(n)','Call math.ceil with n.',[2.1,3],[-2.3,-2],[5,5])
section('Objects & iterators','box')
exercise('Classes & objects','A class describes a type of object. Python calls |__init__| when creating an instance. The name |self| refers to that instance.','Store each starting balance on the account so a deposit of 5 updates the correct amount.',
`class Account:
    def __init__(self, start):
        ___

    def deposit(self, amount):
        self.balance += amount

def solve(start):
    account = Account(start)
    account.deposit(5)
    return account.balance`,'self.balance = start','Assign start to self.balance inside __init__.',[20,25],[0,5],[100,105])
exercise('Generators','A generator uses |yield| to produce one value at a time. Each request resumes the function where it paused.','Yield each positive number, then collect those values into a list.',
`def positives(nums):
    for n in nums:
        if n > 0:
            ___

def solve(nums):
    return list(positives(nums))`,'yield n','Use yield instead of return so the loop can resume.',[[-1,2,0,4],'[2, 4]'],[[],'[]'],[[-3],'[]'])
track('Data Structures & Algorithms','Intermediate +','network','Explore DSA in Python, from arrays and Big O to graph traversal and dynamic programming.')
section('Big O & arrays','chart-no-axes-column')
exercise('Time complexity','Big O describes how work grows with input size n. Indexing is O(1). One full scan is O(n). Two nested full scans do n × n comparisons, or O(n²).','Return the number of comparisons made by two full nested scans of n elements. Use a formula.',
`def solve(n):
    return ___`,'n * n','Multiply the number of outer steps by the number of inner steps.',[5,25],[0,0],[10,100])
exercise('Linear search','Python lists act like dynamic arrays. Read an index in O(1), or scan up to n elements in O(n). |enumerate| gives you both index and value.','Find the first index of 7. Return -1 when it is missing.',
`def solve(nums):
    for i, value in enumerate(nums):
        if ___:
            return i
    return -1`,'value == 7','Compare value with 7 using ==.',[[3,7,7],1],[[], -1],[[7],0],[[2,1],-1])
exercise('Prefix sums','A running sum stores the total through each position. With a leading zero, the sum from index a up to b (exclusive) is |prefix[b] - prefix[a]|. Building the array costs O(n) time and space.','Build the prefix array, starting with zero.',
`def solve(nums):
    prefix = [0]
    for n in nums:
        prefix.append(___)
    return prefix`,'prefix[-1] + n','Use index -1 for the latest total and add n.',[[3,1,4],'[0, 3, 4, 8]'],[[],'[0]'],[[-2,5],'[0, -2, 3]'])
exercise('Two pointers','Two indexes can move inward from opposite ends. A palindrome reads the same both ways. Comparing mirrored characters takes O(n) time and O(1) extra space.','Return 1 for a palindrome and 0 for a mismatch. Treat an empty string as a palindrome.',
`def solve(text):
    left, right = 0, len(text) - 1
    while left < right:
        if ___:
            return 0
        left += 1
        right -= 1
    return 1`,'text[left] != text[right]','Compare the characters at the two indexes using !=.',['level',1],['boat',0],['abca',0],['',1])
exercise('Sliding window','For a fixed window, add the incoming value and subtract the outgoing one. Each update takes O(1) time, so the whole scan is O(n).','Find the largest sum of three consecutive values. Assume at least three values.',
`def solve(nums):
    window = best = sum(nums[:3])
    for i in range(3, len(nums)):
        window += ___
        best = max(best, window)
    return best`,'nums[i] - nums[i-3]','The outgoing value is three indexes behind i.',[[1,2,3,8],13],[[-5,-2,-1,-7],-8],[[4,3,2,1,10],13])
section('Hashing & linear structures','layers')
exercise('Hash maps','Dictionaries use hashing to locate keys in O(1) time on average. A frequency map counts each distinct item in one pass.','Count occurrences of each letter and return the highest frequency, or 0 for empty text.',
`def solve(text):
    counts = {}
    for ch in text:
        counts[ch] = ___
    return max(counts.values(), default=0)`,'counts.get(ch, 0) + 1','Get the previous count with a default of zero, then increment it.',['banana',3],['',0],['abc',1])
exercise('Stacks','A stack removes the most recently added item first. List append and pop at the end take O(1) amortized time.','Use a stack to reverse a string by removing one letter per step.',
`def solve(text):
    stack = list(text)
    result = []
    while stack:
        result.append(___)
    return "".join(result)`,'stack.pop()','Use pop() with no index to remove the last letter.',['python','nohtyp'],['aba','aba'],['xy','yx'])
exercise('Queues','Queues serve the oldest item first. A deque supports constant-time insertion and removal at either end.','Move the first person to the back of a nonempty queue. Return the new front.',
`from collections import deque

def solve(line):
    queue = deque(line)
    queue.append(___)
    return queue[0]`,'queue.popleft()','Use popleft() to remove and return the oldest entry.',[['Ada','Sam','Jo'],'Sam'],[['Lee'],'Lee'],[[1,2],2])
exercise('Linked lists','Each node contains a value and a reference to the next node. The last link is None. Traversing n nodes takes O(n) time.','Follow the links and sum all node values. Here each node is a dictionary.',
`def solve(nums):
    node = None
    for n in reversed(nums):
        node = {"value": n, "next": node}
    total = 0
    while node:
        total += node["value"]
        node = ___
    return total`,'node["next"]','Read the next field of the current node.',[[2,3,7],12],[[],0],[[1,-1],0])
section('Search & sorting','arrow-down-wide-narrow')
exercise('Binary search','On a sorted array, compare the middle value with the target and discard half the remaining range. This takes O(log n) time.','Find 8 in a sorted list of distinct integers. Move the lower bound when the middle value is too small.',
`def solve(nums):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == 8:
            return mid
        if nums[mid] < 8:
            lo = ___
        else:
            hi = mid - 1
    return -1`,'mid + 1','Skip the middle value by moving one step to its right.',[[1,3,6,8],3],[[8,9,10],0],[[],-1],[[1,7],-1])
exercise('Insertion sort','Keep the left side sorted. Move each new item left until its neighbor is smaller or equal. Worst-case time is O(n²), with O(1) extra space.','Sort ascending by swapping adjacent items that are out of order.',
`def solve(nums):
    for i in range(1, len(nums)):
        j = i
        while j > 0 and ___:
            nums[j], nums[j-1] = nums[j-1], nums[j]
            j -= 1
    return nums`,'nums[j] < nums[j-1]','Move the current value left if it is smaller than its predecessor.',[[4,1,2],'[1, 2, 4]'],[[],'[]'],[[2,-1,2],'[-1, 2, 2]'])
exercise('Recursion','A recursive function calls itself on a smaller input until a base case stops it. Factorial multiplies n by the factorial of n − 1. This uses O(n) calls and stack space.','Compute factorial for nonnegative n. The factorial of zero is 1.',
`def solve(n):
    if n == 0:
        return 1
    return ___`,'n * solve(n - 1)','Multiply n by the result for n minus one.',[5,120],[0,1],[3,6])
exercise('Merge sort','Split the list in half, recursively sort each half and merge the sorted halves. Each level takes O(n) work across O(log n) levels.','Choose the smaller front element during the merge. Return a sorted list.',
`def solve(a):
    if len(a) < 2:
        return a
    mid = len(a) // 2
    left, right = solve(a[:mid]), solve(a[mid:])
    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        if ___:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    return out + left[i:] + right[j:]`,'left[i] <= right[j]','Compare left[i] and right[j]. Take the left item on a tie.',[[5,2,4,1],'[1, 2, 4, 5]'],[[],'[]'],[[2,1,2],'[1, 2, 2]'])
section('Trees & heaps','network')
exercise('Binary trees','A binary tree has at most two children per node. Here each node is [value, left, right], and [] means no child. Inorder traversal visits left, root, then right in O(n) time.','Return the inorder sequence by combining the two subtree lists with the root value between them.',
`def solve(tree):
    if not tree:
        return []
    value, left, right = tree
    return ___`,'solve(left) + [value] + solve(right)','Join three lists with +. Wrap the value in brackets.',[[2,[1,[],[]],[3,[],[]]],'[1, 2, 3]'],[[],'[]'],[[4,[],[1,[],[]]],'[4, 1]'])
exercise('Binary search trees','A search tree stores smaller values on the left and larger ones on the right. Searching follows one path. A balanced tree takes O(log n) time, while a chain takes O(n).','Return 1 if the tree contains 5 and 0 otherwise.',
`def solve(tree):
    while tree:
        value, left, right = tree
        if value == 5:
            return 1
        tree = left if ___ else right
    return 0`,'5 < value','Move left when the target is smaller than the current value.',[[8,[5,[],[]],[]],1],[[3,[],[5,[],[]]],1],[[7,[],[]],0])
exercise('Min heaps','A min heap keeps the smallest element at the root. Python’s heapq.heapify builds a heap in O(n), and each heappop removes the minimum in O(log n).','Remove the two smallest numbers and return their sum. The list contains at least two numbers.',
`import heapq

def solve(nums):
    heapq.heapify(nums)
    first = heapq.heappop(nums)
    return first + ___`,'heapq.heappop(nums)','Call heappop on the same heap a second time.',[[7,1,8,3],4],[[3,3,8],6],[[0,-2],-2])
section('Graphs','waypoints')
exercise('Depth-first search','A graph connects vertices with edges. An adjacency list stores each vertex’s neighbors. Depth-first search follows one branch before returning. A visited set prevents cycles. Time is O(V + E) for V vertices and E edges.','Count the vertices reachable from vertex 0, including 0. Each row lists outgoing neighbors.',
`def solve(graph):
    seen = set()
    def visit(v):
        if v in seen:
            return
        seen.add(v)
        for neighbor in graph[v]:
            ___
    visit(0)
    return len(seen)`,'visit(neighbor)','Call visit recursively for each neighbor.',[[[1],[2],[0],[]],3],[[[]],1],[[[1,2],[],[3],[]],4])
exercise('Breadth-first search','BFS processes vertices in layers with a queue. In an unweighted graph, the first visit gives the fewest edges from the source. Time is O(V + E).','Find the shortest distance from vertex 0 to the last vertex. Return -1 if unreachable.',
`from collections import deque

def solve(graph):
    queue = deque([(0, 0)])
    seen = {0}
    while queue:
        v, distance = queue.popleft()
        if v == len(graph) - 1:
            return distance
        for w in graph[v]:
            if w not in seen:
                seen.add(w)
                queue.append((w, ___))
    return -1`,'distance + 1','The neighbor is one edge farther away.',[[[1,2],[3],[3],[]],2],[[[],[]],-1],[[[]],0],[[[1,3],[2],[3],[]],1])
exercise('Dijkstra’s algorithm','For nonnegative edge weights, take the nearest pending vertex from a min heap. Relax an edge by updating its destination only when a cheaper route appears. Each edge is [destination, cost].','Return the lowest cost from vertex 0 to the last vertex, or -1 if unreachable.',
`import heapq

def solve(graph):
    best = {0: 0}
    heap = [(0, 0)]
    while heap:
        cost, v = heapq.heappop(heap)
        if cost != best[v]:
            continue
        for w, weight in graph[v]:
            candidate = ___
            if candidate < best.get(w, float("inf")):
                best[w] = candidate
                heapq.heappush(heap, (candidate, w))
    return best.get(len(graph)-1, -1)`,'cost + weight','Add the weight of the current edge to the cost of reaching v.',[[[[1,2],[2,9]],[[2,3]],[]],5],[[[],[]],-1],[[[[1,0]],[]],0])
section('Problem solving','puzzle')
exercise('Greedy algorithms','To attend as many non-overlapping meetings as possible, always pick the compatible meeting that ends earliest. This leaves the most room for later meetings. Sorting costs O(n log n).','Sort [start, end] pairs by end time. Meetings may touch at endpoints.',
`def solve(meetings):
    end = float("-inf")
    count = 0
    for a, b in sorted(meetings, key=lambda pair: ___):
        if a >= end:
            count += 1
            end = b
    return count`,'pair[1]','The lambda returns the second value in each pair.',[[[0,9],[1,3],[3,5],[5,7]],3],[[],0],[[[1,2],[1,3]],1])
exercise('Backtracking','Build a partial solution, explore it, then undo the last choice. For n positions with two options there are 2ⁿ complete paths.','Generate all binary strings of length n in order. Remove the last bit after exploring each branch.',
`def solve(n):
    result, bits = [], []
    def search():
        if len(bits) == n:
            result.append("".join(bits))
            return
        for bit in "01":
            bits.append(bit)
            search()
            ___
    search()
    return result`,'bits.pop()','Use pop on the bits list after search returns.',[2,"['00', '01', '10', '11']"],[1,"['0', '1']"],[0,"['']"])
exercise('Dynamic programming','Break a problem into smaller overlapping problems and reuse their answers. To climb n steps taking one or two at a time, the last move comes from n − 1 or n − 2. Keep just two counts for O(n) time and O(1) stored counts.','Count ways to reach step n. There is one way to stay at step zero.',
`def solve(n):
    a, b = 1, 1
    for step in range(2, n + 1):
        a, b = b, ___
    return b`,'a + b','Add the two previous counts. Python evaluates both right-hand expressions before assigning.',[5,8],[0,1],[1,1],[8,34])
exercise('Coin change','Let dp[x] be the fewest coins needed to make x. For each coin c that fits, try one coin plus dp[x − c]. This takes O(amount × number of coins) time.','Using unlimited coins of 1, 3 and 4, find the minimum number for a nonnegative amount. For 6, choosing 3 twice beats choosing 4 first.',
`def solve(amount):
    dp = [0] + [float("inf")] * amount
    for x in range(1, amount + 1):
        for coin in [1, 3, 4]:
            if coin <= x:
                dp[x] = min(dp[x], ___)
    return dp[amount]`,'1 + dp[x - coin]','Look up the subproblem after subtracting the coin, then add one.',[6,2],[0,0],[8,2],[2,2])
section('Practice challenges','trophy')
exercise('Two sum','Track earlier values in a dictionary. Each lookup asks whether a previous value completes the target sum. This takes O(n) expected time and O(n) space.','Return two distinct indexes whose values sum to 10. Return [] if there is no pair. Use the first match encountered.',
`def solve(nums):
    seen = {}
    for i, n in enumerate(nums):
        needed = ___
        if needed in seen:
            return [seen[needed], i]
        seen[n] = i
    return []`,'10 - n','Subtract the current value from the target.',[[3,1,7],'[0, 2]'],[[5,5],'[0, 1]'],[[5],'[]'],[[-1,11],'[0, 1]'])
exercise('Balanced brackets','Use a stack of opening brackets. A closing bracket must match the most recent opening bracket, and no opening brackets may remain at the end.','Return 1 for balanced round and square brackets and 0 otherwise.',
`def solve(text):
    stack = []
    pairs = {")": "(", "]": "["}
    for ch in text:
        if ch in pairs:
            if not stack or ___:
                return 0
        else:
            stack.append(ch)
    return int(not stack)`,'stack.pop() != pairs[ch]','Pop the most recent opener and compare it with pairs[ch].',['([])',1],['([)]',0],[']',0],['(',0],['()[]',1])
tracks.forEach((t,i)=>t.end=tracks[i+1]?.start??lessons.length)

// Worked examples and step-by-step plans for the function exercises.
const examples = [
["def solve(key):\n    ages = {\"Jo\": 12}\n    return ages.get(key, -1)\n\nprint(solve(\"Lee\"))","-1","Define a function named solve with one parameter. Here Lee is missing, so get returns the fallback. For your own lookup, store apple at 4 and pear at 3."],
["tags = [\"a\", \"a\", \"b\"]\nprint(len(set(tags)))","2","The set contains a and b. First remove repeats, then count the remaining items."],
["pair = (8, 2)\na, b = pair\nprint(a + b)","10","The first position goes into a and the second into b. You can unpack a two-item list the same way."],
["print([n + 1 for n in [1, 3, 5] if n > 1])","[4, 6]","Read the loop first. Keep 3 and 5 because they pass the test, then add one to each. Change both the filter and expression in your version."],
["n = 42\nwhile n > 0:\n    print(n)\n    n = n // 10","42\n4","Floor division drops the last digit of a positive integer. The sequence ends at zero. Count each pass instead of printing n."],
["try:\n    print(int(\"hi\"))\nexcept ValueError:\n    print(\"Invalid\")","Invalid","int converts digit strings to integers. Invalid text raises ValueError and transfers control to the except block. Return a number from both paths in your solution."],
["import math\nprint(math.floor(4.8))","4","The module name comes before the dot. floor rounds down. Use ceil for the opposite direction, including for negative numbers."],
["class Bag:\n    def __init__(self, n):\n        self.items = n\n\nb = Bag(2)\nb.items += 1\nprint(b.items)","3","Calling Bag(2) runs its initializer with n set to 2. For the exercise, create an Account class with a balance and a deposit method. In solve, create an account with the supplied balance, deposit 5, and return the new balance."],
["def twice(nums):\n    for n in nums:\n        yield n * 2\n\nprint(list(twice([2, 4])))","[4, 8]","list requests values until the generator ends. Write a helper that yields a value only if it passes your condition. Return a list of those values from solve."],
["pairs = 0\nfor a in range(3):\n    for b in range(3):\n        pairs += 1\nprint(pairs)","9","Each of the three outer passes does three inner steps. Generalize that multiplication to n so your function can return the count without running the loops."],
["for i, item in enumerate([\"a\", \"b\"]):\n    if item == \"b\":\n        print(i)\n        break","1","The index starts at zero. A return inside a function can stop the search immediately, just as break exits this loop. Return the missing marker after the loop."],
["totals = [0]\ntotals.append(totals[-1] + 4)\ntotals.append(totals[-1] + 2)\nprint(totals)","[0, 4, 6]","Index -1 selects the last total. Put the repeated append into a loop and return the entire list, including the initial zero."],
["word = \"noon\"\nfor i in range(2):\n    print(word[i], word[-1-i])","n n\no o","Start at indexes 0 and len(text) − 1. Compare, move both inward, and stop when they meet or cross. A mismatch can end the search early."],
["a = [4, 2, 7]\nfirst = sum(a[:2])\nprint(first - a[0] + a[2])","9","The first two values sum to 6. Removing 4 and adding 7 gives 9. For width three, initialize the best sum from the first three elements so all-negative inputs work too."],
["counts = {}\nfor n in [4, 4, 2]:\n    counts[n] = counts.get(n, 0) + 1\nprint(counts)","{4: 2, 2: 1}","The first 4 starts with a count of zero. The next finds the existing count. Use max(counts.values(), default=0) to get the largest frequency safely."],
["stack = [\"a\", \"b\"]\nprint(stack.pop())\nprint(stack)","b\n['a']","Turn the word into a list with list(text). Pop until the stack is empty, saving each removed item. Use \"\".join(items) to combine characters into a string."],
["from collections import deque\nq = deque([1, 2, 3])\nprint(q.popleft())\nprint(q[0])","1\n2","popleft removes the front item and returns it. To rotate the queue, append that item at the back before reading the front."],
["tail = {\"value\": 8, \"next\": None}\nhead = {\"value\": 3, \"next\": tail}\nprint(head[\"next\"][\"value\"])","8","The next field points to another node. Build the list from right to left using reversed(nums), starting with None. Walk from the head, adding each value and moving to the next node."],
["a = [2, 5, 9, 12]\nlo, hi = 0, len(a) - 1\nmid = (lo + hi) // 2\nprint(mid, a[mid])","1 5","For a target of 9, the value 5 is too small, so the next search starts at index 2. While lo ≤ hi, recompute mid. Return the matching index, shrink the range on a miss, or return -1 when it becomes empty."],
["a = [5, 2]\na[0], a[1] = a[1], a[0]\nprint(a)","[2, 5]","Python reads both right-hand values before assigning. Start at index 1. For each item, swap it left while there is a larger neighbor. Stop before crossing index 0."],
["def countdown(n):\n    if n == 0:\n        return 0\n    return n + countdown(n - 1)\n\nprint(countdown(3))","6","The calls expand to 3 + 2 + 1 + 0. Factorial uses multiplication, so its base case must return 1."],
["left, right = [1, 5], [3, 4]\nprint(min(left[0], right[0]))\nprint(left[1:] + right)","1\n[5, 3, 4]","The first value chosen is 1. Compare 5 with 3 next. Recurse until each half has at most one item. Merge using two indexes, advancing only the one you picked, then append any leftover items."],
["node = [7, [3, [], []], []]\nvalue, left, right = node\nprint(left[0], value)","3 7","For an empty tree return []. Otherwise unpack each node. Visit the left child recursively, add the current value, then visit the right child."],
["tree = [6, [2, [], []], [9, [], []]]\nvalue, left, right = tree\nprint(left[0] if 2 < value else right[0])","2","While the current tree is nonempty, unpack the root and both children. If you find the target, return 1. Otherwise follow only the possible side. Return 0 when that side is empty."],
["import heapq\na = [6, 2, 4]\nheapq.heapify(a)\nprint(heapq.heappop(a))\nprint(a[0])","2\n4","After removing 2 the next minimum is 4. heapify changes the input list in place. Save each removed value before adding them."],
["graph = [[1, 2], [], [1]]\nseen = {0}\nfor w in graph[0]:\n    seen.add(w)\nprint(len(seen))","3","This visits only immediate neighbors. To go deeper, define visit(v) inside solve. Skip previously seen vertices, mark v before recursing, then visit every outgoing neighbor. Start at 0 and return the size of seen."],
["from collections import deque\nq = deque([(0, 0)])\nv, depth = q.popleft()\nq.append((2, depth + 1))\nprint(q[0])","(2, 1)","Store pairs of vertex and distance. Start at (0, 0). Remove from the front and enqueue unseen neighbors at the next distance. Mark them when enqueuing. Stop on reaching the last vertex."],
["import heapq\npending = [(9, 2)]\nheapq.heappush(pending, (2 + 3, 2))\nprint(heapq.heappop(pending))","(5, 2)","A cheaper route to vertex 2 is removed first. Start with best = {0: 0} and a heap containing (0, 0). Pop the cheapest pair. Skip outdated costs. For each edge, save and push improvements. Use infinity for unknown costs."],
["meetings = [[1, 8], [2, 3]]\nprint(sorted(meetings, key=lambda m: m[1]))","[[2, 3], [1, 8]]","The small function after key returns the end time. Keep track of the last accepted end, starting at negative infinity. Count a meeting if its start is at least that end, then update the end."],
["path = [\"0\"]\nfor bit in \"01\":\n    path.append(bit)\n    print(\"\".join(path))\n    path.pop()","00\n01","Popping restores the original prefix before the next choice. Use a nested recursive function to extend the prefix until its length reaches n. Save each completed string and return before exploring more choices."],
["ways = [1, 1]\nfor step in range(2, 5):\n    ways.append(ways[-1] + ways[-2])\nprint(ways)","[1, 1, 2, 3, 5]","Step 4 has five routes. To avoid storing the entire list, keep only the last two counts. Update both at once using a, b = b, a + b."],
["dp = [0, 1, 2, 1]\nprint(min(1 + dp[3], 1 + dp[1]))","2","With coins of 1 and 3, making 4 takes two coins. In the exercise, initialize dp[0] to zero and larger entries to infinity. Fill amounts in ascending order and try every coin that fits."],
["seen = {4: 0}\ncurrent = 6\nprint(seen[10 - current])","0","The map holds a value and its earlier index. Look for the missing partner before inserting the current value so a number cannot pair with itself. Return the earlier index first."],
["pairs = {\")\": \"(\", \"]\": \"[\"}\nstack = [\"(\"]\nprint(stack.pop() == pairs[\")\"])","True","Push opening brackets. Before popping for a closing bracket, check the stack is nonempty. Reject a mismatch immediately. At the end return 1 only for an empty stack."]
]
examples.forEach((row,i)=>lessons[tracks[1].start+i].push(...row))
