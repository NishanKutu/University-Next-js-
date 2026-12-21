import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import PageContent from "./models/PageContent.js";
import Inquiry from "./models/Inquiry.js";
import User from "./models/User.js";

// Direct imports from your existing frontend fallback modules
import * as coursesFallback from "../school-next/lib/coursesFallbackData.js";
import * as eventsFallback from "../school-next/lib/eventsFallbackData.js";
import * as scholarshipsFallback from "../school-next/lib/scholarshipsFallbackData.js";
import * as contactFallback from "../school-next/lib/contactFallbackData.js";

dotenv.config();

const defaultHomeSeedData = {
  hero: {
    eyebrow: "Welcome to Our Campus",
    titlePrefix: "Where Curious Minds",
    titleHighlight: "Learn & Excel",
    subtitle:
      "A forward-looking academic institution blending rigorous academics, research, and industry mentorship.",
    primaryCtaLabel: "Explore Programmes",
    primaryCtaLink: "/courses",
    secondaryCtaLabel: "Book a Campus Visit",
    secondaryCtaLink: "/contact",
  },
};

async function seedDatabase() {
  await connectDB();

  console.log("Seeding CMS pages...");

  const pagesToSeed = [
    {
      slug: "home",
      title: "Home Page",
      data: defaultHomeSeedData,
    },
    {
      slug: "courses",
      title: "Courses & Programs Page",
      data:
        coursesFallback.defaultCoursesPageData ||
        coursesFallback.defaultCoursesData ||
        coursesFallback.default ||
        {},
    },
    {
      slug: "events",
      title: "Events & News Vortex Page",
      data: {
        hero: eventsFallback.defaultEventsHeroData || {},
        itemsPerPage: 7,
        items: eventsFallback.defaultTornadoItems || [],
      },
    },
    {
      slug: "scholarships",
      title: "Scholarships & Financial Aid Page",
      data:
        scholarshipsFallback.defaultScholarshipsPageData ||
        scholarshipsFallback.default ||
        {},
    },
    {
      slug: "contact",
      title: "Contact & Campus Map Page",
      data: contactFallback.defaultContactData || contactFallback.default || {},
    },
  ];

  for (const page of pagesToSeed) {
    const existing = await PageContent.findOne({ slug: page.slug }).select("_id");
    await PageContent.findOneAndUpdate(
      { slug: page.slug },
      {
        $setOnInsert: {
          slug: page.slug,
          title: page.title,
          data: page.data,
          updatedBy: "seed-script",
        },
      },
      { upsert: true, new: true },
    );
    console.log(
      existing
        ? `  • Skipped existing /api/pages/${page.slug} (preserved CMS edits)`
        : `  ✔ Seeded /api/pages/${page.slug}`,
    );
  }

  // Seed Default Super Admin User
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@gmail.com")
    .toLowerCase()
    .trim();

  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: process.env.SEED_ADMIN_NAME || "Super Admin",
      email: adminEmail,
      password: process.env.SEED_ADMIN_PASSWORD || "aaAA11!!",
      role: "Super Admin",
      active: true,
    });
    console.log(`  ✔ Created Super Admin: ${adminEmail}`);
  } else {
    console.log(`  • Super Admin already exists: ${adminEmail}`);
  }

  // Seed 1 Sample Admission Inquiry if inbox is empty
  const inquiryCount = await Inquiry.countDocuments();
  if (inquiryCount === 0) {
    await Inquiry.create({
      status: "new",
      sourcePage: "/contact",
      formData: {
        fullName: "Aarav Sharma",
        email: "aarav.sharma@example.com",
        phone: "+977-9841000000",
        department: "Admissions & Degrees",
        message:
          "Hello! I would like to inquire about Fall 2026 admissions and merit scholarship eligibility.",
      },
    });
    console.log("  ✔ Seeded sample student inquiry in Admissions Inbox");
  }

  console.log("\nAll collections seeded successfully!");
  await mongoose.connection.close();
  process.exit(0);
}

seedDatabase().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
