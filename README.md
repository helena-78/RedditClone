![Coverage report](https://gitlab.cs.ut.ee/devops/teams/django-startup/successful-project/badges/main/coverage.svg?job=unit-tests&min_good=90&min_acceptable=50)

# Project Description

A full-stack social media platform built with Next.js and Django REST Framework, allowing users to create posts with text and images, and interact through likes and dislikes. Features user authentication, private posts, containerized deployment on Kubernetes with production environment, automated CI/CD pipeline, autoscaling, and comprehensive security scanning.

## Features

- User authentication with JWT tokens (registration, login, sessions)
- Create posts with text content and optional images
- Public and private post visibility
- Anonymous posting with automatic username assignment
- Like and dislike system for posts
- User post ownership and permissions
- Real-time updates without page refresh
- Responsive, modern UI design
- Comprehensive error handling
- Secure HTTPS deployment with automated CI/CD
- Automatic scaling based on application load
- Production and staging environments
- Container vulnerability scanning

## Architecture

Decoupled full-stack application with production deployment:

- **Frontend**: Next.js (React) in Docker container
- **Backend**: Django REST Framework with Daphne ASGI server in Docker container
- **Database**: PostgreSQL in Kubernetes StatefulSet with persistent storage
- **Cache/Message Broker**: Redis for WebSocket support
- **Orchestration**: Kubernetes with Helm-managed deployments
- **Ingress**: TLS termination and traffic routing
- **Deployment**: Automated CI/CD pipeline via GitLab with manual production approval
- **Autoscaling**: KEDA for event-driven autoscaling
- **Monitoring**: Prometheus metrics and Grafana dashboards
- **Security**: Trivy vulnerability scanning

## Tech Stack

### Frontend

- Node.js 18.19 with Next.js 15.5.3
- TypeScript/JavaScript
- Axios for API communication
- ESLint 9.13.0 & Prettier 3.3.3
- Docker multi-stage build (alpine-based)

### Backend

- Django 5.2.6 with Django REST Framework 3.15.2
- Python 3.12
- PostgreSQL database
- Redis for caching and WebSocket support
- Pillow for image processing
- djangorestframework-simplejwt 5.3.1 for JWT authentication
- Daphne ASGI server (WebSocket support)
- Channels and channels-redis for real-time features
- Prometheus client for metrics export

### DevOps

- GitLab CI/CD with 6-stage pipeline (includes security scanning)
- Docker (Buildah for CI/CD builds)
- Kubernetes cluster with staging and production namespaces
- Helm 3 for templating and package management
- GitLab Container Registry
- Kubernetes Ingress with TLS certificates
- Kubernetes Persistent Volume Claims (PVCs) with Longhorn storage
- ConfigMaps and Secrets (injected via CI/CD)
- KEDA for Kubernetes-based autoscaling
- Trivy for container vulnerability scanning

## Live Applications

**Production URL**: https://djst-project-prod.kubernetes.devops.cs.ut.ee/

**Staging URL**: https://djst-project.kubernetes.devops.cs.ut.ee/

**Grafana Dashboard**: https://monitoring.kubernetes.devops.cs.ut.ee/d/ecpjzrt/django-startup-application-monitoring

Both environments are deployed on Kubernetes with:

- HTTPS enforced with TLS certificates
- Containerized microservices architecture
- Persistent storage for database and media files
- Automated rolling updates with zero downtime
- Health checks and automatic pod recovery
- Separate namespaces and credentials
- Production requires manual approval for deployment

## Quick Start (Local Development)

### Prerequisites

- Node.js v18+
- Python v3.12+
- PostgreSQL (for production-like setup)
- Docker (optional, for containerized development)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://gitlab.cs.ut.ee/devops/teams/django-startup/successful-project/
   cd successful-project
   ```

2. **Backend setup**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   pip install -r requirements.txt
   
   # Configure database (create .env file or set environment variables)
   # POSTGRES_DB, POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_HOST, POSTGRES_PORT
   
   python manage.py migrate
   python manage.py runserver
   ```

3. **Frontend setup** (new terminal)
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Access the application**
    - Frontend: http://localhost:3000
    - API: http://localhost:8000/api/

### Docker Development (Alternative)
```bash
# Build containers
docker build -t backend:dev -f backend/Dockerfile ./backend
docker build -t frontend:dev -f frontend/Dockerfile ./frontend

# Run with docker-compose (if configured)
docker-compose up
```

## Basic Usage

### User Authentication

1. Register a new account with username and password
2. Login to receive JWT access and refresh tokens
3. Authenticated users can create posts, vote, and manage their own content

### Creating Posts

1. Click "Create New Post" button (authentication required for owned posts)
2. Fill in title (username optional for anonymous posts)
3. Add content and/or attach an image
4. Choose public or private visibility
5. Submit to create the post

### Interacting with Posts

- Click thumbs up to like a post (authentication required)
- Click thumbs down to dislike a post (authentication required)
- View all public posts on the main page
- Authenticated users can see their own private posts
- Anonymous users can view public posts only

## Authentication System

### How Authentication Works

The application uses **JWT-based authentication** provided by `djangorestframework-simplejwt`.

- Users register with a unique username and password
- Upon login, they receive access and refresh tokens
- Tokens are required for authorized actions (creating owned posts, voting, changing passwords)
- Unauthenticated users can view public posts and create anonymous posts

### Password Security

Django's built-in **PBKDF2 algorithm with SHA256** is used for password hashing.

- Secure and slow by design (resists brute-force attacks)
- Natively supported by Django
- Strong protection for stored passwords

### User Post Ownership

- Each post is linked to its author via a ForeignKey to the User model
- Anonymous posts have `is_anonymous=True` flag
- Displayed username is "Anonymous" for anonymous posts
- Ownership is maintained internally for permissions and management
- Users can only edit/delete their own posts (403 Forbidden otherwise)

## Database

The application uses **PostgreSQL** as the primary database, deployed as a Kubernetes StatefulSet.

Database configuration is managed through environment variables injected via Helm:

```python
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": os.getenv("POSTGRES_DB"),
        "USER": os.getenv("POSTGRES_USER"),
        "PASSWORD": os.getenv("POSTGRES_PASSWORD"),
        "HOST": os.getenv("POSTGRES_HOST"),
        "PORT": os.getenv("POSTGRES_PORT"),
    }
}
```

### Database Models

- **Post** — stores post information: title, content, image, timestamps, privacy status (public/private), and author
- **Vote** — stores user votes (like/dislike) for each post
- Each vote references both a User and a Post (one unique vote per user per post)

### Database Persistence

- PostgreSQL runs as a StatefulSet with stable pod identity
- Data stored on Longhorn PVC (5Gi staging, 10Gi production)
- `ReadWriteOnce` access mode ensures data integrity
- Database survives pod deletions and cluster restarts

## Private Posts

Post visibility is controlled through the `is_public` field:

- **Public posts**: Visible to all users (authenticated and anonymous)
- **Private posts**: Only visible to the post author

The `get_queryset()` method in `PostViewSet` filters posts based on the current user:

- Authenticated users see their own private posts plus all public posts
- Unauthenticated users only see public posts

Ownership verification ensures users can only modify or change the privacy of their own posts (returns 403 Forbidden otherwise).

## Testing

```bash
# Backend tests with coverage
cd backend
python manage.py test
coverage run --source='main' manage.py test
coverage report

# Frontend linting and formatting
cd frontend
npm run lint
npx prettier --check "app/**/*.{ts,tsx,js,jsx}" "components/**/*.{ts,tsx,js,jsx}"
```

### Test Coverage

- Anonymous username handling
- Post creation validation
- Like/dislike functionality with authentication
- API endpoint responses
- User authentication and JWT tokens
- Post ownership and permissions
- Private/public post filtering

### CI/CD Pipeline

The GitLab CI/CD pipeline automatically runs on every push:

1. **Lint**: Pylint (Python) and ESLint (JavaScript/TypeScript)
2. **Format**: Black (Python) and Prettier (JavaScript/TypeScript)
3. **Test**: Unit tests with coverage reporting (PostgreSQL test database)
4. **Build**: Build Docker images
5. **Container**: Push images to GitLab Container Registry using Buildah
6. **Security Scan**: Trivy vulnerability scanning of container images
7. **Deploy Staging**: Automated Helm deployment to staging (main branch only)
8. **Deploy Production**: Manual Helm deployment to production (requires approval)

**Container Build Process**:
- Backend and frontend built as separate Docker images
- Multi-stage builds for optimized image sizes
- Images tagged with commit SHA and `latest`
- Pushed to GitLab Container Registry
- Non-root users in containers for security

**Kubernetes Deployment Process**:
- Helm charts applied to appropriate namespace (staging or production)
- Rolling updates triggered to pull new images
- Health checks ensure successful deployment
- Zero-downtime deployments with automatic rollback on failure (`--atomic` flag)

Additional security:
- Secret detection scan on all commits
- Trivy container vulnerability scanning
- Prevents credential leaks
- HIGH and CRITICAL severity vulnerabilities reported

## Project Structure

```
successful-project/
├── backend/               # Django REST API
│   ├── main/             # Main app with models, views, serializers
│   ├── config/           # Django settings and configuration
│   ├── media/            # Uploaded images (mounted from PVC in K8s)
│   ├── Dockerfile        # Backend container definition
│   └── manage.py
├── frontend/             # Next.js application
│   ├── app/             # Pages and layouts
│   ├── components/      # Reusable components
│   ├── utils/           # Reusable functions
│   ├── services/        # API service layer
│   └── Dockerfile       # Frontend container definition
├── django-startup-chart/    # Helm chart
│   ├── Chart.yaml          # Chart metadata (version 1.0.0)
│   ├── values.yaml         # Staging configuration
│   ├── values-production.yaml  # Production configuration
│   └── templates/          # Kubernetes manifests
│       ├── backend/
│       │   ├── backend-deployment.yaml
│       │   ├── backend-media-pvc.yaml
│       │   ├── backend-service.yaml
│       │   ├── backend-servicemonitor.yaml
│       │   └── backend-scaledobject.yaml
│       ├── frontend/
│       │   └── frontend-deployment.yaml
│       ├── postgres/
│       │   ├── postgres-deployment.yaml (StatefulSet)
│       │   ├── postgres-pvc.yaml
│       │   └── postgres-service.yaml
│       ├── redis/
│       │   └── redis-service.yaml
│       ├── configmap.yaml
│       ├── secret.yaml
│       ├── ingress.yaml
│       └── network-policy.yaml
├── docker-compose.yaml
├── .gitlab-ci.yml       # CI/CD pipeline configuration
├── production-rbac.yaml # Cross-namespace RBAC for production
└── requirements.txt     # Python dependencies
```

## Documentation

For detailed information:

- **Technical Design Document** (`TECHNICAL_DESIGN.md`) - Architecture, component interactions, API documentation, deployment details
- **CI/CD Pipeline** - See `.gitlab-ci.yml` for complete pipeline configuration
- **Helm Charts** - See `django-startup-chart/` directory for templated Kubernetes configurations
- **Grafana Dashboard** - Live monitoring at https://monitoring.kubernetes.devops.cs.ut.ee/d/ecpjzrt/django-startup-application-monitoring

## Development Commands

### Backend

```bash
python manage.py runserver    # Start dev server with auto-reload on http://localhost:8000
python manage.py migrate      # Apply database migrations
python manage.py makemigrations  # Create new migrations
python manage.py test         # Run tests
python manage.py createsuperuser  # Create admin user
```

### Frontend

```bash
npm run dev      # Start dev server with hot reload on http://localhost:3000
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

### Docker Commands

```bash
# Build images
docker build -t backend:latest -f backend/Dockerfile ./backend
docker build -t frontend:latest -f frontend/Dockerfile ./frontend

# Run containers locally
docker run -p 8000:8000 backend:latest
docker run -p 3000:3000 frontend:latest
```

### Helm Commands

```bash
# Install/upgrade staging
helm upgrade --install django-startup ./django-startup-chart/ \
  --namespace django-startup-staging \
  --values ./django-startup-chart/values.yaml \
  --set backend.image.tag="latest" \
  --atomic --wait

# Install/upgrade production
helm upgrade --install django-startup-prod ./django-startup-chart/ \
  --namespace django-startup-prod \
  --values ./django-startup-chart/values-production.yaml \
  --set backend.image.tag="latest" \
  --atomic --wait

# List releases
helm list -n django-startup-staging
helm list -n django-startup-prod

# View deployment status
helm status django-startup -n django-startup-staging
helm status django-startup-prod -n django-startup-prod

# Rollback
helm rollback django-startup -n django-startup-staging
```

### Kubernetes Commands

```bash
# Check deployment status (staging)
kubectl get deployments -n django-startup-staging
kubectl get pods -n django-startup-staging
kubectl get pvc -n django-startup-staging

# Check deployment status (production)
kubectl get deployments -n django-startup-prod
kubectl get pods -n django-startup-prod

# View logs
kubectl logs deployment/backend-deployment -n django-startup-staging
kubectl logs deployment/djst-frontend-deployment -n django-startup-staging

# Restart deployments
kubectl rollout restart deployment/backend-deployment -n django-startup-staging
kubectl rollout restart deployment/djst-frontend-deployment -n django-startup-staging

# Check autoscaling status
kubectl get scaledobjects -n django-startup-staging
kubectl get scaledobjects -n django-startup-prod
kubectl get hpa -n django-startup-staging
kubectl get hpa -n django-startup-prod
```

## Deployment Architecture

### Staging and Production Environments

Our application runs in two separate Kubernetes environments with different configurations:

| Configuration | Staging | Production |
|--------------|---------|------------|
| **Namespace** | `django-startup-staging` | `django-startup-prod` |
| **URL** | `djst-project.kubernetes.devops.cs.ut.ee` | `djst-project-prod.kubernetes.devops.cs.ut.ee` |
| **Replicas** | 1 (backend/frontend) | 2 (high availability) |
| **Autoscaling** | Enabled (1-5 replicas, 5 req/s threshold) | Enabled (2-5 replicas, 1 req/s threshold) |
| **Resources** | 256Mi/512Mi memory | 512Mi/1Gi memory (2x larger) |
| **Storage** | PostgreSQL: 5Gi, Media: 3Gi | PostgreSQL: 10Gi, Media: 5Gi |
| **Database** | `redit-db` | `redit-db-prod` |
| **Image Pull Policy** | `Always` | `IfNotPresent` (cached) |
| **Deployment** | Automatic on push to main | Manual approval required |
| **Secrets** | Staging credentials | Separate production credentials |
| **Cooldown** | 60s | 300s (5 minutes) |

### Helm-Based Deployment

Both environments use Helm for templated Kubernetes resource management:

**Staging Deployment (Automatic)**:
```bash
helm upgrade --install django-startup ./django-startup-chart/ \
  --namespace django-startup-staging \
  --values ./django-startup-chart/values.yaml \
  --set backend.image.tag="$CI_COMMIT_SHORT_SHA" \
  --set frontend.image.tag="$CI_COMMIT_SHORT_SHA" \
  --set secret.postgresUser="$POSTGRES_USER" \
  --set secret.postgresPassword="$POSTGRES_PASSWORD" \
  --set secret.secretKey="$DJANGO_SECRET_KEY" \
  --atomic --wait --timeout=5m
```

**Production Deployment (Manual)**:
```bash
helm upgrade --install django-startup-prod ./django-startup-chart/ \
  --namespace django-startup-prod \
  --values ./django-startup-chart/values-production.yaml \
  --set backend.image.tag="$CI_COMMIT_SHORT_SHA" \
  --set frontend.image.tag="$CI_COMMIT_SHORT_SHA" \
  --set secret.postgresUser="$POSTGRES_USER_PROD" \
  --set secret.postgresPassword="$POSTGRES_PASSWORD_PROD" \
  --set secret.secretKey="$DJANGO_SECRET_KEY" \
  --atomic --wait --timeout=10m
```

**Key Helm Features**:
- `--atomic`: Automatic rollback on deployment failure
- `--wait`: Waits for all resources to be ready before marking deployment successful
- `--set`: Inject secrets from CI/CD variables at deployment time
- Separate values files for environment-specific configuration

### RBAC Configuration

Production deployments use cross-namespace RBAC to allow the staging ServiceAccount to deploy to production:

- **File**: `production-rbac.yaml` (applied manually)
- **Grants**: CI/CD ServiceAccount from `django-startup-staging` permissions in `django-startup-prod`
- **Resources**: Pods, deployments, services, secrets, PVCs, ingresses, KEDA resources, etc.

## Security Features

- **HTTPS enforced** with Let's Encrypt certificates
- **JWT authentication** for secure API access
- **Password hashing** with PBKDF2-SHA256
- **XSS prevention** through input validation and output sanitization
- **Secret injection** via CI/CD pipeline (never committed to Git)
- **Container vulnerability scanning** with Trivy (HIGH and CRITICAL severity)
- **Container security**:
    - Non-root users in all containers
    - Minimal base images (alpine, slim)
    - Multi-stage builds reduce attack surface
    - Health checks for automatic recovery
- **Kubernetes security**:
    - Network isolation between services (NetworkPolicy)
    - Secrets management for sensitive data
    - ConfigMaps for non-sensitive configuration
    - RBAC access control with least privilege
    - Service account authentication
    - Pod anti-affinity for high availability

## Environment Variables and Secret Management

### Secret Injection Strategy

All secrets are injected via CI/CD pipeline variables and **never committed to Git**.

**Implementation**:
- Sensitive values (database credentials, Django secret keys) stored as GitLab CI/CD Variables (masked and protected)
- During deployment, secrets passed to Helm using `--set` flags
- Helm generates Kubernetes Secret resource at deployment time
- `secret.yaml` template contains placeholders: `{{ .Values.secret.postgresPassword | quote }}`
- `values.yaml` contains no actual secrets, only configuration structure

**Security Guarantees**:
- No secrets in Git repository
- Secrets only exist in GitLab CI/CD settings and Kubernetes cluster
- Kubernetes Secrets are base64-encoded and RBAC-protected
- Pipeline logs mask secret values automatically

### Required Environment Variables

Configuration managed through Helm values and Kubernetes resources:

**ConfigMap (non-sensitive)**:
```yaml
POSTGRES_DB: <database_name>
POSTGRES_HOST: <postgres_service_name>
POSTGRES_PORT: "5432"
DEBUG: "False"
```

**Secret (sensitive, injected via CI/CD)**:
```yaml
POSTGRES_USER: <encrypted>
POSTGRES_PASSWORD: <encrypted>
SECRET_KEY: <encrypted>
```

Secrets are injected into pods as environment variables referenced from the Kubernetes Secret resource.

## Kubernetes Architecture

The application runs as containerized microservices:

- **Backend pods**: Django REST API with Daphne ASGI server (1-5 replicas with KEDA autoscaling)
- **Frontend pods**: Next.js application (1-5 replicas with KEDA autoscaling)
- **PostgreSQL StatefulSet**: Database with persistent storage (1 replica)
- **Redis pods**: Caching and message broker (1 replica)
- **Ingress**: Routes external traffic with TLS termination
- **Services**: Internal load balancing for pod communication
- **PVCs**: Persistent storage for database (ReadWriteOnce) and media files (ReadWriteMany)

**Traffic Flow**:
```
User (HTTPS) → Ingress (TLS) → Services → Pods → PostgreSQL/Redis
```

**High Availability**:
- Pod anti-affinity distributes pods across different nodes
- Multiple replicas ensure service continuity during node failures
- Longhorn storage replicates data across nodes
- Health checks enable automatic pod recovery

## Health, Readiness & Metrics

### Health & Readiness Endpoints

The application exposes two built-in HTTP endpoints:

- **`/healthz`** — Liveness endpoint
  - Used by Kubernetes to verify that the application process is running and not stuck
  - Returns HTTP 200 when the backend is alive

- **`/readyz`** — Readiness endpoint
  - Indicates whether the application is fully initialized and ready to receive traffic
  - Returns HTTP 200 once the backend is ready (database connection established, migrations applied)

Both endpoints export HTTP metrics through the Prometheus middleware.

### Kubernetes Probes Configuration

In the backend Deployment, the probes are configured as follows:
```yaml
livenessProbe:
  httpGet:
    path: /healthz
    port: 8000
    httpHeaders:
      - name: Host
        value: djst-project.kubernetes.devops.cs.ut.ee
  initialDelaySeconds: 10
  periodSeconds: 10

readinessProbe:
  httpGet:
    path: /readyz
    port: 8000
    httpHeaders:
      - name: Host
        value: djst-project.kubernetes.devops.cs.ut.ee
  initialDelaySeconds: 5
  periodSeconds: 5
```

- LivenessProbe starts 10 seconds after container startup
- ReadinessProbe starts after 5 seconds, allowing the backend to initialize before receiving traffic

### Testing the Endpoints

1. Through public Ingress:
```bash
curl -I https://djst-project.kubernetes.devops.cs.ut.ee/healthz
curl -I https://djst-project.kubernetes.devops.cs.ut.ee/readyz
```

2. Inside the Kubernetes cluster through backend service:
```bash
kubectl port-forward svc/backend-service 9911:8000
curl -I http://localhost:9911/healthz
curl -I http://localhost:9911/readyz
```

Both endpoints return `HTTP/1.1 200 OK`

## Metrics and Monitoring

### Metrics Collection

All metrics are served over the same container port as the main application: **8000**.

**Metrics endpoint**: `/metrics`

### Collected Metrics

#### HTTP Metrics
| Metric | Type | Description |
|--------|------|-------------|
| `http_request_duration_seconds` | histogram | HTTP request duration by method, endpoint, and status |
| `http_request_duration_seconds_bucket` | histogram | Percentile request latency |
| `http_requests_total` | counter | Total number of HTTP requests |
| `http_errors_total` | counter | Total number of HTTP errors |

#### Application Metrics
| Metric | Type | Description |
|--------|------|-------------|
| `app_posts_total` | counter | Number of posts stored in the database |
| `app_users_total` | counter | Number of registered users |

### Prometheus Configuration

**ServiceMonitor**:
Metrics scraping is configured through a ServiceMonitor resource:

```yaml
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: backend-servicemonitor
  namespace: django-startup-staging
  labels:
    release: prometheus-stack
spec:
  selector:
    matchLabels:
      app: backend
  endpoints:
    - port: http
      path: /metrics
      interval: 15s
      scrapeTimeout: 10s
  namespaceSelector:
    matchNames:
      - django-startup-staging
```

Prometheus discovers the backend via the label `app=backend`.

### NetworkPolicy

Network policies explicitly allow:
- Prometheus (from namespace `prometheus-stack`)
- ingress-nginx (health checking)
- Internal pods to access port 8000 on the backend

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-prometheus-scraping
  namespace: django-startup-staging
spec:
  podSelector:
    matchLabels:
      app: backend
  policyTypes:
    - Ingress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: prometheus-stack
      ports:
        - protocol: TCP
          port: 8000
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: ingress-nginx
      ports:
        - protocol: TCP
          port: 8000
    - from:
        - podSelector: {}
      ports:
        - protocol: TCP
          port: 8000
```

### Grafana Dashboards

**Dashboard URL**: https://monitoring.kubernetes.devops.cs.ut.ee/d/ecpjzrt/django-startup-application-monitoring

#### Important Grafana Panels and PromQL Queries

1. **HTTP Requests per second**
```promql
sum by (method, status) (
  rate(http_requests_total{namespace="django-startup-staging"}[5m])
)
```

2. **99th percentile request latency**
```promql
histogram_quantile(0.99,
  sum by (le) (rate(http_request_duration_seconds_bucket{namespace="django-startup-staging"}[5m]))
)
```

3. **95th percentile request latency**
```promql
histogram_quantile(0.95,
  sum by (le) (rate(http_request_duration_seconds_bucket{namespace="django-startup-staging"}[5m]))
)
```

4. **HTTP Error rate**
```promql
sum by(error_type) (
  rate(http_errors_total{namespace="django-startup-staging"}[5m])
)
```

5. **Posts & Users statistics**
```promql
max by(job) (app_posts_total{namespace="django-startup-staging"})
max by(job) (app_users_total{namespace="django-startup-staging"})
```

6. **PVC Usage (percentage)**
```promql
(
  kubelet_volume_stats_used_bytes{namespace="django-startup-staging", persistentvolumeclaim="backend-media-pvc"} 
/
  kubelet_volume_stats_capacity_bytes{namespace="django-startup-staging", persistentvolumeclaim="backend-media-pvc"}
) * 100
```

7. **CPU usage of the backend**
```promql
sum(rate(container_cpu_usage_seconds_total{namespace="django-startup-staging", pod=~"backend-deployment.*", container="backend"}[5m])) * 100
```

8. **Memory usage of the backend**
```promql
sum(container_memory_working_set_bytes{namespace="django-startup-staging", pod=~"backend-deployment.*", container="backend"})
```

9. **Health & readiness request counters**
```promql
max(
  http_requests_total{
    namespace="django-startup-staging",
    exported_endpoint="/healthz",
    status="200"
  }
) > bool 0

max(
  http_requests_total{
    namespace="django-startup-staging",
    exported_endpoint="/readyz",
    status="200"
  }
) > bool 0
```

### Production Dashboard

The production dashboard provides comprehensive monitoring of the `django-startup-prod` namespace with real-time insights into application health, performance, and resource utilization.

#### What metrics does the production dashboard display?

**Health & Status Indicators**:
- **Application Status**: Monitors `/healthz` endpoint for backend service availability
- **Database Status**: Monitors `/readyz` endpoint to verify PostgreSQL connectivity
- **KEDA Replica Status**: Tracks current vs desired replica counts for autoscaling visibility

**Application Metrics**:
- **Total Posts**: Current number of posts in the database
- **Registered Users**: Total user count
- **HTTP Requests per Second**: Request rate broken down by method and status code
- **HTTP Errors per Second**: Error rate categorized by error type

**Performance Metrics**:
- **HTTP Latency P95 & P99**: 95th and 99th percentile request duration for identifying performance outliers
- **Replica Count Over Time**: Visualization of backend pod scaling events

**Resource Utilization**:
- **Backend Pod CPU Usage**: CPU consumption in cores for backend containers
- **Backend Pod Memory Usage**: Memory working set in bytes for backend pods
- **CPU Usage by Pod**: Per-pod CPU breakdown for granular analysis
- **Memory Usage by Pod**: Per-pod memory consumption tracking

**Storage Metrics**:
- **Postgres Usage Control**: PostgreSQL PVC actual size vs capacity
- **Backend Media PVC Usage**: Media storage PVC actual size vs capacity

#### How to use this dashboard to diagnose issues

**Identifying Performance Degradation**:
1. Check **HTTP Latency P95/P99** panels - spikes indicate slow requests affecting user experience
2. Correlate latency spikes with **CPU Usage** and **Memory Usage** to identify resource bottlenecks
3. Review **HTTP Requests per Second** to determine if high traffic is causing slowdowns

**Debugging Application Failures**:
1. Monitor **Application Status** and **Database Status** - values of 0 indicate service unavailability
2. Check **HTTP Errors per Second** to identify error patterns (4xx vs 5xx errors)
3. Review **Replica Count** alongside error rates to see if insufficient scaling caused failures

**Analyzing Autoscaling Behavior**:
1. Compare **KEDA Replica Status** (current vs desired) to verify KEDA is responding to load
2. Examine **Replica Count Over Time** to visualize scaling events and response patterns
3. Cross-reference **HTTP Requests per Second** with replica changes to confirm scaling triggers

**Detecting Resource Exhaustion**:
1. Monitor **CPU Usage** and **Memory Usage by Pod** - pods hitting limits may be throttled or OOMKilled
2. Check **Postgres Usage Control** and **Backend Media PVC Usage** - storage near capacity can cause write failures
3. Review per-pod metrics to identify specific pods consuming excessive resources

**Capacity Planning**:
1. Track **Total Posts** and **Registered Users** growth trends to forecast infrastructure needs
2. Monitor **Replica Count** patterns to determine if current min/max replica settings are appropriate
3. Analyze **Storage Metrics** to plan PVC expansions before hitting capacity limits

**Example Diagnostic Workflow**:
- Symptom: Users reporting slow page loads
- Investigation: Check P95 latency (elevated), CPU usage (high), replica count (at max)
- Diagnosis: Application needs higher max replica limit or per-pod resource increase
- Resolution: Adjust KEDA `maxReplicas` or increase pod CPU limits in Helm values

## Infrastructure as Code

### Templating with Helm

**Tool**: Helm

**Why Helm over Kustomize**:
- Atomic rollback support (`--atomic` flag automatically reverts failed deployments)
- Simpler secret injection via `--set` flags from CI/CD variables
- Built-in Go templating with powerful logic and value substitution
- Package management with versioned, distributable charts
- Better suited for multi-environment deployments

### Helm Chart Structure

```
django-startup-chart/
├── Chart.yaml          # Metadata (version 1.0.0)
├── values.yaml         # Staging configuration
├── values-production.yaml  # Production configuration
└── templates/
    ├── backend/
    │   ├── backend-deployment.yaml
    │   ├── backend-media-pvc.yaml
    │   ├── backend-service.yaml
    │   ├── backend-servicemonitor.yaml
    │   └── backend-scaledobject.yaml
    ├── frontend/
    │   └── frontend-deployment.yaml
    ├── postgres/
    │   ├── postgres-deployment.yaml (StatefulSet)
    │   ├── postgres-pvc.yaml
    │   └── postgres-service.yaml
    ├── redis/
    │   └── redis-service.yaml
    ├── configmap.yaml
    ├── secret.yaml
    ├── ingress.yaml
    └── network-policy.yaml
```

### Statelessness and Persistence

**File Storage**:
- Media files (user uploads, images) stored on Longhorn PVC with `ReadWriteMany` access mode
- PVC spec: 3Gi (staging) / 5Gi (production), mounted at `/app/media` in backend pods
- Multiple backend replicas can write to the same volume simultaneously
- Files persist across pod deletions and restarts

**Database**:
- PostgreSQL runs as a Kubernetes StatefulSet
- Data stored on Longhorn PVC (5Gi staging / 10Gi production, `ReadWriteOnce`)
- StatefulSet ensures stable pod identity (`postgres-0`) and ordered startup/shutdown
- PVC remains attached to the same StatefulSet pod even after pod deletion
- Database data persists across pod failures and cluster restarts

**Session Storage**:
- Sessions stored in Redis (in-memory data store)
- Redis runs as a Kubernetes Deployment with ClusterIP service
- Django Channels uses Redis for WebSocket channel layers

**Stateless Confirmation**:
- No data stored in container filesystem (ephemeral)
- Database survives pod deletion (StatefulSet + PVC)
- Media files survive pod deletion (ReadWriteMany PVC)
- Application pods can be killed and recreated without data loss
- Ready for horizontal scaling and chaos engineering

## Automatic Scaling

### Implementation

We use **KEDA** (Kubernetes Event Driven Autoscaler) for automatic scaling of the backend deployment.

**Why KEDA over HPA**:
- Supports custom metrics from Prometheus
- More flexible than CPU/memory-based HPA
- Event-driven scaling based on actual application load
- Easy to configure low thresholds for demonstration purposes

### Configuration

**Staging**:
```yaml
minReplicas: 1
maxReplicas: 5
targetRequestsPerSecond: "5"
pollingInterval: 30s
cooldownPeriod: 60