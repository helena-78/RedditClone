![Coverage report](https://gitlab.cs.ut.ee/devops/teams/django-startup/successful-project/badges/main/coverage.svg?job=unit-tests&min_good=90&min_acceptable=50)
# Project Description

A full-stack social media platform built with Next.js and Django REST Framework, allowing users to create posts with text and images, and interact through likes and dislikes.

## Features

- Create posts with text content and optional images
- Anonymous posting with automatic username assignment
- Like and dislike system for posts
- Real-time updates without page refresh
- Responsive, modern UI design
- Comprehensive error handling

## Architecture

Decoupled full-stack application:
- **Frontend**: Next.js (React) on port 3000
- **Backend**: Django REST Framework on port 8000  
- **Database**: SQLite (development)

## Tech Stack

### Frontend
- Next.js 15.5.3 with React 19.1.0
- TypeScript/JavaScript
- Axios for API communication
- ESLint 9.35.0 & Prettier 3.6.2

### Backend
- Django 5.2.6 with Django REST Framework 3.16.1
- Python 3.12
- SQLite database
- Pillow for image processing

## Quick Start

### Prerequisites
- Node.js v18+
- Python v3.12+

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repository-url>
   cd successful-project
   ```

2. **Backend setup**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   pip install -r requirements.txt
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

### Creating Posts
1. Click "Create New Post" button
2. Fill in title (username optional)
3. Add content and/or attach an image
4. Submit to create the post

### Interacting with Posts
- Click thumbs up to like a post
- Click thumbs down to dislike a post
- View all posts on the main page

## Testing

```bash
# Backend tests
cd backend
python manage.py test

# Frontend linting
cd frontend
npm run lint
```
### Test Coverage
- Anonymous username handling
- Post creation validation
- Like/dislike functionality
- API endpoint responses

## Project Structure

```
successful-project/
├── backend/               # Django REST API
│   ├── main/             # Main app with models, views, etc.
│   └── manage.py
├── frontend/             # Next.js application
│   ├── app/             # Pages and layouts
│   ├── components/      # Reusable components
│   └── services/        # API service layer
└── docs/                # Documentation
```

## Documentation

For detailed information, see Technical Design Document (TECHNICAL_DESIGN.md) for architecture, component interactions, and system design.

## Development Commands and Hot-Reloadable Development

### Backend
```bash
python manage.py runserver    # Start dev server with auto-reload on http://localhost:8000
python manage.py migrate      # Apply migrations
python manage.py test         # Run tests
```

### Frontend
```bash
npm run dev      # Start dev server with hot reload on http://localhost:3000
npm run build    # Build for production
npm run lint     # Run ESLint
```

# Authentication System
### Authentication work (registration, login, sessions)

The application uses JWT-based authentication provided by djangorestframework-simplejwt.
Users can register with a unique username and password. Upon login, they receive access and refresh tokens, which are required for authorized actions (e.g., creating posts, voting, changing passwords).
Unauthenticated users can still view public posts and create anonymous ones, but cannot perform user-specific actions.

### Password hashing algorithm

Django’s built-in PBKDF2 algorithm with SHA256 is used for password hashing.
It’s secure, slow by design (to resist brute-force attacks), and supported natively by Django, ensuring strong protection for stored passwords.

### User post ownership 

Each post is linked to its author via a ForeignKey to the User model.
For anonymous posts, the is_anonymous flag is set to True, and the displayed username is replaced with "Anonymous", while ownership is still maintained internally for permissions and management.

## Database
The application uses PostgreSQL as the primary database.
PostgreSQL is a powerful, reliable, and production-ready relational database that integrates seamlessly with Django ORM.

Database credentials (name, user, password, host, and port) are managed through environment variables in the DATABASES setting of settings.py.
This allows flexible configuration across environments (development, testing, production) without hardcoding sensitive information.

```bash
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

The backend includes two main models:
- Post – stores information about each post: title, content, image, timestamps, privacy status (public/private), and author.
- Vote – stores user votes (like/dislike) for each post.
Each vote references both a User and a Post, ensuring one unique vote per user per post.

## Private posts 

The get_queryset() method in the PostViewSet filters posts based on the current user.
Authenticated users can see their own private posts, while unauthenticated or other users only see posts marked as public.

When a user tries to view/modify a post, how do you check if they own it?
Ownership is verified by comparing the author field of the post with the request.user.
If they don’t match, the system returns a 403 Forbidden response — this ensures users can only modify or change the privacy of their own posts.