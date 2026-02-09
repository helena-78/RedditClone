> **Note**  
> This repository is a **copy** of the original project hosted in a private repository on GitLab.  
> This GitHub repository is provided for visibility and backup purposes.

# Project Description

A full-stack social media platform built with Next.js and Django REST Framework, allowing users to create posts with text and images, and interact through likes and dislikes. Features user authentication, private posts, containerized deployment on Kubernetes, and automated CI/CD pipeline.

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

## Architecture

Decoupled full-stack application with production deployment:

- **Frontend**: Next.js (React) in Docker container
- **Backend**: Django REST Framework with Daphne ASGI server in Docker container
- **Database**: PostgreSQL in Kubernetes with persistent storage
- **Cache/Message Broker**: Redis for WebSocket support
- **Orchestration**: Kubernetes with automated deployments
- **Ingress**: TLS termination and traffic routing
- **Deployment**: Automated CI/CD pipeline via GitLab

## Tech Stack

### Frontend

- Node.js 18.19 with Next.js
- TypeScript/JavaScript
- Axios for API communication
- ESLint 9.13.0 & Prettier 3.3.3
- Docker multi-stage build (alpine-based)

### Backend

- Django 5.1 with Django REST Framework 3.15.2
- Python 3.12
- PostgreSQL database
- Redis for caching and WebSocket support
- Pillow for image processing
- djangorestframework-simplejwt 5.3.1 for JWT authentication
- Daphne ASGI server (WebSocket support)
- Channels and channels-redis for real-time features

### DevOps

- GitLab CI/CD with 5-stage pipeline
- Docker (Buildah for CI/CD builds)
- Kubernetes cluster
- GitLab Container Registry
- Kubernetes Ingress with TLS certificates
- Kubernetes Persistent Volume Claims (PVCs)
- ConfigMaps and Secrets

## Live Application

**Production URL**: https://djst-project.kubernetes.devops.cs.ut.ee/

The application is deployed on Kubernetes with:

- HTTPS enforced with TLS certificates
- Containerized microservices architecture
- Persistent storage for database and media files
- Automated rolling updates with zero downtime
- Health checks and automatic pod recovery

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
```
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

The application uses **PostgreSQL** as the primary database.

Database configuration is managed through environment variables:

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

- **Post** – stores post information: title, content, image, timestamps, privacy status (public/private), and author
- **Vote** – stores user votes (like/dislike) for each post
- Each vote references both a User and a Post (one unique vote per user per post)

## Private Posts

Post visibility is controlled through the `is_public` field:

- **Public posts**: Visible to all users (authenticated and anonymous)
- **Private posts**: Only visible to the post author

The `get_queryset()` method in `PostViewSet` filters posts based on the current user:

- Authenticated users see their own private posts plus all public posts
- Unauthenticated users only see public posts

Ownership verification ensures users can only modify or change the privacy of their own posts (returns 403 Forbidden
otherwise).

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
4. **Container**: Build and push Docker images to GitLab Container Registry using Buildah
5. **Deploy**: Automated deployment to Kubernetes staging environment (main branch only)

**Container Build Process**:
- Backend and frontend built as separate Docker images
- Multi-stage builds for optimized image sizes
- Images tagged with commit SHA and `latest`
- Pushed to GitLab Container Registry
- Non-root users in containers for security

**Kubernetes Deployment Process**:
- Kubernetes manifests applied to `django-startup-staging` namespace
- Rolling updates triggered to pull new images
- Health checks ensure successful deployment
- Zero-downtime deployments with automatic rollback on failure

Additional security:
- Secret detection scan on all commits
- Prevents credential leaks
- Container vulnerability scanning (if enabled)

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
├── k8s/                 # Kubernetes manifests
│   ├──  backend-deployment.yaml
│   ├──  backend-media-pvc.yaml
│   ├──  backend-servicemonitor.yaml
│   ├──  cicd-rbac.yaml
│   ├──  frontend-deployment.yaml
│   ├──  ingress.yaml
│   ├──  network-policy.yaml
│   ├──  nginx-deployment.yaml
│   ├──  nginx.conf
│   ├──  postgres-deployment.yaml
│   ├──  postgres-pvc.yaml
│   ├──  postgres-service.yaml
│   ├──  redis-service.yaml
│   ├──  secret-template.yaml
├── docker-compose.yaml
├── .gitlab-ci.yml       # CI/CD pipeline configuration
└── requirements.txt     # Python dependencies
```

