# Technical Design Document

## Application Architecture

This is a full-stack web application with a decoupled architecture. It consists of separate frontend and backend
services that communicate through RESTful API endpoints.

### Component Interactions

1. Frontend (Next.js): Handles user interface, client-side routing, and API communication
2. Backend (Django REST Framework): Provides RESTful API endpoints, handles business logic, and manages database
   operations
3. Database (PostgreSQL): Stores application data including posts, user information, and metadata
4. Web Server (Nginx): Reverse proxy that handles SSL termination and routes requests

### Data Flow

1. User interacts with React components in the browser
2. HTTPS requests sent to Nginx reverse proxy at https://django-startup-okk.cloud.ut.ee/
3. Nginx routes requests to appropriate service (frontend on port 3000, backend API on port 8000)
4. Components trigger API calls through the api.js service layer
5. API requests are sent to Django REST Framework endpoints via `/api/` path
6. Django processes requests, interacts with PostgreSQL database
7. Response data flows back through the same path to update the UI

### High-Level Structure

The frontend and backend are separate applications:

* Frontend: Standalone Next.js application with its own package.json and dependencies, managed by PM2 process manager
* Backend: Independent Django REST Framework application with separate Python requirements, served by Gunicorn WSGI
  server
* Communication: RESTful API calls over HTTPS through Nginx reverse proxy
* Database: PostgreSQL 16 for production data storage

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

At this stage of development we are using Django's built-in file handling with ImageField. Images stored in
`/home/ubuntu/sp-dir/successful-project/backend/media/post_images/` directory and served through Nginx.

#### Image Upload Flow:

1. User selects image file in create post form
2. File stored in component state as File object
3. On form submission, file added to FormData
4. FormData sent as multipart/form-data to Django API
5. Django processes upload and stores in media directory
6. Image URL returned in API response
7. Frontend displays image using returned URL path (served via `/media/` through Nginx)

## API Documentation

#### Base URL: https://django-startup-okk.cloud.ut.ee/api/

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

### Virtual Machine Configuration

**Operating System and Dependencies**:

- OS: Ubuntu Linux 24.04
- Web Server: Nginx (reverse proxy and SSL termination)
- Backend Runtime: Python 3.12 with Django
- Frontend Runtime: Node.js 18.19 with Next.js
- Database: PostgreSQL 16.10
- Process Managers: Gunicorn (backend)

**Service Architecture**:

The application runs as two separate services on the VM:

1. **Frontend (Next.js)**
    - Runs on port 3000 (localhost), accessed through domain
    - Managed by PM2 process manager
    - Command: `npm start`

2. **Backend (Django)**
    - Runs on port 8000 (localhost)
    - Managed by systemd service (`gunicorn.service`)
    - Command: `gunicorn --workers 3 --bind 0.0.0.0:8000 config.wsgi:application`
    - Service runs as user `ubuntu` with group `www-data`

### Application Access

**Public Access**:

- URL: https://django-startup-okk.cloud.ut.ee/
- Protocol: HTTPS only (HTTP automatically redirects to HTTPS)
- Ports: Application ports (3000, 8000) are not directly accessible; all traffic goes through Nginx

**SSL/TLS Configuration**:

- Certificate Provider: Let's Encrypt
- Certificate Location: `/etc/letsencrypt/live/django-startup-okk.cloud.ut.ee/`
- Protocols: TLS 1.2, TLS 1.3 (older protocols disabled for security)
- Cipher Suite: HIGH:!aNULL:!MD5

**Nginx Routing**:

- `/` → Frontend at http://127.0.0.1:3000
- `/api/` → Backend API at http://127.0.0.1:8000
- `/ws/` → WebSocket connections at http://127.0.0.1:8000
- `/media/` → Static media files from `/home/ubuntu/sp-dir/successful-project/backend/media/`

## CI/CD Pipeline Documentation

The project uses GitLab CI/CD with a `.gitlab-ci.yml` configuration file. The pipeline is structured into five stages
that run in sequence:

1. **Lint** – ensures code quality and style consistency
2. **Format** – validates code formatting rules
3. **Test** – runs automated backend tests with coverage reporting
4. **Build** – verifies application builds successfully
5. **Deploy** – automatically deploys to production VM

### Pipeline Jobs

#### 1. Code Linting Stage

* **pylint**: Python code quality analysis using Pylint
    - Image: `python:3.12`
    - Enforces Python coding standards and identifies potential issues
    - Analyzes `backend/main` directory
    - Status: Allow failure (non-blocking)

