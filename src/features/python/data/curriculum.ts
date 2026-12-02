/**
 * Python roadmap: absolute beginner → professional Python → AI engineering and RAG.
 *
 * Core Python comes first; frameworks (LangChain, LlamaIndex, …) only appear in
 * Module 11, after their prerequisites. Each module ends with hands-on practice.
 *
 * Order matters: the scheduler walks modules → items top to bottom. Item IDs are
 * position-based (py.m<module>.<item>), so append new items at the end of a module
 * to keep saved progress aligned.
 *
 * `minutes` is a realistic first-pass study estimate for someone working full-time;
 * long items are split into several sessions by the scheduler.
 */

export type PyDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type PyKind = 'lesson' | 'exercise' | 'project';

export interface RawPyItem {
  title: string;
  kind: PyKind;
  difficulty: PyDifficulty;
  minutes: number;
  objective: string;
}

export interface RawPyModule {
  title: string;
  goal: string;
  items: RawPyItem[];
}

const L = (title: string, difficulty: PyDifficulty, minutes: number, objective: string): RawPyItem => ({
  title,
  kind: 'lesson',
  difficulty,
  minutes,
  objective,
});
const X = (title: string, difficulty: PyDifficulty, minutes: number, objective: string): RawPyItem => ({
  title,
  kind: 'exercise',
  difficulty,
  minutes,
  objective,
});
const P = (title: string, difficulty: PyDifficulty, minutes: number, objective: string): RawPyItem => ({
  title,
  kind: 'project',
  difficulty,
  minutes,
  objective,
});

