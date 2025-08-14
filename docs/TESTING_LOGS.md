## Test Cases and Results

- ID: AUTH-001
  - Scenario: Sign up with email/password
  - Steps: Open app → Enter email/pass → Continue
  - Expected: Account created; app view visible
  - Result: Pending

- ID: AUTH-002
  - Scenario: Sign in with existing user
  - Steps: Open app → Enter valid creds → Continue
  - Expected: App view visible; items load
  - Result: Pending

- ID: CRUD-001
  - Scenario: Create item
  - Steps: Enter title/note → Add
  - Expected: Item appears with timestamp
  - Result: Pending

- ID: CRUD-002
  - Scenario: Edit item
  - Steps: Click Edit → Update fields → Save
  - Expected: Item updates
  - Result: Pending

- ID: CRUD-003
  - Scenario: Delete item
  - Steps: Click Delete
  - Expected: Item removed
  - Result: Pending

- ID: API-001
  - Scenario: Fetch cat fact
  - Steps: Click Get Cat Fact
  - Expected: A fact string shown; handles errors
  - Result: Pending

- ID: PWA-001
  - Scenario: Install and offline cache
  - Steps: Load app → Install → Toggle offline → Reload
  - Expected: Shell loads; items visible if cached
  - Result: Pending