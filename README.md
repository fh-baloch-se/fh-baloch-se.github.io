# Supabase setup

1. Open the Supabase SQL Editor and run `01_setup.sql` once. Since your setup is already run, run `02_permissions.sql` to grant the Data API roles the table privileges the site needs.
2. In Authentication, create and confirm the admin user `itzberlin18@gmail.com`. The admin page signs in with that user's Supabase password.
3. Deploy the contents of this folder to your static hosting provider and open the site over HTTPS.

The browser uses the Supabase project URL and publishable key in `js/supabase.js`. The publishable key is designed for browser use; do not add a `service_role` or secret key to this project. Database and Storage access is controlled by the row-level security policies in the SQL file.
