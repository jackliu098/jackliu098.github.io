/* ==========================================================================
   SITE CONTENT

   Most of the home page is built from this file: Where I am today, My
   journey, Recent ventures, Selected work, Experience & service, and
   Education. Edit the text between the quotes, save, and publish. No build
   step.

   Rules of thumb:
     - Every entry sits between { curly braces } and ends with a comma.
     - Text goes inside "double quotes". To use a quote mark inside text,
       write \" instead of ". Apostrophes (') are fine.
     - Lists are shown in the order they appear here.
     - An empty list [] or empty text "" hides that part of the page.

   Written directly in index.html instead: the introduction and Psalm 115:1,
   the My journey introduction, the Faith statement, the Rethinking
   Networking reflection, Beyond finance, Contact, and the footer.
   ========================================================================== */

window.SITE = {

  /* ---- Links -------------------------------------------------------------
     Leave a value as "" to hide that link everywhere on the site. */
  links: {
    email: "jjl441@scarletmail.rutgers.edu",
    linkedin: "https://www.linkedin.com/in/jackjliu",
    github: "",                       // e.g. "https://github.com/your-username"
    resume: "assets/resume/Jack-Liu-Resume.pdf",
    testimony: "",                    // "faith.html" once the testimony page is written
  },

  /* ---- Contact form --------------------------------------------------------
     The form posts to this address, which is answered by worker/contact.js
     on Cloudflare (see README). */
  contact: {
    endpoint: "/api/contact",
  },

  /* ---- Where I am today -----------------------------------------------------
     Rewrite this at the end of each semester. `closing` is shown as a
     larger italic line at the end. */
  today: {
    written: "December 2026",
    paragraphs: [
      "I recently finished my first semester at Rutgers Business School with a 4.0 GPA. While I'm incredibly grateful for how the semester went academically, what I'm most thankful for are the friendships I've developed and everything I've learned from the people around me.",
      "Through my classes, student organizations, and Christian fellowships, I've had the opportunity to meet people from different backgrounds, hear their stories, and learn from perspectives I hadn't previously considered. Some of the most meaningful conversations I've had this semester have come from simply sitting down with someone and getting to know them.",
      "Spiritually, these past few months have been some of the most transformative of my life. I've developed a genuine excitement for studying Scripture, spending time in prayer, and understanding how God calls me to live. Through InterVarsity and Epic Christian Fellowship, I've experienced a community that has challenged, encouraged, and loved me in ways I'm still learning to extend to others.",
      "Looking toward the spring, I'm excited to continue growing in my faith, serve within my fellowships, deepen my understanding of finance, and build upon the relationships I've been blessed with.",
    ],
    closing: "Coming into Rutgers, I had no idea that God would answer so many of the prayers I had been praying throughout high school in just one semester.",
    facts: [
      { value: "4.00 / 4.00", label: "First-semester GPA" },
      { value: "Finance", label: "Major" },
      { value: "May 2030", label: "Expected graduation" },
    ],
  },

  /* ---- My journey -------------------------------------------------------------
     Three paths, each a list of moments in the order they happened. On the
     page each moment is a star; selecting it shows its date, title, and the
     text below.

     {
       when: "Fall 2026",
       title: "Name of the moment",
       text: "One to three sentences, in your words.",   // "" shows just the title
       image: "assets/journey/your-photo.jpg",          // optional
       imageAlt: "What the photo shows",
       link: { label: "Read more", href: "#faith" },     // optional
       future: true,                                     // for moments still ahead
     },

     The moment marked `center: true` is the bright star where the three
     paths meet. */
  journey: {
    meeting: "All three paths meet at Rutgers University, Fall 2026.",
    paths: [
      {
        id: "faith",
        name: "Faith",
        blurb: "My walk with Jesus Christ",
        milestones: [
          { when: "Childhood", title: "Growing Up in the Church", text: "" },
          { when: "Middle school", title: "Witnessing Worship", text: "" },
          { when: "Ninth grade", title: "A Desire to Serve", text: "" },
          { when: "Eleventh grade", title: "The Departure of Mentors", text: "" },
          { when: "Senior year", title: "A Season of Burnout", text: "" },
          { when: "High school", title: "Years of Prayer", text: "" },
          { when: "Fall 2026", title: "An Answer to Prayer", text: "" },
          { when: "Fall 2026", title: "Sharing My Testimony", text: "" },
          {
            when: "Fall 2026",
            title: "Rediscovering Scripture",
            text: "I've developed a genuine excitement for studying Scripture, spending time in prayer, and understanding how God calls me to live.",
          },
          { when: "Present", title: "Christ, My Cornerstone", text: "", center: true },
          { when: "Future", title: "In His Hands", text: "", future: true },
        ],
      },
      {
        id: "career",
        name: "Career",
        blurb: "My professional aspirations and experiences",
        milestones: [
          {
            when: "Eighth grade",
            title: "Inspired by My Father",
            text: "My father travels to business meetings across Europe and Asia, and his example made me want a career in business.",
          },
          {
            when: "2022",
            title: "Choosing Business",
            text: "When I was choosing a high school program, the Business Administration Magnet Program at Marlboro High School stood out.",
          },
          {
            when: "High school",
            title: "Discovering Investing",
            text: "The magnet program started me on stocks, portfolios, and Excel. Investing is still one of my main interests.",
          },
          {
            when: "2024–2026",
            title: "Leading Toastmasters",
            text: "As president of the Toastmasters M76 Club, I led seven officers and about 30 members through more than 30 meetings.",
          },
          {
            when: "2026",
            title: "Developing SpecSight",
            text: "A classmate and I spent six months on a business plan for a smart-eyewear concept. I led its financial analysis.",
            link: { label: "View the presentation", href: "projects/specsight.html" },
          },
          {
            when: "Summer 2026",
            title: "Working at Mango Mango",
            text: "I was promoted to head waiter in my first week and coordinated a five-person front-of-house team.",
          },
          {
            when: "October 2026",
            title: "Ascend at PwC",
            text: "At Ascend's Tri-State student conference I met students from 19 schools and talked with professionals about their careers.",
          },
          {
            when: "November 2026",
            title: "Rethinking Networking",
            text: "One question I've begun asking myself: would I be just as interested in getting to know this person if I knew there was nothing I could gain professionally from our relationship?",
            link: { label: "Read the reflection", href: "#rethinking-networking" },
          },
          {
            when: "November 2026",
            title: "New York Venture Summit",
            text: "I volunteered for two days and attended a panel on how limited partners evaluate emerging venture capital managers.",
          },
          {
            when: "Present",
            title: "Exploring Asset Management and Equity Research",
            text: "I want to understand what makes businesses valuable and how investment decisions are made.",
          },
        ],
      },
      {
        id: "academics",
        name: "Academics",
        blurb: "My education and intellectual development",
        milestones: [
          { when: "2022", title: "Marlboro High School", text: "I started high school at Marlboro High School in Marlboro, New Jersey." },
          {
            when: "2022–2026",
            title: "Business Administration Magnet Program",
            text: "Four years that took me from stocks, portfolios, and Excel through accounting and economics to ethics, entrepreneurship, and business law, with a speaker series that included Steve Forbes.",
          },
          { when: "High school", title: "DECA and FBLA", text: "I qualified for the DECA and FBLA state competitions four times." },
          {
            when: "June 2026",
            title: "High School Graduation",
            text: "I graduated as an AP Scholar with Distinction and a member of the National Honor Society.",
          },
          { when: "September 2026", title: "Rutgers Business School", text: "I started at Rutgers Business School–New Brunswick as a finance major." },
          { when: "December 2026", title: "First Semester: 4.0 GPA", text: "I finished my first semester with a 4.0 GPA across five courses." },
          { when: "Spring 2027", title: "Continuing My Business Education", text: "", future: true },
          { when: "May 2030", title: "Expected Graduation", text: "Bachelor of Science in Finance.", future: true },
        ],
      },
    ],
  },

  /* ---- Recent ventures --------------------------------------------------------
     Newest first. The first `venturesShown` entries are on the page; the rest
     appear after "View all ventures".

     {
       date: "November 2026",
       title: "What it was",
       where: "Who ran it, and where",
       text: ["A paragraph.", "Another paragraph."],     // or one "string"
       takeawayLabel: "A question I left with",          // optional
       takeaway: "One sentence.",                        // optional
       link: { label: "Read my post on LinkedIn", href: "https://..." },
     },
  -------------------------------------------------------------------------- */
  venturesShown: 4,
  ventures: [
    {
      date: "December 2026",
      title: "Completing My First Semester at Rutgers",
      where: "Rutgers Business School–New Brunswick",
      text: "I finished my first semester at Rutgers Business School with a 4.0 GPA across five courses.",
      link: { label: "Read my reflection on the semester", href: "#about" },
    },
    {
      date: "December 2026",
      title: "InterVarsity Christmas Gathering",
      where: "InterVarsity Christian Fellowship · Rutgers University–New Brunswick",
      text: "I set up the AV for InterVarsity's Christmas party.",
    },
    {
      date: "November 2026",
      title: "New York Venture Summit",
      where: "youngStartup Ventures · Javits Center, New York City",
      text: [
        "I had the opportunity to volunteer for two days at the New York Venture Summit, helping with registration and event operations at a conference that brought together over 800 industry professionals.",
        "Between volunteer shifts, I attended a panel on how limited partners evaluate emerging venture capital managers. I was particularly interested in how investors distinguish individual contributions from a firm's historical performance and assess whether a manager's investment process can be repeated.",
        "I left with a greater appreciation for how much judgment goes into allocating capital, especially when the results of those decisions may take years to become apparent.",
      ],
      takeawayLabel: "A question I left with",
      takeaway: "How do you distinguish a genuinely skilled investor from someone who has simply benefited from favorable circumstances?",
      link: { label: "Read my post on LinkedIn", href: "https://www.linkedin.com/feed/update/urn:li:activity:7536147411673501697/" },
    },
    {
      date: "November 2026",
      title: "Mastering the Art of Networking",
      where: "Rutgers Career Exploration and Success · Busch Student Center",
      text: "I heard from Michael Goldberg, founder of Knock Out Networking, on treating networking as getting to know people rather than a transaction. I came away with his PEEC method (Profession, Expertise, Environments, Call to Action) for introducing myself without sounding rehearsed.",
      link: { label: "Read my post on LinkedIn", href: "https://www.linkedin.com/feed/update/urn:li:activity:7529599454354685952/" },
    },
    {
      date: "Fall 2026",
      title: "Selah Retreat at Lake Champion",
      where: "InterVarsity Christian Fellowship · Lake Champion",
      text: "I attended InterVarsity's Selah retreat at Lake Champion.",
    },
    {
      date: "October 2026",
      title: "Ascend Tri-State Student Conference",
      where: "Hosted by PwC · New York City",
      text: "I spent a Friday in New York at Ascend's student conference, which brought together nearly 300 students from 19 schools. Between the workshops, panels, and Career Expo, I met students from other schools and talked with professionals about their careers. My takeaway: you don't need a perfect plan to try something new.",
      link: { label: "Read my post on LinkedIn", href: "https://www.linkedin.com/posts/jackjliu_ascend-studentiag-rutgersbusinessschool-ugcPost-7520479629262954496-Cv4v/" },
    },
  ],

  /* ---- Selected work --------------------------------------------------------
     Copy this template to add a project. Only add work that is finished
     enough for a visitor to open and read.

     {
       title: "Company Name (TICKER): Initiating Coverage",
       kind: "Equity research report",
       date: "March 2027",
       credit: "",                    // e.g. "With Jane Doe" for team work
       summary: ["A paragraph.", "Another paragraph."],
       figures: [                     // optional headline numbers, kept short
         { value: "$142", label: "price target" },
       ],
       figuresNote: "",
       image: "assets/projects/your-cover.jpg",   // optional
       imageAlt: "What the image shows",
       links: [
         { label: "Read the report (PDF)", href: "assets/projects/your-file.pdf" },
       ],
     },
  -------------------------------------------------------------------------- */
  work: [
    {
      title: "SpecSight",
      kind: "Business planning & financial modeling",
      date: "January–June 2026",
      credit: "With Christos Goudas",
      summary: [
        "During my senior year of high school, a classmate and I spent six months developing a comprehensive business plan for a conceptual smart-eyewear company.",
        "I led the project's financial analysis, developing revenue projections, estimating startup capital requirements, evaluating pricing strategies, and conducting a break-even analysis. The project introduced me to the relationship between business strategy, operating assumptions, and financial viability.",
      ],
      figures: [
        { value: "$834,400", label: "Projected first-year sales" },
        { value: "$903,962", label: "Estimated break-even sales" },
        { value: "120+", label: "Business plan pages" },
      ],
      figuresNote: "Academic simulation. All financial figures are projections.",
      image: "assets/projects/specsight/cover-thumb.jpg",
      imageAlt: "Cover slide of the SpecSight presentation: round glasses with colored lenses above the name SpecSight",
      links: [
        { label: "View presentation", note: "22 slides", href: "projects/specsight.html" },
        { label: "Download presentation", note: "PDF, 3.3 MB", href: "assets/projects/specsight-presentation.pdf", download: true },
      ],
    },
  ],

  /* ---- Experience & service -----------------------------------------------------
     Three groups. One or two sentences per role. `reflection` (optional) is
     a sentence on what the experience taught you. `note` sits under a group. */
  experience: [
    {
      group: "Professional",
      items: [
        {
          role: "Head Waiter, Front of House",
          org: "Mango Mango",
          location: "Morganville, NJ",
          date: "Jun – Sep 2026",
          text: "Promoted to head waiter in my first week. I coordinated a five-person front-of-house team that served 400 to 500 customers on a 13-hour launch-period day, when the restaurant set a single-day sales record of about $15,000.",
        },
        {
          role: "Volunteer, Registration and Event Operations",
          org: "The New York Venture Summit",
          location: "Javits Center, New York City",
          date: "Nov 2026",
          text: "Spent two days on the volunteer team for a summit that brought together over 800 industry professionals and about 190 selected startups.",
        },
      ],
      note: "At Rutgers I attend Scholars of Finance and Ascend events and networking sessions, and I plan to take on a larger role in both.",
    },
    {
      group: "Leadership",
      items: [
        {
          role: "President",
          org: "Toastmasters M76 Club",
          location: "Marlboro, NJ",
          date: "Jun 2024 – Jun 2026",
          text: "Led a seven-officer executive team and a club of about 30 members through more than 30 meetings, managing agendas, scheduling, and weekly leadership assignments.",
        },
        {
          role: "Church Representative",
          org: "Thriving Immigrant Congregations Initiative",
          location: "Chicago, IL",
          date: "Jun 2024",
          text: "Represented my church at a national initiative strengthening ties across generations and cultures, and volunteered to address all of the roughly 150 participants about making room for quieter voices to share.",
        },
      ],
    },
    {
      group: "Ministry",
      items: [
        {
          role: "Worship Leader, AV Technician & Youth Mentor",
          org: "Monmouth Community Christian Church – Joywok",
          location: "Holmdel, NJ",
          date: "Jan 2021 – Jun 2026",
          text: "Directed weekly worship and technical production for about 30 attendees, and more than 100 at major events, supervising a three-person AV team. Trained five AV volunteers and mentored more than 15 younger students.",
        },
        {
          role: "Participant",
          org: "InterVarsity and Epic Christian Fellowship",
          location: "Rutgers University–New Brunswick",
          date: "Fall 2026 – Present",
          text: "I take part in weekly small groups and Bible studies with both fellowships, attended InterVarsity's Selah retreat at Lake Champion, and set up the AV for InterVarsity's Christmas party. In spring 2027 I'll serve on InterVarsity's prayer and AV teams and on Epic's praise team.",
        },
      ],
    },
  ],

  /* ---- Education ------------------------------------------------------------
     `courses` lists official course titles only. `collapsed: true` tucks an
     entry behind a toggle. */
  education: [
    {
      school: "Rutgers Business School–New Brunswick",
      line: "Bachelor of Science in Finance",
      date: "Expected May 2030",
      detail: "GPA 4.00 / 4.00",
      courses: {
        term: "Fall 2026",
        list: [
          "Introduction to Microeconomics",
          "Introduction to Marketing",
          "Introduction to Supply Chain Management",
          "Finance for Personal and Professional Success",
          "The Structure of Information",
        ],
      },
    },
    {
      school: "Marlboro High School",
      line: "Business Administration Magnet Program",
      date: "June 2026",
      detail: "AP Scholar with Distinction, DECA and FBLA state qualifier (4×), NJ tennis state champion, National Honor Society.",
      collapsed: true,
    },
  ],
};