## Documentation

For detailed information:

- **Technical Design Document** (`TECHNICAL_DESIGN.md`) - Architecture, component interactions, API documentation,
  deployment details
- **CI/CD Pipeline** - See `.gitlab-ci.yml` for complete pipeline configuration
- **Kubernetes Manifests** - See k8s/ directory for deployment configurations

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

### Kubernetes Commands

```bash
# Apply manifests
kubectl apply -f k8s/ -n django-startup-staging

# Check deployment status
kubectl get deployments -n django-startup-staging
kubectl get pods -n django-startup-staging

# View logs
kubectl logs deployment/backend-deployment -n django-startup-staging
kubectl logs deployment/djst-frontend-deployment -n django-startup-staging

# Restart deployments
kubectl rollout restart deployment/backend-deployment -n django-startup-staging
kubectl rollout restart deployment/djst-frontend-deployment -n django-startup-staging
```

### Production Deployment

Deployment is automated via GitLab CI/CD:

- Push to `main` branch triggers the pipeline
- Lint and format checks run first
- Unit tests must pass
- Docker images built and pushed to GitLab Container Registry
- Kubernetes deployment automatically updated with new images
- Rolling update ensures zero downtime
- Health checks verify successful deployment

## Security Features

- **HTTPS enforced** with Let's Encrypt certificates
- **JWT authentication** for secure API access
- **Password hashing** with PBKDF2-SHA256
- **XSS prevention** through input validation and output sanitization
- **Secret detection** in CI/CD pipeline
- **Container security**:
    - Non-root users in all containers
    - Minimal base images (alpine, slim)
    - Multi-stage builds reduce attack surface
    - Health checks for automatic recovery
- **Kubernetes security**:
    - Network isolation between services
    - Secrets management for sensitive data
    - ConfigMaps for non-sensitive configuration
    - RBAC access control
    - Service account authentication

Pipeline stages will validate:

- Code quality (pylint, eslint)
- Code formatting (black, prettier)
- Unit tests and coverage
- Security (secret detection)
- Build success

## Environment Variables

Required environment variables for backend:

```bash
POSTGRES_DB=your_database_name
POSTGRES_USER=your_database_user
POSTGRES_PASSWORD=your_database_password
POSTGRES_HOST=localhost
POSTGRES_PORT=5432

SECRET_KEY=your_django_secret_key
DEBUG=True  # Set to False in production
```

Configuration managed through Kubernetes resources:
ConfigMap:

```yaml
POSTGRES_DB=<database_name>
POSTGRES_HOST=<postgres_service_name>
POSTGRES_PORT=5432
DEBUG=False
```

Secret (backend-secret):

```yaml
POSTGRES_USER=<encrypted>
POSTGRES_PASSWORD=<encrypted>
SECRET_KEY=<encrypted>
```

Secrets are injected into pods as environment variables and never committed to source control.


## Kubernetes Architecture

The application runs as containerized microservices:

- **Backend pods**: Django REST API with Daphne ASGI server
- **Frontend pods**: Next.js application
- **PostgreSQL pods**: Database with persistent storage
- **Redis pods**: Caching and message broker
- **Ingress**: Routes external traffic with TLS termination
- **Services**: Internal load balancing for pod communication
- **PVCs**: Persistent storage for database and media files

Traffic flow:
User (HTTPS) → Ingress (TLS) → Services → Pods → PostgreSQL/Redis

## Health, Readiness & Metrics Documentation

**Health & Readiness Endpoints**

The application exposes two built-in HTTP endpoints:

- /healthz — Liveness endpoint
Used by Kubernetes to verify that the application process is running and not stuck.
Returns HTTP 200 when the backend is alive.

- /readyz — Readiness endpoint
Indicates whether the application is fully initialized and ready to receive traffic.
Returns HTTP 200 once the backend is ready as atabase connection establishing and migrations applied.

Both endpoints also export HTTP metrics through the Prometheus middleware.

## Kubernetes Probes Configuration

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

