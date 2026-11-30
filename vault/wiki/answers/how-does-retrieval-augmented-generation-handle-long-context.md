---
question: "How does retrieval-augmented generation handle long context?"
sources: ["[[retrieval]]","[[lost-in-the-middle]]","[[memgpt]]"]
filed: "2026-11-30"
faithfulness: 1
provider: "groq"
---
# How does retrieval-augmented generation handle long context?

## Answer
Retrieval‐augmented generation sidesteps the fixed prompt window by looking up needed facts in an external dense index instead of stuffing all source text into the prompt [[retrieval]]. 
Because only the retrieved passages (often a few top‐k) are inserted, the model can answer questions that would otherwise require far more tokens than its context limit [[lost-in-the-middle]]. 
MemGPT illustrates a complementary approach: it treats the context window as RAM and pages in relevant memories from external storage, enabling LLMs to work with documents far larger than the window [[memgpt]].

## Sources
- [[retrieval]] — Concept: Retrieval
- [[lost-in-the-middle]] — Lost in the Middle: How Language Models Use Long Contexts
- [[memgpt]] — MemGPT: Towards LLMs as Operating Systems