* **eslint**: JavaScript/TypeScript code linting
    - Image: `node:18`
    - Enforces JavaScript/TypeScript coding standards in `/frontend` directory
    - Status: Allow failure (non-blocking)

#### 2. Code Formatting Stage

* **black-check**: Python code formatting validation
    - Image: `python:3.12`
    - Ensures consistent Python code formatting using Black
    - Target: `backend/main` directory
    - Status: Allow failure (non-blocking)

* **prettier-check**: Frontend code formatting validation
    - Image: `node:18`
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

#### 4. Build Stage

* **backend-build**: Validates Django application build
    - Image: `python:3.12`
    - Database: PostgreSQL 16 test instance
    - Runs database migrations to verify schema
    - Ensures backend dependencies install correctly

* **frontend-build**: Compiles Next.js application
    - Image: `node:18`
    - Generates optimized production bundle
    - Artifacts: `.next/` directory stored for deployment

#### 5. Deploy Stage

* **deploy_to_vm**: Automated deployment to production
    - Image: `ubuntu:22.04`
    - Dependencies: Requires successful backend-build and frontend-build
    - Process:
        1. Establishes SSH connection using CI/CD secrets
        2. Transfers built artifacts via rsync to VM
        3. Installs/updates backend dependencies
        4. Restarts Gunicorn systemd service
        5. Restarts PM2 frontend process
    - Only runs on `main` branch
    - Automatically creates service files if they don't exist

#### Security: Secret Detection

* **secret-detection**: GitLab Secret Detection template
    - Automated scanning for exposed credentials
    - Checks for API keys, passwords, tokens, private keys
    - Runs automatically on all commits
    - Prevents accidental credential exposure

### Secrets Management

**Storage Location**:
All sensitive credentials are stored as GitLab CI/CD Variables:

- `SSH_PRIVATE_KEY_BASE64`: Base64-encoded SSH key for VM access
- `SSH_HOST`: Production VM hostname
- `SSH_USER`: SSH username (ubuntu)
- `POSTGRES_PASSWORD_SECRET`: Database password

**Access Method**:

- Secrets injected as environment variables during pipeline execution
- SSH key decoded and temporarily stored in `~/.ssh/id_ed25519` with 600 permissions
- Keys never committed to repository
- Temporary files removed after deployment

### Automatic Deployment Flow

1. Developer pushes code to `main` branch
2. Lint stage: Code quality checks (non-blocking)
3. Format stage: Code formatting validation
4. Test stage: Unit tests with coverage reporting
5. Build stage: Backend migrations and frontend compilation verified
6. Security stage: Secret detection scan
7. Deploy stage:
    - SSH connection established
    - Backend code synced to `/home/ubuntu/sp-dir/successful-project/backend/`
    - Frontend build synced to `/home/ubuntu/sp-dir/successful-project/frontend/.next/`
    - Gunicorn service restarted
    - PM2 frontend process restarted
8. Application live at https://django-startup-okk.cloud.ut.ee/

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
- TLS 1.2 and 1.3 only (deprecated protocols disabled)
- Strong cipher suites configured

### Infrastructure Security

- Application ports (3000, 8000) not publicly exposed
- All traffic routed through Nginx reverse proxy
- Systemd service runs with restricted user permissions

### Secrets Protection

- Credentials stored in GitLab CI/CD variables (encrypted at rest)
- Automated secret detection in pipeline
- No credentials in source code or configuration files

## Changes from Previous Phase

### Deployment Method

**Before**: Development server (`python manage.py runserver`)  
**Now**: Production server (Gunicorn with 3 workers)

### Infrastructure

**Before**: Manual deployment, no automation  
**Now**:

- Fully automated CI/CD pipeline
- Comprehensive testing and security scanning
- Zero-downtime deployment with service restarts
- HTTPS with Let's Encrypt certificates

### Database

**Before**: SQLite file-based database  
**Now**: PostgreSQL 16 client-server database

### Security

**Before**: Basic application security  
**Now**:

- XSS prevention measures
- Automated secret detection
- HTTPS enforcement
- Nginx security layer
- Service isolation

## AI Usage

#### AI tools used: Claude (Anthropic) and ChatGPT for fixing problems with code and structuring documentation.

#### AI-Assisted Areas:

* Code documentation
* Test case structure and assertions
* Minor code parts improvement
* CI/CD pipeline configuration