LivenessProbe starts 10 seconds after container startup.
ReadinessProbe starts after 5 seconds, allowing the backend to initialize before receiving traffic.

## Testing the Endpoints
1. Through public Ingress
```bash
curl -I https://djst-project.kubernetes.devops.cs.ut.ee/healthz
curl -I https://djst-project.kubernetes.devops.cs.ut.ee/readyz
```

2. Inside the Kubernetes cluster through backend service
```bash
kubectl port-forward svc/backend-service 9911:8000/healthz
kubectl port-forward svc/backend-service 9911:8000/readyz
```

Both endpoints return HTTP/1.1 200 OK

## Metrics

All metrics are served over the same container port as the main application: 8000.

```yaml
ports:
  - name: http
    port: 8000
    targetPort: 8000
```

Metrics endpoint path: /metrics

**Collected Metrics**

The following metrics are exported by the backend.

HTTP Metrics
Metric	                                Type	        Description
http_request_duration_seconds	        histogram	    HTTP request duration by method, endpoint, and status
http_request_duration_seconds_bucket    histogram       Percentile request latency
http_requests_total	                    counter	        Total number of HTTP requests
http_errors_total	                    counter	        Total number of HTTP errors

Application Metrics
Metric	                        Type	            Description
app_posts_total	                counter	            Number of posts stored in the database
app_users_total	                counter	            Number of registered users




## Metrics Scraping (Prometheus Configuration)

**ServiceMonitor**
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

Prometheus discovers the backend via the label app=backend.

## NetworkPolicy

Network policies explicitly allow:

- Prometheus (from namespace prometheus-stack)

- ingress-nginx (health checking)

- internal pods to access port 8000 on the backend.

network-policy.yaml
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

## Grafana — Dashboards and Queries

Below are the impotrant Grafana panels and their underlying PromQL queries

1. HTTP Requests per second
```bash
sum by (method, status) (
  rate(http_requests_total{namespace="django-startup-staging"}[5m])
)
```


2. 99th percentile request latency
```bash
histogram_quantile(0.99,
  sum by (le) (rate(http_request_duration_seconds_bucket{namespace="django-startup-staging"}[5m]))
)
```

3. 95th percentile request latency
```bash
histogram_quantile(0.95,
  sum by (le) (rate(http_request_duration_seconds_bucket{namespace="django-startup-staging"}[5m]))
)
```

4. HTTP Error rate
```bash
sum by(error_type) (
  rate(http_errors_total{namespace="django-startup-staging"}[5m])
)
```
5. Posts & Users statistics
```bash
max by(job) (app_posts_total{namespace="django-startup-staging"})

max by(job) (app_users_total{namespace="django-startup-staging"})
```

6. PVC Usage (percentage)
```bash
(
  kubelet_volume_stats_used_bytes{namespace="django-startup-staging", persistentvolumeclaim="backend-media-pvc"} 
/
  kubelet_volume_stats_capacity_bytes{namespace="django-startup-staging", persistentvolumeclaim="backend-media-pvc"}
) * 100
```
7. CPU usage of the backend
```bash
sum(rate(container_cpu_usage_seconds_total{namespace="django-startup-staging", pod=~"backend-deployment.*", container="backend"}[5m])) * 100
```

8. Memory usage of the backend
```bash
sum(container_memory_working_set_bytes{namespace="django-startup-staging", pod=~"backend-deployment.*", container="backend"})
```

