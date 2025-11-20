# Technical Design Document

## Application Architecture

This is a full-stack web application with a containerized, cloud-native architecture deployed on Kubernetes. It consists of separate frontend and backend services running in Docker containers, orchestrated by Kubernetes.

### Component Interactions

1. Frontend (Next.js): Handles user interface, client-side routing, and API communication - runs in containerized deployment
2. Backend (Django REST Framework): Provides RESTful API endpoints, handles business logic, and manages database operations - runs in containerized deployment with Daphne ASGI server
3. Database (PostgreSQL): Stores application data including posts, user information, and metadata - runs as separate Kubernetes deployment with persistent storage
4. Redis: Caching layer and message broker for WebSocket support
5. Ingress Controller: Manages external access with TLS termination and routes requests to appropriate services

### Data Flow

1. User interacts with React components in the browser
2. HTTPS requests sent to Kubernetes Ingress at https://djst-project.kubernetes.devops.cs.ut.ee/
3. Ingress Controller routes requests to appropriate Kubernetes service (frontend or backend API)
4. Components trigger API calls through the api.js service layer
5. API requests are sent to Django REST Framework endpoints via /api/ path
6. Django processes requests, interacts with PostgreSQL database
7. Response data flows back through the same path to update the UI

### High-Level Structure

The application runs as containerized microservices in Kubernetes:

* Frontend: Next.js application in Docker container (djst-frontend-deployment), exposed via Kubernetes Service
* Backend: Django REST Framework in Docker container (backend-deployment), served by Daphne ASGI server, exposed via Kubernetes Service
* Database: PostgreSQL deployment with Persistent Volume Claim (PVC) for data persistence
* Redis: Separate deployment for caching and WebSocket message broker
* Storage: Persistent Volume Claim (backend-media-pvc) for media file storage
* Communication: RESTful API calls over HTTPS through Kubernetes Ingress with TLS certificates

### Function Signatures

#### PostSerializer:

* def validate_username(self, value: str) -> str

Ensures that if a username is empty or blank, it is replaced with "Anonymous".

* def create(self, validated_data: dict) -> Post

Creates a new Post instance. If no valid username is provided, defaults it to "Anonymous".

#### PostViewSet

* def create(self, request: Request, *args, **kwargs) -> Response

Handles creation of new posts and validates input data using the serializer and returns either the created post (201
Created) or validation errors (400 Bad Request).

* @action(detail=True, methods=["patch"])

def like(self, request: Request, pk: Optional[int] = None) -> Response  
Custom action to increment the likes counter of a specific post, returns the updated post data.

* @action(detail=True, methods=["patch"])

def dislike(self, request: Request, pk: Optional[int] = None) -> Response  
Custom action to increment the dislikes counter of a specific post, returns the updated post data.

### Image Storage
Images are stored using Django's built-in file handling with ImageField. Images are persisted in a Kubernetes Persistent Volume mounted at /app/media/post_images/ in the backend container and served through the Kubernetes Ingress.

### Image Upload Flow:

1. User selects image file in create post form
2. File stored in component state as File object
3. On form submission, file added to FormData
4. FormData sent as multipart/form-data to Django API
5. Django processes upload and stores in persistent volume (backend-media-pvc)
6. Image URL returned in API response
7. Frontend displays image using returned URL path (served via /media/ through Ingress)

## API Documentation

#### Base URL: https://djst-project.kubernetes.devops.cs.ut.ee/api/

### Endpoints:

1. GET /api/posts/ - retrieve all posts

Request Body: None  
Response: Array of post objects

2. POST /api/posts/ - create new post

Request Body: FormData with post fields  
Response: Created post object

3. GET /api/posts/{id}/ - retrieve specific post

Request Body: None  
Response: Post object

4. PATCH /api/posts/{id}/like/ - like a post

Request Body: None  
Response: Updated post object

5. PATCH /api/posts/{id}/dislike/ - dislike a post

