from sqlalchemy.orm import Session
from server.database import SessionLocal, engine, Base
from server.models import User
from server.auth import get_password_hash

def seed_db():
    Base.metadata.drop_all(bind=engine) # Start fresh for the refactor
    Base.metadata.create_all(bind=engine)
    
    db: Session = SessionLocal()
    
    # 1. Create Admin
    admin = db.query(User).filter(User.username == "admin").first()
    if not admin:
        admin = User(
            username="admin",
            hashed_password=get_password_hash("admin123"),
            role="admin",
            full_name="System Admin"
        )
        db.add(admin)
    
    # 2. Create Citizen
    citizen = db.query(User).filter(User.username == "citizen").first()
    if not citizen:
        citizen = User(
            username="citizen",
            hashed_password=get_password_hash("citizen123"),
            role="citizen",
            full_name="John Citizen"
        )
        db.add(citizen)
    
    db.commit()
    print("Database seeded with test users!")
    db.close()

if __name__ == "__main__":
    seed_db()
