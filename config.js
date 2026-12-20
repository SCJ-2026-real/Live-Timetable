/* =====================================================================
   LIVE TIMETABLE – CONFIGURATION
   This is the only file you need to edit to make the app yours.
   Everything below is placeholder sample data – replace it with your own.

   Tips
   • Times are 24-hour "HH:MM" (e.g. 13:30 for 1:30 PM).
   • Keep the commas and quotes exactly as in the examples.
   • If something is wrong, the app shows a list of what to fix.
   ===================================================================== */

window.TIMETABLE_CONFIG = {

  /* ---------- 1. Branding ---------- */
  app: {
    title: "Example University",                       // big line in the header
    subtitle: [                                        // up to a few small lines under it
      "Department of Computer Science",
      "Class Timetable · Semester 1"
    ],
    badge: "LT",                                       // 1–3 letters shown when there is no logo
    logo: "",                                          // optional image, e.g. "assets/logo.png"
    accent: "#2563eb",                                 // main colour of the app (any hex colour)
    use24h: false,                                     // true = show 14:30, false = show 2:30 PM
    footer: "Effective 01-01-2027 · Semester ends 30-04-2027\nClass incharge: Prof. Alex Morgan."
  },

  /* ---------- 2. Subjects ----------
     "KEY": { name, teacher, color, type }
     • KEY      short ID you use in the schedule below (letters/numbers, no spaces)
     • teacher  optional – leave "" to hide
     • type     optional – "Lecture" (default), "Practical", "Tutorial", or any label you like
  */
  subjects: {
    MATH:  { name: "Mathematics",              teacher: "Prof. Alex Morgan", color: "#f5b301" },
    PHY:   { name: "Physics",                  teacher: "Dr. Priya Nair",    color: "#d98c8c" },
    PROG:  { name: "Programming Fundamentals", teacher: "Ms. Jordan Lee",    color: "#4caf50" },
    ENG:   { name: "Technical English",        teacher: "Mr. Sam Rivera",    color: "#1fa0e0" },
    ETH:   { name: "Ethics & Society",         teacher: "Dr. Casey Kim",     color: "#e667a8" },
    MATHT: { name: "Mathematics Tutorial",     teacher: "Prof. Alex Morgan", color: "#f5b301", type: "Tutorial" },
    PROGL: { name: "Programming Lab",          teacher: "",                  color: "#16b8b0" },
    PHYL:  { name: "Physics Lab",              teacher: "",                  color: "#e03c3c" },
    WORK:  { name: "Workshop",                 teacher: "",                  color: "#8e6fc0" },
    SOFT:  { name: "Soft Skills",              teacher: "Ms. Taylor Brooks", color: "#c9a24a", type: "Session" }
  },

  /* ---------- 3. Rooms (optional) ----------
     Rooms are shown as "Room 101" by default.
     List a room here to give it a custom label instead.
  */
  rooms: {
    "Online": "Online",
    "LAB-1":  "Computer Lab 1",
    "LAB-2":  "Physics Lab",
    "WS-1":   "Workshop Hall"
  },

  /* ---------- 4. Batches (optional) ----------
     Use these when the class splits into groups for labs/tutorials.
     Each set has its own ID. The "from"/"to" roll-number ranges let students
     type their roll number once and get their batch picked automatically.
     Delete the whole batchSets block if your class never splits.
  */
  batchSets: {
    lab: {
      label: "Lab sessions",
      batches: [
        { name: "Batch 1", from: 1,  to: 20 },
        { name: "Batch 2", from: 21, to: 40 },
        { name: "Batch 3", from: 41, to: 60 }
      ]
    },
    tut: {
      label: "Tutorials & workshops",
      batches: [
        { name: "Batch A", from: 1,  to: 30 },
        { name: "Batch B", from: 31, to: 60 }
      ]
    }
  },

  /* ---------- 5. Weekly schedule ----------
     Days: mon, tue, wed, thu, fri, sat, sun  (leave a day out for "no classes")
     Each entry is ONE of:

       A normal class
         { time: "08:30-09:30", subject: "MATH", room: "101" }

       A break
         { time: "10:30-11:00", break: true }

       A batch split (everyone is in the same time slot, but in different rooms/subjects)
         { time: "11:00-13:00", split: "lab", sessions: [
             ["PROGL", "LAB-1"],     // first batch in the "lab" set
             ["PHYL",  "LAB-2"],     // second batch
             ["WORK",  "WS-1"]       // third batch
           ] }
         → one entry per batch, in the same order as the batch list above.
         → use null for a batch that has nothing in that slot.
  */
  schedule: {
    mon: [
      { time: "08:30-09:30", subject: "MATH", room: "101" },
      { time: "09:30-10:30", subject: "PHY",  room: "102" },
      { time: "10:30-11:00", break: true },
      { time: "11:00-13:00", split: "lab", sessions: [["PROGL", "LAB-1"], ["PHYL", "LAB-2"], ["WORK", "WS-1"]] }
    ],
    tue: [
      { time: "08:30-10:30", split: "lab", sessions: [["PHYL", "LAB-2"], ["WORK", "WS-1"], ["PROGL", "LAB-1"]] },
      { time: "10:30-11:30", subject: "PROG", room: "103" },
      { time: "11:30-12:30", break: true },
      { time: "12:30-13:30", subject: "ENG",  room: "101" },
      { time: "13:30-14:30", split: "tut", sessions: [["MATHT", "101"], ["MATHT", "102"]] }
    ],
    wed: [
      { time: "08:30-09:30", subject: "PHY",  room: "102" },
      { time: "09:30-10:30", subject: "MATH", room: "101" },
      { time: "10:30-11:00", break: true },
      { time: "11:00-12:00", subject: "PROG", room: "103" },
      { time: "12:00-13:00", subject: "ETH",  room: "104" }
    ],
    thu: [
      { time: "08:30-09:30", subject: "ENG",  room: "101" },
      { time: "09:30-10:30", subject: "MATH", room: "101" },
      { time: "10:30-11:00", break: true },
      { time: "11:00-13:00", split: "lab", sessions: [["WORK", "WS-1"], ["PROGL", "LAB-1"], null] },   // Batch 3 is free
      { time: "14:00-15:00", subject: "PHY",  room: "102" }
    ],
    fri: [
      { time: "08:30-09:30", subject: "PROG", room: "103" },
      { time: "09:30-10:30", subject: "ETH",  room: "104" },
      { time: "10:30-11:30", break: true },
      { time: "11:30-13:30", split: "tut", sessions: [["SOFT", "205"], ["SOFT", "206"]] }
    ],
    sat: [
      { time: "09:30-10:30", subject: "ENG",  room: "Online" },
      { time: "10:30-12:30", subject: "SOFT", room: "Online" }
    ]
  }
};
