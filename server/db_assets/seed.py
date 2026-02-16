import sys
import os
# Add the parent directory to sys.path to allow imports from it
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from server.database import SessionLocal, engine
from server.models import Base, User, Department, Report, ReportStatusLog
from server.auth import get_password_hash
from datetime import datetime

def seed_data():
    # Create tables
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # 1. Seed Departments
        infra_existing = db.query(Department).filter(Department.name == "Infrastructure").first()
        if not infra_existing:
            infra = Department(name="Infrastructure", description="Roads, bridges, and public buildings")
            db.add(infra)
            db.commit()
            db.refresh(infra)
        else:
            infra = infra_existing

        lighting_existing = db.query(Department).filter(Department.name == "Public Lighting").first()
        if not lighting_existing:
            lighting = Department(name="Public Lighting", description="Street lights and municipal electrical systems")
            db.add(lighting)
            db.commit()
            db.refresh(lighting)
        else:
            lighting = lighting_existing

        env_existing = db.query(Department).filter(Department.name == "Environmental Protection").first()
        if not env_existing:
            env = Department(name="Environmental Protection", description="Waste management and air quality")
            db.add(env)
            db.commit()
            db.refresh(env)
        else:
            env = env_existing

        # 2. Seed Users
        admin_existing = db.query(User).filter(User.username == "admin_v2").first()
        if not admin_existing:
            admin = User(
                username="admin_v2",
                hashed_password=get_password_hash("admin_pass"),
                full_name="System Admin",
                email="admin@smartcity.gov",
                role="admin",
                is_active=True
            )
            db.add(admin)
            db.commit()
            db.refresh(admin)
        else:
            admin = admin_existing

        citizen_existing = db.query(User).filter(User.username == "citizen_v2").first()
        if not citizen_existing:
            citizen = User(
                username="citizen_v2",
                hashed_password=get_password_hash("citizen_pass"),
                full_name="John Doe",
                email="john.doe@example.com",
                role="citizen",
                is_active=True
            )
            db.add(citizen)
            db.commit()
            db.refresh(citizen)
        else:
            citizen = citizen_existing

        # 3. Seed Reports
        reports = [
            Report(
                title="Broken Streetlight",
                description="The streetlight at the corner of 5th and Main is flickering.",
                user_id=citizen.id,
                user_selected_category="Lighting",
                ai_category="Lighting",
                ai_confidence=0.98,
                priority="low",
                status="pending",
                latitude=10.762622,
                longitude=106.660172,
                semantic_location="District 1, HCMC",
                department_id=lighting.id
            ),
            Report(
                title="Pothole Damage",
                description="Large pothole near the bus stop. Dangerous for motorcyclists.",
                user_id=citizen.id,
                user_selected_category="Infrastructure",
                ai_category="Infrastructure",
                ai_confidence=0.95,
                priority="medium",
                status="in_progress",
                latitude=10.7731,
                longitude=106.7048,
                semantic_location="District 3, HCMC",
                department_id=infra.id
            ),
            Report(
                title="Illegal Waste Dumping",
                description="Someone dumped several bags of construction waste in the park.",
                user_id=citizen.id,
                user_selected_category="Environment",
                ai_category="Environment",
                ai_confidence=0.92,
                priority="medium",
                status="resolved",
                latitude=10.8231,
                longitude=106.6297,
                semantic_location="Go Vap, HCMC",
                department_id=env.id
            )
        ]
        db.add_all(reports)
        db.commit()

        # 4. Seed Status Log for the resolved report
        resolved_report = reports[2]
        log = ReportStatusLog(
            report_id=resolved_report.id,
            old_status="in_progress",
            new_status="resolved",
            changed_by=admin.id,
            note="Waste cleared by local clean-up crew."
        )
        db.add(log)
        db.commit()

        print("Database seeded successfully with v2.0 schema.")

    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()
