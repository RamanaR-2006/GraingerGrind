"""
Database migration script for new features.
Run this to update the database with new tables without losing existing data.
"""
from app import create_app, db
from app.models import User, Course, Message, UserPreference, StudyGroup, ScheduleProposal, ScheduleVote

def migrate_database():
    """Create new tables while preserving existing data."""
    app = create_app()
    
    with app.app_context():
        print("Starting database migration...")
        
        # Create all tables (will only create missing ones)
        db.create_all()
        
        print("✓ Database migration complete!")
        print("\nNew tables created:")
        print("  - user_preference")
        print("  - study_group")
        print("  - study_group_members")
        print("  - schedule_proposal")
        print("  - schedule_vote")
        print("\nExisting data preserved:")
        print(f"  - Users: {User.query.count()}")
        print(f"  - Courses: {Course.query.count()}")
        print(f"  - Messages: {Message.query.count()}")
        print("\nYou can now use the new features!")

if __name__ == '__main__':
    migrate_database()


