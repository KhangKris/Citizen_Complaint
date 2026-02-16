# Migration Strategy: Alembic

For production-ready deployments (PostgreSQL), we use **Alembic** to handle schema versions.

## Setup Instructions

1. **Initialize Alembic**:
   ```bash
   cd server
   alembic init migrations
   ```

2. **Configure `alembic.ini`**:
   Set `sqlalchemy.url` to your PostgreSQL connection string.

3. **Configure `env.py`**:
   Ensure `target_metadata = Base.metadata` is set by importing your models.

4. **Generate Initial Migration**:
   ```bash
   alembic revision --autogenerate -m "Initial v2.0 schema"
   ```

5. **Upgrade Database**:
   ```bash
   alembic upgrade head
   ```

## Local Development (SQLite)
For rapid local testing, the `main.py` entry point still includes `Base.metadata.create_all(bind=engine)`, which is sufficient for SQLite's single-file nature when no complex migrations are yet required.
