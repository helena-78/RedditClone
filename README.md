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