9. Health & readiness request counters
```bash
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

## Grafana Dashboard URL

https://monitoring.kubernetes.devops.cs.ut.ee/d/ecpjzrt/django-startup-application-monitoring?orgId=1&from=2025-11-20T10:44:18.337Z&to=2025-11-20T12:25:29.046Z&timezone=browser&refresh=auto

## Application Web Page Link
https://djst-project.kubernetes.devops.cs.ut.ee/


## Templating and Infrastructure as Code (Week 13)

### Templating Choice

**Tool:** Helm

**Reasoning:** We chose Helm over Kustomize for several key reasons:

-  Atomic rollback support
- Helm's `--atomic` flag automatically reverts failed deployments, which is critical for production stability
- Simpler secret injection
- Helm's `--set` flags allow easy secret injection from CI/CD variables without committing sensitive data
- Built-in templating
- Helm's Go templating provides powerful logic and value substitution out of the box

**Package management**: Helm charts can be versioned and distributed as packages, making deployment reproducible

**Usage:** Our Helm chart is structured as follows:
```bash
django-startup-chart/
├── Chart.yaml          # Metadata (version 1.0.0)
├── values.yaml         # Default configuration
└── templates/ 
    ├── backend       # Kubernetes manifests
      ├── backend-deployment.yaml
      ├── backend-media-pvc.yaml
      ├── backend-service.yaml
    ├── frontend
      ├── frontend-deployment.yaml
    ├── postgres
      ├── postgres-deployment.yaml (StatefulSet)
      ├── postgres-pvc.yaml
      ├── postgres-service.yaml
    ├── redis
      ├── redis-service.yaml
    ├── configmap.yaml
    ├── secret.yaml
    ├── ingress.yaml
    └── network-policy.yaml
```

**Deployment command used in CI/CD:**

```bash
helm upgrade --install django-startup ./django-startup-chart/ \
  --namespace django-startup-staging \
  --values ./django-startup-chart/values.yaml \
  --set backend.image.tag="$CI_COMMIT_SHORT_SHA" \
  --set frontend.image.tag="$CI_COMMIT_SHORT_SHA" \
  --set secret.postgresUser="$POSTGRES_USER" \
  --set secret.postgresPassword="$POSTGRES_PASSWORD" \
  --set secret.secretKey="$DJANGO_SECRET_KEY" \
  --atomic \
  --wait \
  --timeout=5m
