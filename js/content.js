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
   Networking reflection, Beyond finance (with the tennis photos), Contact,
   and the footer. The full testimony is testimony.html.
   ========================================================================== */

// Links a journey moment to a chapter of testimony.html.
function chapter(id) {
  return { label: "Read this chapter of my testimony", href: "testimony.html#" + id };
}

window.SITE = {

  /* ---- Links -------------------------------------------------------------
     Leave a value as "" to hide that link everywhere on the site. */
  links: {
    email: "jjl441@scarletmail.rutgers.edu",
    linkedin: "https://www.linkedin.com/in/jackjliu",
    github: "",                       // e.g. "https://github.com/your-username"
    resume: "assets/resume/Jack-Liu-Resume.pdf",
    testimony: "testimony.html",      // the full written testimony
  },

  /* ---- Contact form --------------------------------------------------------
     The form posts to this address, which is answered by worker/contact.js
     on Cloudflare (see README). */
  contact: {
    endpoint: "/api/contact",
  },

  /* ---- Where I am today -----------------------------------------------------
     Rewrite this at the end of each semester. */
  today: {
    written: "December 2026",
    paragraphs: [
      "I recently finished my first semester at Rutgers Business School with a 4.0 GPA. As grateful as I am for how things went academically, I genuinely don't think I could have anticipated how much God would teach me in just one semester.",
      "Some of the most meaningful things I've learned have come through the friendships I've made in my classes, clubs, and fellowships. I've especially enjoyed spending time with upperclassmen, hearing their testimonies, asking questions, and learning from the experiences they've had throughout college.",
      "Spiritually, these past few months have been some of the most transformative of my life. I've developed a genuine excitement for studying Scripture, spending time in prayer, and understanding how God calls me to live. Through InterVarsity and Epic Christian Fellowship, I've experienced a community that has challenged, encouraged, and loved me in ways I'm still learning to extend to others.",
      "Looking toward the spring, I'm excited to continue growing in my faith, serve within my fellowships, deepen my understanding of finance, and build upon the relationships I've been blessed with.",
      "When I first came to Rutgers, I never imagined that in a single semester, God would answer prayers I had been bringing before Him for years.",
    ],
    facts: [],          // optional short figures, e.g. { value: "4.00", label: "GPA" }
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
       verse: { text: "Scripture text", ref: "Book 1:1 · ESV" },   // optional
       link: { label: "Read more", href: "#faith" },     // optional
       links: [ chapter("making-room"), { label: "Watch", href: "testimony.html#selah-video", video: "selah-dialog" } ],
                                                         // optional, instead of `link`; `video` opens that player
       future: true,                                     // for moments still ahead
     },

     The moment marked `center: true` is the bright star where the three
     paths meet. */
  journey: {
    meeting: "All three paths meet at Rutgers University, Fall 2026.",
    meetingLabel: "Rutgers University · Fall 2026",   // the small star where the paths meet
    paths: [
      {
        id: "faith",
        name: "Faith",
        blurb: "My walk with Jesus Christ",
        milestones: [
          {
            when: "Childhood",
            title: "Growing Up in Church",
            text: "Ever since I was a child, my parents have brought me to church. Both of my parents and my two older brothers were incredibly involved in serving. For the longest time, however, I never really took my own faith seriously.",
            image: "assets/photos/church-skit.webp",
            imageAlt: "Jack as a boy in a white robe, taking part in a church skit beside two others in costume",
            link: chapter("growing-up"),
          },
          {
            when: "Middle school",
            title: "My First Youth Retreats",
            text: "I remember going on youth retreats and seeing people my age, some even younger than me, praising God with their entire hearts. I began wondering what it would look like for me to have that same relationship with Him.",
            link: chapter("growing-up"),
          },
          {
            when: "Ninth grade",
            title: "Beginning to Serve",
            text: "There were so many upperclassmen at my church whom I looked up to. They served with such a passion and love for Christ, and I wanted to be able to do the same. In ninth grade, I began serving on both the worship and AV teams.",
            link: chapter("a-desire-to-serve"),
          },
          {
            when: "Junior and senior year",
            title: "Losing Sight of Why I Served",
            text: "As many of the upperclassmen I looked up to graduated, I began feeling increasingly alone. I was serving on worship, AV, welcome, and events teams, and I wanted everything to go perfectly and be done my way. By senior year, I was incredibly burnt out. I struggled to understand how I could spend so much time serving God yet feel so distant from Him.",
            link: chapter("burnout"),
          },
          {
            when: "High school",
            title: "Praying for Fellowship",
            text: "For most of high school, I prayed almost every night that God would provide me with a fellowship of people who genuinely feared Him, loved Him, and desired to grow closer to Him together. There were times when I wondered whether I would ever experience that kind of community.",
            link: chapter("burnout"),
          },
          {
            when: "Fall 2026",
            title: "Finding Community at Rutgers",
            highlight: true,
            text: "Coming into Rutgers, I honestly didn't expect things to be much different. Yet within my first semester, I found myself surrounded by people who were excited to study God's Word, worship together, and get to know one another. Through InterVarsity and Epic, I began experiencing something I had spent years praying for.",
            link: chapter("answer-to-prayer"),
          },
          {
            when: "Fall 2026",
            title: "Sharing My Testimony",
            highlight: true,
            text: "For the first time, I began sharing parts of my life that I had kept to myself for years. I remember feeling so incredibly convicted after one of those conversations, yet so refreshed and relieved at the same time. Since then, I've developed such an appreciation for hearing other people's testimonies.",
            link: chapter("answer-to-prayer"),
          },
          {
            when: "Fall 2026",
            title: "Opening My Bible",
            text: "There was a time in my life when I genuinely questioned whether reading the Bible was necessary for my faith. Today, I find myself excited to open my Bible, take notes, and ask questions. It amazes me how many of the answers I'd been looking for were right in front of me the entire time.",
            link: chapter("answer-to-prayer"),
          },
          {
            when: "Fall 2026 · Lake Champion",
            title: "Selah — Making Room",
            highlight: true,
            text: [
              "I went into Selah expecting very little. After spending so many retreats feeling disconnected from the people around me, I was surprised to find genuine fellowship in places where I wasn't even looking for it, whether that was studying for a midterm alongside friends in our bunk beds or being invited to jump into the lake.",
              "The theme of our retreat was Make Room. That weekend, God reminded me that I didn't have to wait until I had my life together to make room for Him. I could invite Him into the moments I was already living.",
            ],
            image: "assets/selah/poster.jpg",
            imageAlt: "Jack at the microphone, sharing his Selah testimony at InterVarsity",
            links: [
              chapter("making-room"),
              { label: "Watch my Selah testimony · 8:10", href: "testimony.html#selah-video", video: "selah-dialog" },
            ],
          },
          {
            when: "Present",
            title: "Christ, My Cornerstone",
            text: "As thankful as I am for the fellowship God has blessed me with, I've realized how much of my faith I had allowed to depend on the people around me. Something I'm continually learning is that God was just as merciful, gracious, and loving during the years I felt most alone as He is today.",
            verse: {
              text: "Christ Jesus himself being the cornerstone, in whom the whole structure, being joined together, grows into a holy temple in the Lord.",
              ref: "Ephesians 2:20–21 · ESV",
            },
            link: chapter("cornerstone"),
            center: true,
          },
          {
            when: "Looking ahead",
            title: "What's Next?",
            text: "I genuinely smile whenever someone asks me where I am in my faith today. There is still so much that I don't know about God, and there are so many areas of my life in which I need to grow. I'm excited to continue learning, serving, and seeing how God works in my life and in the lives of the people around me.",
            link: chapter("where-i-am-today"),
            future: true,
          },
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
            when: "High school",
            title: "Discovering Investing",
            text: "I became interested in investing because I wanted to understand why people were willing to pay so much for certain businesses and so little for others. The more I learned about financial statements, valuation, and the stock market, the more questions I found myself asking.",
          },
          {
            when: "2024–2026",
            title: "Leading Toastmasters",
            text: "As president of the Toastmasters M76 Club, I led seven officers and about 30 members through more than 30 meetings.",
          },
          {
            when: "2026",
            title: "Developing SpecSight",
            highlight: true,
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
            image: "assets/photos/venture-summit-registration.webp",
            imageAlt: "Jack helping attendees at the New York Venture Summit registration desk at the Javits Center",
          },
          {
            when: "Present",
            title: "Exploring Asset Management and Equity Research",
            text: "I'm particularly interested in understanding how investors develop conviction in their decisions, evaluate risk, and recognize when their original assumptions may have been wrong.",
          },
        ],
      },
      {
        id: "academics",
        name: "Academics",
        blurb: "My education and intellectual development",
        milestones: [
          {
            when: "2022",
            title: "Marlboro High School",
            text: "When I was in eighth grade, one of the biggest decisions I had to make was which high school program I wanted to pursue. Growing up watching my father travel internationally for business, I became increasingly curious about the work he did. That curiosity eventually led me to Marlboro's Business Administration Magnet Program.",
          },
          {
            when: "2022–2026",
            title: "Business Administration Magnet Program",
            text: "Over four years, I took classes on everything from stocks, portfolios, and Excel to accounting, economics, ethics, entrepreneurship, and business law. The program's speaker series even included Steve Forbes.",
          },
          { when: "High school", title: "DECA and FBLA", text: "I qualified for the DECA and FBLA state competitions four times." },
          {
            when: "June 2026",
            title: "High School Graduation",
            text: "I graduated as an AP Scholar with Distinction and a member of the National Honor Society.",
          },
          { when: "September 2026", title: "Rutgers Business School", highlight: true, text: "I started at Rutgers Business School–New Brunswick as a finance major." },
          { when: "December 2026", title: "First Semester: 4.0 GPA", text: "I finished my first semester with a 4.0 GPA across five courses." },
          { when: "Spring 2027", title: "Continuing My Business Education", text: "", future: true },
          { when: "May 2030", title: "Expected Graduation", text: "Bachelor of Science in Finance.", future: true },
        ],
      },
    ],
  },

  /* ---- Recent ventures --------------------------------------------------------
     Earliest first, so the section reads in the order things happened.
     `term` groups entries by semester: once there is more than one term,
     each gets a heading, the newest term comes first, and entries inside a
     term stay earliest first. Use the real date where you know it, and only
     the semester (e.g. "Fall 2026") where you don't.

     {
       term: "Spring 2027",
       date: "February 2027",
       title: "What it was",
       where: "Who ran it, and where",
       text: "One to three sentences.",                   // or ["Paragraph one.", "Paragraph two."]
       takeawayLabel: "A question I left with",          // optional
       takeaway: "One sentence.",                        // optional
       image: "assets/photos/your-photo.webp",           // optional
       imageAlt: "What the photo shows",
       imageFocus: "50% 50%",                            // which part stays in view when cropped
       link: { label: "Read my post on LinkedIn", href: "https://..." },
       // or links: [ { label, href }, { label, href } ] for more than one
     },
  -------------------------------------------------------------------------- */
  ventures: [
    {
      term: "Fall 2026",
      date: "October 2026",
      title: "Ascend Tri-State Student Conference",
      where: "Hosted by PwC · New York City",
      image: "assets/photos/ascend-conference.webp",
      imageAlt: "Jack seated between two other attendees at the Ascend Tri-State Student Conference",
      imageFocus: "50% 40%",
      text: "I spent a Friday in New York at Ascend's student conference, which brought together nearly 300 students from 19 schools. Between the workshops, panels, and Career Expo, I met students from other schools and talked with professionals about their careers. My biggest takeaway was that you don't need a perfect plan to try something new.",
      link: { label: "Read my post on LinkedIn", href: "https://www.linkedin.com/posts/jackjliu_ascend-studentiag-rutgersbusinessschool-ugcPost-7520479629262954496-Cv4v/" },
    },
    {
      term: "Fall 2026",
      date: "Fall 2026",
      title: "Selah Retreat at Lake Champion",
      where: "InterVarsity Christian Fellowship · Lake Champion",
      text: "At Selah, I found genuine fellowship in places where I wasn't even looking for it. One of those places was my bunk bed, where I was studying for a supply chain midterm.",
      image: "assets/photos/selah-lake-champion.webp",
      imageAlt: "The InterVarsity retreat group gathered on the grass at the edge of Lake Champion",
      imageFocus: "50% 50%",
      link: { label: "Read about Selah in my testimony", href: "testimony.html#making-room" },
    },
    {
      term: "Fall 2026",
      date: "November 2026",
      title: "Mastering the Art of Networking",
      where: "Rutgers Career Exploration and Success · Busch Student Center",
      image: "assets/photos/mastering-networking.webp",
      imageAlt: "Jack Liu and Michael Goldberg at Rutgers University's Mastering the Art of Networking event.",
      text: "I heard from Michael Goldberg, founder of Knock Out Networking, about treating networking as getting to know people rather than as a transaction. It made me more aware of how I go into conversations, and since then I've been trying to focus on actually getting to know the person I'm talking with. I wrote more about this in my reflection on networking. I also came away with his PEEC method (Profession, Expertise, Environments, Call to Action) for introducing myself without sounding rehearsed.",
      links: [
        { label: "Read my post on LinkedIn", href: "https://www.linkedin.com/feed/update/urn:li:activity:7529599454354685952/" },
        { label: "Read my reflection on networking", href: "#rethinking-networking" },
      ],
    },
    {
      term: "Fall 2026",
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
      image: "assets/photos/venture-summit-registration.webp",
      imageAlt: "Jack helping attendees at the New York Venture Summit registration desk at the Javits Center",
      imageFocus: "50% 50%",
      link: { label: "Read my post on LinkedIn", href: "https://www.linkedin.com/feed/update/urn:li:activity:7536147411673501697/" },
    },
    {
      term: "Fall 2026",
      date: "December 2026",
      title: "InterVarsity Christmas Gathering",
      where: "InterVarsity Christian Fellowship · Rutgers University–New Brunswick",
      text: "I helped set up AV for InterVarsity's Christmas gathering. After a semester of being welcomed into this fellowship, I was grateful for the chance to serve the people who had made Rutgers feel like home.",
      image: "assets/photos/christmas-gathering.webp",
      imageAlt: "InterVarsity members gathered in a lecture hall for a group photo at the Christmas gathering",
      imageFocus: "50% 55%",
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
      image: "assets/projects/specsight/cover-thumb.jpg?v=2",
      imageAlt: "Cover slide of the SpecSight presentation: round glasses with green and orange lenses beside the SpecSight name and the line One Lens. Every Vision.",
      links: [
        { label: "View presentation", note: "22 slides", href: "projects/specsight.html" },
        { label: "See the financial analysis", note: "slides 18–21", href: "projects/specsight.html#financials" },
        { label: "Download presentation", note: "PDF, 2.1 MB", href: "assets/projects/specsight-presentation.pdf?v=2", download: true },
      ],
    },
  ],

  /* ---- Experience & service -----------------------------------------------------
     Three groups. One or two sentences per role. `reflection` (optional) is
     a sentence on what the experience taught you. `note` sits under a group.
     `photos` (optional) shows two photos side by side, a landscape one first:
       photos: [{ src, alt, caption, width, height, focus: "50% 50%" }] */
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
          photos: [
            {
              src: "assets/photos/tici-pastor-charlie-dates.jpeg",
              alt: "Jack and friends smiling in a selfie with Pastor Charlie Dates in an auditorium at TICI",
              caption: "With Pastor Charlie Dates and friends at TICI in Chicago.",
              width: 720,
              height: 540,
            },
            {
              src: "assets/photos/tici-closing-prayer.webp",
              alt: "TICI participants standing in a line around a meeting room, holding hands in prayer",
              caption: "On our last day at TICI, we all held hands and prayed together.",
              width: 864,
              height: 1536,
              focus: "50% 42%",
            },
          ],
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
     `courses` lists official course titles only. Rutgers comes first. */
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
    },
  ],
};
