import { defineLesson } from '@teach-me/lesson';

export default defineLesson({
  slug: 'composable-databases',
  title: 'Composable Databases: Building a DB from Off-the-Shelf Parts',
  description:
    'The standard, reusable components inside modern databases — and how real systems are assembled by plugging them together.',
  narration: {
    voice: 'Kore',
    style: 'Clear, direct and collegial — a senior engineer explaining to a peer; no hype.',
  },
  scenes: [
    {
      id: 'monolith',
      title: 'The database as a stack of layers',
      kind: 'narrated',
      animation: 'MonolithAnimation',
      narration: [
        {
          id: 'hook',
          text: "Building a database used to be a ten-year project. Today, small teams ship new ones in a year or two. That's not because they got faster at writing everything. It's because most of the parts are now standard.",
        },
        {
          id: 'one-codebase',
          text: 'Think of a classic database, like Postgres, or Oracle in the nineties. It is one big codebase, and almost every piece of it is custom.',
        },
        {
          id: 'layers-top',
          text: "Let's walk down the stack. At the top, a client protocol that drivers connect to. Then a SQL parser, which turns query text into a tree. Then a planner and optimizer, which decides how to actually run the query.",
        },
        {
          id: 'layers-bottom',
          text: 'Below that, an execution engine that runs the plan. An in-memory data format that the engine works on. A storage engine that puts bytes on disk. And finally, replication, which keeps copies on other machines.',
        },
        {
          id: 'crack-apart',
          text: "Here's the shift. Every one of these layers now has a mature, open-source implementation you can embed. So the monolith cracks into separate blocks, and you get to choose each one.",
        },
      ],
      checkpoint: {
        prompt:
          'Which of these layers do you think was the last to become a reusable component — and why?',
      },
    },
    {
      id: 'arrow',
      title: 'The keystone: a shared memory format',
      kind: 'narrated',
      animation: 'ArrowAnimation',
      narration: [
        {
          id: 'converter-tangle',
          text: 'Start with a problem. If every engine, file reader and client library has its own in-memory layout, then connecting them takes a converter for nearly every pair. That grows roughly with the square of the number of components. And every boundary costs a serialize and deserialize copy.',
        },
        {
          id: 'arrow-bus',
          text: 'Apache Arrow fixes this with one shared format. Each component converts to Arrow once, and then they all talk to each other through it.',
        },
        {
          id: 'pivot-columns',
          text: 'Here is a small table, stored row by row. Arrow pivots it into columns. Each column is a contiguous buffer of values, with a validity bitmap that marks which entries are null.',
        },
        {
          id: 'show-offsets',
          text: 'Variable-length data, like strings, gets one buffer of bytes plus an offsets array that says where each value starts. The layout is fixed and language-independent, so C plus plus, Rust, Java and Python all read the same bytes.',
        },
        {
          id: 'zero-copy',
          text: 'That buys you two things. Tight columnar buffers are a good fit for vectorized, SIMD-friendly execution. And because everyone agrees on the layout, one component can hand a batch to another without copying it, even across languages.',
        },
        {
          id: 'flight-adbc',
          text: 'The same idea extends to the network. Arrow Flight and Flight SQL send Arrow batches between processes. And ADBC is an Arrow-native alternative to JDBC and ODBC, so query results never have to become rows at all.',
        },
        {
          id: 'usb-port',
          text: "So think of Arrow as the USB port of data systems. Once everyone speaks it, components become swappable. That's the keystone for everything else in this lesson.",
        },
      ],
      checkpoint: {
        prompt:
          'A row-oriented OLTP engine wants to hand results to an Arrow-based analytics engine. Where does the conversion cost show up, and who pays it?',
      },
    },
    {
      id: 'analytical-storage',
      title: 'Storage kit #1: files, tables, object storage',
      kind: 'narrated',
      animation: 'AnalyticalStorageAnimation',
      narration: [
        {
          id: 'object-storage',
          text: 'Our first storage kit is built for analytics. At the bottom sits object storage, like S3 or Google Cloud Storage. It is cheap, durable and effectively unlimited. But objects are immutable, and every request has high latency.',
        },
        {
          id: 'parquet-files',
          text: 'On top of that, we write files in Apache Parquet. Parquet is columnar and compressed, which suits analytical scans.',
        },
        {
          id: 'row-group-stats',
          text: "Zoom into one file. It's split into row groups, and each column chunk stores statistics, like its minimum and maximum value. A reader can check those and skip whole chunks it doesn't need. Newer formats, like Lance and Vortex, push these ideas further.",
        },
        {
          id: 'not-a-table',
          text: "But a pile of files isn't a table. There's no atomic commit, so readers can see half a write. There's no clean way to evolve the schema. And there's no snapshot to go back to.",
        },
        {
          id: 'metadata-tree',
          text: 'That is the job of a table format: Apache Iceberg, Delta Lake or Apache Hudi. Taking Iceberg as the example, a tree of metadata grows above the files. A snapshot points to a manifest list, which points to manifests, which list the data files.',
        },
        {
          id: 'pointer-swap',
          text: 'A catalog, such as an Iceberg REST catalog, holds a pointer to the current metadata. To commit, a writer adds new files and metadata, then swaps that one pointer atomically. That single swap gives you ACID commits, time travel and schema evolution on top of immutable files.',
        },
        {
          id: 'open-storage',
          text: 'The result is that storage is now an open specification. Several different engines can read and write the same table, and none of them owns it.',
        },
      ],
      checkpoint: {
        prompt:
          'Two writers commit to the same Iceberg table at the same moment. What has to be atomic for this to be safe?',
      },
    },
    {
      id: 'transactional-storage',
      title: 'Storage kit #2: LSM engines and Raft',
      kind: 'narrated',
      animation: 'TransactionalStorageAnimation',
      narration: [
        {
          id: 'oltp-needs',
          text: 'Transactional workloads are different. They need fast point reads and writes, not big scans. The standard building block here is an embeddable, ordered key-value engine.',
        },
        {
          id: 'wal-memtable',
          text: "The most common one is RocksDB, along with Pebble, its cousin written in Go. Both are log-structured merge trees. Watch a write arrive: it's appended to a write-ahead log for durability, and inserted into an in-memory table.",
        },
        {
          id: 'flush-sstable',
          text: 'When the memtable fills up, it is flushed to disk as a sorted, immutable file.',
        },
        {
          id: 'compaction',
          text: 'In the background, compaction merges those files into larger, sorted levels, dropping overwritten and deleted keys along the way. If you prefer B-trees, LMDB and WiredTiger fill the same slot.',
        },
        {
          id: 'rows-as-keys',
          text: 'Now map tables onto keys. A key is the table, the index, and the primary key. The value is the row. With that encoding, every SQL table and index is just a range of keys.',
        },
        {
          id: 'split-ranges',
          text: 'To survive machine failures, split the key space into ranges.',
        },
        {
          id: 'raft-replicate',
          text: "Then replicate each range with a Raft library, such as etcd's Raft, raft-rs or openraft. Each range has a leader that appends entries to a replicated log, and followers that copy it. The key-value engine on every node simply applies that log.",
        },
        {
          id: 'kv-plus-raft',
          text: "Put together, a key-value engine plus Raft gives you a distributed, consistent storage layer that you didn't have to invent.",
        },
      ],
      checkpoint: {
        prompt:
          'Why do distributed SQL databases split data into many small Raft groups instead of one big one?',
      },
    },
    {
      id: 'query-engine',
      title: 'From SQL text to results',
      kind: 'narrated',
      animation: 'QueryEngineAnimation',
      narration: [
        {
          id: 'parse-ast',
          text: "Now the query side, from left to right. First, a parser turns SQL text into a syntax tree. You don't write this yourself: there's the Rust sqlparser crate, Apache Calcite, or the parsers from DuckDB and Postgres. Supporting a different dialect is mostly configuration.",
        },
        {
          id: 'logical-plan',
          text: 'The tree becomes a logical plan: scan, filter, join, aggregate.',
        },
        {
          id: 'optimize-pushdown',
          text: 'An optimizer then rewrites it. Rule-based rewrites, like pushing a filter below a join, or pruning columns nobody reads. And cost-based choices, like join order. Calcite and DataFusion ship these as libraries, and you extend them with rules of your own.',
        },
        {
          id: 'substrait',
          text: 'To pass a plan between projects, there is Substrait: a cross-language specification for query plans. A frontend from one project can hand its plan to an engine from another.',
        },
        {
          id: 'execute-batches',
          text: "The execution engine runs vectorized operators over columnar batches. The main options are Apache DataFusion in Rust, which runs natively on Arrow; Velox, Meta's C plus plus engine; and DuckDB, if you want something embedded. You plug in your own storage as a table provider or connector.",
        },
        {
          id: 'wire-protocol',
          text: 'Finally, the interface on top. Implement the Postgres wire protocol, and every Postgres driver and tool works with your database on day one. Or expose Arrow Flight SQL for fast columnar results.',
        },
      ],
      checkpoint: {
        prompt:
          'Predicate pushdown moved the filter below the join. Which component below the engine can push it even further — and what does it need to do so?',
      },
    },
    {
      id: 'case-studies',
      title: 'Real databases built this way',
      kind: 'narrated',
      animation: 'CaseStudiesAnimation',
      narration: [
        {
          id: 'palette',
          text: "Let's see how real systems combine these blocks. On the side is our palette, colored by layer. Solid blocks are off the shelf. Hatched blocks are what each team built themselves.",
        },
        {
          id: 'influxdb',
          text: 'First, InfluxDB 3, a time-series database. It is built on what its authors call the FDAP stack: Flight, DataFusion, Arrow and Parquet, with the Parquet files on object storage. What they wrote themselves is ingestion, time-series optimizations, and compaction.',
        },
        {
          id: 'cockroach-tidb',
          text: 'Next, distributed SQL for transactions. CockroachDB speaks the Postgres wire protocol, and stores data in Pebble, with Raft replicating each range. TiDB speaks the MySQL protocol, on top of TiKV, which uses RocksDB and raft-rs. Both teams wrote their own SQL layer, optimizer, and distributed transactions.',
        },
        {
          id: 'accelerators',
          text: "Third, speeding up engines that already exist. Meta's Velox runs underneath Presto, in a project called Prestissimo, and underneath Spark, through Apache Gluten. DataFusion Comet does the same for Spark. The frontend stays; only the execution engine is swapped.",
        },
        {
          id: 'long-tail',
          text: 'And then there is a long tail: GreptimeDB, LanceDB, and a growing list of Postgres-compatible engines. These are small teams shipping real databases.',
        },
      ],
      checkpoint: {
        prompt:
          'In each case study, notice which block is custom. What pattern do you see in where teams spend their own engineering?',
      },
    },
    {
      id: 'assemble',
      title: 'Build your own database',
      kind: 'interactive',
      component: 'AssembleExplorer',
      intro: [
        {
          id: 'your-turn',
          text: "Your turn. Pick a component for each layer, and see what you've built, and what you'd still have to write yourself. If you want a starting point, try one of the presets, then change a block and see what breaks.",
        },
      ],
      checkpoint: {
        prompt:
          'Design a database for append-heavy IoT metrics, 90-day retention and ad-hoc SQL dashboards. Which blocks did you pick, and what would you build yourself?',
      },
    },
    {
      id: 'hard-parts',
      title: "What isn't plug-and-play",
      kind: 'narrated',
      animation: 'HardPartsAnimation',
      narration: [
        {
          id: 'seams',
          text: "To finish, an honest list. The parts are standard, but the seams between them aren't. Here's what you still own.",
        },
        {
          id: 'transactions',
          text: "First, transactions and isolation across layers. The components won't agree on concurrency control for you. That design is yours.",
        },
        {
          id: 'optimizer-quality',
          text: 'Second, optimizer quality. The framework is free. Good statistics and a cost model that fits your workload are not.',
        },
        {
          id: 'operations',
          text: 'Third, operations: compaction policies, backups, upgrades, multi-tenancy and observability.',
        },
        {
          id: 'boundaries',
          text: 'And fourth, performance at the boundaries. The last two to five times of speed often comes from breaking the very abstractions that made the parts reusable.',
        },
        {
          id: 'close',
          text: 'So, you can now build a credible database in months, not years. But where it wins is in the part you build yourself.',
        },
      ],
      checkpoint: {
        prompt:
          'If you were starting a database company today, which one layer would you refuse to take off the shelf?',
      },
    },
  ],
});
