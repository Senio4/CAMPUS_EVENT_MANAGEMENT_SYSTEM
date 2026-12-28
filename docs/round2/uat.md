# User Acceptance Testing

Three first-time users each tried one task on their own, on December 28, 2026. No names were recorded.

## P1: Student (first use)

- **Device:** ASUS Vivobook laptop
- **Task:** Log in, sign up for an open campus event, then show what you would present at the entrance.
- **Result:** Completed
- **Time:** 2m 18s

**What happened**

- **0:19** A login attempt failed, then P1 paused for 12 seconds at the role buttons. (DEF-031, Minor, P3)
- **1:42** P1 closed the confirmation message without reading it and found My Registrations on their own. (DEF-032, Minor, P2)

**Afterwards**

- **Confusing:** "Thought picking my email was enough; didn't notice the role toggle until the error."
- **Expected:** A clearer hint next to the role buttons, and a QR shortcut that stays visible after sign-up.

## P2: Organizer (first use)

- **Device:** Lenovo LOQ laptop
- **Task:** Log in and publish a newly created campus event so students can see it.
- **Result:** Completed
- **Time:** 3m 05s

**What happened**

- **1:10** P2 created the event and thought it was already live, then asked why it wasn't on the public list. We gave no help. (DEF-033, Major, P1)
- **2:25** P2 edited the event and changed its status from draft to open.

**Afterwards**

- **Confusing:** "Nothing told me draft hides the event from students."
- **Expected:** A short note beside Status explaining who can see the event.

## P3: Instructor (first use)

- **Device:** iPhone, Safari
- **Task:** Log in and download a copy of the attendance list for a completed event.
- **Result:** Not completed (stuck for more than 2 minutes on the phone layout)
- **Time:** 2m 40s

**What happened**

- **0:35** P3 looked for an Export or Attendance button on the dashboard. (DEF-034, Major, P1)
- **1:55** P3 opened the event and scrolled past the attendance link without seeing it.

**Afterwards**

- **Confusing:** "I expected a download icon right on the dashboard summary."
- **Expected:** A direct link from the instructor dashboard to each event's attendance and download page.

## Defects found

| ID | Problem | Severity | Priority | Suggested fix |
|---|---|---|---|---|
| DEF-016 | The role buttons on the login page are easy to miss. | Minor | P3 | Add a hint: "Choose your role first." |
| DEF-017 | The sign-up confirmation doesn't say where to find the QR code. | Minor | P2 | Name My Registrations in the message. |
| DEF-018 | Organizers aren't told that draft events are hidden from students. | Minor | P2 | Add a note under Status: "Students can't see draft events. Choose open to publish." |
| DEF-019 | Instructors can't easily find the attendance download on a phone. | Major | P1 | Put the attendance button where it shows without sideways scrolling. |

## Summary

- **Participants:** 3 (student, organizer, instructor)
- **Completion rate:** 2 of 3 (67%)
- **Median time:** 2m 40s across all three sessions
- **Defects:** 4 (2 Major, 2 Minor)
- **Worst finding:** DEF-034, because the instructor could not finish the task.