```

All configuration values (replicas, resources, image repositories) are parameterized in `values.yaml`, making it easy to maintain separate staging/production configurations.


### Secret Management

**Strategy:** Secrets are injected via CI/CD pipeline variables and never committed to Git.

**Implementation:**
- All sensitive values (database credentials, Django secret keys) are stored as GitLab CI/CD Variables (masked and protected)
- During deployment, secrets are passed to Helm using  `--set` flags: 
`--set secret.postgresPassword="$POSTGRES_PASSWORD"`
- Helm generates a Kubernetes Secret resource from these values at deployment time
- The `secret.yaml` template contains placeholders: `{{ .Values.secret.postgresPassword | quote }}`
- `values.yaml` contains no actual secrets, only configuration structure

**Security guarantees:**
- No secrets in Git repository
- Secrets only exist in GitLab CI/CD settings and Kubernetes cluster
- Kubernetes Secrets are base64-encoded and RBAC-protected
- Pipeline logs mask secret values automatically


### Statelessness

**File Storage:**

- Media files (user uploads, images) are stored on a Longhorn PersistentVolumeClaim with `ReadWriteMany` access mode
- PVC spec: 3Gi storage, mounted at `/app/media`in backend pods
- Multiple backend replicas can write to the same volume simultaneously
- Files persist across pod deletions and restarts


**Database:**

PostgreSQL runs as a Kubernetes StatefulSet.

- Data is stored on a Longhorn PVC(5Gi, `ReadWriteOnce`) mounted at `/var/lib/postgresql/data`
- StatefulSet ensures stable pod identity (`postgres-0`) and ordered startup/shutdown
- PVC remains attached to the same StatefulSet pod even after pod deletion
- Database data persists across pod failures and cluster restarts

**Session Storage:**
- Sessions are stored in Redis (in-memory data store)
- Redis runs as a Kubernetes Deployment with ClusterIP service
- Django Channels uses Redis for WebSocket channel layers

**Stateless confirmation:**
- No data stored in container filesystem (ephemeral)
- Database survives pod deletion (StatefulSet + PVC)
- Media files survive pod deletion (ReadWriteMany PVC)
- Application pods can be killed and recreated without data loss
- Ready for horizontal scaling and chaos engineering


# Production Deployment

## How do your staging and production environments differ?

Our staging and production environments use separate Helm values files with different configurations:

### Key Differences

| Configuration | Staging | Production |
|--------------|---------|------------|
| **Namespace** | `django-startup-staging` | `django-startup-prod` |
| **Replicas** | 1 (backend/frontend) | 2 (high availability) |
| **Autoscaling** | Disabled | Enabled (2-5 replicas) |
| **Resources** | 256Mi/512Mi memory | 512Mi/1Gi memory (2x larger) |
| **Storage** | PostgreSQL: 5Gi, Media: 3Gi | PostgreSQL: 10Gi, Media: 5Gi |
| **Hostname** | `djst-project.kubernetes.devops.cs.ut.ee` | `djst-project-prod.kubernetes.devops.cs.ut.ee` |
| **Database** | `redit-db` | `redit-db-prod` |
| **Image Pull Policy** | `Always` | `IfNotPresent` (cached) |
| **Rate Limiting** | None | 100 requests/second |
| **Deployment** | Automatic on push | Manual approval required |
| **Secrets** | Staging credentials | Separate production credentials |

### Configuration Files
- **Staging:** `values.yaml`
- **Production:** `values-production.yaml`

---

## Deploy of the different configurations

Both environments use Helm for deployment via GitLab CI/CD pipeline with different strategies:

### Staging Deployment (Automatic)

```yaml
deploy-to-staging:
  stage: deploy
  image: alpine/k8s:1.28.3
    stage: deploy
  image: 
    name: alpine/k8s:1.28.3
  dependencies:
    - backend-container
    - frontend-container
  before_script:
    - export KUBECONFIG="$KUBECONFIG_CONTENT"
    - helm version
    - kubectl config use-context user@kubernetes-cicd-serviceaccount
    - |
      NAMESPACE="django-startup-staging"
      RELEASE_NAME="django-startup"
      
      kubectl get all,pvc,configmap,secret,ingress,networkpolicy,servicemonitor,rolebinding,role,serviceaccount \
        -n $NAMESPACE -o name 2>/dev/null | \
      xargs -I {} kubectl label {} \
        app.kubernetes.io/managed-by=Helm \
        -n $NAMESPACE --overwrite 2>/dev/null || true
      
      kubectl get all,pvc,configmap,secret,ingress,networkpolicy,servicemonitor,rolebinding,role,serviceaccount \
        -n $NAMESPACE -o name 2>/dev/null | \
      xargs -I {} kubectl annotate {} \
        meta.helm.sh/release-name=$RELEASE_NAME \
        meta.helm.sh/release-namespace=$NAMESPACE \
        -n $NAMESPACE --overwrite 2>/dev/null || true
      
      echo "All resources labeled for Helm management"
  script:
    - helm upgrade --install django-startup ./django-startup-chart/ \
        --namespace django-startup-staging \
        --values ./django-startup-chart/values.yaml \
        --set backend.image.tag="$CI_COMMIT_SHORT_SHA" \
        --set frontend.image.tag="$CI_COMMIT_SHORT_SHA" \
        --set secret.postgresUser="$POSTGRES_USER" \
        --set secret.postgresPassword="$POSTGRES_PASSWORD" \
        --set secret.secretKey="$DJANGO_SECRET_KEY" \
        --atomic --wait --timeout=5m
  only:
    - main
  environment:
    name: staging
    kubernetes:
      namespace: django-startup-staging
```

**Triggers:** Automatically on every push to `main` branch

### Production Deployment (Manual)

```yaml
deploy-to-production:
  stage: deploy
  image: alpine/k8s:1.28.3
    stage: deploy
  image:
    name: alpine/k8s:1.28.3
  dependencies:
    - backend-container
    - frontend-container
  before_script:
    - export KUBECONFIG="$KUBECONFIG_CONTENT"
    - helm version
    - kubectl config use-context user@kubernetes-cicd-serviceaccount
    # Label all existing resources for Helm management
    - |
      NAMESPACE="django-startup-prod"
      RELEASE_NAME="django-startup-prod"
      
      kubectl get all,pvc,configmap,secret,ingress,networkpolicy,servicemonitor,rolebinding,role,serviceaccount \
        -n $NAMESPACE -o name 2>/dev/null | \
      xargs -I {} kubectl label {} \
        app.kubernetes.io/managed-by=Helm \
        -n $NAMESPACE --overwrite 2>/dev/null || true
      
      kubectl get all,pvc,configmap,secret,ingress,networkpolicy,servicemonitor,rolebinding,role,serviceaccount \
        -n $NAMESPACE -o name 2>/dev/null | \
      xargs -I {} kubectl annotate {} \
        meta.helm.sh/release-name=$RELEASE_NAME \
        meta.helm.sh/release-namespace=$NAMESPACE \
        -n $NAMESPACE --overwrite 2>/dev/null || true
      
      echo "All production resources labeled for Helm management"
  script:
    - helm upgrade --install django-startup-prod ./django-startup-chart/ \
        --namespace django-startup-prod \
        --values ./django-startup-chart/values-production.yaml \
        --set backend.image.tag="$CI_COMMIT_SHORT_SHA" \
        --set frontend.image.tag="$CI_COMMIT_SHORT_SHA" \
        --set secret.postgresUser="$POSTGRES_USER_PROD" \
        --set secret.postgresPassword="$POSTGRES_PASSWORD_PROD" \
        --set secret.secretKey="$DJANGO_SECRET_KEY" \
        --atomic --wait --timeout=10m
  when: manual  
  only:
    - main
  environment:
    name: production
    url: https://djst-project-prod.kubernetes.devops.cs.ut.ee
    kubernetes:
      namespace: django-startup-prod
