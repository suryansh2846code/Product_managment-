# pyrefly: ignore [missing-import]
from sqlalchemy.orm import sessionmaker
# pyrefly: ignore [missing-import]
from sqlalchemy import create_engine


engine = create_engine(
    "postgresql://postgres:singh@localhost:5432/product_manager",
    echo=True
)
print(engine.url)
session = sessionmaker(autocommit=False,autoflush=False,bind=engine)