# Django REST API

## Setup

1. Copy `.env.example` to `.env` and enter the PostgreSQL connection values.
2. Install dependencies: `pip install -r requirements.txt`
3. Apply migrations: `python manage.py migrate`
4. Start the server: `python manage.py runserver`

The paper API is available at `http://localhost:8000/api/papers/`.

Swagger UI is available at `http://localhost:8000/api/docs/`, and the
OpenAPI schema at `http://localhost:8000/api/schema/`.

- `GET /api/papers/` — list papers
- `POST /api/papers/` — create a paper
- `GET /api/papers/<uuid>/` — retrieve a paper
- `PUT/PATCH /api/papers/<uuid>/` — update a paper
- `DELETE /api/papers/<uuid>/` — delete a paper

The book API is available at `http://localhost:8000/api/books/`.

- `GET /api/books/` — list books
- `POST /api/books/` — create a book
- `GET /api/books/<uuid>/` — retrieve a book
- `PUT/PATCH /api/books/<uuid>/` — update a book
- `DELETE /api/books/<uuid>/` — delete a book

Papers belong to a book through the paper `book` foreign key.
