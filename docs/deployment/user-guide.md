# User guide

Open https://campus-event-management-system-e1vy.onrender.com. If the site has been idle, wait about a minute. All names and data in the pictures are invented.

## Everyone

### Create a student account
Purpose: get an account. Every new account starts as a student.
1. Click **Register**.
2. Enter your **First name**, **Last name**, **Student ID number** and **Email address**.
3. Enter a **Password** of at least 8 characters with a letter and a number, then repeat it in **Confirm password**.
4. Choose your **College**, **Program** and **Year level**, and type your **Section** letter.
5. Click **Create account**.

![Registration form](images/register.png)

Result: a message says the account was created. Staff register the same way, typing their ID number in **Student ID number**, then ask an admin to change their role.

### Log in for the first time
Purpose: open the pages for your role.
1. Click **Login**.
2. Under **Log in as**, choose your role.
3. Enter your email and password, then click **Log in**.

![Login page](images/login.png)

Result: students see events, organizers see **Manage Events**, instructors see their dashboard, admins see **Admin Dashboard**. To leave, click **Logout**.

### Change your profile picture
Purpose: show your picture beside your name in attendance lists.
1. Click your name at the top.
2. Under **Upload a profile picture**, choose a JPG, PNG or WEBP file of at most 2 MB.
3. Click **Save picture**.

![Profile page](images/profile.png)

Result: the picture appears on your profile.

## Student

### Register for an event
Purpose: reserve a place and get your QR code.
1. Click **Events** and open an event.
2. Click **Register for this Event**.
3. Check your name, year level and section.
4. Click **Confirm registration**.

![Event page](images/event-detail.png)
![Confirmation form](images/event-register.png)

Result: **My Registrations** opens with your QR code.

### Show your QR code and check attendance
Purpose: be recorded as present.
1. Click **My Registrations**.
2. Click **Download PNG** to save the code, or show it on your screen.
3. After the event, open this page again.

![QR code](images/my-registrations.png)
![Attendance recorded](images/attendance-status.png)

Result: the card says you were marked present, with the date and time.

## Organizer

### Create and post an event
Purpose: publish an event so students can register.
1. Click **Manage Events**, then **+ Create event**.
2. Fill in **Title**, **Description**, **Venue**, **Starts at**, **Ends at** and **Capacity**.
3. Under **Who can register?**, choose all students or specific colleges.
4. Click **Create event**.
5. Under **Quick actions**, click **Post (open)**.

![New event form](images/event-form.png)
![Quick actions](images/event-posted.png)

Result: the event status is open and students can see it.

### Start, complete or cancel an event
Purpose: keep the event status correct.
1. Click **Manage Events**, then **Edit** beside the event.
2. Under **Quick actions**, click **Start**, **Complete** or **Cancel**.

![Event list](images/manage-events.png)

Result: a message confirms the new status. **Delete** removes the event and its registrations for good.

### Record attendance
Purpose: mark students present.
1. Click **Manage Events**, then **Attendance** beside the event.
2. Click the box **Paste QR token or JSON**.
3. Scan the student's code with a handheld scanner, or paste its text and press Enter. The page does not use a phone camera.
4. Without a code, find the student in the list and click **Mark present** beside their name.

![Attendance page](images/attendance.png)

Result: a message names the student who was marked present.

### Download the attendance list
Purpose: keep a copy for reports.
1. Open the event's **Attendance** page.
2. Click **Download all (CSV)**.

Result: a CSV file downloads. It holds personal data, so store it privately. The picture above shows the button.

## Instructor

An admin has to set your role and your sections (for example `BSIT-A`) first.

### See your students
Purpose: check who is in your sections.
1. Click **My Classes**, then **My Students**.
2. Click **View profile** beside a student.

![My students](images/instructor-students.png)

Result: you see the student's details and registrations.

### Check and download attendance
Purpose: see which of your students attended.
1. Click **My Classes**.
2. Click **View attendance** beside an event.
3. Click **Download all sections (CSV)**.

![Instructor dashboard](images/instructor-dashboard.png)
![Section attendance](images/instructor-attendance.png)

Result: you see present and absent counts and receive a CSV file.

## Admin

### See the overview
Purpose: check totals for events, users and attendance.
1. Click **Admin**.

![Admin dashboard](images/admin-dashboard.png)

Result: the dashboard shows the totals and recent events.

### Change a user's role
Purpose: give staff their access.
1. Click **Admin**, then **Manage users**.
2. In the person's row, choose a role under **Set role**.
3. Click **Save**.

![Choosing a role](images/admin-users.png)
![Role saved](images/admin-role-saved.png)

Result: **Role updated** appears. You cannot change your own role. For an instructor, someone with database access also has to enter their sections.

## Troubleshooting

| Problem | What to do |
|---|---|
| The page takes a long time to open | The free host was asleep. Wait a minute and reload |
| "Invalid email or password for the selected role" | Check the role under **Log in as**, then your email and password |
| "Your form session expired" | Reload the page and send the form again |
| "Only student accounts can register for events" | Log in with a student account |
| "This event is already full" or "Registration is closed" | Ask the organizer |
| "You do not have permission" | Your role cannot open that page. Ask an admin |
| Forgot your password | There is no reset yet. Ask the system administrator |
| A banner or profile picture disappeared | Upload it again. The free host does not keep uploads |