```

**Triggers:** Manual approval required in GitLab UI

### Deployment Flow

1. **Container Build:** Both backend and frontend images are built with commit SHA tags
2. **Staging Deploy:** Automatically deploys to staging namespace using `values.yaml`
3. **Production Deploy:** Pauses for manual approval, then deploys to production namespace using `values-production.yaml`

### RBAC Configuration

Production uses cross-namespace RBAC to allow the staging ServiceAccount to deploy to production:

- **File:** `production-rbac.yaml` (applied manually)
- **Grants:** CI/CD ServiceAccount from staging namespace permissions in production namespace
- **Resources:** Pods, deployments, services, secrets, PVCs, ingresses, etc.

### Helm Release Management

- **Staging release:** `django-startup`
- **Production release:** `django-startup-prod`
- **Flags used:**
  - `--atomic`: Rollback on failure
  - `--wait`: Wait for resources to be ready
  - Different timeouts (5m staging, 10m production)


# Automatic Scaling

## Implementation

We use **KEDA** (Kubernetes Event Driven Autoscaler) for automatic scaling of the backend deployment.

### Technology Choice

**KEDA over HPA:**
- Supports custom metrics from Prometheus
- More flexible than CPU/memory-based HPA
- Event-driven scaling based on actual application load
- Easy to configure low thresholds for demonstration

## Configuration

### Backend Autoscaling

**Staging:**
```yaml
minReplicas: 1
maxReplicas: 5
targetRequestsPerSecond: "5"
pollingInterval: 30s
cooldownPeriod: 60s
```

**Production:** (only 1 req/s to easily demonstrate)
```yaml
minReplicas: 2
maxReplicas: 5
targetRequestsPerSecond: "1"
pollingInterval: 10s
cooldownPeriod: 300s
```

### Prometheus Metrics

**Metric used:** `http_requests_total`

**Query:**
```promql
sum(rate(http_requests_total{namespace="<namespace>", endpoint!~"/healthz|/readyz"}[1m]))
```

This query calculates HTTP requests per second, excluding health check endpoints to measure actual application traffic.

## Scaled Deployments

### Backend Deployment

**Why backend?**
- Handles HTTP API traffic (horizontally scalable)
- Stateless application (can add/remove replicas safely)
- Exports Prometheus metrics for request rate monitoring
- Most likely to experience variable load

**Why not others?**
- **Frontend:** Low resource usage, rarely needs scaling
- **PostgreSQL:** Stateful, requires different scaling approach (vertical or read replicas)
- **Redis:** In-memory cache, would need data replication strategy

## Testing Results

**Test scenario:**
- Generated 5 requests/second load for 2 minutes
- Threshold: 1 req/s (production)

**Observed behavior:**
1. Initial state: 2 replicas (minReplicas)
2. Under load: Scaled to 4 replicas within 2 minutes
3. Load stopped: Maintained 4 replicas during 5-minute cooldown period
4. After cooldown: Gradually scaled down to 2 replicas (minReplicas)

**Timeline:**
```
00:00  2 replicas (stable)
02:00  4 replicas (scaled up)
07:00  3 replicas (cooldown complete, scaling down)
12:00  2 replicas (returned to minimum)
```

The cooldown period prevents rapid scaling oscillations and ensures stable operation.

## Technical Details

**KEDA ScaledObject:**
- Created via Helm template: `backend-scaledobject.yaml`
- Automatically creates HPA resource
- Managed by KEDA operator in `keda` namespace

**RBAC Requirements:**
- ServiceAccount requires permissions for `keda.sh` API group
- Added `scaledobjects`, `scaledjobs`, `triggerauthentications` resources to CI/CD Role

**Prometheus Integration:**
- Address: `http://prometheus-stack-kube-prom-prometheus.prometheus-stack.svc.cluster.local:9090`
- Metrics scraped via ServiceMonitor every 15 seconds
- KEDA queries Prometheus every 30 seconds (pollingInterval)