Request Body: None  
Response: Updated post object

#### Request/Response Example: POST /api/posts/

Request:

```javascript
const formData = new FormData();  
formData.append('username', 'John Doe');  
formData.append('title', 'My First Post');  
formData.append('content', 'This is my post content');  
formData.append('image', imageFile); // Optional
```

Response:

```json
{
  "id": 1,
  "username": "John Doe",
  "title": "My First Post",
  "content": "This is my post content",
  "likes": 0,
  "dislikes": 0,
  "image": "/media/post_images/image.jpg"
}
```

## Deployment Architecture

### Kubernetes Cluster Configuration
Container Platform: Docker containers orchestrated by Kubernetes

### High-Level Architecture Overview
`Deployments`:
- backend-deployment: Django REST API with Daphne ASGI server
- djst-frontend-deployment: Next.js frontend application
- PostgreSQL deployment: Database server with persistent storage
- Redis deployment: Caching and message broker

`Services`:
- backend-service: Internal ClusterIP service exposing backend on port 8000
- frontend-service: Internal ClusterIP service exposing frontend on port 3000
- PostgreSQL service: Internal ClusterIP service for database connectivity
- Redis service: Internal ClusterIP service for cache/message broker

`Ingress`:
`Ingress Controller`: External entry point with TLS termination
- Routes /api/ → backend-service:8000
- Routes /ws/ → backend-service:8000 (WebSocket)
- Routes /media/ → backend-service:8000
- Routes / → frontend-service:3000

`Persistent Storage`:
- backend-media-pvc: Persistent Volume Claim for media files (mounted at /app/media in backend pods)
- PostgreSQL PVC: Persistent Volume Claim for database data

`Namespace`:
- All resources deployed in django-startup-staging namespace

### Kubernetes Resources:

1. Backend Deployment (backend-deployment)
    - Container: Django REST Framework with Python 3.12
    - Server: Daphne ASGI server (supports WebSockets)
    - Port: 8000 (internal)
    - Persistent Storage: backend-media-pvc mounted at /app/media
    - Health checks: HTTP probe on /api/posts/
    - Non-root user: appuser (UID 1000)


2. Frontend Deployment (djst-frontend-deployment)
    - Container: Next.js with Node.js 18
    - Port: 3000 (internal)
    - Multi-stage build: builder + production runner
    - Health checks: HTTP probe on port 3000
    - Non-root user: nextjs (UID 1001)

3. PostgreSQL Deployment
    - Container: PostgreSQL 16
    - Persistent Storage: PVC for database files
    - Internal service for backend connectivity

4. Redis Deployment
    - Container: Redis
    - Purpose: Caching and WebSocket message broker

5. Ingress Resource
    - TLS termination with certificates
    - Routes:
        - / → Frontend service (port 3000)
        - /api/ → Backend service (port 8000)
        - /ws/ → Backend service for WebSocket connections
        - /media/ → Backend service for media files

### Traffic Flow Description:

