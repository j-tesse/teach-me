# Composable Databases: Building a DB from Off-the-Shelf Parts

- **Slug:** `composable-databases`
- **Description:** The standard, reusable components inside modern databases — and how real systems are assembled by plugging them together.
- **Audience:** Experienced software engineers. Comfortable with SQL, indexes, distributed-systems basics (replication, consensus at a conceptual level). Not necessarily database implementers.
- **Length:** ~10–12 min
- **Narration:** voice `Kore`, style "clear, direct and collegial — a senior engineer explaining to a peer; no hype"

## Learning goals

1. Learner can name the layers of a database (interface, SQL frontend, optimizer, execution, memory format, storage, replication) and an off-the-shelf project for each.
2. Learner can explain why a shared in-memory columnar format (Apache Arrow) is the keystone that makes components interchangeable.
3. Learner can distinguish the two main storage "kits": analytical (Parquet + table format on object storage) vs. transactional (LSM key-value engine + Raft).
4. Learner can describe how real systems were assembled from these parts (InfluxDB 3, CockroachDB/TiDB, Spark accelerators via Velox/DataFusion) and sketch a database for a given workload.
5. Learner can identify what is still *not* off-the-shelf: transactions across layers, optimizer quality, operations, and the glue.

## Scenes

### 1. `monolith` — The database as a stack of layers

- **Kind:** narrated
- **Why this kind:** Establishes the mental map the rest of the lesson fills in; layers appear one at a time.
- **Goals:** 1
- **Beats:**
  1. Hook: "Building a database used to be a decade-long project. Today teams ship new ones in a year or two — because most of the parts are now standard."
  2. Classic database (think Postgres, 1990s Oracle) is one codebase: everything custom.
  3. Walk the layers top-down: client protocol → SQL parser → planner/optimizer → execution engine → in-memory data format → storage engine → replication.
  4. Each of these layers now has a mature, open-source, embeddable implementation. The monolith cracks into blocks.
- **Visual:** A single tall rounded block labelled "Database". Layer labels appear inside it one by one (stacked bands). On the final beat, gaps open between bands and they separate into independent Lego-like blocks.
- **Checkpoint:** "Which of these layers do you think was the *last* to become a reusable component — and why?"

### 2. `arrow` — The keystone: a shared memory format

- **Kind:** narrated
- **Why this kind:** A before/after diagram (N×M converters → one format) is best shown step by step.
- **Goals:** 2
- **Beats:**
  1. Problem: if every engine, file reader and client library has its own in-memory layout, connecting N components needs ~N² converters, and every boundary costs a serialize/deserialize copy.
  2. Apache Arrow: a language-independent columnar memory layout — contiguous value buffers, validity bitmaps, offsets for variable-length data.
  3. Columnar + fixed layout = SIMD-friendly vectorized execution, and zero-copy hand-off between components (even across languages and processes).
  4. Arrow Flight / Flight SQL moves Arrow batches over the network; ADBC is the Arrow-native alternative to JDBC/ODBC.
  5. Takeaway: Arrow is the "USB port" — once everyone speaks it, components become swappable.
- **Visual:** Left: 5 component boxes in a ring with a tangle of converter lines between every pair. Lines fade out; an "Arrow" bus appears in the center and each box connects to it with a single line. Then zoom into a record batch: a table (id, name, temp) is shown row-wise, then pivots into column buffers with a validity bitmap and offsets array.
- **Checkpoint:** "A row-oriented OLTP engine wants to hand results to an Arrow-based analytics engine. Where does the conversion cost show up, and who pays it?"

### 3. `analytical-storage` — Storage kit #1: files, tables, object storage

- **Kind:** narrated
- **Why this kind:** Layered build-up (bytes in S3 → files → table) maps cleanly onto narration.
- **Goals:** 1, 3
- **Beats:**
  1. Bottom: object storage (S3, GCS) — cheap, durable, infinitely scalable, but immutable objects and high latency.
  2. File format: Apache Parquet — columnar, compressed, with row groups and min/max statistics so readers can skip data. (Newer: Lance, Vortex.)
  3. But a pile of files isn't a table: no atomic commits, no schema evolution, no snapshots.
  4. Table format: Apache Iceberg / Delta Lake / Hudi — a metadata layer (manifests + snapshot pointer) giving ACID commits, time travel and schema evolution on top of immutable files. A catalog (e.g. Iceberg REST catalog) holds the current pointer.
  5. Result: "storage" is now an open spec that multiple engines can read and write at once.
- **Visual:** A bucket icon (S3) at the bottom. Parquet files drop in as small columnar tiles; one expands to show row groups with min/max stats. Then a metadata tree (catalog → snapshot → manifest list → manifests → files) grows above the files; a new snapshot is committed by swapping the catalog pointer (animated arrow swing).
- **Checkpoint:** "Two writers commit to the same Iceberg table at the same moment. What has to be atomic for this to be safe?"

### 4. `transactional-storage` — Storage kit #2: LSM engines and Raft

- **Kind:** narrated
- **Why this kind:** The LSM write path and Raft replication are processes over time — animation shows them well.
- **Goals:** 1, 3
- **Beats:**
  1. OLTP needs low-latency point reads/writes, not big scans. The standard building block: an embeddable ordered key-value engine.
  2. RocksDB (and Pebble, its Go cousin) — a Log-Structured Merge tree: writes go to a WAL + memtable, flush to sorted immutable files, background compaction merges levels. (B-tree alternatives: LMDB, WiredTiger.)
  3. Map rows and indexes onto keys: `/table/index/primary-key → row`. Now SQL tables are just key ranges.
  4. For fault tolerance: split the key space into ranges, replicate each range with a Raft library (etcd/raft, raft-rs, openraft). Raft gives you a replicated log; the KV engine applies it.
  5. Takeaway: KV engine + Raft = a distributed, consistent storage layer you didn't have to invent.
