# seed the database with sample courses.
# Run this after setting up the database to populate it with test data.

from app import create_app, db
from app.models import Course

def seed_courses():
    app = create_app()

    with app.app_context():
        # Check if courses already exist
        if Course.query.count() > 0:
            print("Database already contains courses. Skipping seed.")
            return

        # Sample UIUC CS courses
        courses = [
            Course(code='CS124', name='Introduction to Computer Science I', semester='Fall 2025'),
            Course(code='CS128', name='Introduction to Computer Science II', semester='Fall 2025'),
            Course(code='CS173', name='Discrete Structures', semester='Fall 2025'),
            Course(code='CS222', name='Software Design Lab', semester='Fall 2025'),
            Course(code='CS225', name='Data Structures', semester='Fall 2025'),
            Course(code='CS233', name='Computer Architecture', semester='Fall 2025'),
            Course(code='CS341', name='System Programming', semester='Fall 2025'),
            Course(code='CS357', name='Numerical Methods I', semester='Fall 2025'),
            Course(code='CS374', name='Algorithms & Models of Computation', semester='Fall 2025'),
            Course(code='CS411', name='Database Systems', semester='Fall 2025'),
            Course(code='CS421', name='Programming Languages and Compilers', semester='Fall 2025'),
            Course(code='CS426', name='Computer Security I', semester='Fall 2025'),
            Course(code='CS440', name='Artificial Intelligence', semester='Fall 2025'),
            Course(code='CS445', name='Computational Photography', semester='Fall 2025'),
            Course(code='CS473', name='Algorithms', semester='Fall 2025'),
        ]

        for course in courses:
            db.session.add(course)

        db.session.commit()
        print(f"[SUCCESS] Successfully added {len(courses)} courses to the database!")

        # Display added courses
        print("\nAdded courses:")
        for course in courses:
            print(f"  - {course.code}: {course.name}")


if __name__ == '__main__':
    seed_courses()
