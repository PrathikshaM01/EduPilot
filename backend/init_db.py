from database import (
    DB_PATH,
    initialize_database,
    seed_learning_resources,
    get_table_counts
)

from sample_data import LEARNING_RESOURCES


def main():

    print("\n===== EDUPILOT DATABASE SETUP =====")

    # Create database and tables
    initialize_database()

    print("\nDatabase tables created successfully.")

    # Insert the simulated learning resources
    seed_learning_resources(LEARNING_RESOURCES)

    print("Learning resources inserted successfully.")

    # Verify database records
    counts = get_table_counts()

    print("\nDATABASE RECORD COUNTS")
    print("----------------------")

    for table, count in counts.items():

        print(f"{table}: {count}")

    print("\nDatabase location:")
    print(DB_PATH)

    print("\nEduPilot database setup completed!")


if __name__ == "__main__":
    main()