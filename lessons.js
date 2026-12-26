/* Each lesson contains a definition, a worked example, a Telugu recap and
   three short checks. The last field on each check explains the answer.
   The first option here is correct. The quiz engine shuffles it on screen. */
const Lessons = (() => {
  const rows = `
# Artificial Intelligence
Machine Learning|ML,machine learning algorithms|Machine learning uses examples to learn patterns that help a computer make predictions on new data.|A spam filter studies emails labelled spam or safe. It learns which patterns occur in each group, then predicts a label for a new email.|Computer ki examples chupisthe, vatilo patterns nerchukoni kotha data meeda prediction chestundi. Spam filter oka example.
Which learning method uses labelled examples?|Supervised learning|Clustering|Random search|Manual sorting|Supervised learning pairs each input with a known target.
Which data should be held back for the final evaluation?|Test data|Training data|Only duplicates|Only missing values|A separate test set measures performance on unseen examples.
A model memorizes training emails and fails on new ones. What happened?|Overfitting|Underflow|Indexing|Sorting|Overfitting means learning details that do not generalize well.

Artificial Intelligence|AI,artificial intelligence basics|Artificial intelligence is the field of building systems that perceive, reason, learn or choose actions to achieve goals.|A route planner compares possible roads, estimates travel cost and selects a route to your college.|AI system oka goal kosam information ni use chesi decision teesukuntundi. Route planner lo destination ki route select cheyyadam oka example.
What does an agent receive from its environment?|Percepts|Source code|Only rewards|Database keys|An agent observes its environment through sensors and acts through actuators.
Which task uses search over possible states?|Finding a path in a maze|Copying a file|Printing a constant|Changing font size|Search considers possible actions and their resulting states to reach a goal.
Which statement describes the relationship between AI and ML?|ML is a part of AI|AI is a part of ML|They are always identical|AI always needs training data|AI includes learning methods and other approaches such as rule-based reasoning.

Breadth-First Search|BFS,breadth first search|Breadth-first search visits vertices in increasing order of their distance in edges from the start.|A connects to B and C. B connects to D. Starting at A and considering B first gives A, B, C, D.|Munduga start node ki daggaralo unde neighbours ni visit chestam. Taruvata next level ki veltham.
Which structure usually holds the next vertices to visit?|Queue|Stack|Binary search tree|Call stack only|A FIFO queue processes earlier discoveries first.
What is guaranteed in an unweighted graph?|A path with the fewest edges to each reachable vertex|The lowest cost with arbitrary weights|A unique path|A sorted list of vertices|Level order gives the minimum edge count when each edge has the same cost.
When should a vertex be marked as discovered to avoid duplicate queue entries?|When it is enqueued|After every level|Only at the end|Only if it has no neighbours|Marking a vertex on discovery prevents other edges from adding it again.

Depth-First Search|DFS,depth first search|Depth-first search follows one branch as far as it can, then backtracks to explore alternatives.|A connects to B and C. B connects to D. Visiting B first gives A, B, D, C when D has no new neighbours.|Oka branch lo veelainanta lopaliki veltham. Inka daari lekapothe venakki vachi vere branch try chestam.
Which data structure supports iterative DFS?|Stack|FIFO queue only|Min heap only|Priority queue by distance|A stack returns the most recently added pending vertex first.
What is the next step when a branch has no unvisited neighbour?|Backtrack|Restart the entire graph|Delete the start node|Sort all edges|Backtracking returns to the most recent vertex with an unexplored choice.
Why record visited vertices?|To avoid revisiting cycles|To assign edge weights|To sort the graph|To guarantee shortest paths|A visited set prevents endless revisits in a cyclic graph.

Data Mining|DWDM,knowledge discovery|Data mining finds useful patterns or relationships in large collections of data.|A shop notices that customers who buy notebooks often buy pens. It checks how often they appear together before changing a display.|Chala records lo malli malli kanipinche patterns ni gurthinchatam data mining. Shop lo kalisi kone items ni chudachu.
Which task groups similar records without known labels?|Clustering|Classification|Regression|Compilation|Clustering finds groups by similarity without predefined classes.
What measures how frequently an itemset occurs across all transactions?|Support|Confidence|Recall|Latency|Support is the fraction of transactions that contain the itemset.
Which step handles missing values before mining?|Preprocessing|Deployment|Rendering|Encryption|Data preprocessing handles missing values, duplicates and inconsistencies.

# Data Structures
Data Structures|DS,DSA,data structure|A data structure organizes information so a program can access and update it in useful ways.|A college stores roll numbers in an array, tracks applications in a queue and represents course prerequisites with a graph.|Data ni ela arrange chestamo ade data structure. Manam cheyyalsina operation batti suitable structure choose chestam.
Which structure stores elements in consecutive indexed locations?|Array|Graph|Linked list|Binary tree|An array supports direct access to an element by index.
Which structure naturally represents a hierarchy of folders?|Tree|Queue|Stack|Flat character array|A tree represents parent and child relationships.
What does traversal mean?|Visiting the elements|Deleting every element|Compressing a file|Reversing a single bit|Traversal visits elements in a chosen order to inspect or process them.

Stack|stacks,LIFO,stack data structure|A stack stores items in last-in, first-out order. Both insertion and removal happen at the top.|Push 10, then 20, then 30. A pop returns 30 and the new top is 20. Undo in a text editor works in a similar order.|Plates okadani meeda okati pedite chivariga pettina plate mundu teestam. Stack lo kuda last item first bayataki vastundi.
Which operation reads the top without removing it?|Peek|Pop|Push|Enqueue|Peek returns the current top and leaves the size unchanged.
Push A, push B, pop, push C. Which item is now on top?|C|A|B|The stack is empty|Pop removes B. Pushing C then places C above A.
What is an attempt to pop an empty stack called?|Underflow|Overflow|Deadlock|Collision|Underflow occurs when a removal is attempted with no item available.

Queue|queues,FIFO,queue data structure|A queue stores items in first-in, first-out order. New items join at the rear and leave from the front.|A printer receives files A, B and C in that order. With a simple queue it prints A first, followed by B and C.|Ticket counter lo mundu line lo nilabadina vyakthiki mundu ticket istaru. Queue lo kuda first vachina item first velthundi.
Which operation adds an item at the rear?|Enqueue|Dequeue|Pop|Peek|Enqueue inserts a new item at the back.
After inserting 4, 7 and 9, which item leaves first?|4|7|9|None|Dequeue removes the oldest item from the front.
What is a benefit of a circular queue in an array?|Reusing positions freed at the front|Sorting on insertion|Removing every second element|Allowing infinite storage|Wrapping the indices around reuses empty array slots.

Linked List|linked lists,singly linked list|A linked list represents a sequence as nodes. Each node in a singly linked list stores data and a link to its successor.|To insert B between A and C, point B to C and change A’s next link to B. The order is now A, B, C.|Prathi node lo data tho paatu next node address untundi. Madhyalo add cheyyalante links marchali.
What does the head usually refer to?|The first node|The last node only|The total count|A sorted index|The head provides an entry point to the first node.
What marks the end of a typical non-circular list?|A null next link|A negative data value|The head link|An extra array|The last node has no successor, so its next link is null.
What is the worst-case time to find a value in an unsorted singly linked list?|O(n)|O(1)|O(log n)|O(n²)|An unsuccessful search may visit every node once.

Binary Search|binary searching|Binary search repeatedly halves a sorted search interval by comparing the target with its middle element.|Find 8 in [2, 4, 6, 8, 10]. The middle is 6. Keep the right half [8, 10]. Its lower middle is 8, so the target is found.|Sorted list lo middle value ni target tho compare chestam. Prathi step lo sagam elements pakkana pettachu.
What must hold for standard binary search on an array?|The values are sorted|All values are positive|The length is even|All values are distinct|Ordering tells us which half can safely be dropped.
In ascending order the target is below the middle value. Where do you search?|Left half|Right half|Both halves|Outside the array|Every element to the right is at least as large as the middle value.
What is the worst-case comparison count in big O terms?|O(log n)|O(n)|O(n log n)|O(n²)|Each comparison reduces the remaining interval by about half.

# Databases
Database Management Systems|DBMS,database management system,databases,database|A database management system is software that helps users define, store, update and retrieve data while controlling access and consistency.|A college database keeps students and courses in separate tables. An enrollment record links a student ID to a course ID.|College lo students records ni store cheyyadam, search cheyyadam, update cheyyadam kosam DBMS use chestam.
What does DBMS stand for?|Database Management System|Data Backup Management Service|Database Mapping Structure|Digital Binary Model System|A database management system manages stored data and access to it.
Which key uniquely identifies a row and cannot be null?|Primary key|Foreign key|Secondary index|Non-unique key|A primary key uniquely identifies each row and its columns cannot be null.
Which operation retrieves rows using SQL?|SELECT|DROP|DELETE|INSERT|SELECT returns the rows and columns requested by a query.

SQL Joins|joins,join,SQL,structured query language|A join combines rows from related tables according to a condition, such as matching student IDs.|An INNER JOIN between Students and Marks on student_id lists only students with matching marks. A LEFT JOIN also keeps students without marks.|Rendu tables lo common ID base chesi matching rows ni kalapadam join. Left join lo left table records anni untayi.
Which join keeps only matching pairs?|INNER JOIN|LEFT JOIN|FULL OUTER JOIN|CROSS JOIN|An inner join returns pairs that satisfy the join condition.
Which join preserves every row of the left table?|LEFT JOIN|INNER JOIN|CROSS JOIN with an empty right table|RIGHT JOIN only|A left join fills missing right-side columns with NULL.
A cross join combines 3 rows and 4 rows. How many rows result?|12|7|4|1|A cross join pairs every row of the first table with every row of the second.

Normalization|normalisation,database normalization,normal forms,1NF,2NF,3NF|Normalization organizes related facts into tables to reduce redundancy and prevent inconsistent updates.|Instead of repeating a department name for every student, store DepartmentID and Name in a department table and reference its ID from Students.|Okate department name chala sarlu repeat avvakunda separate table lo pedatham. Appudu name marchalante okka chota chalu.
What is a basic requirement of first normal form?|Atomic values in each field|Only one column per table|All values must be numbers|Every column must be a key|First normal form removes repeating groups and requires single values in each field.
Which dependency is ruled out by second normal form for non-prime attributes?|Partial dependency on a candidate key|Every functional dependency|Every foreign key|All full dependencies|In 2NF every non-prime attribute depends on the whole of each candidate key.
What happens when copies of the same fact are edited inconsistently?|Update anomaly|Deadlock|Stack overflow|Index scan|Redundant facts can produce update anomalies when only some copies change.

Transactions|ACID,ACID properties,database transactions,transaction|A transaction groups database operations into one logical unit of work. ACID describes the guarantees expected of a reliable transaction.|A transfer debits one account and credits another. If the credit fails before commit, the debit must also be rolled back.|Money transfer lo debit, credit rendu complete avvali. Okkati fail ayithe transaction ni rollback cheyyali.
Which property means all steps succeed together or none take effect?|Atomicity|Isolation|Durability|Availability|Atomicity prevents a partially completed transaction from being committed.
Which property protects committed changes against a crash?|Durability|Atomicity|Isolation|Concurrency|Durability keeps committed results through failures within the system’s guarantees.
What controls how concurrent transactions affect each other?|Isolation|Replication|Redundancy|Sorting|Isolation controls what one transaction can observe of another’s work.

ER Model|ER diagram,ER model,entity relationship model,entity relationship diagram|The entity–relationship model describes the objects in a problem, their attributes and the links between them before creating tables.|Student and Course are entities. Roll number is a student attribute. Enrolls is the relationship linking a student to a course.|Student, Course entities. Student ki roll number oka attribute. Student course lo join avvadam relationship.
What describes an entity’s property?|Attribute|Join|Cardinality ratio|Transaction|Attributes describe details such as a student’s name or ID.
One student can take many courses and each course can have many students. Which relationship fits?|Many-to-many|One-to-one|One-to-many only|Many-to-one only|Cardinality tells us how many instances can participate on each side.
What does a diamond denote in Chen notation?|Relationship|Entity|Attribute|Primary key|In Chen notation a rectangle represents an entity, a diamond a relationship and an oval an attribute.

# Operating Systems
Operating Systems|OS,operating system,operating system basics|An operating system manages hardware resources and provides services that programs use to run.|When you play music and type a document together, the OS schedules CPU time, allocates memory and manages audio and keyboard input.|Laptop lo music vintune typing cheyyagalugutham. Ee programs ki CPU time, memory, devices ni OS manage chestundi.
What is a process?|A program in execution|Only a source file|An unused device|A folder name|A process includes the running program, its memory and its execution state.
Which part manages core OS operations?|Kernel|Web page|Spreadsheet|Text document|The kernel manages privileged tasks such as scheduling and memory protection.
How can an application request a protected OS service?|System call|Variable declaration|Comment|File extension|System calls provide controlled access to services such as opening a file.

Deadlock|deadlocks,deadlock in OS|Deadlock occurs when a group of processes cannot proceed because each waits for a resource held by another in that group.|P1 holds a printer and requests a scanner. P2 holds the scanner and requests the printer. Neither releases its device, so both wait.|P1 daggara printer undi, P2 daggara scanner undi. Iddaru okari device kosam inkokaru wait chesthe pani aagipothundi.
Which is one necessary condition for resource deadlock?|Circular wait|Unlimited resources|Mandatory sharing|Immediate preemption|The four conditions are mutual exclusion, hold and wait, no preemption and circular wait.
Which technique can prevent circular wait?|Acquire resources in a fixed global order|Increase waiting time|Disable all interrupts|Use larger files|A consistent resource order prevents a cycle of requests.
What does the Banker’s algorithm check before allocation?|Whether the resulting state is safe|Whether memory is full|Whether the process is shortest|Whether the queue is sorted|Avoidance checks that some safe order exists in which all processes can finish.

CPU Scheduling|scheduling,FCFS,SJF,round robin,CPU scheduler|CPU scheduling chooses which ready process should run next. A policy can trade off response time, fairness and throughput.|With round robin and a 2 ms quantum, A needs 3 ms and B needs 2 ms. If both arrive together and A starts, the order is A for 2, B for 2, A for 1.|Ready ga unna processes lo next CPU evariki ivvalo scheduler decide chestundi. Round robin lo prati process ki oka time slice istharu.
Which policy selects the earliest arrival first?|FCFS|SJF|Highest priority first|Shortest remaining time|First come, first served follows ready queue arrival order.
What is the time limit per turn in round robin called?|Time quantum|Page size|Seek distance|Turnaround time|A time quantum limits how long a process can run in a single turn.
A process arrives at 2 ms and finishes at 11 ms. What is its turnaround time?|9 ms|13 ms|2 ms|11 ms|Turnaround time equals completion time minus arrival time.

Paging|pages,page replacement,page table,virtual memory|Paging divides virtual address space into equal-sized pages and physical memory into matching frames. A page table maps between them.|With a page size of 1,024 bytes, address 2,050 belongs to virtual page 2 at offset 2. If page 2 maps to frame 5, its physical address is 5,122.|Memory ni fixed size blocks ga divide chestam. Page table dwara virtual page ki physical frame kanukkuntam.
What is a physical memory block called in paging?|Frame|Segment register|Virtual page number|Process|Frames have the same size as pages in a paging system.
What changes during a normal page-to-frame translation?|Page number becomes a frame number|Offset doubles|Page size becomes zero|Every bit must change|The page table supplies a frame number and the offset stays the same.
What happens when a needed valid page is absent from RAM?|Page fault|Successful cache hit|Context creation|CPU shutdown|The OS handles the fault and can load the missing page from backing storage.

Process Synchronization|synchronisation,synchronization,critical section,mutex,semaphore,semaphores|Process synchronization coordinates concurrent access to shared resources so operations happen in a safe order.|Two threads read a counter of 5 and both write 6. A mutex around each read, increment and write ensures the final count is 7.|Rendu threads same counter ni okesari marchithe oka update miss avvachu. Mutex use chesi okkosari okka thread ki access istham.
What is the code that accesses shared data called?|Critical section|Idle loop|Boot sector|File header|A critical section contains operations that need coordination.
Which mechanism grants exclusive ownership of a protected region?|Mutex|Compiler|Page table|Router|A mutex allows a single owner at a time.
What describes a result that depends on unintended timing between threads?|Race condition|Paging|Compilation|Fragmentation|A race condition can occur when overlapping operations modify shared state without adequate synchronization.

# Computer Networks
Computer Networks|CN,computer network,networking,networks|A computer network connects devices that exchange data using agreed communication rules called protocols.|Your laptop sends a request through a Wi-Fi access point. A router forwards packets toward the web server, which sends a response.|Devices madhya data share cheyyadaniki network use chestam. Protocols ante data ela pampalo cheppe rules.
Which device forwards packets between IP networks?|Router|Repeater|Keyboard|Passive cable|Routers use network addresses and routing tables to choose the next hop.
What does LAN describe?|A network in a limited local area|A global satellite system only|An application process|A cable type|A local area network can connect devices in one lab or building.
What specifies the rules for communication?|Protocol|Monitor|Folder|Battery|Protocols define message formats and communication behaviour.

OSI Model|OSI,OSI layers,seven layers of OSI|The OSI model describes network communication using seven layers. Each layer provides services to the one above it.|A web message moves down the sending stack. The transport layer handles end-to-end transfer, the network layer handles routing and the physical layer sends signals.|Network communication ni edu layers ga divide chestaru. Prathi layer oka specific pani chestundi. Routing network layer pani.
Which layer handles logical addressing and routing?|Network|Physical|Presentation|Session|The network layer routes packets across networks.
Which layer works with frames on a local link?|Data link|Transport|Application|Session|The data link layer handles framing and local link delivery.
Which order goes from the lowest layer to the highest?|Physical, Data link, Network, Transport, Session, Presentation, Application|Application, Session, Physical, Transport, Network, Presentation, Data link|Network, Data link, Physical, Session, Presentation, Transport, Application|Data link, Physical, Application, Presentation, Network, Session, Transport|From bottom to top the initials are P, D, N, T, S, P, A.

TCP and UDP|TCP,UDP,TCP vs UDP,transmission control protocol|TCP provides a reliable, ordered byte stream. UDP sends independent datagrams without built-in delivery or ordering guarantees.|A file transfer can use TCP so lost segments are retransmitted. A live voice application can use UDP and skip late audio instead of waiting.|File motham correct order lo ravali ante TCP useful. Live call lo late audio kosam wait cheyyakunda UDP use cheyyachu.
Which protocol normally establishes a connection before transferring data?|TCP|UDP|IP|ARP|TCP normally uses a three-way handshake to establish a connection.
Which guarantee does UDP provide by itself?|Preserving datagram boundaries|Guaranteed delivery|Ordered delivery|Automatic retransmission|UDP preserves message boundaries but applications must handle loss if needed.
How does TCP recover missing data?|Retransmission|Ignoring all losses|Changing the file name|Disabling acknowledgements|Sequence numbers and acknowledgement information help TCP detect missing data and retransmit it.

HTTP|hypertext transfer protocol,HTTP protocol|HTTP is an application protocol in which a client makes requests and a server returns responses with status codes and optional content.|A browser requests GET /notes. The server replies with status 200 and the page. A missing resource may produce 404.|Browser page kosam request pampistundi. Server status code tho paatu response istundi. Ee communication ki HTTP rules untayi.
Which method is normally used to retrieve a resource?|GET|DELETE|PATCH|CONNECT|GET requests a representation of a resource.
Which status means the requested resource was not found?|404|200|201|301|Status 404 means Not Found. Status 200 indicates a successful request.
Where is HTTP placed in the OSI model?|Application layer|Physical layer|Network layer|Data link layer|HTTP defines the application-level exchange between clients and servers.

Leaky Bucket|traffic shaping,leaky bucket algorithm,token bucket|A leaky bucket traffic shaper buffers incoming packets and releases data at a controlled rate to smooth bursts.|An empty queue can hold 5 packets. If 7 arrive together before service, 5 fit and 2 are dropped. At one packet per second it drains in 5 seconds.|Oka bucket lo water entha fast ga posina chinna hole nundi controlled rate lo bayataki vastundi. Packets kuda queue nundi alage pampistham.
What is the main purpose of a leaky bucket shaper?|Smoothing bursty traffic|Assigning IP addresses|Translating names|Routing by distance|A fixed service rate smooths variations in incoming traffic while the queue has data.
What happens if an arriving packet cannot fit in the full bucket?|It is dropped in the basic model|The queue becomes infinite|All packets are duplicated|The link changes its address|A finite buffer cannot accept traffic beyond its available capacity.
Which alternative can accumulate unused transmission tokens for later bursts?|Token bucket|DNS|Round robin CPU scheduling|Binary search|A token bucket permits controlled bursts when enough tokens have accumulated.

# Programming
Java|java basics,java programming,JVM|Java is a programming language whose source code is usually compiled to bytecode and run by a Java Virtual Machine.|Save a class named Hello in Hello.java. Compile it with javac Hello.java, then run java Hello with a compatible runtime.|Java code ni compile chesthe bytecode vastundi. Compatible JVM unna computer lo aa bytecode run cheyyachu.
Which command compiles Java source files?|javac|java only|javadoc|jar|The javac compiler typically produces class files containing bytecode.
What does JVM mean?|Java Virtual Machine|Java Variable Method|Joint Version Manager|Java Visual Memory|A JVM executes Java bytecode on a host system.
Which keyword creates an instance of an ordinary Java class?|new|extends|return|import|The new expression creates an object and invokes a constructor.

Inheritance in Java|inheritance,java inheritance,inheritance in java,Java lo inheritance|Inheritance lets a subclass reuse accessible behaviour from a superclass and specialize it for a more specific type.|Animal defines eat(). Dog extends Animal. A Dog object can call the inherited eat() method and can define bark() as its own behaviour.|Parent class lo unna accessible methods ni child class reuse chesukovachu. Dog extends Animal ante Dog ki Animal behaviour vastundi.
Which keyword declares a Java class as a subclass of another class?|extends|imports|inherits|instanceof|A class uses extends to specify its direct superclass.
How many direct superclasses can a Java class have at most?|One|Two|Unlimited|Exactly three|Java permits one direct superclass, though a class can implement multiple interfaces.
What is redefining an inherited instance method with a matching signature called?|Overriding|Overloading|Boxing|Casting|Overriding lets a subclass provide a specialized implementation of an inherited method.

Object-Oriented Programming|OOP,OOPS,object oriented programming,object and class|Object-oriented programming models a problem as objects that combine state with operations on that state.|A BankAccount object stores a balance. A deposit method checks the amount and updates that balance. Different accounts hold different balances.|Object lo data, aa data meeda panichese methods kalisi untayi. Class oka design la untundi. Object aa design tho create chesina instance.
Which principle controls access to internal state through a public interface?|Encapsulation|Iteration|Recursion|Compilation|Encapsulation groups data and behaviour and limits direct access to implementation details.
What is an instance of a class?|Object|Package|Keyword|Compiler|A class describes the structure and objects are its individual instances.
Which principle allows the same method call to behave differently for different objects?|Polymorphism|Sorting|Linking|Indexing|Polymorphism allows objects of different types to respond to a shared operation.

Recursion|recursive function,recursive functions|Recursion solves a problem using calls to the same function on smaller or simpler inputs until a base case is reached.|For factorial, fact(3) is 3 × fact(2), then 3 × 2 × fact(1). With fact(1) equal to 1, the result is 6.|Oka function ade function ni chinna input tho malli call chestundi. Base case vachaka calls aagi result venakki vastundi.
What stops recursive calls?|Base case|Import statement|Global variable|Comment|A base case returns directly without another recursive call.
Which structure usually tracks unfinished function calls?|Call stack|FIFO queue|Sorted array|Database table|Each pending call keeps a frame until it returns.
If fact(0) is 1 and fact(n) is n times fact(n−1), what is fact(4)?|24|16|12|10|Repeated multiplication gives 4 × 3 × 2 × 1 = 24.

Python|python programming,python basics|Python is a high-level language with dynamic typing. It uses indentation to group statements into code blocks.|Set values = [2, 4, 6]. The expression sum(values) returns 12, while values[0] returns the first item, 2.|Python lo code blocks ni indentation tho chupistham. List lo first item kosam index 0 use chestam.
What does len([4, 4, 6]) return?|3|2|14|4|len counts all three items including repeated values.
Which built-in type stores key–value pairs?|dict|list|str|set|A dictionary maps each unique key to a value.
Which index selects the last item of a non-empty list in Python?|−1|0 always|len(list)|1 always|Negative indexing counts from the end, starting with −1.
`;
  let subject='';
  const result=[];
  for(const group of rows.trim().split(/\n\s*\n/)){
    const lines=group.trim().split('\n');
    if(lines[0].startsWith('# ')) subject=lines.shift().slice(2);
    const [name,aliases,definition,example,telugu]=lines.shift().split('|');
    const checks=lines.map(line=>{
      const [q,right,b,c,d,why]=line.split('|');
      return {q,options:[right,b,c,d],right,why};
    });
    result.push({name,subject,aliases:aliases.split(','),definition,example,telugu,checks});
  }
  return result;
})();
if(typeof module!=='undefined')module.exports=Lessons;