- **Visual:** Write `k=v` arrives → WAL strip + memtable box → flush to an L0 SSTable → compaction merges into L1/L2 (tiles merging). Then the key space bar splits into 3 ranges; each range is shown on 3 nodes with a leader (highlighted) replicating log entries to followers.
- **Checkpoint:** "Why do distributed SQL databases split data into many small Raft groups instead of one big one?"

### 5. `query-engine` — From SQL text to results

- **Kind:** narrated
- **Why this kind:** A pipeline (text → AST → plan → optimized plan → physical operators) is a natural left-to-right animation.
- **Goals:** 1
- **Beats:**
  1. Parser: `sqlparser-rs`, Calcite, or DuckDB/Postgres' parser libraries turn SQL text into an AST. Dialects are configuration.
  2. Logical plan + optimizer: rule-based rewrites (predicate pushdown, projection pruning) and cost-based join ordering. Apache Calcite and DataFusion ship these as libraries you extend with your own rules.
  3. Substrait: a cross-language spec for query plans, so a frontend from one project can feed an engine from another.
  4. Execution engine: vectorized operators over Arrow batches — Apache DataFusion (Rust), Velox (C++, from Meta), DuckDB (embedded). You plug in your storage as a "table provider" / connector.
  5. Interface on top: implement the Postgres wire protocol (and get every Postgres driver and tool for free) or Arrow Flight SQL.
- **Visual:** Horizontal pipeline. SQL string on the left morphs into an AST tree, then into a plan DAG (Scan → Filter → Join → Aggregate). Optimizer pass: Filter node slides down below the Join (pushdown). A "Substrait" envelope wraps the plan and passes it to an engine box, where Arrow batches (small column-striped rectangles) stream up through operators. A pgwire plug icon attaches at the top.
- **Checkpoint:** "Predicate pushdown moved the filter below the join. Which component *below* the engine can push it even further — and what does it need to do so?"

### 6. `case-studies` — Real databases built this way

- **Kind:** narrated
- **Why this kind:** Shows the same set of blocks recombined; animation reuses the block visuals from earlier scenes.
- **Goals:** 4
- **Beats:**
  1. InfluxDB 3 (time series): the "FDAP" stack — Flight, DataFusion, Arrow, Parquet on object storage. Their custom code: ingestion, time-series-specific optimizations, compaction.
  2. CockroachDB / TiDB (distributed SQL OLTP): Postgres / MySQL wire protocol + custom SQL layer + Pebble / RocksDB + Raft per range. Their custom code: distributed transactions, the SQL optimizer.
  3. Accelerating existing engines: Meta's Velox under Presto (Prestissimo) and Spark (Apache Gluten); DataFusion Comet for Spark. The frontend stays, the execution engine is swapped.
  4. Long tail: GreptimeDB, LanceDB, Seafowl, many "Postgres-compatible" startups — small teams, real databases.
- **Visual:** The block palette from earlier (colored by layer) at the side. For each case study, blocks fly into a stack with the product name on top; custom pieces are drawn hatched/outlined to distinguish them from off-the-shelf blocks.
- **Checkpoint:** "In each case study, notice which block is custom. What pattern do you see in *where* teams spend their own engineering?"

### 7. `assemble` — Build your own database

- **Kind:** interactive
- **Why this kind:** Goal 4 is about choosing components for a workload; picking and seeing consequences builds that judgement better than watching.
- **Goals:** 1, 4
- **Beats (intro narration):** "Your turn. Pick a component for each layer and see what you've built — and what you'd still have to write yourself."
- **Visual:** Left: one row per layer (Interface, SQL frontend + optimizer, Execution, Storage, Replication) with 2–4 selectable chips each (e.g. Storage: Parquet + Iceberg on S3 / RocksDB / in-memory Arrow; Replication: none / Raft / rely on object storage). Right: the assembled stack drawn as colored blocks, plus a result card: closest real-world system, workload it suits (OLTP / OLAP / time series / embedded analytics), strengths, and a "you still need to build" list. Incompatible or odd combos (e.g. S3 + Raft for OLTP point writes) produce a gentle warning explaining the mismatch. Optional preset buttons: "Time-series DB", "Distributed SQL", "Lakehouse engine".
- **Checkpoint:** "Design a database for: append-heavy IoT metrics, 90-day retention, ad-hoc SQL dashboards. Which blocks did you pick, and what would you build yourself?"

### 8. `hard-parts` — What isn't plug-and-play

- **Kind:** narrated
- **Why this kind:** Closing synthesis; a checklist reveal is enough.
- **Goals:** 5
- **Beats:**
  1. The parts are standard; the *seams* aren't. Honest list of what you still own:
  2. Transactions and isolation across layers — the components don't agree on concurrency control for you.
  3. Optimizer quality — the framework is free, good statistics and cost models for your workload are not.
  4. Operations — compaction policies, backups, upgrades, multi-tenancy, observability.
  5. Performance at the boundaries — the last 2–5× often comes from breaking abstractions.
  6. Close: "You can now build a credible database in months, not years. Where it wins is the part you build yourself."
- **Visual:** The assembled stack from scene 6/7; seams between blocks glow one by one as each hard part is named, with a short label beside each. Final beat: blocks dim except the glowing seams.
- **Checkpoint:** "If you were starting a database company today, which one layer would you refuse to take off the shelf?"

## Open questions

- Length ~10–12 min OK, or trim (e.g. merge scenes 3+4 into one "storage kits" scene)?
- Default voice `Kore` with the style above OK?
- Any specific systems you want covered (e.g. FoundationDB as a "layer" substrate, Postgres extensions like pg_duckdb, Neon's storage split)?
