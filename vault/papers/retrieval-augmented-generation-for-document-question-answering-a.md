---
title: "Retrieval-Augmented Generation For Document Question Answering: A Review Of Retrieval, Embedding, Vector Search And Grounded Answer Generation"
authors: ["Nalawade Soham Sandip","J. M. Patade","M. C. Kolse","S. K. Said"]
publishedAt: "2026-11-10"
source: "openalex"
tags: ["topic modeling","information retrieval and search behavior","multimodal machine learning applications"]
status: "unread"
url: "https://doi.org/10.5281/zenodo.24102327"
doi: "10.5281/zenodo.24102327"
arxivId: null
validFrom: "2026-11-10"
validUntil: null
supersedes: null
noveltyDelta: 0.385
filedAt: "2026-11-30T14:35:44.147Z"
summary: "The paper reviews Retrieval‑Augmented Generation (RAG) for document QA, detailing sparse (BM25) and dense (dual‑encoder) retrieval, vector search, re‑ranking, and generation integration, and proposes a five‑layer system for PDF‑based QA."
---
# Retrieval-Augmented Generation For Document Question Answering: A Review Of Retrieval, Embedding, Vector Search And Grounded Answer Generation

> Filed by KODA (groq) from openalex - https://doi.org/10.5281/zenodo.24102327

## TL;DR
The paper reviews Retrieval‑Augmented Generation (RAG) for document QA, detailing sparse (BM25) and dense (dual‑encoder) retrieval, vector search, re‑ranking, and generation integration, and proposes a five‑layer system for PDF‑based QA.

## Key claims
- BM25 sparse retrieval and dense dual‑encoder embeddings are compared for relevance
- Approximate nearest‑neighbour vector search enables fast retrieval of sentence‑transformer embeddings
- The proposed pipeline processes PDFs, chunks them, stores embeddings in a vector DB, and generates grounded answers via a Streamlit UI

## Method
The authors survey retrieval techniques (BM25, dual‑encoder sentence embeddings, ANN search) and describe a pipeline that extracts, cleans, chunks, embeds PDFs, stores vectors, retrieves relevant chunks, and feeds them to an LLM for answer generation.

## Limitations
The review lacks empirical benchmarks and quantitative evaluation of the proposed system’s accuracy and speed.

## Why it matters to you
Understanding RAG helps students build AI tools that reliably answer questions from large document collections, a key skill for multimodal and reasoning‑focused AI research.

## Related
- [[agent-unirag-a-trainable-open-source-llm-agent-framework-for-uni]]
- [[retrieval-augmented-generation]]
- [[llm-as-a-judge-rapid-evaluation-of-legal-document-recommendation]]
