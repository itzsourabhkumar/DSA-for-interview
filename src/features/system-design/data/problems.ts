/**
 * Representative system design interview practice problems.
 *
 * These are commonly asked problems, written from scratch for this tracker. They
 * are not a list of the questions in any particular course. Each problem is
 * scheduled after the roadmap module it depends on (`afterModule`, 1-based), which
 * keeps practice progressive: data-layer problems first, global real-time systems last.
 */

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface RawProblem {
  slug: string;
  title: string;
  difficulty: Difficulty;
  /** 1-based index of the roadmap module that should be studied first. */
  afterModule: number;
  statement: string;
  concepts: string[];
  functional: string[];
  nonFunctional: string[];
  outcomes: string[];
  hints: string[];
  outline: string[];
}

export const PROBLEMS: RawProblem[] = [
  {
    slug: 'url-shortener',
    title: 'Design a URL Shortener',
    difficulty: 'Easy',
    afterModule: 6,
    statement:
      'Build a service that turns long URLs into short, unique aliases and redirects anyone who visits the alias to the original URL.',
    concepts: ['Key generation', 'Base62 encoding', 'Read-heavy caching', 'Key-value storage', 'HTTP redirects'],
    functional: [
      'Create a short link for a long URL, optionally with a custom alias.',
      'Redirect a short link to its original URL.',
      'Optional expiry and basic click analytics.',
    ],
    nonFunctional: [
      'Redirects in under ~50 ms at the 99th percentile.',
      'Very high availability; reads outnumber writes about 100:1.',
      'Short codes must be unique and hard to guess.',
    ],
    outcomes: [
      'Estimate keyspace size and storage for billions of links.',
      'Compare hashing vs counter-based vs pre-generated key strategies.',
      'Design a cache-first read path.',
    ],
    hints: [
      'How many characters of Base62 do you need for 100 billion links?',
      'Collisions are easier to avoid if you never generate the same number twice.',
      'Should the redirect be a 301 or a 302 if you want analytics?',
    ],
    outline: [
      'API: POST /links { url, alias?, expiresAt? } → shortCode; GET /{code} → redirect.',
      'Key generation: a pre-generated key service or ranges of a distributed counter, Base62-encoded to 7 characters.',
      'Storage: a key-value or wide-column store keyed by short code; a separate table for custom aliases.',
      'Reads: CDN or edge cache plus an in-memory cache in front of the store; most redirects never reach the DB.',
      'Analytics: publish click events to a queue and aggregate them asynchronously.',
    ],
  },
  {
    slug: 'search-autocomplete',
    title: 'Design a Search Autocomplete System',
    difficulty: 'Medium',
    afterModule: 7,
    statement:
      'Suggest the top completions for a search box as the user types, ranked by popularity, with results appearing almost instantly.',
    concepts: ['Tries', 'Precomputed top-K', 'Sharding by prefix', 'Batch aggregation', 'Client-side debouncing'],
    functional: [
      'Return the top 5–10 suggestions for a typed prefix.',
      'Rank suggestions by popularity, with recent trends reflected within hours.',
      'Filter offensive or blocked terms.',
    ],
    nonFunctional: [
      'Suggestions in under ~100 ms end to end.',
      'Handles a request on almost every keystroke at large scale.',
      'Slightly stale rankings are acceptable.',
    ],
    outcomes: [
      'Design a trie that stores top-K results at each node.',
      'Separate the real-time serving path from the offline data pipeline.',
      'Partition a large prefix index across servers.',
    ],
    hints: [
      'Computing the top-K by walking the subtree on every request is too slow. What can you precompute?',
      'How often do rankings really need to change?',
      'What can the client do to reduce request volume?',
    ],
    outline: [
      'Data collection: log queries, then aggregate frequencies in hourly or daily batch jobs.',
      'Index build: create a trie where each node caches its top-K completions; publish snapshots.',
      'Serving: in-memory trie servers sharded by prefix range, replicated for availability.',
      'Edge: cache popular prefixes in the browser and at the CDN; debounce keystrokes on the client.',
      'Trends: blend in a small real-time counter for fast-rising queries.',
    ],
  },
  {
    slug: 'notification-service',
    title: 'Design a Notification Service',
    difficulty: 'Medium',
    afterModule: 8,
    statement:
      'Build a platform that other teams call to send push, SMS and email notifications, respecting user preferences, rate limits and retries.',
    concepts: ['Message queues', 'Fan-out', 'Retry & dead-letter queues', 'Idempotency', 'Third-party providers'],
    functional: [
      'Send notifications to a user across push, SMS and email.',
      'Respect per-user preferences, quiet hours and unsubscribes.',
      'Support templates, scheduled sends and bulk campaigns.',
    ],
    nonFunctional: [
      'At-least-once delivery without spamming duplicates.',
      'Isolation: a slow email provider must not delay push notifications.',
      'Scales to millions of notifications per minute during campaigns.',
    ],
    outcomes: [
      'Use per-channel queues and workers for isolation.',
      'Design retries with backoff and deduplication.',
      'Track delivery status end to end.',
    ],
    hints: [
      'What happens if the SMS provider is down for 10 minutes?',
      'How do you avoid sending the same notification twice after a retry?',
      'Where should preference checks happen?',
    ],
    outline: [
      'API: POST /notifications { userId, type, templateId, data, idempotencyKey }.',
      'Validation service: check preferences and rate limits, render templates, then enqueue to channel queues.',
      'Channel workers: one pool per channel calls the providers with retries, backoff and a dead-letter queue.',
      'Deduplication: store idempotency keys with a TTL; record delivery status in a log store.',
      'Campaigns: a scheduler expands audiences in batches to avoid overloading queues.',
    ],
  },
  {
    slug: 'web-crawler',
    title: 'Design a Web Crawler',
    difficulty: 'Medium',
    afterModule: 8,
    statement:
      'Crawl billions of web pages politely and efficiently, storing their content for indexing and discovering new links continuously.',
    concepts: ['URL frontier', 'Politeness & robots.txt', 'Deduplication', 'Distributed workers', 'Bloom filters'],
    functional: [
      'Start from seed URLs, fetch pages and extract new links.',
      'Store page content and metadata for downstream indexing.',
      'Re-crawl pages based on how often they change.',
    ],
    nonFunctional: [
      'Respect robots.txt and per-host rate limits.',
      'Scale to billions of pages a month.',
      'Resilient to malformed pages, crawler traps and slow hosts.',
    ],
    outcomes: [
      'Design a prioritised, per-host URL frontier.',
      'Deduplicate URLs and near-identical content at scale.',
      'Distribute crawling across many workers safely.',
    ],
    hints: [
      'How do you stop thousands of workers from hitting the same small website at once?',
      'How do you cheaply check whether you have already seen a URL?',
      'What is a crawler trap and how do you detect one?',
    ],
    outline: [
      'Frontier: priority queues feeding per-host queues; each host is assigned to one worker for politeness.',
      'Fetchers: async HTTP workers with DNS caching and robots.txt caching.',
      'Parser: extract links, normalise URLs and filter seen ones with a Bloom filter plus a URL store.',
      'Content dedup: checksums or SimHash to skip duplicate pages; store blobs in object storage.',
      'Scheduling: re-crawl frequency based on observed change rate and page importance.',
    ],
  },
  {
    slug: 'ticket-booking',
    title: 'Design a Ticket Booking System',
    difficulty: 'Medium',
    afterModule: 9,
    statement:
      'Let users browse events, pick seats and pay, guaranteeing that no seat is ever sold twice, even when thousands of people book at the same moment.',
    concepts: ['Strong consistency', 'Seat holds with TTL', 'Optimistic vs pessimistic locking', 'Virtual waiting room', 'Idempotent payments'],
    functional: [
      'Search events and view seat maps with availability.',
      'Temporarily hold selected seats while the user pays.',
      'Confirm the booking after payment, or release the seats on timeout.',
    ],
    nonFunctional: [
      'No double booking: strong consistency for seat inventory.',
      'Survives flash crowds when popular events go on sale.',
      'Seat maps may be slightly stale; the booking itself may not.',
    ],
    outcomes: [
      'Choose consistency levels per feature.',
      'Implement time-bound seat holds safely.',
      'Protect the core system from traffic spikes.',
    ],
    hints: [
      'Which part needs strong consistency, and which part can be cached?',
      'How do held seats get released if the user closes the tab?',
      'How do you keep 1 million users from overloading the booking DB at 10:00 am?',
    ],
    outline: [
      'Browse path: event catalogue and seat maps served from cache and search indexes.',
      'Hold: a conditional update (status = AVAILABLE → HELD with expiry) in a transactional DB.',
      'Payment: a payment service with an idempotency key; on success mark seats BOOKED, on failure or expiry release them.',
      'Expiry: a TTL sweeper or delayed queue releases expired holds.',
      'Spikes: a virtual waiting room admits users at a controlled rate.',
    ],
  },
  {
    slug: 'distributed-cache',
    title: 'Design a Distributed Cache',
    difficulty: 'Medium',
    afterModule: 10,
    statement:
      'Design an in-memory key-value cache cluster that applications use to cut database load, scaling horizontally and surviving node failures.',
    concepts: ['Consistent hashing', 'Eviction policies', 'Replication', 'Hot keys', 'Client-side routing'],
    functional: [
      'get, set (with TTL) and delete operations on keys.',
      'Add or remove nodes without a full cache flush.',
      'Configurable eviction policy (e.g. LRU).',
    ],
    nonFunctional: [
      'Sub-millisecond latency within a datacenter.',
      'High availability: one node failure loses little or no data.',
      'Scales to terabytes of memory across many nodes.',
    ],
    outcomes: [
      'Apply consistent hashing with virtual nodes.',
      'Weigh replication vs cache-miss tolerance.',
      'Mitigate hot keys and thundering herds.',
    ],
    hints: [
      'What happens to the hit rate if you use hash(key) mod N and add a node?',
      'Does a cache need replication at all? When would it?',
      'How do you handle one key receiving 30% of all traffic?',
    ],
    outline: [
      'Node: hash map plus doubly linked list (LRU) per shard, with TTL checks on read and in the background.',
      'Partitioning: consistent hashing ring with virtual nodes; a client library or proxy routes requests.',
      'Membership: a coordination service or gossip tracks live nodes; clients refresh the ring.',
      'Replication: optional async replicas for hot or critical data; failover promotes a replica.',
      'Hot keys: local near-caches, key replication across nodes and request coalescing.',
    ],
  },
  {
    slug: 'task-scheduler',
    title: 'Design a Distributed Task Scheduler',
    difficulty: 'Hard',
    afterModule: 10,
    statement:
      'Build a service that runs millions of one-off and recurring (cron-like) jobs at their scheduled times, exactly when expected and without running them twice.',
    concepts: ['Time-bucketed queues', 'Leader election', 'Leases & heartbeats', 'At-least-once execution', 'Idempotency'],
    functional: [
      'Schedule one-off and recurring jobs with payloads.',
      'Execute jobs on worker pools, with retries and timeouts.',
      'Query job status and history; pause or cancel jobs.',
    ],
    nonFunctional: [
      'Jobs start within a few seconds of their scheduled time.',
      'No job is lost if a scheduler or worker crashes.',
      'Scales to millions of jobs per hour.',
    ],
    outcomes: [
      'Partition scheduling work so many schedulers run in parallel.',
      'Use leases to detect and recover from dead workers.',
      'Reason about duplicate execution and idempotent jobs.',
    ],
    hints: [
      'Scanning the whole jobs table every second will not scale. How can you index jobs by time?',
      'How does the system notice that a worker died mid-job?',
      'Can you guarantee exactly-once execution? What is the practical alternative?',
    ],
    outline: [
      'Storage: jobs table partitioned by next-run time bucket (e.g. per minute) plus a job-definition table.',
      'Schedulers: each owns a set of partitions (via leader election or leases) and pushes due jobs to a queue.',
      'Workers: pull from the queue, take a lease, heartbeat and mark the job complete; expired leases are retried.',
      'Recurring jobs: compute the next run time on completion and insert the next instance.',
      'Safety: at-least-once execution with idempotency keys; status and history kept in a log store.',
    ],
  },
  {
    slug: 'rate-limiter',
    title: 'Design a Rate Limiter',
    difficulty: 'Medium',
    afterModule: 11,
    statement:
      'Limit how many requests each client can make to an API in a time window, consistently across a fleet of servers, while adding minimal latency.',
    concepts: ['Token bucket', 'Sliding window', 'Distributed counters', 'API gateway', 'Fail-open vs fail-closed'],
    functional: [
      'Limit requests per user, API key or IP using configurable rules.',
      'Return HTTP 429 with retry information when a limit is exceeded.',
      'Allow rules to change without redeploying.',
    ],
    nonFunctional: [
      'Adds only a millisecond or two per request.',
      'Limits are accurate across many API servers.',
      'The API keeps working if the limiter itself fails.',
    ],
    outcomes: [
      'Compare rate-limiting algorithms and their memory costs.',
      'Implement atomic counters in a shared store.',
      'Decide fail-open vs fail-closed behaviour.',
    ],
    hints: [
      'Where should the limiter run: client, gateway or every service?',
      'How do you avoid a race between "read count" and "increment count"?',
      'What should happen if the shared counter store is unavailable?',
    ],
    outline: [
      'Placement: middleware in the API gateway, with rules loaded from a config service.',
      'Algorithm: token bucket or sliding-window counter per key.',
      'State: an in-memory data store with atomic scripts (read + update in one step) and TTLs on keys.',
      'Scale: shard counters by key; optionally keep local pre-checks to reduce round trips.',
      'Failure: fail open for most APIs, fail closed for abuse-sensitive endpoints; expose limit headers.',
    ],
  },
  {
    slug: 'instagram',
    title: 'Design Instagram',
    difficulty: 'Medium',
    afterModule: 12,
    statement:
      'Design a photo- and video-sharing social app where users upload media, follow others and scroll a personalised feed.',
    concepts: ['Object storage + CDN', 'Pre-signed uploads', 'Feed generation', 'Sharded metadata', 'Media processing'],
    functional: [
      'Upload photos and short videos with captions.',
      'Follow and unfollow users.',
      'View a home feed of posts from followed accounts; like and comment.',
    ],
    nonFunctional: [
      'Feed loads in under ~200 ms; media loads fast worldwide.',
      'Highly available; uploads must never be lost.',
      'Read-heavy: views vastly outnumber uploads.',
    ],
    outcomes: [
      'Separate media storage from metadata storage.',
      'Design an upload pipeline with asynchronous processing.',
      'Build a feed with caching and pagination.',
    ],
    hints: [
      'Should media bytes ever pass through your application servers?',
      'Which image sizes should you generate, and when?',
      'How do you paginate a feed that keeps changing?',
    ],
    outline: [
      'Upload: the client gets a pre-signed URL and uploads to object storage; an event triggers resizing and transcoding.',
      'Metadata: posts, users and follows in sharded databases (e.g. sharded by user ID).',
      'Delivery: media served through a CDN using content-hashed URLs.',
      'Feed: precomputed per-user feed lists in a cache (fan-out on write), with a hybrid approach for celebrities.',
      'Engagement: likes and comments written to separate stores; counters aggregated asynchronously.',
    ],
  },
  {
    slug: 'file-storage',
    title: 'Design a File Storage and Sharing Service',
    difficulty: 'Hard',
    afterModule: 12,
    statement:
      'Design a cloud drive where users store files, sync them across devices and share them with others, with conflict handling when edits happen offline.',
    concepts: ['Chunking & deduplication', 'Metadata DB', 'Sync protocol', 'Conflict resolution', 'Access control'],
    functional: [
      'Upload, download, rename and delete files and folders.',
      'Automatically sync changes across a user’s devices.',
      'Share files or folders with view or edit permissions; keep version history.',
    ],
    nonFunctional: [
      'Files are never lost or corrupted (very high durability).',
      'Large files sync efficiently over unreliable networks.',
      'Strong consistency for file metadata.',
    ],
    outcomes: [
      'Design chunk-level uploads with deduplication.',
      'Model files, versions and permissions.',
      'Push change notifications to devices and resolve conflicts.',
    ],
    hints: [
      'If a user edits one line in a 1 GB file, what should be uploaded?',
      'How does a device learn that a file changed on another device?',
      'What do you do when two devices edit the same file offline?',
    ],
    outline: [
      'Client: split files into ~4 MB chunks, hash each one and upload only chunks the server does not have.',
      'Storage: chunks in object storage keyed by hash; file versions are ordered lists of chunk hashes in a metadata DB.',
      'Sync: a notification service (long polling or WebSockets) tells devices to fetch metadata changes since a cursor.',
      'Conflicts: detect diverging versions and keep both copies ("conflicted copy") rather than overwriting.',
      'Sharing: an ACL table per file or folder, checked on every metadata and download request.',
    ],
  },
  {
    slug: 'youtube',
    title: 'Design YouTube (Video Streaming Platform)',
    difficulty: 'Hard',
    afterModule: 13,
    statement:
      'Design a platform where creators upload videos and viewers worldwide stream them smoothly on any device and network.',
    concepts: ['Transcoding pipeline', 'Adaptive bitrate streaming', 'CDN strategy', 'Metadata & search', 'View counting'],
    functional: [
      'Upload videos, which are processed into multiple formats.',
      'Stream videos with quality adapting to bandwidth.',
      'Search, view counts, likes and recommendations (high level).',
    ],
    nonFunctional: [
      'Fast start (under ~2 s) and minimal buffering globally.',
      'Uploads are durable; processing can take minutes.',
      'Huge read volume and bandwidth; cost efficiency matters.',
    ],
    outcomes: [
      'Design a parallel, queue-driven transcoding DAG.',
      'Explain how adaptive streaming works with segments and manifests.',
      'Balance CDN cost against origin load for long-tail content.',
    ],
    hints: [
      'Why split a video into short segments?',
      'Should every video be pushed to every CDN edge?',
      'How do you count billions of views without a hot row in the database?',
    ],
    outline: [
      'Upload: resumable chunked upload to object storage; a metadata record is created in "processing" state.',
      'Processing: split into segments, transcode to several resolutions in parallel workers, generate manifests and thumbnails.',
      'Delivery: players fetch the manifest and then segments from the CDN, switching bitrate as bandwidth changes.',
      'CDN: popular videos cached widely; long-tail videos served from regional origins.',
      'Counters: view events go to a stream; aggregation jobs update counts periodically.',
    ],
  },
  {
    slug: 'payment-system',
    title: 'Design a Payment Processing System',
    difficulty: 'Hard',
    afterModule: 14,
    statement:
      'Design the backend that accepts payments from customers through external payment providers and records every movement of money accurately.',
    concepts: ['Idempotency keys', 'Double-entry ledger', 'Sagas / state machines', 'Reconciliation', 'Security & compliance'],
    functional: [
      'Create and confirm payments using external payment service providers.',
      'Handle refunds and partial refunds.',
      'Record every transaction in an auditable ledger and support payouts to merchants.',
    ],
    nonFunctional: [
      'Correctness first: never double-charge or lose money.',
      'Strong consistency and a complete audit trail.',
      'Secure handling of card data and high availability.',
    ],
    outcomes: [
      'Make every payment operation idempotent.',
      'Model money movement with a double-entry ledger.',
      'Recover from partial failures with retries and reconciliation.',
    ],
    hints: [
      'What happens if the provider charges the card but your service times out before hearing back?',
      'Why is "balance = balance - amount" a dangerous way to store money?',
      'How do you find mismatches between your records and the provider’s?',
    ],
    outline: [
      'API: POST /payments with an idempotency key; payments follow a state machine (created → authorised → captured → settled).',
      'Provider calls: a payment executor with retries, timeouts and status queries for uncertain outcomes.',
      'Ledger: append-only double-entry records in a strongly consistent DB; balances are derived from entries.',
      'Async: webhooks and events update payment state; an outbox guarantees events are published.',
      'Reconciliation: daily jobs compare the ledger with provider settlement files and flag differences.',
    ],
  },
  {
    slug: 'twitter-feed',
    title: 'Design Twitter / X (Social News Feed)',
    difficulty: 'Medium',
    afterModule: 15,
    statement:
      'Design a social network where users post short messages, follow others and read a home timeline of recent posts from accounts they follow.',
    concepts: ['Fan-out on write vs read', 'Timeline cache', 'Celebrity problem', 'ID generation', 'Sharding'],
    functional: [
      'Post short messages, optionally with media.',
      'Follow and unfollow accounts.',
      'View the home timeline and a user’s own timeline.',
    ],
    nonFunctional: [
      'Home timeline loads in under ~200 ms.',
      'Posts appear in followers’ timelines within a few seconds.',
      'Very read-heavy, with extreme skew in follower counts.',
    ],
    outcomes: [
      'Compare push, pull and hybrid timeline generation.',
      'Size and design a timeline cache.',
      'Handle accounts with tens of millions of followers.',
    ],
    hints: [
      'What does fan-out on write cost for an account with 50M followers?',
      'Do you need to store every user’s full timeline forever?',
      'How do you order posts across shards?',
    ],
    outline: [
      'Write path: store the post (sharded by post ID with time-ordered IDs), then queue a fan-out job.',
      'Fan-out: push post IDs into followers’ timeline caches, skipping accounts with huge followings.',
      'Read path: read the cached timeline and merge in recent posts from followed celebrities at read time.',
      'Storage: posts, users and the follow graph in sharded stores; media in object storage behind a CDN.',
      'Limits: keep only the latest few hundred IDs per timeline in cache; older pages come from storage.',
    ],
  },
  {
    slug: 'whatsapp',
    title: 'Design WhatsApp (Real-Time Messaging)',
    difficulty: 'Hard',
    afterModule: 15,
    statement:
      'Design a messaging app supporting one-to-one and group chats with real-time delivery, delivery receipts, online presence and offline message delivery.',
    concepts: ['WebSockets', 'Connection registry', 'Message ordering', 'Delivery receipts', 'Offline storage'],
    functional: [
      'Send and receive one-to-one and group messages in real time.',
      'Sent, delivered and read receipts.',
      'Online/last-seen presence and delivery to users who were offline.',
    ],
    nonFunctional: [
      'Low latency (under a few hundred ms) delivery worldwide.',
      'Messages are never lost and arrive in order within a chat.',
      'Scales to hundreds of millions of concurrent connections.',
    ],
    outcomes: [
      'Route messages between users connected to different servers.',
      'Guarantee ordering and at-least-once delivery with acknowledgements.',
      'Design storage for chat history and offline queues.',
    ],
    hints: [
      'How does the server know which gateway the recipient is connected to?',
      'What happens if the recipient’s phone is off for two days?',
      'How do you order messages when clocks are unreliable?',
    ],
    outline: [
      'Gateways: clients keep WebSocket connections; a registry maps userId → gateway.',
      'Send: the message service assigns a per-chat sequence number, persists the message and routes it to the recipient’s gateway.',
      'Receipts: client acknowledgements update delivery state and are relayed back to the sender.',
      'Offline: undelivered messages wait in a per-user inbox until reconnection, plus a push notification.',
      'Groups: fan out to members (small groups) or members pull from the group log (large groups).',
    ],
  },
  {
    slug: 'ride-hailing',
    title: 'Design a Ride-Hailing Service',
    difficulty: 'Hard',
    afterModule: 16,
    statement:
      'Design an app that matches riders with nearby drivers in real time, tracks trips live and handles pricing and payments.',
    concepts: ['Geospatial indexing', 'Real-time location updates', 'Matching', 'Trip state machine', 'Surge pricing'],
    functional: [
      'Riders request a ride and see nearby drivers and an ETA.',
      'Match a rider with a suitable driver who can accept or decline.',
      'Live trip tracking, fare calculation and payment at the end.',
    ],
    nonFunctional: [
      'Matching within a few seconds.',
      'Handles millions of driver location updates every few seconds.',
      'Trip state is never lost or inconsistent (no double assignment).',
    ],
    outcomes: [
      'Index moving objects with geohashes or a grid.',
      'Design a write-heavy location pipeline.',
      'Model trips as a reliable state machine.',
    ],
    hints: [
      'Should driver locations be written to a relational database every 4 seconds?',
      'How do you search for drivers near a geohash cell boundary?',
      'How do you stop two riders being matched to the same driver?',
    ],
    outline: [
      'Location: drivers send GPS updates every few seconds to a location service that keeps an in-memory geo index by cell.',
      'Matching: query nearby cells, rank by ETA, offer to one driver at a time with a lock or conditional update.',
      'Trips: a trip service with a state machine (requested → accepted → in progress → completed) in a consistent DB.',
      'Tracking: push driver positions to the rider over WebSockets.',
      'Pricing & payment: fare and surge services; payment handled asynchronously by the payment system.',
    ],
  },
  {
    slug: 'feed-ranking',
    title: 'Design a News Feed Ranking System',
    difficulty: 'Hard',
    afterModule: 16,
    statement:
      'Design the system that decides the order of posts in each user’s feed, mixing relevance, freshness and diversity instead of a simple chronological list.',
    concepts: ['Candidate generation', 'Feature store', 'ML ranking', 'Real-time signals', 'A/B testing'],
    functional: [
      'Produce a ranked feed for each user on request.',
      'Use signals such as relationships, engagement, recency and content type.',
      'Support experiments that compare ranking models.',
    ],
    nonFunctional: [
      'Ranks hundreds of candidates in under ~150 ms.',
      'Engagement signals affect ranking within minutes.',
      'Degrades gracefully to chronological order if ranking fails.',
    ],
    outcomes: [
      'Structure ranking as candidate generation → scoring → re-ranking.',
      'Design a feature store for online and offline features.',
      'Plan safe experimentation and fallbacks.',
    ],
    hints: [
      'Scoring every post on the platform is impossible. How do you narrow the candidates?',
      'Which features must be computed in real time, and which can be batch jobs?',
      'How do you avoid a feed full of near-identical posts?',
    ],
    outline: [
      'Candidates: gather a few hundred to a thousand posts from followed accounts, groups and recommendation sources.',
      'Features: an online feature store (low-latency key-value) fed by streaming and batch pipelines.',
      'Scoring: a model server predicts engagement probabilities; combine them into a single score.',
      'Re-ranking: apply diversity, freshness and integrity rules, then paginate.',
      'Experiments: assign users to buckets, log impressions and outcomes, and fall back to chronological order on errors.',
    ],
  },
];
