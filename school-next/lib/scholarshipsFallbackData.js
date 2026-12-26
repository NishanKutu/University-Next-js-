export const defaultScholarshipsPageData = {
  hero: {
    eyebrow: "Merit, Access & Global Pathways",
    titlePrefix: "Illuminating Potential Through",
    titleHighlight: "Scholarships",
    subtitle:
      "We invest in driven thinkers, innovators, and community leaders—offering transparent merit awards, postgraduate fellowships, and access grants.",
    primaryCtaLabel: "Explore All Programmes",
    secondaryCtaLabel: "Check Your Eligibility",
    stats: [
      { id: "st-1", value: "Up to 100%", label: "Tuition Fee Waiver" },
      { id: "st-2", value: "UG & PG", label: "Merit & Access Tiers" },
      { id: "st-3", value: "100%", label: "Transparent Board Review" },
    ],
  },
  programsSection: {
    eyebrow: "2026 Academic Intake",
    title: "Available Scholarship Programmes",
    subtitle:
      "Filter by study level or grant category. Every award is reviewed transparently by the Academic & Financial Aid Board.",
  },
  programs: [
    {
      id: "sch-merit-excellence",
      slug: "academic-excellence-scholarship",
      title: "Academic Excellence Merit Scholarship",
      category: "Merit-Based",
      level: "Undergraduate",
      coverageBadge: "Up to 100% Tuition",
      coveragePercent: 100,
      minGpaPercent: 85,
      deadline: "July 25, 2026",
      seatsAvailable: "15 Seats",
      featured: true,
      enabled: true,
      summary:
        "Our flagship merit award recognizing top-performing high school graduates entering undergraduate degree programmes.",
      benefits: [
        { icon: "tuition", label: "75%–100% Tuition Fee Waiver" },
        { icon: "lab", label: "Priority Research & Innovation Lab Access" },
        { icon: "mentorship", label: "1-on-1 Faculty & Industry Mentorship" },
        { icon: "certificate", label: "Chancellor's Honor Roll Distinction" },
      ],
      eligibility: [
        "Minimum 3.60 GPA (or 85%+) in Grade 12 / A-Levels equivalent",
        "Successful completion of the Institutional Aptitude Assessment",
        "Continuous semester GPA of 3.40+ required for annual renewal",
      ],
      documents: [
        "Official Grade 11 & 12 Academic Transcripts",
        "500-word Statement of Purpose",
        "One Academic Recommendation Letter",
      ],
      applyLink: "/contact?department=Scholarship+Eligibility",
    },
  ],
  calculator: {
    eyebrow: "Instant Eligibility Preview",
    title: "Academic Merit & Aid Estimator",
    subtitle:
      "Adjust your academic score and study level to preview matching scholarships and estimated tuition coverage.",
    baseAnnualTuitionNpr: 320000,
    minScore: 50,
    maxScore: 100,
    meritBands: [],
    benefitLabel: "Estimated Annual Tuition Benefit",
    matchLabelPrefix: "Top Match",
    eligibleAwardsLabel: "Eligible Awards at Your Score:",
    resultCtaLabel: "Request Official Assessment",
    resultCtaLink: "/contact",
    belowThreshold: {
      enabled: true,
      title: "Need-Based & Co-Curricular Grants Available",
      message:
        "While merit tiers start at {minScore}%, our Financial Aid Board also evaluates household need and sports/arts portfolios.",
      ctaLabel: "Speak With Financial Aid",
      ctaLink: "/contact",
    },
  },
  processSteps: [
    {
      step: "01",
      title: "Explore & Verify Criteria",
      description:
        "Compare merit, research, and need-based grants above and check minimum GPA and intake deadlines.",
    },
    {
      step: "02",
      title: "Submit Digital Dossier",
      description:
        "Upload your transcripts, statement of purpose, and supporting certificates through the Admissions Desk.",
    },
    {
      step: "03",
      title: "Assessment & Panel Review",
      description:
        "Shortlisted candidates complete a brief aptitude review or academic interview with faculty panelists.",
    },
    {
      step: "04",
      title: "Scholarship Offer Letter",
      description:
        "Receive your official tuition waiver percentage directly on your admission offer prior to enrollment.",
    },
  ],
  faqs: [
    {
      id: "faq-1",
      question: "Can I apply for admission and a scholarship at the same time?",
      answer:
        "Yes. When you submit your intake inquiry or admission application, simply select 'Scholarship Eligibility' so our Financial Aid Board evaluates your academic transcripts alongside your admission offer.",
    },
  ],
};