export const PY_MODULES: RawPyModule[] = [
  {
    title: 'Python Fundamentals',
    goal: 'Write and run small Python programs confidently.',
    items: [
      L('Installation and environment setup', 'Beginner', 30, 'Install Python 3, run the REPL and scripts, and set up an editor with linting.'),
      L('Variables, data types, and operators', 'Beginner', 40, 'Use ints, floats, strings and booleans with arithmetic, comparison and logical operators.'),
      L('Input/output and type conversion', 'Beginner', 30, 'Read user input, format output with f-strings and convert between types safely.'),
      L('Conditional statements', 'Beginner', 30, 'Express decisions with if / elif / else and match statements.'),
      L('Loops and control flow', 'Beginner', 40, 'Iterate with for / while, range and enumerate, and control loops with break and continue.'),
      X('Basic problem-solving exercises', 'Beginner', 60, 'Solve 8–10 small problems (FizzBuzz, primes, number reversal) without looking up answers.'),
    ],
  },
  {
    title: 'Core Data Structures',
    goal: 'Pick and manipulate the right built-in data structure for a task.',
    items: [
      L('Strings and string operations', 'Beginner', 40, 'Slice, search, split, join and format strings; understand immutability.'),
      L('Lists, tuples, sets, and dictionaries', 'Beginner', 60, 'Choose the right collection and use its core methods and complexity characteristics.'),
      L('List and dictionary comprehensions', 'Beginner', 35, 'Replace simple loops with readable comprehensions, including filters.'),
      L('Searching and sorting', 'Intermediate', 40, 'Use sorted/sort with keys, bisect, and implement linear and binary search.'),
      L('Time and space complexity fundamentals', 'Intermediate', 35, 'Estimate Big-O of common operations on Python collections.'),
      X('Exercise: word-frequency and contact-book scripts', 'Beginner', 60, 'Combine dictionaries, sets and sorting to process real text and records.'),
    ],
  },
  {
    title: 'Functions and Modular Programming',
    goal: 'Structure code into reusable functions, modules and packages.',
    items: [
      L('Functions and return values', 'Beginner', 30, 'Define functions with clear inputs, outputs and docstrings.'),
      L('Arguments, keyword arguments, and default values', 'Beginner', 35, 'Use positional, keyword, *args / **kwargs and avoid mutable default pitfalls.'),
      L('Scope and namespaces', 'Intermediate', 30, 'Explain LEGB scope resolution, global and nonlocal.'),
      L('Lambda functions', 'Beginner', 25, 'Write small lambdas for sort keys, map and filter, and know when not to.'),
      L('Modules and packages', 'Intermediate', 35, 'Organise code into modules and packages with __init__.py and relative imports.'),
      L('Virtual environments and dependency management', 'Intermediate', 35, 'Create venvs and install / pin dependencies with pip and requirements files.'),
      X('Exercise: refactor a script into a small package', 'Intermediate', 60, 'Split a long script into tested functions across modules with a clean entry point.'),
    ],
  },
  {
    title: 'Object-Oriented Programming',
    goal: 'Model problems with classes and apply practical OOP design.',
    items: [
      L('Classes and objects', 'Beginner', 35, 'Define classes, create instances and add methods.'),
      L('Constructors and instance attributes', 'Beginner', 30, 'Use __init__, instance vs class attributes, and __repr__ / __str__.'),
      L('Inheritance and polymorphism', 'Intermediate', 40, 'Extend classes, override methods and use super() correctly.'),
      L('Encapsulation and abstraction', 'Intermediate', 35, 'Use properties, naming conventions and abstract base classes.'),
      L('Composition and practical design patterns', 'Intermediate', 45, 'Prefer composition and apply Strategy, Factory and Observer in Python.'),
      X('Mini-project: library or inventory system', 'Intermediate', 120, 'Design a small OOP system with clear class responsibilities and tests.'),
    ],
  },
  {
    title: 'Advanced Python',
    goal: 'Write idiomatic, robust Python using the language’s advanced features.',
    items: [
      L('Exception handling', 'Intermediate', 35, 'Raise, catch and define custom exceptions; use else / finally properly.'),
      L('File handling', 'Beginner', 30, 'Read and write text and binary files with pathlib and encodings.'),
      L('Iterators and generators', 'Intermediate', 40, 'Implement the iterator protocol and write lazy generators with yield.'),
      L('Decorators', 'Advanced', 45, 'Write decorators with functools.wraps, including ones that take arguments.'),
      L('Context managers', 'Intermediate', 30, 'Use with statements and write context managers via classes and contextlib.'),
      L('Type hints', 'Intermediate', 35, 'Annotate functions and classes, use generics and check code with a type checker.'),
      L('Dataclasses', 'Intermediate', 30, 'Model data with dataclasses, defaults, frozen instances and field options.'),
      L('Regular expressions', 'Intermediate', 40, 'Match, search, extract and substitute text with the re module.'),
      L('Working with JSON and CSV', 'Beginner', 30, 'Parse and write JSON and CSV files reliably.'),
      L('Logging and debugging', 'Intermediate', 35, 'Configure logging levels and handlers, and debug with breakpoints and pdb.'),
      X('Exercise: log-file analyser', 'Intermediate', 90, 'Use generators, regex, dataclasses and logging to summarise a large log file.'),
    ],
  },
  {
    title: 'Professional Python Development',
    goal: 'Build, test and ship Python the way professional teams do.',
    items: [
      L('Git and project structure', 'Beginner', 40, 'Use branches and commits, and lay out a src/ project with pyproject.toml.'),
      L('Unit testing with pytest', 'Intermediate', 50, 'Write tests, fixtures and parametrised cases; measure coverage.'),
      L('Code quality and formatting', 'Beginner', 30, 'Automate formatting, linting and pre-commit checks.'),
      L('Dependency management', 'Intermediate', 30, 'Manage and lock dependencies with a modern tool and separate dev dependencies.'),
      L('Environment variables and configuration', 'Intermediate', 30, 'Load settings from env vars and .env files, and keep secrets out of code.'),
      L('REST API integration', 'Intermediate', 40, 'Call REST APIs with auth, pagination and error handling.'),
      L('HTTP clients', 'Intermediate', 35, 'Use requests / httpx with timeouts, retries and sessions.'),
      L('Basic SQL and database integration', 'Intermediate', 50, 'Write basic SQL and use sqlite3 or an ORM from Python safely.'),
      L('Async programming and concurrency fundamentals', 'Advanced', 60, 'Use asyncio, async HTTP and know when to choose threads or processes.'),
      P('Mini-project: CLI tool with tests and CI-ready layout', 'Intermediate', 120, 'Ship a packaged CLI with config, logging, tests and formatting.'),
    ],
  },
  {
    title: 'Data Processing and APIs',
    goal: 'Load, clean and transform data from files and APIs.',
    items: [
      L('NumPy and pandas fundamentals', 'Intermediate', 60, 'Use arrays and DataFrames for selection, aggregation and joins.'),
      L('Data cleaning and transformation', 'Intermediate', 45, 'Handle missing values, types, duplicates and reshaping.'),
      L('JSON and document processing', 'Intermediate', 40, 'Flatten nested JSON and extract fields from semi-structured documents.'),
      L('API requests and response handling', 'Intermediate', 35, 'Validate responses, handle errors and rate limits, and cache results.'),
      L('Working with structured and unstructured data', 'Intermediate', 40, 'Combine tables, JSON and free text in one pipeline.'),
      X('Exercise: API-to-CSV data pipeline', 'Intermediate', 90, 'Fetch paginated API data, clean it with pandas and export a report.'),
    ],
  },
  {
    title: 'AI and Machine Learning Foundations',
    goal: 'Understand the concepts behind modern AI applications.',
    items: [
      L('Essential mathematics and data concepts', 'Intermediate', 60, 'Review vectors, dot products, probability and basic statistics used in ML.'),
      L('Basic machine learning concepts', 'Intermediate', 60, 'Explain training, features, overfitting and train/test splits.'),
      L('Embeddings and vector representations', 'Intermediate', 45, 'Explain embeddings and compute cosine similarity between texts.'),
      L('Model inference and API integration', 'Intermediate', 40, 'Call a hosted model API and handle inputs and outputs in Python.'),
      L('Tokenization and context windows', 'Intermediate', 35, 'Count tokens and reason about context-window limits and cost.'),
      L('Evaluation fundamentals', 'Intermediate', 40, 'Define metrics, test sets and baselines for model outputs.'),
      X('Exercise: semantic similarity search over notes', 'Intermediate', 90, 'Embed a small corpus and return the most similar notes for a query.'),
    ],
  },
  {
    title: 'LLM Application Development',
    goal: 'Build reliable applications on top of LLM APIs.',
    items: [
      L('LLM fundamentals', 'Intermediate', 45, 'Explain how LLMs generate text, sampling parameters and their limitations.'),
      L('Prompt engineering', 'Intermediate', 45, 'Write clear system and user prompts with examples and constraints.'),
      L('Structured outputs', 'Intermediate', 40, 'Get JSON outputs that validate against a schema (e.g. with Pydantic).'),
      L('Tool/function calling', 'Advanced', 50, 'Let a model call Python functions safely and loop over tool results.'),
      L('Streaming responses', 'Intermediate', 30, 'Stream tokens to a CLI or web client and handle partial output.'),
      L('LLM APIs and provider integration', 'Intermediate', 40, 'Integrate provider SDKs and abstract over model choices.'),
      L('Error handling, retries, and rate limits', 'Intermediate', 35, 'Add timeouts, backoff and fallbacks for API failures.'),
      L('Cost, latency, and output-quality considerations', 'Intermediate', 35, 'Measure and trade off cost, speed and quality, including caching.'),
      P('Mini-project: CLI assistant with tools and structured output', 'Advanced', 150, 'Build a streaming CLI assistant that calls two tools and returns validated JSON.'),
    ],
  },
  {
    title: 'Retrieval-Augmented Generation (RAG)',
    goal: 'Design, build and evaluate grounded question-answering systems.',
    items: [
      L('What RAG is and when to use it', 'Intermediate', 30, 'Decide between prompting, RAG and fine-tuning for a use case.'),
      L('Document ingestion pipelines', 'Intermediate', 40, 'Design a repeatable pipeline from source documents to an index.'),
      L('PDF, DOCX, and text extraction', 'Intermediate', 45, 'Extract text and structure from PDFs, Word files and plain text.'),
      L('Text cleaning and normalization', 'Intermediate', 30, 'Remove boilerplate, fix encodings and normalise whitespace and case.'),
      L('Chunking strategies', 'Intermediate', 40, 'Compare fixed, recursive and semantic chunking and choose sizes and overlap.'),
      L('Embeddings generation', 'Intermediate', 35, 'Batch-embed chunks efficiently and store vectors with IDs.'),
      L('Vector databases and similarity search', 'Intermediate', 45, 'Index vectors and run k-NN search in a vector store.'),
      L('Metadata filtering', 'Intermediate', 30, 'Attach metadata to chunks and filter results by source, date or type.'),
      L('Retrieval and reranking', 'Advanced', 40, 'Improve precision by reranking retrieved candidates.'),
      L('Context construction', 'Intermediate', 35, 'Assemble retrieved chunks into a prompt within the token budget.'),
      L('Grounded answer generation', 'Intermediate', 35, 'Instruct the model to answer only from context and say when it cannot.'),
      L('Citations and source attribution', 'Intermediate', 35, 'Return answers with traceable citations to source chunks.'),
      L('RAG evaluation and retrieval metrics', 'Advanced', 50, 'Measure recall@k, MRR, faithfulness and answer relevance.'),
      L('Hallucination reduction', 'Advanced', 35, 'Apply grounding checks, refusals and verification steps.'),
      L('Hybrid search', 'Advanced', 40, 'Combine keyword (BM25) and vector search and fuse their scores.'),
      L('Query rewriting', 'Advanced', 30, 'Rewrite or expand queries to improve retrieval.'),
      L('Advanced retrieval strategies', 'Advanced', 45, 'Use parent-child chunks, multi-query and multi-hop retrieval.'),
      L('Production RAG pipelines', 'Advanced', 50, 'Handle incremental re-indexing, caching, monitoring and access control.'),
      X('Exercise: build a chunk + retrieve + answer loop from scratch', 'Advanced', 120, 'Implement a minimal RAG pipeline without frameworks to understand each step.'),
    ],
  },
  {
    title: 'Modern AI Engineering',
    goal: 'Use frameworks and production practices for LLM systems.',
    items: [
      L('LangChain and LangGraph fundamentals', 'Advanced', 60, 'Build chains and a small stateful graph, knowing what the framework abstracts.'),
      L('LlamaIndex fundamentals', 'Advanced', 50, 'Build an index and query engine and compare it with your from-scratch RAG.'),
      L('Direct integration with model APIs', 'Intermediate', 35, 'Know when to skip frameworks and call model APIs directly.'),
      L('Agent workflows and tool use', 'Advanced', 50, 'Design agent loops with bounded steps and safe tools.'),
      L('Workflow orchestration', 'Advanced', 40, 'Orchestrate multi-step LLM workflows with retries and branching.'),
      L('Memory and state management', 'Advanced', 40, 'Persist conversation state and summarise long histories.'),
      L('Observability and tracing', 'Advanced', 40, 'Trace prompts, tool calls, latency and cost per request.'),
      L('Guardrails and security', 'Advanced', 45, 'Defend against prompt injection, data leakage and unsafe tool use.'),
      L('Testing and evaluating LLM applications', 'Advanced', 50, 'Build eval sets, regression tests and LLM-as-judge checks.'),
      L('Deployment and production monitoring', 'Advanced', 50, 'Deploy an LLM service and monitor quality, errors and cost.'),
    ],
  },
  {
    title: 'Practical Projects',
    goal: 'Prove your skills with portfolio-ready projects.',
    items: [
      P('CLI-based Python utility', 'Beginner', 180, 'Build a useful command-line tool with arguments, config, logging and tests.'),
      P('REST API client', 'Intermediate', 180, 'Wrap a public API in a typed client with retries, pagination and tests.'),
      P('File-processing automation tool', 'Intermediate', 180, 'Automate a real file workflow (rename, convert, report) safely and idempotently.'),
      P('Document Q&A application', 'Advanced', 240, 'Answer questions over a document set with grounded responses.'),
      P('End-to-end RAG application', 'Advanced', 300, 'Ship ingestion, retrieval, generation and a simple UI or API.'),
      P('RAG application with evaluation and citations', 'Advanced', 300, 'Add citations and an evaluation suite with tracked retrieval metrics.'),
      P(
        'Production-style AI assistant with logging, error handling, and monitoring',
        'Advanced',
        360,
        'Build an assistant with tools, tracing, retries, guardrails and a monitoring dashboard.',
      ),
    ],
  },
];
