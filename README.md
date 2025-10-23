![Coverage report](https://gitlab.cs.ut.ee/devops/teams/django-startup/successful-project/badges/main/coverage.svg?job=unit-tests&min_good=90&min_acceptable=50)

# Project Description

A full-stack social media platform built with Next.js and Django REST Framework, allowing users to create posts with
text and images, and interact through likes and dislikes. Features user authentication, private posts, and automated
CI/CD deployment.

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

- **Frontend**: Next.js (React) managed by PM2 process manager
- **Backend**: Django REST Framework served by Gunicorn WSGI server
- **Database**: PostgreSQL 16
- **Web Server**: Nginx reverse proxy with SSL/TLS
- **Deployment**: Automated CI/CD pipeline via GitLab

## Tech Stack

### Frontend

- Node.js 18.19 with Next.js
- TypeScript/JavaScript
- Axios for API communication
- ESLint 9.13.0 & Prettier 3.3.3

### Backend

- Django 5.1 with Django REST Framework 3.15.2
- Python 3.12
- PostgreSQL database
- Pillow for image processing
- djangorestframework-simplejwt 5.3.1 for JWT authentication
- Gunicorn WSGI server

### DevOps

- GitLab CI/CD with 5-stage pipeline
- Nginx web server
- PM2 process manager
- Let's Encrypt SSL certificates
- Automated secret detection

## Live Application

**Production URL**: https://django-startup-okk.cloud.ut.ee/

The application is deployed on Ubuntu 24.04 VM with:

- HTTPS enforced (automatic HTTP to HTTPS redirect)
- TLS 1.2/1.3 encryption
- Nginx reverse proxy
- Automated deployments on push to `main` branch

## Quick Start (Local Development)

### Prerequisites

- Node.js v18+
- Python v3.12+
- PostgreSQL (for production-like setup)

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
4. **Build**: Backend migrations and frontend compilation
5. **Deploy**: Automated deployment to production (main branch only)

Additional security:

- Secret detection scan on all commits
- Prevents credential leaks

## Project Structure

```
successful-project/
├── backend/               # Django REST API
│   ├── main/             # Main app with models, views, serializers
│   ├── config/           # Django settings and configuration
│   ├── media/            # Uploaded images
│   └── manage.py
├── frontend/             # Next.js application
│   ├── app/             # Pages and layouts
│   ├── components/      # Reusable components
│   ├── utils/           # Reusable functions
│   └── services/        # API service layer
├── docs/                # Documentation
├── .gitlab-ci.yml       # CI/CD pipeline configuration
└── requirements.txt     # Python dependencies
```

## Documentation

For detailed information:

- **Technical Design Document** (`TECHNICAL_DESIGN.md`) - Architecture, component interactions, API documentation,
  deployment details
- **CI/CD Pipeline** - See `.gitlab-ci.yml` for complete pipeline configuration
- **Deployment** - Production deployment on Ubuntu VM with Nginx, Gunicorn, and PM2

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

### Production Deployment

Deployment is automated via GitLab CI/CD:

- Push to `main` branch triggers the pipeline
- All tests must pass
- Application automatically deployed to production VM
- Services (Gunicorn, PM2) automatically restarted

## Security Features

- **HTTPS enforced** with Let's Encrypt certificates
- **JWT authentication** for secure API access
- **Password hashing** with PBKDF2-SHA256
- **XSS prevention** through input validation and output sanitization
- **Secret detection** in CI/CD pipeline
- **Nginx reverse proxy** as security layer
- **Application ports not publicly exposed** (3000, 8000 only accessible via Nginx)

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
POSTGRES_HOST=localhost  # or your database host
POSTGRES_PORT=5432

SECRET_KEY=your_django_secret_key
DEBUG=False  # Set to False in production
ALLOWED_HOSTS=django-startup-okk.cloud.ut.ee,localhost
```