from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from sqlalchemy.orm import Session

from app.config import settings


class Base(DeclarativeBase):
    pass


engine = None
SessionLocal = None

if settings.database_url:
    engine = create_engine(settings.database_url, pool_pre_ping=True)
    SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


def create_tables() -> None:
    if engine is not None:
        Base.metadata.create_all(bind=engine)


def get_db():
    if SessionLocal is None:
        yield None
        return

    db: Session = SessionLocal()
    try:
        yield db
    finally:
        db.close()
