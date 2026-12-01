# Technical Facts: Deep Request-Response Lifecycle of a Web Application

A precise technical breakdown of what actually occurs across the hardware, network, operating system, and software runtime during a web request:

## 1. Client Serialization & Network Dispatch
- **Memory to Stream**: In-memory JavaScript/DOM state (e.g. `{ cart_id: 8942, qty: 1 }`) is serialized into a UTF-8 JSON byte stream.
- **Transport Layer**: The operating system network stack wraps the payload into TCP segments (calculating sequence numbers and checksums).
- **TLS 1.3 Cryptography**: Symmetric AES-GCM or ChaCha20-Poly1305 encryption seals the HTTP/2 frame using session keys negotiated during TLS handshake.
- **Network Egress**: Packets are routed through the client NIC, local ISP backbones, and fiber-optic transit backbones to edge servers.

## 2. Edge API Gateway, Security, & Ingress
- **Anycast BGP Routing**: Request lands on edge ingress points (Cloudflare / Kong / NGINX).
- **TLS Termination**: Edge server terminates TLS encryption, recovering cleartext HTTP frames.
- **WAF Inspection**: Web Application Firewall inspects incoming URI, headers, and body bytes against regex attack vectors (SQL Injection, XSS, Remote Code Execution).
- **Rate Limiting**: Token bucket algorithm consumes tokens per client IP / API key from shared Redis cache.
- **Cryptographic JWT Verification**: Gateway extracts `Authorization: Bearer <JWT>`, decodes Base64Url segments, and verifies cryptographic signature (RS256/Ed25519) against Auth public keys.

## 3. Backend Processing Engine & ORM
- **HTTP Routing**: Internal reverse proxy forwards cleartext stream to Application Runtime (Go / Node / Java / Python).
- **JSON Deserialization**: Lexer parses JSON text into memory structs/objects (Abstract Syntax Tree / DTO).
- **Business Logic Pipeline**: Validation middleware checks business rules (inventory stock balance, user credit authorization).
- **Connection Pooling**: Worker leases an idle TCP socket connection from a pre-warmed database pool (e.g. HikariCP / pgx).
- **Query Construction**: Query builder or ORM formats parameterized SQL tokens (`INSERT INTO orders (user_id, item_id, total) VALUES ($1, $2, $3) RETURNING id, status;`), protecting against injection.

## 4. Subterranean Database Engine & ACID Storage
- **SQL Parser & Query Plan**: RDBMS (PostgreSQL / MySQL) lexes SQL tokens, checks table catalog permissions, and cost-based query optimizer selects the B+ Tree execution path.
- **B+ Tree Index Navigation**: Storage engine traverses root -> branch -> leaf page in shared memory buffer pool (`shared_buffers`).
- **Concurrency & Row Locking**: Multi-Version Concurrency Control (MVCC) sets row-level exclusive locks to prevent dirty reads and race conditions.
- **Write-Ahead Logging (WAL)**: The mutation delta is appended to the WAL buffer.
- **ACID Durability via `fsync()`**: Storage controller issues `fsync()` to flush WAL logs to physical NVMe SSD non-volatile storage, guaranteeing durability before returning success.
- **Row Extraction**: Engine returns inserted binary row tuple (`id: 8942, status: "CONFIRMED"`).

## 5. Serialization & HTTP Return Assembly
- **Row Mapping**: Backend driver deserializes binary database wire protocol into domain entities.
- **JSON Serialization**: Fast serializer converts object into UTF-8 JSON response payload (`{"success": true, "order_id": 8942, "status": "CONFIRMED"}`).
- **HTTP Header Assembly**: Attaches HTTP status code `200 OK`, `Content-Type: application/json`, `ETag`, and compression encoding (gzip/brotli).

## 6. Client Deserialization, Hydration, & DOM Paint
- **Stream Ingestion**: Browser socket receives HTTP response chunks and decompresses payload.
- **Event Loop & State Update**: JavaScript runtime parses JSON response; state manager (Zustand/Redux/React state) triggers UI re-render.
- **Layout & GPU Composite**: Browser layout engine recalculates DOM tree, performs CSS reflow, and passes render layers to GPU hardware rasterizer for a 60 fps confirmation checkmark paint.
