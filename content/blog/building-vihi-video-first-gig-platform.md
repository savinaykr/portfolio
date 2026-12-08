---
title: "Building ViHi: A Video-First Mobile Marketplace"
updated: "2026-12-08"
excerpt: "An architectural retrospective on building ViHi: Flutter clients, Go microservices, Gemini multimodal video analysis, pgvector ranking, and multi-cloud Kubernetes infrastructure."
slug: "building-vihi-video-first-gig-platform"
---

From May to August 2026, I architected and helped launch **ViHi** ([vihi.now](https://vihi.now)), a video-first mobile beauty marketplace connecting users with verified independent professionals through short-form video portfolios and direct booking across **10 Indian locales** on iOS and Android. This retrospective covers the backend services, AI features, media pipeline, and cloud infrastructure behind the product.

## Why video-first?

Static text and photos rarely show real craftsmanship or service quality. Short-form video portfolios give customers a much clearer view before booking, while letting independent professionals showcase their work directly on mobile.

Building that experience required coordinating cross-platform mobile clients, async media processing, event-driven backend services, and practical AI features without blocking app availability during uploads.

## Architecture and tech stack

The backend was built around modular **Go microservices** and **Python AI services**. **Protobuf** and **ConnectRPC** defined strongly typed service contracts with generated SDKs; **NATS JetStream**, paired with **transactional outboxes**, handled reliable event messaging across service boundaries.

### Backend and data

- **APIs and services (Go, Protobuf, ConnectRPC):** Typed APIs and service-to-service contracts
- **Data (PostgreSQL, PostGIS):** Service-owned relational schemas and location queries
- **Ranking (pgvector):** Embedding-based feed ranking with a deterministic fallback
- **Events (NATS JetStream and transactional outboxes):** Reliable asynchronous service messaging
- **AI services (Python and Gemini):** Multimodal video analysis, structured listing metadata extraction, and identity verification

A transactional outbox keeps a service's state change and its event record in the same database transaction so publishing can be retried safely. Consumers still remain idempotent to handle duplicate delivery cleanly.

### Async video pipeline and AI features

**Flutter** powered the shared iOS and Android clients. To keep the marketplace fast during uploads, video encoding ran in parallel with AI translation and content analysis across **Cloudflare R2**, **Cloudflare Queues**, **AWS EventBridge**, **AWS Lambda**, **AWS Elemental MediaConvert**, **Google Cloud Storage (GCS)**, and **Google Translate**, outputting HLS streams with WebVTT captions.

The feed ranking service paired **pgvector** embeddings with a **deterministic fallback**, ensuring predictable behavior even when ML ranking was unavailable or cold-starting.

## Multi-cloud infrastructure and GitOps

Deployment infrastructure spanned **AWS**, **Google Cloud (AI/ML workloads and GCS)**, and **Cloudflare**. **Terraform** provisioned environments reproducibly, **Docker** and **Kubernetes (GKE and k3s)** ran containerized workloads, **Helm**, **Kustomize**, and **FluxCD** enabled daily GitOps deployments, and **Grafana**, **Loki**, and **Prometheus** handled observability.

## Keeping the service contracts explicit

The following simplified pseudocode illustrates a typed request at a ranking boundary (an architectural pattern rather than ViHi's internal code):

```go
type FeedRequest struct {
    UserID string `json:"user_id"`
    Limit  int    `json:"limit"`
}

func RankFeed(ctx context.Context, req FeedRequest) ([]FeedItem, error) {
    // Retrieve candidates, rank using embeddings, and apply a
    // deterministic fallback when the embedding path is unavailable.
}
```

Clear contracts let the mobile clients, backend microservices, media pipeline, and AI services evolve independently with fast, reliable daily releases.

You can explore more of my work at [savinaykumar.com](https://savinaykumar.com) or check out [vihi.now](https://vihi.now).
