/**
 * System Design learning roadmap.
 *
 * The overall structure (fundamentals -> building blocks -> distributed systems ->
 * interview-level design) is inspired by the learning approach of
 * "Grokking the System Design Interview" (Educative). All explanations, summaries
 * and exercises here are original.
 *
 * Order matters: the scheduler walks phases -> modules -> lessons top to bottom.
 * Lesson IDs are position-based (sd.m<module>.<lesson>), so append new lessons at
 * the end of a module to keep saved progress aligned.
 */

export const REFERENCE_COURSE_URL = 'https://www.educative.io/courses/grokking-the-system-design-interview';

export interface Phase {
  id: string;
  title: string;
  description: string;
}

export interface RawLesson {
  title: string;
  summary: string;
  keyPoints: string[];
  exercise: string;
}

export interface RawModule {
  title: string;
  phaseId: string;
  goal: string;
  lessons: RawLesson[];
}

export const PHASES: Phase[] = [
  {
    id: 'foundations',
    title: 'Foundations',
    description: 'Vocabulary, estimation and the network path every request takes.',
  },
  {
    id: 'data',
    title: 'Data Layer',
    description: 'Caching, databases and how data is split across machines.',
  },
  {
    id: 'distributed',
    title: 'Distributed Systems',
    description: 'Asynchronous communication, consistency trade-offs and failure handling.',
  },
  {
    id: 'operations',
    title: 'Building Blocks & Operations',
    description: 'APIs, storage, observability and keeping systems safe and recoverable.',
  },
  {
    id: 'interview',
    title: 'Design & Interview Practice',
    description: 'Putting it all together: HLD, LLD, case studies and mock interviews.',
  },
];

