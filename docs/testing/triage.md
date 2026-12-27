# Triage exercise (draft for the group to review)

| Order | ID | Defect | Severity | Priority | Hours | Running total | Decision |
|---|---|---|---|---|---|---|---|
| 1 | H-01 | Change URL id to open another request | Critical | P1 | 2 | 2 | Fix |
| 2 | H-04 | Passwords written to log | Critical | P1 | 1 | 3 | Fix |
| 3 | H-05 | No CSRF token | Critical | P1 | 2 | 5 | Fix |
| 4 | H-11 | Stack trace and DB user shown | Critical | P1 | 1 | 6 | Fix |
| 5 | H-10 | Focus outlines removed | Major | P1 | 0.5 | 6.5 | Fix |
| 6 | H-07 | F5 files a duplicate | Major | P2 | 1.5 | 8 | Fix |
| 7 | H-12 | Logout is a GET link | Minor | P2 | 1 | 9 | Fix |
| 8 | H-06 | Status shown by colour only | Major | P2 | 1.5 | 10.5 | Fix |
| 9 | H-14 | Times 8 hours behind | Major | P2 | 2 | 12.5 | Fix |
| 10 | H-13 | Long text breaks phone layout | Minor | P2 | 1 | 13.5 | Fix |
| 11 | H-02 | "Registar" typo on login | Trivial | P2 | 0.25 | 13.75 | Fix |
| 12 | H-08 | ñ garbled in Excel export | Minor | P3 | 2 | 15.75 | Fix |
| — | — | **16-hour line** | | | | | |
| 13 | H-03 | Monthly report 500 on empty month | Major | P3 | 3 | 18.75 | Defer |
| 14 | H-09 | Queue takes 9 s (NFR 2 s) | Major | P3 | 4 | 22.75 | Defer |
| 15 | H-15 | Bulk import over 1,000 rows | Minor | P4 | 5 | 27.75 | Defer |

Fixed: 15.75 h. Deferred: 12 h.

## Deferrals (Known issues)
- H-03: Only the office head uses it at month end, so a manual count can cover an empty month until it is fixed.
- H-09: The queue still works, only slowly, and the 4 hours would displace several data and usability fixes; note that NFR-01 is not met.
- H-15: The import is planned for next semester and is not shown at the showcase.