# Affinity and Topology Constraints

### Current State

Our pods are already distributed across different nodes:

**Backend (2 replicas):**
- `backend-deployment-xxx-47cn6` → `do-worker1`
- `backend-deployment-xxx-48zql` → `do-worker9`

**Frontend (2 replicas):**
- `djst-frontend-deployment-xxx-jcc76` → `do-worker3`
- `djst-frontend-deployment-xxx-srq6m` → `do-worker7`

**Result:** If one node fails, the application remains online because pods 
are running on different nodes.

### Implementation

Kubernetes scheduler automatically distributes pods across available nodes 
when sufficient resources are available. Our 2-replica configuration for 
both backend and frontend ensures high availability.

For explicit control, we added Pod Anti-Affinity rules for backend and frontend deployments to guarantee 
pod distribution:
```yaml
affinity:
  podAntiAffinity:
    preferredDuringSchedulingIgnoredDuringExecution:
      - weight: 100
        podAffinityTerm:
          labelSelector:
            matchExpressions:
              - key: app
                operator: In
                values:
                  - backend  # or djst-frontend in case of frontend app
          topologyKey: kubernetes.io/hostname
```

# Security Scanning

## Tool Choice

**Tool:** Trivy by Aqua Security

**Why Trivy:**
- Comprehensive vulnerability database with frequent updates
- Detects vulnerabilities in both OS packages and application dependencies
- Fast scanning with minimal overhead
- Native GitLab CI integration with JSON report format
- Open-source and actively maintained
- Supports multiple programming languages (Python, Node.js, Go, etc.)

## Pipeline Integration

### CI/CD Stage

Added `security-scan` stage after `container` stage:

```yaml
stages:
  - lint
  - format
  - test
  - build
  - container
  - security-scan  # Runs after images are built
  - deploy
```

### Scanner Jobs

Two separate jobs scan backend and frontend images:

**Backend Scan:**
```yaml
trivy-backend-scan:
  stage: security-scan
  image:
    name: aquasec/trivy:latest
    entrypoint: [""]
  variables:
    IMAGE_TAG: $CI_REGISTRY_IMAGE/backend-new:$CI_COMMIT_SHORT_SHA
  dependencies:
    - backend-container
  before_script:
    - trivy --version
    - echo "$CI_REGISTRY_PASSWORD" | trivy registry login --username "$CI_REGISTRY_USER" --password-stdin "$CI_REGISTRY"
  script:
    - trivy image --severity HIGH,CRITICAL --no-progress --format table "${IMAGE_TAG}"
    - trivy image --severity HIGH,CRITICAL --no-progress --format json --output trivy-backend-report.json "${IMAGE_TAG}"
  artifacts:
    reports:
      container_scanning: trivy-backend-report.json
    paths:
      - trivy-backend-report.json
    when: always
    expire_in: 30 days
  allow_failure: true
  only:
    - main
```

**Frontend Scan:** 
```yaml
trivy-frontend-scan:
  stage: security-scan
  image:
    name: aquasec/trivy:latest
    entrypoint: [""]
  variables:
    IMAGE_TAG: $CI_REGISTRY_IMAGE/frontend-new:$CI_COMMIT_SHORT_SHA
  dependencies:
    - frontend-container
  before_script:
    - trivy --version
    - echo "$CI_REGISTRY_PASSWORD" | trivy registry login --username "$CI_REGISTRY_USER" --password-stdin "$CI_REGISTRY"
  script:
    - trivy image --severity HIGH,CRITICAL --no-progress --format table "${IMAGE_TAG}"
    - trivy image --severity HIGH,CRITICAL --no-progress --format json --output trivy-frontend-report.json "${IMAGE_TAG}"
  artifacts:
    reports:
      container_scanning: trivy-frontend-report.json
    paths:
      - trivy-frontend-report.json
    when: always
    expire_in: 30 days
  allow_failure: true
  only:
    - main
```