export const MODULES: RawModule[] = [
  // ---------------------------------------------------------------- Foundations
  {
    title: 'System Design Fundamentals',
    phaseId: 'foundations',
    goal: 'Understand what interviewers look for and the core building blocks of any large system.',
    lessons: [
      {
        title: 'What a system design interview evaluates',
        summary:
          'There is rarely one correct answer. Interviewers watch how you narrow an ambiguous problem, make trade-offs out loud and adapt when requirements change.',
        keyPoints: [
          'Lead the conversation: clarify, propose a simple design, then refine it.',
          'Justify choices with trade-offs, not buzzwords.',
          'Manage time: requirements → estimates → high-level design → deep dives → wrap-up.',
        ],
        exercise: 'Write the 45-minute timeline you will follow in every mock interview, with minutes per stage.',
      },
      {
        title: 'Core building blocks',
        summary:
          'Most designs are assembled from the same parts: clients, stateless services, load balancers, databases, caches, queues, object storage and CDNs.',
        keyPoints: [
          'Know the one problem each block solves best.',
          'Every block adds latency, cost and a new way to fail.',
          'A typical interview design uses 5–8 of these blocks.',
        ],
        exercise: 'Sketch a generic web application with every block and note one failure mode beside each.',
      },
      {
        title: 'Latency, throughput and numbers to know',
        summary:
          'Rough orders of magnitude let you sanity-check designs quickly: memory is ~1,000× faster than SSD random reads, and crossing an ocean costs ~100 ms.',
        keyPoints: [
          'Memory ≈ 100 ns, SSD random read ≈ 100 µs, same-datacenter round trip ≈ 0.5 ms, cross-continent ≈ 150 ms.',
          'Latency is time per request; throughput is requests per unit time.',
          'Design for tail latency (p99), not just the average.',
        ],
        exercise: 'Estimate how long it takes to read 1 GB sequentially from memory, from an SSD and over a 1 Gbps network.',
      },
      {
        title: 'Availability, reliability and SLAs',
        summary:
          'Availability is the fraction of time a system serves requests successfully. Every extra "nine" is roughly ten times harder to achieve.',
        keyPoints: [
          '99.9% ≈ 8.8 hours of downtime a year; 99.99% ≈ 53 minutes.',
          'SLIs measure, SLOs set targets, SLAs are promises with consequences.',
          'Services called in series multiply their availabilities; redundancy in parallel improves it.',
        ],
        exercise: 'Calculate the availability of three 99.9% services called in series, then with each one duplicated.',
      },
    ],
  },
  {
    title: 'Requirements Gathering and Capacity Estimation',
    phaseId: 'foundations',
    goal: 'Turn a vague prompt into a scoped problem with numbers that drive the design.',
    lessons: [
      {
        title: 'Functional vs non-functional requirements',
        summary:
          'Functional requirements say what the system does; non-functional requirements say how well it must do it (scale, latency, availability, consistency, cost).',
        keyPoints: [
          'Pick the 3–4 features that matter most and say what is out of scope.',
          'Non-functional requirements usually decide the architecture.',
          'Write both lists down before you draw anything.',
        ],
        exercise: 'List functional and non-functional requirements for a simple photo-sharing app.',
      },
      {
        title: 'Clarifying scope and constraints',
        summary:
          'Good clarifying questions uncover the scale, the read/write ratio, geography and how stale data is allowed to be.',
        keyPoints: [
          'Ask about daily active users, peak traffic and growth.',
          'Ask whether reads or writes dominate and how fresh data must be.',
          'Confirm clients (mobile, web), regions and any compliance needs.',
        ],
        exercise: 'Prepare 8 reusable clarifying questions you can ask at the start of any design problem.',
      },
      {
        title: 'Back-of-the-envelope estimation',
        summary:
          'Quick arithmetic on traffic, storage and bandwidth tells you whether one machine is enough or you need hundreds.',
        keyPoints: [
          'Average QPS ≈ daily requests ÷ 86,400 (≈ 10⁵ seconds); plan for 2–3× at peak.',
          'Storage ≈ new items per day × item size × retention period.',
          'Round aggressively; the order of magnitude is what matters.',
        ],
        exercise: 'Estimate peak write QPS and 5-year storage for 50M daily users each uploading one 300 KB photo a day.',
      },
      {
        title: 'Defining APIs and the data model early',
        summary:
          'A short API sketch and a list of core entities anchor the rest of the discussion and expose hidden requirements.',
        keyPoints: [
          'Name endpoints and their key parameters, including pagination.',
          'List entities, their relationships and the most frequent queries.',
          'Query patterns, not entities, should drive storage choices.',
        ],
        exercise: 'Write the API and core tables for a bookmarking service.',
      },
    ],
  },
  {
    title: 'Networking, HTTP, DNS, and Load Balancing',
    phaseId: 'foundations',
    goal: 'Follow a request from the browser to your servers and back.',
    lessons: [
      {
        title: 'Life of a web request',
        summary:
          'A request goes through DNS lookup, a TCP (or QUIC) connection, a TLS handshake and then HTTP. Each step adds round trips you can sometimes avoid.',
        keyPoints: [
          'Connection reuse and keep-alive avoid repeated handshakes.',
          'TLS 1.3 needs fewer round trips than older versions.',
          'Putting servers closer to users cuts every round trip.',
        ],
        exercise: 'Draw the sequence of network round trips for a first HTTPS request to a new domain.',
      },
      {
        title: 'HTTP versions and real-time communication',
        summary:
          'HTTP/2 multiplexes requests over one connection and HTTP/3 runs over QUIC. For server push, choose between polling, long polling, Server-Sent Events and WebSockets.',
        keyPoints: [
          'REST suits public resource APIs; gRPC suits internal service-to-service calls.',
          'WebSockets give full-duplex, low-latency messaging but keep connections open.',
          'SSE is simpler when only the server needs to push.',
        ],
        exercise: 'Choose a transport for live sports scores, a chat app and a stock ticker, and justify each.',
      },
      {
        title: 'DNS resolution and DNS-based routing',
        summary:
          'DNS translates names to addresses through a hierarchy of cached resolvers. It can also steer users by geography or health.',
        keyPoints: [
          'TTLs trade fast failover against resolver load.',
          'GeoDNS and latency-based routing send users to a nearby region.',
          'DNS changes propagate slowly, so do not rely on them for instant failover.',
        ],
        exercise: 'Explain what happens to users when a region fails and its DNS record has a 1-hour TTL.',
      },
      {
        title: 'Load balancing: L4 vs L7',
        summary:
          'Load balancers spread traffic across servers and route around unhealthy ones. L4 balancers route by IP and port; L7 balancers understand HTTP.',
        keyPoints: [
          'Common algorithms: round robin, least connections, weighted, consistent hashing.',
          'Health checks remove bad instances automatically.',
          'Run load balancers redundantly so they are not a single point of failure.',
        ],
        exercise: 'Decide which algorithm suits long-lived WebSocket connections and explain why.',
      },
    ],
  },
  {
    title: 'Horizontal and Vertical Scaling',
    phaseId: 'foundations',
    goal: 'Grow capacity without rewriting the system.',
    lessons: [
      {
        title: 'Vertical vs horizontal scaling',
        summary:
          'Scaling up (a bigger machine) is simple but has a ceiling and a single point of failure. Scaling out (more machines) needs the work to be divisible.',
        keyPoints: [
          'Start vertical when it is cheap; plan for horizontal growth.',
          'Horizontal scaling needs load balancing and stateless services.',
          'Databases are usually the hardest part to scale out.',
        ],
        exercise: 'List three signs that a service has outgrown vertical scaling.',
      },
      {
        title: 'Stateless services and session management',
        summary:
          'If any server can handle any request, you can add or remove servers freely. Keep session state in a shared store or in signed tokens.',
        keyPoints: [
          'Sticky sessions are a crutch that makes failover and scaling harder.',
          'Store sessions in a distributed cache or use signed tokens such as JWTs.',
          'Uploaded files belong in object storage, not on local disks.',
        ],
        exercise: 'Make a stateful shopping-cart service stateless and describe the trade-offs.',
      },
      {
        title: 'Auto-scaling and capacity headroom',
        summary:
          'Auto-scaling adds instances based on load signals. It needs warm-up time, so keep headroom for sudden spikes.',
        keyPoints: [
          'Scale on CPU, queue depth or request latency.',
          'Pre-scale ahead of predictable events such as sales or launches.',
          'Use load shedding and backpressure when scaling cannot keep up.',
        ],
        exercise: 'Design a scaling policy for a ticketing site expecting 20× traffic at exactly 10:00 am.',
      },
    ],
  },

  // ---------------------------------------------------------------- Data layer
  {
    title: 'Caching Strategies and CDN',
    phaseId: 'data',
    goal: 'Serve hot data fast while keeping it correct enough.',
    lessons: [
      {
        title: 'Where to cache',
        summary:
          'Caches can sit in the browser, at a CDN edge, in front of services and beside the database. Each layer cuts latency and load for a different slice of traffic.',
        keyPoints: [
          'Cache data that is read often, changes rarely and is expensive to compute.',
          'Measure hit ratio; a cache with a low hit ratio mostly adds complexity.',
          'Every cache layer is another place where data can be stale.',
        ],
        exercise: 'Identify the cache layers you would use for a product catalogue page.',
      },
      {
        title: 'Caching patterns',
        summary:
          'Cache-aside loads on a miss; read-through delegates loading to the cache; write-through writes to both; write-back writes to the cache and persists later.',
        keyPoints: [
          'Cache-aside is the most common default and is simple to reason about.',
          'Write-through keeps the cache fresh but slows down writes.',
          'Write-back is fast but can lose data if the cache fails.',
        ],
        exercise: 'Pick a pattern for user profiles, a view counter and a payment ledger, and explain each.',
      },
      {
        title: 'Eviction, expiry and invalidation',
        summary:
          'Caches are finite, so they evict entries (LRU, LFU) and expire them (TTL). Invalidation keeps them correct, and a hot key expiring can stampede the database.',
        keyPoints: [
          'TTLs bound staleness; explicit invalidation shrinks it further.',
          'Prevent stampedes with request coalescing, locks or early refresh.',
          'Add jitter to TTLs so many keys do not expire at once.',
        ],
        exercise: 'Describe what happens when a celebrity profile expires from the cache at peak traffic, and how to prevent it.',
      },
      {
        title: 'Content Delivery Networks',
        summary:
          'CDNs cache static and media content at edge locations close to users, cutting latency and origin load.',
        keyPoints: [
          'Pull CDNs fetch on the first miss; push CDNs are pre-loaded.',
          'Version file names (content hashes) instead of purging caches.',
          'CDNs also absorb traffic spikes and some DDoS attacks.',
        ],
        exercise: 'Plan a cache-busting strategy for a single-page app deployed several times a day.',
      },
    ],
  },
  {
    title: 'Database Design, SQL vs NoSQL, and Replication',
    phaseId: 'data',
    goal: 'Choose and model the right database, and keep copies of it in sync.',
    lessons: [
      {
        title: 'Relational modelling and ACID transactions',
        summary:
          'Relational databases model entities as normalized tables and guarantee atomic, consistent, isolated and durable transactions.',
        keyPoints: [
          'Normalize to avoid anomalies; denormalize deliberately for read speed.',
          'Isolation levels trade correctness for concurrency.',
          'Joins and transactions are the main reasons to choose SQL.',
        ],
        exercise: 'Model orders, order items and inventory, and describe a transaction that reserves stock.',
      },
      {
        title: 'NoSQL families',
        summary:
          'Key-value, document, wide-column and graph stores each relax relational rules to gain scale or flexibility for specific access patterns.',
        keyPoints: [
          'Key-value: simple, very fast lookups by key.',
          'Document: flexible nested records. Wide-column: huge write-heavy datasets.',
          'Graph: queries that traverse relationships, such as friends of friends.',
        ],
        exercise: 'Match a NoSQL family to session storage, a product catalogue, IoT telemetry and a social graph.',
      },
      {
        title: 'Choosing SQL vs NoSQL',
        summary:
          'Decide from access patterns, consistency needs and scale, not fashion. Many systems use both.',
        keyPoints: [
          'Prefer SQL for strong consistency, complex queries and transactions.',
          'Prefer NoSQL for very high write volume, flexible schemas and simple lookups.',
          'Model the most frequent queries first, then pick the store.',
        ],
        exercise: 'Write a short decision record choosing a database for a chat message history.',
      },
      {
        title: 'Replication strategies',
        summary:
          'Replicas improve read capacity and fault tolerance. Leader-follower, multi-leader and leaderless setups differ in write conflicts and consistency.',
        keyPoints: [
          'Synchronous replication is safer; asynchronous replication is faster but can lose recent writes.',
          'Replication lag causes stale reads, so plan read-your-writes where it matters.',
          'Failover needs leader election and protection against two leaders.',
        ],
        exercise: 'Explain how a user might not see their own new post because of replication lag, and two ways to fix it.',
      },
    ],
  },
  {
    title: 'Sharding, Partitioning, and Indexing',
    phaseId: 'data',
    goal: 'Split data across machines and find it quickly.',
    lessons: [
      {
        title: 'Indexes: B-trees and LSM trees',
        summary:
          'Indexes trade extra storage and slower writes for fast reads. B-trees favour reads; LSM trees favour heavy writes.',
        keyPoints: [
          'Index the columns used in frequent filters, joins and sorts.',
          'Composite indexes depend on column order.',
          'Too many indexes slow down every write.',
        ],
        exercise: 'Design indexes for "latest 20 orders for a user, newest first".',
      },
      {
        title: 'Partitioning strategies',
        summary:
          'Range partitioning keeps ordered data together; hash partitioning spreads load evenly; directory-based partitioning keeps a lookup table.',
        keyPoints: [
          'The partition key decides both load balance and query efficiency.',
          'Range partitions are good for scans but can create hot spots.',
          'Hash partitions balance load but make range queries expensive.',
        ],
        exercise: 'Choose a partition key for a messaging app and for a time-series metrics store.',
      },
      {
        title: 'Consistent hashing',
        summary:
          'Consistent hashing maps keys and nodes onto a ring, so adding or removing a node only moves a small share of the keys.',
        keyPoints: [
          'Virtual nodes smooth out uneven load.',
          'Used by distributed caches, key-value stores and load balancers.',
          'Combine with replication by storing each key on the next N nodes.',
        ],
        exercise: 'Simulate by hand how keys move when a fourth node joins a 3-node ring.',
      },
      {
        title: 'Hot spots, resharding and cross-shard queries',
        summary:
          'Real data is skewed: a celebrity or a viral post can overload one shard. Resharding and cross-shard queries are costly, so plan for them.',
        keyPoints: [
          'Split hot keys with salting or add dedicated caching for them.',
          'Avoid cross-shard joins; denormalize or build read models instead.',
          'Use many logical shards on fewer machines so resharding is easier.',
        ],
        exercise: 'Propose how to handle one tweet receiving 1M likes a minute.',
      },
    ],
  },

  // ---------------------------------------------------------------- Distributed systems
  {
    title: 'Message Queues and Event-Driven Architecture',
    phaseId: 'distributed',
    goal: 'Decouple services and absorb bursts with asynchronous messaging.',
    lessons: [
      {
        title: 'Synchronous vs asynchronous communication',
        summary:
          'Synchronous calls are simple but chain failures and latency together. Queues let producers move on while consumers work at their own pace.',
        keyPoints: [
          'Queues smooth traffic spikes and isolate failures.',
          'Use asynchronous processing for slow or non-urgent work such as emails and thumbnails.',
          'Keep the user-facing path synchronous only where the user must wait.',
        ],
        exercise: 'Split "place order" into the synchronous and asynchronous steps.',
      },
      {
        title: 'Queues vs pub/sub vs logs',
        summary:
          'Work queues give each message to one consumer; pub/sub fans out to many; log-based systems keep an ordered, replayable stream.',
        keyPoints: [
          'Log-based brokers keep order per partition and allow replay.',
          'Consumer groups scale processing horizontally.',
          'Retention lets new consumers rebuild state from history.',
        ],
        exercise: 'Choose a messaging model for order events consumed by billing, shipping and analytics.',
      },
      {
        title: 'Delivery semantics and idempotency',
        summary:
          'Networks force a choice between at-most-once and at-least-once delivery. "Exactly-once" in practice means at-least-once plus idempotent consumers.',
        keyPoints: [
          'Assume duplicates and design consumers to be idempotent.',
          'Use idempotency keys or deduplication tables.',
          'Dead-letter queues capture messages that keep failing.',
        ],
        exercise: 'Make a "charge customer" consumer safe against duplicate messages.',
      },
      {
        title: 'Event-driven patterns: outbox, event sourcing, CQRS',
        summary:
          'The outbox pattern publishes events reliably with database writes. Event sourcing stores changes instead of state. CQRS separates write and read models.',
        keyPoints: [
          'Avoid dual writes; use an outbox table or change data capture.',
          'Event sourcing gives a full audit trail but adds complexity.',
          'CQRS lets you optimise read models for each query.',
        ],
        exercise: 'Explain why "write to DB, then publish to Kafka" can lose events, and fix it with an outbox.',
      },
    ],
  },
  {
    title: 'Consistency, Availability, and Partition Tolerance',
    phaseId: 'distributed',
    goal: 'Reason precisely about what users see when things go wrong.',
    lessons: [
      {
        title: 'The CAP theorem in practice',
        summary:
          'When the network partitions, a distributed system must choose between staying consistent and staying available. Partitions will happen, so the real choice is C or A during one.',
        keyPoints: [
          'CP systems reject some requests to avoid serving stale data.',
          'AP systems keep serving and reconcile later.',
          'The choice can differ per feature within one product.',
        ],
        exercise: 'Classify a bank balance, a like counter and a shopping cart as CP or AP and justify each.',
      },
      {
        title: 'PACELC and the latency trade-off',
        summary:
          'Even without partitions, stronger consistency costs latency because replicas must coordinate. PACELC adds this "else latency vs consistency" trade-off.',
        keyPoints: [
          'Cross-region strong consistency adds tens to hundreds of milliseconds.',
          'Many systems choose low latency with eventual consistency by default.',
          'Tunable consistency lets each request choose its own trade-off.',
        ],
        exercise: 'Describe the latency cost of a globally consistent write across three continents.',
      },
      {
        title: 'Consistency models',
        summary:
          'Models range from linearizable (behaves like one copy) to eventual (converges eventually). Session guarantees sit in between.',
        keyPoints: [
          'Read-your-writes: users always see their own updates.',
          'Monotonic reads: users never go back in time.',
          'Causal consistency keeps related events in order.',
        ],
        exercise: 'Pick the weakest acceptable consistency model for comments, inventory counts and passwords.',
      },
      {
        title: 'Quorums',
        summary:
          'With N replicas, writing to W and reading from R where R + W > N guarantees that every read overlaps the latest write.',
        keyPoints: [
          'Lower W or R gives faster but weaker operations.',
          'Sloppy quorums and hinted handoff improve availability.',
          'Read repair and anti-entropy fix divergent replicas.',
        ],
        exercise: 'For N = 5, list the (R, W) pairs that give strong reads, and their failure tolerance.',
      },
    ],
  },
  {
    title: 'Distributed Systems and Fault Tolerance',
    phaseId: 'distributed',
    goal: 'Design systems that keep working when parts fail.',
    lessons: [
      {
        title: 'How distributed systems fail',
        summary:
          'Nodes crash, networks drop or delay packets, disks fill up and clocks drift. Slow nodes are often worse than dead ones.',
        keyPoints: [
          'You cannot tell a slow node from a dead one, only time out.',
          'Partial failures are the norm, not the exception.',
          'Design for failure: redundancy, isolation and graceful degradation.',
        ],
        exercise: 'List the failure modes of a single API call that reads from a cache and a database.',
      },
      {
        title: 'Timeouts, retries and circuit breakers',
        summary:
          'Timeouts bound waiting; retries with exponential backoff and jitter recover from transient errors; circuit breakers stop hammering a failing dependency.',
        keyPoints: [
          'Retry only idempotent operations, and cap the number of attempts.',
          'Retries without jitter can synchronise into retry storms.',
          'Bulkheads isolate resources so one failure does not sink everything.',
        ],
        exercise: 'Design the retry policy for a payment service calling a flaky bank API.',
      },
      {
        title: 'Leader election and consensus',
        summary:
          'Consensus protocols such as Raft and Paxos let a group of nodes agree on a value or a leader despite failures, as long as a majority is alive.',
        keyPoints: [
          'A majority quorum prevents two leaders (split brain).',
          'Coordination services provide locks, configuration and leader election.',
          'Fencing tokens protect against a stale leader that wakes up late.',
        ],
        exercise: 'Explain why a 4-node cluster tolerates the same number of failures as a 3-node cluster.',
      },
      {
        title: 'Distributed transactions: 2PC and sagas',
        summary:
          'Two-phase commit gives atomicity across services but blocks on failures. Sagas split work into local steps with compensating actions.',
        keyPoints: [
          '2PC is simple to reason about but has a blocking coordinator.',
          'Sagas trade isolation for availability.',
          'Choreography uses events; orchestration uses a central coordinator.',
        ],
        exercise: 'Model a travel booking (flight + hotel + car) as a saga with compensations.',
      },
      {
        title: 'Unique IDs and time',
        summary:
          'Wall clocks drift, so ordering needs care. Distributed ID generators combine a timestamp, a machine ID and a sequence number.',
        keyPoints: [
          'Snowflake-style 64-bit IDs are roughly time-ordered and unique without coordination.',
          'UUIDs avoid coordination but are large and unordered.',
          'Logical clocks order events without trusting wall time.',
        ],
        exercise: 'Design a 64-bit ID layout supporting 1,024 machines and 4,096 IDs per millisecond each.',
      },
    ],
  },

  // ---------------------------------------------------------------- Operations
  {
    title: 'Rate Limiting and API Design',
    phaseId: 'operations',
    goal: 'Design clean APIs and protect them from abuse and overload.',
    lessons: [
      {
        title: 'API design best practices',
        summary:
          'Good APIs are predictable: resource-oriented URLs, correct status codes, versioning, pagination and idempotency for retries.',
        keyPoints: [
          'Cursor-based pagination is stable under inserts; offsets are not.',
          'Idempotency keys make POST requests safe to retry.',
          'Version explicitly and never break existing clients silently.',
        ],
        exercise: 'Design the API for creating, listing and cancelling orders, including errors and pagination.',
      },
      {
        title: 'Rate-limiting algorithms',
        summary:
          'Token bucket, leaky bucket, fixed window and sliding window algorithms limit request rates with different burst behaviour and memory costs.',
        keyPoints: [
          'Token bucket allows controlled bursts and is the most common choice.',
          'Fixed windows are simple but allow double bursts at window edges.',
          'Sliding window counters approximate fairness cheaply.',
        ],
        exercise: 'Trace a token bucket (capacity 5, 1 token/s) through a burst of 8 requests.',
      },
      {
        title: 'API gateways',
        summary:
          'A gateway centralises cross-cutting concerns: authentication, rate limiting, routing, request transformation and observability.',
        keyPoints: [
          'Keep business logic out of the gateway.',
          'The gateway must be highly available and horizontally scalable.',
          'A backend-for-frontend can tailor responses for each client type.',
        ],
        exercise: 'List the responsibilities you would put in a gateway in front of 20 microservices.',
      },
    ],
  },
  {
    title: 'Object Storage and Content Delivery',
    phaseId: 'operations',
    goal: 'Store and serve large files and media efficiently.',
    lessons: [
      {
        title: 'Block, file and object storage',
        summary:
          'Block storage backs databases and VMs; file storage offers shared directories; object storage holds huge numbers of immutable blobs cheaply.',
        keyPoints: [
          'Object storage is highly durable, cheap and accessed over HTTP.',
          'Keep metadata in a database and blobs in object storage.',
          'Lifecycle rules move cold data to cheaper storage tiers.',
        ],
        exercise: 'Decide where to store user avatars, database files and nightly backups.',
      },
      {
        title: 'Upload pipelines',
        summary:
          'Clients upload large files directly to object storage using pre-signed URLs, in resumable chunks, keeping application servers out of the data path.',
        keyPoints: [
          'Chunked uploads resume after network failures.',
          'Content hashes enable deduplication and integrity checks.',
          'Post-upload events trigger scanning and processing.',
        ],
        exercise: 'Design the upload flow for 2 GB video files from mobile devices.',
      },
      {
        title: 'Media processing and adaptive streaming',
        summary:
          'Videos are transcoded into several resolutions and split into short segments, so players can switch quality as bandwidth changes.',
        keyPoints: [
          'Transcoding is a parallel, queue-driven batch workload.',
          'Segment manifests let players switch bitrate mid-stream.',
          'Popular content is pushed to CDNs; the long tail is served from origin.',
        ],
        exercise: 'Estimate the storage needed to keep one hour of video in four resolutions.',
      },
    ],
  },
  {
    title: 'Monitoring, Logging, and Observability',
    phaseId: 'operations',
    goal: 'Know when something is wrong and find out why.',
    lessons: [
      {
        title: 'Metrics, logs and traces',
        summary:
          'Metrics show trends cheaply, logs give detailed events and traces follow a single request across services. Together they make a system observable.',
        keyPoints: [
          'Track the four golden signals: latency, traffic, errors and saturation.',
          'Use structured logs with request IDs.',
          'Watch metric label cardinality; it drives cost.',
        ],
        exercise: 'Define the key metrics for a checkout service.',
      },
      {
        title: 'Alerting and SLOs',
        summary:
          'Alert on symptoms that users feel, using SLOs and error budgets, rather than on every CPU spike.',
        keyPoints: [
          'Every alert should be actionable and have a runbook.',
          'Burn-rate alerts catch both fast and slow SLO violations.',
          'Dashboards should answer "is it broken?" in a few seconds.',
        ],
        exercise: 'Write an SLO and two alerts for an API with a 99.9% availability target.',
      },
      {
        title: 'Distributed tracing and incident response',
        summary:
          'Tracing reveals where time goes across services. Clear incident roles and blameless post-mortems turn outages into improvements.',
        keyPoints: [
          'Propagate trace context through every hop, including queues.',
          'Sample traces to control overhead while keeping errors.',
          'Post-mortems focus on systemic fixes, not blame.',
        ],
        exercise: 'Walk through how you would debug a p99 latency spike using traces.',
      },
    ],
  },
  {
    title: 'Security, Reliability, and Disaster Recovery',
    phaseId: 'operations',
    goal: 'Protect users and data, and recover from the worst day.',
    lessons: [
      {
        title: 'Authentication and authorisation',
        summary:
          'Authentication proves who a user is; authorisation decides what they may do. OAuth 2.0, OpenID Connect, sessions and tokens each fit different clients.',
        keyPoints: [
          'Short-lived access tokens plus refresh tokens limit damage from leaks.',
          'Enforce authorisation in every service, not only at the edge.',
          'Use role- or attribute-based access control for permissions.',
        ],
        exercise: 'Design login and token refresh for a mobile app and a web app.',
      },
      {
        title: 'Protecting data',
        summary:
          'Encrypt in transit (TLS) and at rest, manage secrets centrally and apply least privilege everywhere.',
        keyPoints: [
          'Never store plaintext passwords; use a slow, salted hash.',
          'Rotate keys and secrets automatically.',
          'Validate input and rate-limit to blunt common attacks.',
        ],
        exercise: 'Review a sign-up flow and list five security controls it needs.',
      },
      {
        title: 'Backups and disaster recovery',
        summary:
          'RPO is how much data you can lose and RTO is how long you can be down. They decide between backups, warm standby and active-active regions.',
        keyPoints: [
          'Test restores regularly; an untested backup is only a hope.',
          'Active-passive is simpler; active-active gives lower RTO but harder consistency.',
          'Keep backups isolated from production credentials.',
        ],
        exercise: 'Choose a DR strategy for a payments system with RPO ≈ 0 and RTO < 5 minutes.',
      },
    ],
  },

  // ---------------------------------------------------------------- Interview practice
  {
    title: 'High-Level Design (HLD)',
    phaseId: 'interview',
    goal: 'Apply a repeatable framework to design complete systems.',
    lessons: [
      {
        title: 'A repeatable HLD framework',
        summary:
          'Use the same steps every time: requirements, estimates, API, data model, high-level diagram, deep dives, then bottlenecks and trade-offs.',
        keyPoints: [
          'Get a simple, working design on the board before optimising.',
          'Choose deep dives based on the hardest non-functional requirement.',
          'Finish by naming bottlenecks and how you would evolve the design.',
        ],
        exercise: 'Apply the framework to "design a pastebin" in 30 minutes, using notes only.',
      },
      {
        title: 'Read-heavy vs write-heavy designs',
        summary:
          'Read-heavy systems lean on caches, replicas and precomputation; write-heavy systems lean on partitioning, append-only storage and batching.',
        keyPoints: [
          'Fan-out on write precomputes feeds; fan-out on read computes them at request time.',
          'Hybrid approaches handle accounts with huge followings.',
          'Batch and buffer writes when per-event latency is not critical.',
        ],
        exercise: 'Compare fan-out on write vs on read for a user with 50M followers.',
      },
      {
        title: 'Real-time systems',
        summary:
          'Chat, presence and live updates need persistent connections, connection routing and offline delivery.',
        keyPoints: [
          'Gateway servers hold connections; a registry maps users to gateways.',
          'Acknowledgements and sequence numbers give ordering and delivery guarantees.',
          'Offline messages wait in storage until the user reconnects.',
        ],
        exercise: 'Design presence ("online / last seen") for 100M users.',
      },
      {
        title: 'Geospatial and search components',
        summary:
          'Location features use geohashes or quadtrees for nearby searches; text search uses inverted indexes; autocomplete uses prefix structures.',
        keyPoints: [
          'Geohash prefixes turn "nearby" into fast prefix queries.',
          'Inverted indexes map terms to documents for full-text search.',
          'Precompute top suggestions per prefix for autocomplete.',
        ],
        exercise: 'Explain how to find drivers within 2 km using geohashes.',
      },
    ],
  },
  {
    title: 'Low-Level Design (LLD)',
    phaseId: 'interview',
    goal: 'Write clean, extensible object-oriented designs for machine-coding rounds.',
    lessons: [
      {
        title: 'OOP and SOLID for interviews',
        summary:
          'LLD rounds test whether you can model a domain with clear classes, responsibilities and extension points.',
        keyPoints: [
          'Single responsibility and open/closed principles come up most often.',
          'Favour composition over inheritance.',
          'Start from use cases, then identify entities and their behaviour.',
        ],
        exercise: 'Identify the classes and responsibilities for a library management system.',
      },
      {
        title: 'Design patterns that come up often',
        summary:
          'Strategy, Observer, Factory, Singleton, State and Decorator solve recurring problems in interview LLD questions.',
        keyPoints: [
          'Strategy: swap algorithms, such as pricing or ranking rules.',
          'Observer: notify subscribers of events.',
          'State: model lifecycles such as order status or a vending machine.',
        ],
        exercise: 'Model a vending machine with the State pattern.',
      },
      {
        title: 'LLD practice: parking lot and LRU cache',
        summary:
          'Classic LLD problems combine entities, rules and data structures. Practise explaining the class diagram before coding.',
        keyPoints: [
          'Parking lot: spot types, allocation strategy and ticketing.',
          'LRU cache: a hash map plus a doubly linked list for O(1) operations.',
          'Keep interfaces small and test the main scenarios.',
        ],
        exercise: 'Write the class diagram for a parking lot with several floors and vehicle types.',
      },
      {
        title: 'Concurrency basics',
        summary:
          'Many LLD problems hide concurrency issues: two users booking the same seat, or counters updated from many threads.',
        keyPoints: [
          'Identify shared mutable state and protect it.',
          'Locks, atomic operations and optimistic concurrency each have costs.',
          'Avoid deadlocks with a consistent lock ordering.',
        ],
        exercise: 'Make an in-memory seat reservation class thread-safe.',
      },
    ],
  },
  {
    title: 'System Design Case Studies and Mock Interviews',
    phaseId: 'interview',
    goal: 'Build interview fluency through timed practice and self-review.',
    lessons: [
      {
        title: 'How to study a case study',
        summary:
          'Reading a solution is not the same as designing one. Attempt the problem first, compare afterwards, then redesign from memory.',
        keyPoints: [
          'Timebox your own attempt before reading anything.',
          'Note which requirement changed the architecture the most.',
          'Redo the problem a week later without notes.',
        ],
        exercise: 'Pick one solved problem from this plan and redesign it from scratch without notes.',
      },
      {
        title: 'Mock interview #1',
        summary:
          'Run a full 45-minute timed mock with a peer, or record yourself, on a problem you have not practised.',
        keyPoints: [
          'Speak your reasoning aloud the whole time.',
          'Ask clarifying questions before drawing.',
          'Leave five minutes for bottlenecks and wrap-up.',
        ],
        exercise: 'Complete a recorded 45-minute mock and write down three things to improve.',
      },
      {
        title: 'Communicating trade-offs and handling follow-ups',
        summary:
          'Strong candidates present options, pick one with reasons and adapt when the interviewer changes a constraint.',
        keyPoints: [
          'Use "Option A gives X but costs Y" phrasing.',
          'Say when you are unsure and how you would find out.',
          'Treat follow-ups as signals, not as criticism.',
        ],
        exercise: 'For a design you know, prepare answers to "what if traffic grows 10×?" and "what if a region fails?".',
      },
      {
        title: 'Mock interview #2 and self-review rubric',
        summary:
          'A second mock measures progress. Score yourself on requirements, design, depth, trade-offs and communication.',
        keyPoints: [
          'Rate each rubric area from 1 to 4 with evidence.',
          'Compare your scores with mock #1.',
          'Turn your two weakest areas into a study list.',
        ],
        exercise: 'Complete mock #2 and fill in the rubric.',
      },
      {
        title: 'Final revision',
        summary:
          'Condense everything into a one-page cheat sheet: estimation formulas, building-block trade-offs and your interview framework.',
        keyPoints: [
          'Review numbers to know and estimation shortcuts.',
          'Review one-line trade-offs for each building block.',
          'Re-read your mock interview notes and rubric.',
        ],
        exercise: 'Write your one-page system design cheat sheet.',
      },
    ],
  },
];
