import sqlite3

from pathlib import Path
from contextlib import contextmanager


# Project directories
BASE_DIR = Path(__file__).resolve().parent.parent

DATA_DIR = BASE_DIR / "data"

DB_PATH = DATA_DIR / "edupilot.db"


@contextmanager
def get_connection():

    DATA_DIR.mkdir(parents=True, exist_ok=True)

    connection = sqlite3.connect(DB_PATH)

    connection.row_factory = sqlite3.Row

    connection.execute("PRAGMA foreign_keys = ON")

    try:
        yield connection
    finally:
        connection.close()


def initialize_database():

    with get_connection() as connection:

        connection.executescript("""

            CREATE TABLE IF NOT EXISTS students (

                student_id INTEGER PRIMARY KEY AUTOINCREMENT,

                name TEXT NOT NULL,

                preferred_format TEXT NOT NULL
                    CHECK (
                        preferred_format IN (
                            'Video',
                            'Reading',
                            'Practical'
                        )
                    ),

                created_at TEXT DEFAULT CURRENT_TIMESTAMP,

                updated_at TEXT DEFAULT CURRENT_TIMESTAMP

            );


            CREATE TABLE IF NOT EXISTS learning_resources (

                resource_id INTEGER PRIMARY KEY,

                title TEXT NOT NULL,

                topic TEXT NOT NULL,

                format TEXT NOT NULL,

                difficulty TEXT NOT NULL,

                description TEXT,

                duration INTEGER DEFAULT 0,

                created_at TEXT DEFAULT CURRENT_TIMESTAMP

            );


            CREATE TABLE IF NOT EXISTS assessments (

                assessment_id INTEGER PRIMARY KEY AUTOINCREMENT,

                student_id INTEGER NOT NULL,

                topic TEXT NOT NULL,

                score REAL NOT NULL
                    CHECK (score >= 0 AND score <= 100),

                correct_answers INTEGER,

                total_questions INTEGER,

                completed_at TEXT DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (student_id)
                    REFERENCES students(student_id)
                    ON DELETE CASCADE

            );


            CREATE TABLE IF NOT EXISTS learning_progress (

                progress_id INTEGER PRIMARY KEY AUTOINCREMENT,

                student_id INTEGER NOT NULL,

                resource_id INTEGER NOT NULL,

                status TEXT NOT NULL
                    CHECK (
                        status IN (
                            'not_started',
                            'in_progress',
                            'completed'
                        )
                    ),

                completion_percentage INTEGER DEFAULT 0
                    CHECK (
                        completion_percentage >= 0
                        AND completion_percentage <= 100
                    ),

                updated_at TEXT DEFAULT CURRENT_TIMESTAMP,

                UNIQUE (student_id, resource_id),

                FOREIGN KEY (student_id)
                    REFERENCES students(student_id)
                    ON DELETE CASCADE,

                FOREIGN KEY (resource_id)
                    REFERENCES learning_resources(resource_id)
                    ON DELETE CASCADE

            );

        """)

        connection.commit()


def seed_learning_resources(resources):

    with get_connection() as connection:

        for resource in resources:

            connection.execute("""

                INSERT INTO learning_resources (

                    resource_id,
                    title,
                    topic,
                    format,
                    difficulty,
                    description,
                    duration

                )

                VALUES (?, ?, ?, ?, ?, ?, ?)

                ON CONFLICT(resource_id) DO UPDATE SET

                    title = excluded.title,
                    topic = excluded.topic,
                    format = excluded.format,
                    difficulty = excluded.difficulty,
                    description = excluded.description,
                    duration = excluded.duration

            """, (

                resource["id"],
                resource["title"],
                resource["topic"],
                resource["format"],
                resource["difficulty"],
                resource["description"],
                resource["duration"]

            ))

        connection.commit()


def get_table_counts():

    with get_connection() as connection:

        tables = [
            "students",
            "learning_resources",
            "assessments",
            "learning_progress"
        ]

        counts = {}

        for table in tables:

            result = connection.execute(
                f"SELECT COUNT(*) FROM {table}"
            ).fetchone()

            counts[table] = result[0]

        return counts