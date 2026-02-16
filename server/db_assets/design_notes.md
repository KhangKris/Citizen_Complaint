# Database Design Notes - Smart City v2.0

## Entity Relationship Description (ERD)

1. **Users**: Central actor table. One user can own many **Reports** and many **Notifications**.
2. **Departments**: Organizational units. Each **Report** can be assigned to exactly one department (Nullable if pending).
3. **Reports**: Core business entity. 
   - Belongs to a **User** (Creator).
   - Belongs to a **Department** (Assignee).
   - Has many **ReportStatusLogs** (Audit trail).
   - Has a self-referential relationship (`duplicate_of`) to track semantic duplicates within the same table.
4. **ReportStatusLogs**: Audit history. Tracks `old_status`, `new_status`, the timestamp, and the **User** (Admin) who made the change.
5. **Notifications**: Push/Pull alert table linked to **Users** and optionally specific **Reports**.

## Index Optimization Explanation

1. **`users(username)`**: UNIQUE CLUSTERED/INDEX. Crucial for O(1) login lookups.
2. **`reports(status)`**: Frequent filtering in Admin IOC dashboard (e.g., "Show all pending").
3. **`reports(priority)`**: Used for sorting and high-priority filtering.
4. **`reports(created_at)`**: Default sorting for "Recent Reports" view.
5. **`reports(user_id)`**: Optimizes "My Reports" query for citizens.
6. **`report_status_logs(report_id)`**: Speeds up fetching history for the Report Detail screen.
7. **`notifications(user_id)`**: Essential for loading a user's notification bell/feed.

## 3NF Compliance
- **1NF**: Atomic values, unique primary keys.
- **2NF**: No partial dependencies (all non-key attributes depend on the whole PK).
- **3NF**: No transitive dependencies. Department info is moved to a separate table; status changes are moved to a separate log instead of being comma-separated strings inside `reports`.