### Authentication

Uses GitLab CI built-in variables for registry authentication via password-stdin:

```bash
echo "$CI_REGISTRY_PASSWORD" | trivy registry login --username "$CI_REGISTRY_USER" --password-stdin "$CI_REGISTRY"
```

**Variables used:**
- `$CI_REGISTRY_USER` - GitLab CI token username 
- `$CI_REGISTRY_PASSWORD` - Automatically generated registry access token
- `$CI_REGISTRY` - Registry address (registry.gitlab.cs.ut.ee)

The password is passed via stdin using pipe (`|`) to avoid exposing it in command arguments or process lists.

### Execution Flow

1. Container images built and pushed to registry
2. Trivy authenticates to GitLab Container Registry
3. Pulls and scans images for vulnerabilities
4. Outputs results to console (table format)
5. Generates JSON report as artifact
6. Pipeline continues (allow_failure: true)

## Detected Vulnerabilities

### Backend Image 

**Total: 5 vulnerabilities (4 HIGH, 1 CRITICAL)**

| Library | CVE | Severity | Installed | Fixed Version | Description |
|---------|-----|----------|-----------|---------------|-------------|
| Django | CVE-2025-64459 | CRITICAL | 5.2.6 | 5.2.8, 5.1.14, 4.2.26 | SQL injection vulnerability |
| Django | CVE-2025-59681 | HIGH | 5.2.6 | 4.2.25, 5.1.13, 5.2.7 | SQL injection in QuerySet methods on MySQL |
| Django | CVE-2025-64458 | HIGH | 5.2.6 | 5.2.8, 5.1.14, 4.2.26 | Denial-of-service on Windows |
| urllib3 | CVE-2025-66418 | HIGH | 2.5.0 | 2.6.0 | HTTP client vulnerability |
| urllib3 | CVE-2025-66471 | HIGH | 2.5.0 | 2.6.0 | HTTP client vulnerability |

### Frontend Image 

**Total: 4 vulnerabilities (3 HIGH, 1 CRITICAL)**

| Library | CVE/Advisory | Severity | Installed | Fixed Version | Description |
|---------|--------------|----------|-----------|---------------|-------------|
| next | GHSA-9qr9-h5gf-34mp | CRITICAL | 15.5.3 | 15.5.7, 16.0.7 | RCE in React flight protocol |
| next | GHSA-mwv6-3258-q52c | HIGH | 15.5.3 | 15.5.8, 16.0.9 | DoS with Server Components |
| cross-spawn | CVE-2024-21538 | HIGH | 7.0.3 | 7.0.5, 6.0.6 | Regular expression DoS |
| glob | CVE-2025-64756 | HIGH | 10.4.2 | 11.1.0, 10.5.0 | Command injection via malicious filenames |

## Vulnerability Handling

**Critical Severity (2 vulnerabilities):**

1. **Django SQL Injection (CVE-2025-64459):**
   - Update Django: `pip install Django==5.2.8`
   - Update `requirements.txt`
   - Deploy patch ASAP

2. **Next.js RCE (GHSA-9qr9-h5gf-34mp):**
   - Update Next.js: `npm install next@15.5.7`
   - Update `package.json` and `package-lock.json`
   - Deploy patch ASAP

**High Severity (7 vulnerabilities):**

3. **urllib3 (CVE-2025-66418, CVE-2025-66471):**
   - Update: `pip install urllib3==2.6.0`

4. **Django additional vulnerabilities:**
   - Already fixed by upgrading to 5.2.8

5. **Frontend dependencies:**
   - cross-spawn: `npm install cross-spawn@7.0.5`
   - glob: `npm install glob@11.1.0`
   - Next.js DoS: Fixed by upgrading to 15.5.8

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