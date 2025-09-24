## Application Architecture

This is a full-stack web application with a decoupled architecture. It consists of separate frontend and backend services that communicate through RESTful API endpoints.

### Component Interactions

1. Frontend (Next.js): Handles user interface, client-side routing, and API communication  
2. Backend (Django REST Framework): Provides RESTful API endpoints, handles business logic, and manages database operations  
3. Database (SQLite): Stores application data including posts, user information, and metadata

### Data Flow

1. User interacts with React components in the browser  
2. Components trigger API calls through the api.js service layer  
3. API requests are sent to Django REST Framework endpoints  
4. Django processes requests, interacts with SQLite database  
5. Response data flows back through the same path to update the UI

### High-Level Structure

The frontend and backend are separate applications:

* Frontend: Standalone Next.js application with its own package.json and dependencies  
* Backend: Independent Django REST Framework application with separate Python requirements  
* Communication: RESTful API calls over HTTP

### Function Signatures

#### PostSerializer:

* def validate\_username(self, value: str) \-\> str

Ensures that if a username is empty or blank, it is replaced with "Anonymous".

* def create(self, validated\_data: dict) \-\> Post

Creates a new Post instance. If no valid username is provided, defaults it to "Anonymous".

#### PostViewSet

* def create(self, request: Request, \*args, \*\*kwargs) \-\> Response

Handles creation of new posts and validates input data using the serializer and returns either the created post (201 Created) or validation errors (400 Bad Request).

* @action(detail=True, methods=\["patch"\])

def like(self, request: Request, pk: Optional\[int\] \= None) \-\> Response  
Custom action to increment the likes counter of a specific post, returns the updated post data.

* @action(detail=True, methods=\["patch"\])

def dislike(self, request: Request, pk: Optional\[int\] \= None) \-\> Response  
Custom action to increment the dislikes counter of a specific post, returns the updated post data.

### Image Storage

At this stage of development we are using Django's built-in file handling with ImageField. Images stored in media/post\_images/ directory.

#### Image Upload Flow:

1. User selects image file in create post form  
2. File stored in component state as File object  
3. On form submission, file added to FormData  
4. FormData sent as multipart/form-data to Django API  
5. Django processes upload and stores in media directory  
6. Image URL returned in API response  
7. Frontend displays image using returned URL path

## API Documentation

#### Base URL: http://localhost:8000/api/

### Endpoints:

1. GET /api/posts/ \- retrieve all posts

Request Body: None  
Response: Array of post objects

2. POST /api/posts/ \- create new post

Request Body: FormData with post fields  
Response: Created post object

3. GET /api/posts/{id}/ \- retrieve specific post

Request Body: None  
Response: Post object

4. PATCH /api/posts/{id}/like/ \- like a post

Request Body: None  
Response: Updated post object

5. PATCH /api/posts/{id}/dislike/ \- dislike a post

Request Body: None  
Response: Updated post object

#### Request/Response Example: POST /api/posts/

Request:  
const formData \= new FormData();  
formData.append('username', 'John Doe');  
formData.append('title', 'My First Post');  
formData.append('content', 'This is my post content');  
formData.append('image', imageFile); // Optional

Response:  
{  
  "id": 1,  
  "username": "John Doe",  
  "title": "My First Post",  
  "content": "This is my post content",  
  "likes": 0,  
  "dislikes": 0,  
  "image": "/media/post\_images/image.jpg"  
}

## Pipeline Documentation

The project uses GitLab CI/CD with a .gitlab-ci.yml configuration file. The pipeline is structured into four stages that run in sequence:

1. Lint – ensures code quality and style consistency.  
2. Format – validates code formatting rules.  
3. Test – runs automated backend tests and health checks.  
4. SAST – performs security analysis.

### Pipeline Jobs

#### 1\. Code Linting Stage

* pylint: Python code quality analysis using Pylint

Enforces Python coding standards and identifies potential issues, analyzes all Python files (\*\*/\*.py).

* eslint: JavaScript/TypeScript code linting

Enforces JavaScript/TypeScript coding standards in /frontend directory.

#### 2\. Code Formatting Stage

* black-check: Python code formatting validation

Ensures consistent Python code formatting using Black in backend/main directory.

* prettier-check: Frontend code formatting validation

Ensures consistent JavaScript/TypeScript formatting using Prettier for all frontend files.

#### 3\. Testing Stage

* unit-tests: Django backend unit tests

Process:

1) Install Python dependencies  
2) Run database migrations  
3) Execute Django test suite

Validates backend functionality and business logic.

* hello\_world: Simple pipeline validation

Basic pipeline health check.

#### 4\. Security analysis (SAST)

* sast: Static Application Security Testing

Automated security vulnerability scanning using GitLab's built-in Security/SAST.gitlab-ci.yml. 

### What the pipeline does:

1. #### Quality Assurance

   * Runs Pylint on all Python code to check for code quality issues  
   * Validates ESLint rules on frontend TypeScript/JavaScript code  
   * Ensures code formatting consistency using Black (Python) and Prettier (frontend)

2. #### Automated Testing

   * Executes Django unit test suite with proper database setup  
   * Validates that database migrations work correctly  
   * Runs basic pipeline health checks

3. #### Security Scanning

   * Performs static analysis to identify potential security vulnerabilities  
   * Uses GitLab's integrated SAST templates for comprehensive security checking

4. #### Development Workflow Integration

   * Provides fast feedback on code quality issues  
   * Prevents merging of improperly formatted or failing code  
   * Maintains consistent code standards across the team

## AI Usage

#### AI tools used: Claude (Anthropic) and ChatGPT for fixing problems with code and structuring documentation.

#### AI-Assisted Areas:

* Code documentation  
* Test case structure and assertions  
* Minor code parts improvement