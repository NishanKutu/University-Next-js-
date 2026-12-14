export const defaultCoursesPageData = {
  hero: {
    eyebrow: "Accredited Degrees & Industry Labs",
    titlePrefix: "Architect Your Future With",
    titleHighlight: "Academic Programmes",
    subtitle:
      "Explore industry-co-designed undergraduate and postgraduate degrees built around hands-on labs, research mentorship, and global university pathways.",
    primaryCtaLabel: "Browse All Programmes",
    secondaryCtaLabel: "Compare Degrees",
    scrollHint: "Scroll to Explore Academic Schools",
    stats: [
      { id: "cs-1", value: "100%", label: "Industry-Aligned Curriculum" },
      { id: "cs-2", value: "96%", label: "Graduate Employability Rate" },
      { id: "cs-3", value: "360 Credits", label: "Honours Degree Framework" },
    ],
  },
  catalogSection: {
    eyebrow: "2026–2027 Academic Catalog",
    title: "Explore Degree Programmes",
    subtitle:
      "Filter by academic school, degree level, or keyword—and open any curriculum drawer to inspect semester-by-semester modules and entry criteria.",
  },
  courses: [
    {
      id: "crs-bsc-computing",
      slug: "bsc-hons-computing",
      code: "CS-301",
      title: "BSc (Hons) Computing & Software Engineering",
      school: "School of Computing & Technology",
      level: "Undergraduate",
      duration: "3 Years (6 Semesters)",
      credits: "360 Credits",
      awardingBody: "Partner University Dual Award",
      intake: "September & February",
      mode: "Full-Time • On-Campus",
      featured: true,
      enabled: true,
      summary:
        "Master full-stack web engineering, cloud-native microservices, distributed databases, and agile software architecture through live industry sprints.",
      highlights: [
        "1,200+ hours of guided coding & cloud lab sprints",
        "Final-year industry capstone with real partner clients",
        "Cloud Academy & Enterprise Developer Tooling access",
        "Eligible for up to 100% Academic Merit Scholarship",
      ],
      semesters: [
        {
          year: "Year 1 • Foundations",
          modules: [
            "Programming Paradigms & Data Structures",
            "Computer Systems & Linux Architecture",
            "Relational Databases & Web Foundations",
            "Discrete Mathematics for Computing",
          ],
        },
        {
          year: "Year 2 • Systems & Cloud",
          modules: [
            "Full-Stack Web & API Engineering",
            "Software Engineering & Agile DevOps",
            "Operating Systems & Network Protocols",
            "Human-Computer Interaction & UX",
          ],
        },
        {
          year: "Year 3 • Honours Specialization",
          modules: [
            "Distributed Cloud & Container Orchestration",
            "Applied Machine Learning Systems",
            "Honours Individual Software Capstone Project",
          ],
        },
      ],
      entryRequirements: [
        "Minimum 2.60 GPA (or 60%+) in Grade 12 / A-Levels equivalent",
        "Strong aptitude in Mathematics or Computer Science",
        "English proficiency or Institutional Entrance Assessment",
      ],
      careers: [
        "Full-Stack Software Engineer",
        "Cloud Solutions Architect",
        "DevOps & Platform Engineer",
        "Product Systems Lead",
      ],
      applyLink: "/contact",
    },
  ],
  comparator: {
    eyebrow: "Side-by-Side Degree Matrix",
    title: "Compare Any Two Programmes",
    subtitle:
      "Select two programmes to compare duration, credit framework, intake windows, and career trajectories side by side.",
  },
};
