-- Baseline migration (M0). Real tables arrive with M3 (users, events, backgrounds, ...).
-- Flyway owns the schema; Hibernate only validates (ddl-auto=validate).
SELECT 1;