1. `External Request`: User sends HTTPS request to https://djst-project.kubernetes.devops.cs.ut.ee/
2. `Ingress Layer`: Ingress Controller terminates TLS and inspects path:
    - Root path (/) → forwards to frontend-service
    - API paths (/api/*) → forwards to backend-service
    - WebSocket paths (/ws/*) → forwards to backend-service
    - Media paths (/media/*) → forwards to backend-service for static file serving

3. `Service Layer`: Kubernetes Service load balances request to healthy pod(s)
4. `Pod Layer`: Application container processes request
5. `Internal Communication`:
    - Frontend pods call backend-service via internal cluster DNS
    - Backend pods connect to PostgreSQL service for database queries
    - Backend pods connect to Redis service for caching and WebSocket messages

6. `Persistent Storage`:
    - Backend pods read/write media files to backend-media-pvc
    - PostgreSQL pods persist data to database PVC

7. `Response`: Data flows back through same path to user

### Application Access

**Public Access**:

- URL: https://djst-project.kubernetes.devops.cs.ut.ee/
- Protocol: HTTPS only with TLS certificates
- All traffic managed by Kubernetes Ingress Controller

**Container Configuration**:

- All containers run as non-root users for security
- Health checks configured for automatic restart on failure
- Resource limits and requests defined (if applicable)

**Storage**:

- Persistent Volume Claims ensure data persistence across pod restarts
- Media files stored in backend-media-pvc
- Database files stored in PostgreSQL PVC

## Configuration Management

### ConfigMaps

**ConfigMap Name**: `backend-config`

Non-sensitive environment variables stored in ConfigMap:

| Variable | Purpose | Example Value |
|----------|---------|---------------|
| `POSTGRES_DB` | Database name | Production database name |
| `POSTGRES_HOST` | Database hostname | PostgreSQL service DNS name |
| `POSTGRES_PORT` | Database port | `5432` |
| `DEBUG` | Django debug mode | `"False"` (always disabled in production) |

These configuration values are injected into backend pods as environment variables. ConfigMaps allow changing configuration without rebuilding container images.

**Access Pattern**:
```yaml
envFrom:
  - configMapRef:
      name: backend-config
```

### Secrets

**Secret Name**: `backend-secret`  
**Type**: Opaque

Sensitive data stored in Kubernetes Secrets:

| Variable | Purpose | Security Importance |
|----------|---------|---------------------|
| `POSTGRES_USER` | Database username | Credentials for database authentication |
| `POSTGRES_PASSWORD` | Database password | Protects database access |
| `SECRET_KEY` | Django secret key | Used for cryptographic signing, sessions, CSRF protection |

**Security Features**:
- Secrets are base64-encoded in etcd (Kubernetes data store)
- Access controlled by Kubernetes RBAC
- Only pods in the same namespace with proper service account can access
- Never committed to source control
- Managed separately from application code

These secret values are injected into backend pods as environment variables:
```yaml
envFrom:
  - secretRef:
      name: backend-secret
```

**Secret Management Workflow**:
1. Secrets created manually or via CI/CD in Kubernetes cluster
2. Backend deployment references secret by name
3. Kubernetes injects secret values as environment variables at pod runtime
4. Application code accesses via standard environment variable reading
5. Secrets can be updated independently of deployments (requires pod restart)

## CI/CD Pipeline Documentation

The project uses GitLab CI/CD with a `.gitlab-ci.yml` configuration file. The pipeline is structured into five stages that run in sequence:

1. **Lint** – ensures code quality and style consistency
2. **Format** – validates code formatting rules
3. **Test** – runs automated backend tests with coverage reporting
4. **Container** – builds Docker images for frontend and backend
5. **Deploy** – automatically deploys to production VM

### Pipeline Jobs

#### 1. Code Linting Stage

* **pylint**: Python code quality analysis using Pylint
    - Image: `python:3.12`
    - Enforces Python coding standards and identifies potential issues
    - Analyzes `backend/main` directory
    - Status: Allow failure (non-blocking)

* **eslint**: JavaScript/TypeScript code linting
    - Image: `node:22`
    - Enforces JavaScript/TypeScript coding standards in `/frontend` directory
    - Status: Allow failure (non-blocking)

#### 2. Code Formatting Stage

* **black-check**: Python code formatting validation
    - Image: `python:3.12`
    - Ensures consistent Python code formatting using Black
    - Target: `backend/main` directory
    - Status: Allow failure (non-blocking)

* **prettier-check**: Frontend code formatting validation
    - Image: `node:22`
    - Ensures consistent JavaScript/TypeScript formatting using Prettier
    - Targets: `app/**` and `components/**` directories

#### 3. Testing Stage

* **unit-tests**: Django backend unit tests with coverage
    - Image: `python:3.12`
    - Database: PostgreSQL 16 test instance
    - Process:
        1. Install Python dependencies
        2. Run Django test suite with coverage tracking
        3. Generate coverage report (Cobertura format)
    - Coverage threshold tracked and reported
    - Artifacts: Coverage XML report stored for analysis
    - Validates backend functionality and business logic

#### 4. Container Build Stage

* **backend-container**: Builds Django backend Docker image using Buildah
    - Image: `quay.io/buildah/stable:latest`
    - Container registry: GitLab Container Registry ($CI_REGISTRY_IMAGE)
    - Process:
        1. Authenticates with GitLab Container Registry
        2. Builds Docker image from backend/Dockerfile
        3. Uses python:3.12-slim base image
        4. Injects DJANGO_SECRET_KEY as build argument
        5. Tags image with commit SHA and latest
        6. Pushes both tags to registry

    - Image tags:
        - $CI_REGISTRY_IMAGE/backend-new:$CI_COMMIT_SHORT_SHA
        - $CI_REGISTRY_IMAGE/backend-new:latest


    - Storage driver: VFS (for rootless builds)
    - Only runs on: main branch

* **frontend-container**: Builds Next.js frontend Docker image using Buildah
    - Image: `quay.io/buildah/stable:latest`
    - Container registry: GitLab Container Registry
    - Process:
        1. Authenticates with GitLab Container Registry
        2. Multi-stage build from frontend/Dockerfile
        3. Tags image with commit SHA and latest
        4. Pushes both tags to registry

    - Image tags:
        - $CI_REGISTRY_IMAGE/frontend-new:$CI_COMMIT_SHORT_SHA
        - $CI_REGISTRY_IMAGE/frontend-new:latest


    - Storage driver: VFS (for rootless builds)
    - Only runs on: main branch

#### 5. Deploy Stage

* **deploy_to_k8s**: Automated deployment to Kubernetes staging environment
    - Image: `bitnami/kubectl:latest`
    - Namespace: `django-startup-staging`
    - Dependencies: Requires successful backend-container and frontend-container builds
    - Process:
        1. Configures kubectl with cluster credentials from $KUBECONFIG_CONTENT
        2. Switches to service account context (user@kubernetes-cicd-serviceaccount)
        3. Applies Kubernetes manifests for backend and frontend deployments
        4. Forces rollout restart to pull new :latest images
        5. Waits for rollout completion (5-minute timeout)
        6. Verifies all pods are healthy and ready
    - Manifests applied:
        - k8s/backend-deployment.yaml
        - k8s/frontend-deployment.yaml
    - Rolling update strategy ensures zero-downtime deployment
    - Only runs on `main` branch
    - Environment: staging

#### Security: Secret Detection

* **secret-detection**: GitLab Secret Detection template
    - Automated scanning for exposed credentials
    - Checks for API keys, passwords, tokens, private keys
    - Runs automatically on all commits
    - Prevents accidental credential exposure

### Secrets Management

**Storage Location**:
All sensitive credentials are stored as GitLab CI/CD Variables:

- `KUBECONFIG_CONTENT`: Kubernetes cluster configuration for authentication
- `DJANGO_SECRET_KEY`: Django secret key injected during backend container build
- `POSTGRES_PASSWORD_SECRET`: Database password used in tests
- `CI_REGISTRY_USER` and `CI_REGISTRY_PASSWORD`: GitLab Container Registry credentials (automatically provided by GitLab)

**Access Method**:

- Secrets injected as environment variables or build arguments during pipeline execution
- KUBECONFIG written to environment for kubectl authentication
- Container registry credentials used by Buildah for image push
- Kubernetes secrets used for runtime credentials in cluster
- Never committed to repository

**Container Registry**:

Registry: GitLab Container Registry (integrated with GitLab project)
- Backend images: $CI_REGISTRY_IMAGE/backend-new
- Frontend images: $CI_REGISTRY_IMAGE/frontend-new
- Each commit tagged with SHA for traceability
- Latest tag updated on every successful build
- Rootless container builds using Buildah with VFS storage driver

### Automatic Deployment Flow

1. Developer pushes code to `main` branch
2. Lint stage: Code quality checks (non-blocking)
3. Format stage: Code formatting validation
4. Test stage: Unit tests with coverage reporting
5. Container stage:
    - Backend Docker image built with Buildah and pushed to GitLab registry
    - Frontend Docker image built with Buildah and pushed to GitLab registry
    - Both images tagged with commit SHA and latest
6. Security stage: Secret detection scan
7. Deploy stage:
    - Kubernetes manifests applied to django-startup-staging namespace
    - Deployments restarted to pull new :latest images
    - Rollout waits for pod health checks (5-minute timeout)
    - Old pods terminated after successful rollout
8. Application live at https://djst-project.kubernetes.devops.cs.ut.ee/

### What the Pipeline Does:

1. **Quality Assurance**
    - Runs Pylint on all Python code to check for code quality issues
    - Validates ESLint rules on frontend TypeScript/JavaScript code
    - Ensures code formatting consistency using Black (Python) and Prettier (frontend)

2. **Automated Testing**
    - Executes Django unit test suite with proper PostgreSQL database setup
    - Tracks and reports test coverage metrics
    - Validates that database migrations work correctly

3. **Security Scanning**
    - Performs secret detection to prevent credential leaks
    - Scans all commits for sensitive data patterns

4. **Build Verification**
    - Ensures backend dependencies install and migrations run successfully
    - Verifies frontend compiles to production-ready bundle

5. **Automated Deployment**
    - Zero-touch deployment on successful builds
    - Transfers only necessary artifacts (rsync with --delete for efficiency)
    - Restarts services with zero or minimal downtime

6. **Development Workflow Integration**
    - Provides fast feedback on code quality issues
    - Prevents deployment of improperly formatted or failing code
    - Maintains consistent code standards across the team

## Security Measures

### XSS Prevention

- Input validation implemented on both frontend and backend
- Output sanitization for user-generated content
- Content Security Policy considerations in place

### HTTPS Enforcement

- All HTTP traffic automatically redirected to HTTPS
- TLS certificates configured in Kubernetes Ingress
- Secure communication between all cluster components

### Infrastructure Security

- All services run within Kubernetes cluster network
- External access only through Ingress Controller
- Containers run as non-root users (appuser for backend, nextjs for frontend)
- Network policies can isolate services (if configured)
- Pod security policies enforce container security standards
- Health checks enable automatic recovery from failures

### Secrets Protection

- Credentials stored in GitLab CI/CD variables (encrypted at rest)
- Automated secret detection in pipeline
- No credentials in source code or configuration files

## Changes from Previous Phase

### Deployment Method

**Before**: Gunicorn on VM
**Now**: Daphne ASGI server in Docker container on Kubernetes

### Infrastructure

**Before**: Single VM with PM2 and systemd services
**Now**:

- Containerized microservices architecture
- Kubernetes orchestration with automatic scaling and self-healing
- Container builds integrated into CI/CD pipeline
- Rolling updates with zero-downtime deployment
- Persistent volumes for data and media storage
- Service mesh ready architecture

### Database

**Before**: PostgreSQL 16 on VM 
**Now**: PostgreSQL in Kubernetes with Persistent Volume Claim

### Caching Layer
**New Addition**: Redis deployment for caching and WebSocket support

### Security

**Before**: Nginx security layer on VM  
**Now**:

- Kubernetes network isolation
- Non-root container users
- Ingress-level TLS termination
- Container security policies
- Automated secret management through Kubernetes

## AI Usage

#### AI tools used: Claude (Anthropic) and ChatGPT for fixing problems with code and structuring documentation.

#### AI-Assisted Areas:

* Code documentation
* Test case structure and assertions
* Minor code parts improvement
* CI/CD pipeline configuration