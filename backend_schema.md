Software Architecture & Technical Documentation
1. Executive Summary
Project Overview
Purpose
Objectives
Key Features
Business Value
2. System Overview
What is AyuRAG?
Problem Statement
Solution Architecture
Core Capabilities
3. Technology Stack
Frontend Stack
Backend Stack
AI Stack
Vector Database
Authentication
Deployment Stack
4. High Level Architecture
┌───────────────────────┐
│      User Browser     │
└───────────┬───────────┘
            │
            ▼
┌───────────────────────┐
│   Streamlit Frontend  │
└───────────┬───────────┘
            │ REST API
            ▼
┌───────────────────────┐
│    FastAPI Backend    │
└───────────┬───────────┘
            │
 ┌──────────┼──────────┐
 ▼          ▼          ▼
Gemini   Supabase   Milvus
  AI      Database  Vector DB
5. Complete System Workflow
User Journey Flow
User Login
     │
     ▼
Authentication
     │
     ▼
Load User Profile
     │
     ▼
Prakriti Assessment
     │
     ▼
Chat Interface
     │
     ▼
User Query
     │
     ▼
Language Detection
     │
     ▼
Query Translation
     │
     ▼
Vector Search
     │
     ▼
Reranking
     │
     ▼
Context Building
     │
     ▼
Gemini Generation
     │
     ▼
Citation Generation
     │
     ▼
Followup Questions
     │
     ▼
Response Display
6. Frontend Architecture
Streamlit Frontend
Components
Login UI
User Login
Signup
Forgot Password
Chat UI
Chat History
Message Input
Citations
Followup Questions
Settings UI
Language Selection
Profile Management
Security
Prakriti Assessment
Frontend Folder Structure
frontend/
│
├── streamlit_app.py
├── login_ui.py
├── settings_ui.py
├── reset_password_ui.py
└── assets/
7. Backend Architecture
FastAPI Backend
Responsibilities
Authentication
Session Management
RAG Processing
Memory Management
User Management
Chat Persistence
Backend Folder Structure
backend/
│
├── main.py
├── config.py
├── database.py
│
├── routes/
│   ├── auth_routes.py
│   ├── chat_routes.py
│   └── user_routes.py
│
├── rag_pipeline.py
├── retriever.py
├── reranker.py
├── llm_service.py
├── detect_and_translate.py
├── conversation_memory.py
├── followup_generator.py
├── citation_handler.py
│
└── services/
8. Frontend ↔ Backend Communication
Login Flow
User
 │
 ▼
Streamlit Login Page
 │
 │ POST /auth/login
 ▼
FastAPI
 │
 ▼
Supabase Auth
 │
 ▼
JWT Token
 │
 ▼
Frontend Session
Chat Flow
Frontend
     │
POST /chat/message
     │
     ▼
Backend
     │
     ▼
RAG Pipeline
     │
     ▼
Milvus Retrieval
     │
     ▼
Gemini
     │
     ▼
Response
     │
     ▼
Frontend UI
Example API Request
{
  "user_id": "123",
  "session_id": "456",
  "message": "I have migraine and acidity"
}
Example API Response
{
  "success": true,
  "response": "Based on your symptoms...",
  "citations": [
    "Ayurvedic Handbook (Page 34)"
  ],
  "followup_questions": [
    "How long have you had migraine?"
  ]
}
9. Authentication System
Supabase Authentication

Features:

User Signup
Login
JWT Session
Password Reset
Profile Creation

Flow:

Signup
   │
   ▼
Supabase Auth
   │
   ▼
User Profile Creation
   │
   ▼
Application Access
10. RAG Pipeline Architecture
User Query
     │
     ▼
Language Detection
     │
     ▼
Translation
     │
     ▼
Embedding Generation
     │
     ▼
Milvus Search
     │
     ▼
Cross Encoder Reranking
     │
     ▼
Context Builder
     │
     ▼
Gemini Response
     │
     ▼
Citation Engine
     │
     ▼
Final Answer
11. Multilingual Engine

Supported Languages:

English
Hindi
Gujarati
Hinglish

Flow:

Input Query
     │
     ▼
Language Detection
     │
     ▼
Translation
     │
     ▼
RAG Search
     │
     ▼
Response Translation
12. Memory & Context Engine

Features:

Query State
Disease Tracking
Follow-up Resolution
Pronoun Resolution

Example:

User:
I have diabetes

User:
How can I manage it?

System:
"it" = diabetes
13. Vector Database Architecture
Milvus

Collection:

ayurag_documents

Schema:

id
text
embedding
page
chapter
disease
source
14. Document Ingestion Pipeline
PDF Upload
    │
    ▼
PDF Parsing
    │
    ▼
Chunking
    │
    ▼
Embedding Generation
    │
    ▼
Milvus Storage
15. Prakriti Assessment Engine

Doshas:

Vata
Pitta
Kapha

Flow:

Questions
    │
    ▼
Score Calculation
    │
    ▼
Prakriti Detection
    │
    ▼
Personalized Recommendations
16. Database Schema
user_profiles
id
full_name
age
gender
prakriti
preferred_language
chat_sessions
id
user_id
title
created_at
updated_at
chat_messages
id
session_id
role
content
timestamp
query_states
session_id
query_state
updated_at
17. Deployment Architecture
Docker Compose
│
├── FastAPI Backend
├── Streamlit Frontend
├── Milvus
├── MinIO
└── ETCD
18. Security Architecture
JWT Authentication
Supabase Security
Password Reset
API Validation
Input Sanitization
Session Management
19. Performance Optimizations
Semantic Retrieval
Cross Encoder Reranking
Citation Deduplication
Query State Persistence
Cached Models
Top-K Retrieval
20. Future Roadmap
v3.0
Voice Interface
WhatsApp Integration
Doctor Dashboard
Analytics
Advanced Personalization
Multi-Agent Architecture
21. Conclusion

AyuRAG is a multilingual Ayurvedic and Homeopathic RAG platform combining:

Gemini LLM
Milvus Vector Search
FastAPI Backend
Streamlit Frontend
Supabase Authentication
Personalized Prakriti Intelligence
Contextual Memory Engine
Citation-Based Medical Responses

to provide grounded, explainable, multilingual healthcare assistance.