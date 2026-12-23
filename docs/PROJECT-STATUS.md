# CompApp: Where We Are

*Progress report, updated 23 December 2026. Written for anyone, no technical knowledge needed.*

---

## In one minute

CompApp is one website with **two services** under one account:

1. **Stranger Trips**: people book seats on group trips run by travel agencies, and meet
   other travellers who have a similar personality.
2. **Companion**: people create a verified profile and find someone nearby to spend time
   with.

**Where things stand**

| Part | How far along |
|---|---|
| Signing up and logging in | ✅ Finished |
| Stranger Trips | ✅ Mostly finished; a few extras left |
| Travel agency section | ✅ Finished |
| Admin (owner's control room) | ✅ Finished |
| Companion: creating a profile | ✅ Finished |
| Companion: browsing people nearby | ✅ Finished |
| Companion: subscribing, sending requests, accepting, one-to-one chat, blocking | ✅ Finished (December 2026) |
| Going live on the internet | ⏳ Ready to do, but some accounts and keys must be set up first |

---

## Who uses the website

There are three kinds of users. Each one sees their own pages after logging in.

| Who | What they do |
|---|---|
| **Traveller** (a normal member) | Looks for trips, books a seat, finds travel buddies, creates a Companion profile |
| **Travel agency** | Lists trips, sees who has booked, talks to their travellers |
| **Admin** (the business owner) | Sees everything, approves agencies, checks IDs and selfies, handles complaints |

---

## ✅ Work completed

### 1. Accounts and logging in

- One account works for both services. Log in once and you can move between them freely.
- People can sign up with **their mobile number** (they get a 6-digit code by text message)
  or with **email and a password**.
- "Forgot password" works.
- A confirmation link can be sent to a person's email address.
- If someone tries to open a private page without logging in, they are asked to log in
  first and then taken straight back to where they were going.
- Suspended people cannot log in.
- The admin account is created automatically the first time the website starts.

### 2. Stranger Trips (the travel service)

**Finding a trip**
- A list of upcoming trips that can be filtered by destination, starting city, month,
  budget and "vibe" (for example adventurous or relaxed).
- Each trip shows a **match score**: how well you would get along with the people already
  going. The best matches are shown first.
- Each trip page shows the plan for every day, the trip leader, how many seats are left,
  and a preview of the group (first name, age, city and personality only).

**Booking a seat**
- Travellers can book alone or as a group of 3 or more.
- They read and accept the trip rules, then pay a small **seat fee** online:
  ₹299 per person, or ₹249 each for groups of 3+.
- The full trip price is paid to the agency directly, not through the website.
- After paying, the traveller uploads a photo ID so the admin can confirm their age.
- Built-in rules: you must be old enough, you can only book once per trip, a trip can never
  be overbooked, and you cannot cancel after the trip has started.
- **Refunds of the seat fee** depend on how early you cancel: full refund 7 or more days
  before, half refund 3 to 6 days before, nothing in the last 2 days. If the agency cancels
  the trip, everyone gets a full refund.

**Safety**
- Once booked, a traveller sees a safety panel: one tap to call emergency services (112),
  call the trip leader, or send the trip details to a family member on WhatsApp.
- Travellers can report someone who behaves badly. The admin reviews every report.
- Every traveller has a **trust score**, which goes up for a verified, complete profile
  and finished trips, and down for cancellations and confirmed complaints.

**Travel buddies**
- Solo travellers can post their own travel plan ("Goa, 10 to 15 Dec, looking for 2
  people").
- Others can ask to join. Phone numbers and email addresses are only shared once the
  request is accepted.

**Group chat**
- Everyone booked on a trip, plus the agency, gets a group chat for that trip.

**Notifications**
- A bell icon shows updates such as new bookings, cancellations, approvals and buddy
  requests.

### 3. Travel agency section

- Agencies sign up on their own page. They **cannot list trips until the admin approves
  them**.
- Approved agencies can create, edit and cancel trips.
- They see everyone who booked (with phone number, email and emergency contact) and
  everyone who showed interest.
- They mark when a traveller has paid them for the trip.
- **Agencies pay to list trips**:
  - ₹1,500 for one trip
  - ₹12,500 for 10 trips within 30 days
  - ₹1,42,500 for 150 trips within 12 months

  All are one-time payments with no automatic renewal.

### 4. Admin section (the owner's control room)

- An overview with the main numbers.
- Separate pages for agencies, users, trips, bookings, payments, age checks, complaints and
  Companion selfie checks.
- The admin can:
  - approve, reject or suspend agencies
  - suspend or bring back users
  - make someone else an admin
  - cancel any trip
  - accept or reject photo IDs
  - accept or reject Companion selfies
  - decide on complaints
  - read any trip's group chat
- The admin gets an email whenever a new Companion profile is waiting to be checked.

### 5. Companion (the meet-up service)

**Creating a profile**: one simple question per screen, and progress is saved, so people
can stop and continue later:

> mobile number → birthday → height and body type → city → gender → who they are
> interested in → hobbies → drinking and smoking → photos → live selfie → preview

- **Location**: a "use my current location" button fills in the city automatically. The
  exact address is never stored, only an area of about 1 km.
- **Automatic photo checking**: every photo is checked by the computer before it is saved.
  It rejects nude images, people who may look under 18, photos with no clear face or too
  many people, and blurry or dark pictures. The person is told why a photo was rejected.
- **Live selfie check**: people take a selfie on the spot in a random pose. The admin
  compares it with their profile photos and approves or rejects it. The profile only goes
  live after approval.

**Browsing people**
- Verified members can see other verified profiles nearby and choose how far away to look.

**Subscription**
- To send requests, a member buys a plan: ₹499 for 2 months, ₹899 for 4 months or ₹1,199
  for 6 months. They pay online through Razorpay. If they buy again, the new months are added
  on top of any time still left. Plans don't renew by themselves.

**Requests: asking permission to chat**
- "Ask to chat" sends a request with an optional short hello (up to 200 characters).
- The other person gets a notification. They see who it is, the hello and the full profile,
  then choose **Accept** or **Not now**. **Nobody can send a message until they accept.**
- A "Not now" is quiet: there is no notification, and the sender just sees "Not this time".
  The sender can't ask the same person again.
- Senders can take back a request that hasn't been answered yet.

**One-to-one chat**
- Once a request is accepted, both people get a private chat. It shows new messages within
  a few seconds, a "new" dot in the chat list and a count on the Chats tab.

**Blocking**
- Either person can block the other, from a request or from the chat. A blocked person
  vanishes from Discover, requests and chats for both people, and can't ask again.

### 6. Look and feel

- Each section has its own style:
  - the home page is "Twilight": a deep night sky with sunset-coral and rose. Its opening
    screen is split in two, travel on one side and love on the other.
  - Stranger Trips feels like travelling: open sky blue, deep ocean and sunset orange
  - Companion feels loving: blush pink, rose and wine, with small floating hearts
- The website works on mobile phones and computers.
- Colours are chosen so that text is easy to read, and animations switch off for people who
  turn them off on their device.
- Pages for terms, privacy and the refund policy exist.

### 7. Behind the scenes

- The website is ready to be put online, either on one server or split across two
  services (Vercel for the pages people see, Render for the data and payments).
- Sample data (example trips, agencies and travellers) can be loaded for demos and testing.
- Two technical guides for developers are in this folder: `ARCHITECTURE.md` and
  `PLATFORM-ARCHITECTURE.md`.

---

## ⏳ Work still to do

### Companion extras

| Task | What it means |
|---|---|
| Reporting a person | People can block someone, but can't yet report them to the admin. |
| Instant chat | Like the trip chat, it checks for new messages every 4 seconds. |

### Stranger Trips extras

| Task | What it means |
|---|---|
| Paying the full trip price online | Today only the seat fee is paid online; the rest goes to the agency by hand. |
| GST invoices | Bills for the seat fees and agency plans. |
| Instant chat | The group chat checks for new messages every 4 seconds. It works, but is not instant. |
| Trip photos | Trips show a designed cover picture instead of real photos. |
| Requiring a confirmed email | People can confirm their email, but nothing stops them if they don't. |
| Notifications by email or phone | Today updates appear only inside the website. |

### Tidying up the system

These cannot be seen by users, but they make future work easier and safer:

- Store details like birthday, gender and city in **one place**. Today Trips and
  Companion each keep their own copy, in slightly different formats.
- Make photo checking, complaints and chat **shared by both services**, not built
  separately for each.
- Add **Messages** and **Settings** pages that cover the whole account.
- The photo checker cannot spot weapons, drugs, violence, hate symbols or AI-made photos.
  These would need a paid service or manual checks.

### Setup needed before going live

These are mostly accounts and settings to arrange, not programming work:

| Item | Why it's needed | Status |
|---|---|---|
| **Text message (SMS) service** (Fast2SMS, MSG91 or Twilio) | Sending the 6-digit login codes | ❌ Not set up. Phone login and Companion sign-up will not work without it. |
| **Razorpay payment keys** | Collecting real money | ⚠️ Partly done. The secret key is saved, but the key ID and the webhook key are missing. Payments will not work until they are added. |
| **Brevo email** (or Gmail) | Sending confirmation emails and admin alerts | ✅ Set up on this computer. It must also be added on the live server. |
| **Support email address** | Shown on the terms, privacy and refund pages | ❌ Still empty |
| **Admin password** for the live site | Creating the admin account online | ❌ Must be chosen and set |
| **Web hosting** (a paid plan, at least 1 GB memory) | Running the website | ❌ Not yet. Free plans "fall asleep" and become very slow. |
| **Database** (MongoDB Atlas) | Storing all the data | ✅ Connected |
| **Secure web address (https)** | Needed for logins, the camera and location | Comes with the hosting |

---

## Suggested next steps

1. **Finish the setup items** above (SMS, Razorpay, email, support address). Without them,
   real users cannot sign up by phone or pay.
2. **Test a real Companion payment** in a browser with the Razorpay test keys.
3. **Put the website online** and test it with a few real people.
4. **Add the Trips extras** (invoices, real trip photos, email notifications) as the
   business needs them.
