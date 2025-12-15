#!/usr/bin/env python3
"""
Generate a sample CSV file for bulk report uploads.

Prompts for the number of records to create and writes a CSV
with columns:
  ngo_id, month, people_helped, events_conducted, funds_utilized
"""

import csv
import random
from datetime import datetime, timedelta
from pathlib import Path


def month_strings(num_months: int = 12):
    """Return a list of YYYY-MM strings for the past num_months (including current)."""
    base = datetime.now().replace(day=1)
    months = []
    for i in range(num_months):
        dt = base - timedelta(days=30 * i)
        months.append(dt.strftime("%Y-%m"))
    return months


def generate_records(n: int):
    """Generate n sample records."""
    months = month_strings()
    records = []
    for i in range(1, n + 1):
        ngo_id = f"NGO{str(i).zfill(4)}"
        month = random.choice(months)
        people_helped = random.randint(50, 5000)
        events_conducted = random.randint(1, 40)
        # Funds in INR; keep two decimals
        funds_utilized = round(random.uniform(10_000, 500_000), 2)

        records.append(
            {
                "ngo_id": ngo_id,
                "month": month,
                "people_helped": people_helped,
                "events_conducted": events_conducted,
                "funds_utilized": funds_utilized,
            }
        )
    return records


def write_csv(records, filepath: Path):
    """Write records to CSV at filepath."""
    filepath.parent.mkdir(parents=True, exist_ok=True)
    with filepath.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(
            f,
            fieldnames=[
                "ngo_id",
                "month",
                "people_helped",
                "events_conducted",
                "funds_utilized",
            ],
        )
        writer.writeheader()
        writer.writerows(records)


def main():
    try:
        n_str = input("Enter number of records to generate: ").strip()
        n = int(n_str)
        if n <= 0:
            raise ValueError("Number must be greater than 0")
    except Exception as exc:
        print(f"Invalid input: {exc}")
        return

    records = generate_records(n)
    output_path = Path("sample_reports_bulk_upload.csv")
    write_csv(records, output_path)
    print(f"Generated {n} records at {output_path.resolve()}")


if __name__ == "__main__":
    main()

