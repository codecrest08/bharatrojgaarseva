import mongoose from "mongoose";
import {
  Announcement,
  Banner,
  Company,
  ContentPage,
  EmployerDesk,
  Event,
  FAQ,
  HomepageSection,
  Job,
  NavigationMenu,
  Partner,
  SiteSettings,
  TrainingProgram,
} from "../src/models";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is required");

  await mongoose.connect(uri, {
    dbName: process.env.DB_NAME || process.env.MONGODB_DB_NAME || "rojgaar_db",
  });

  console.log("Seeding SAMPLE demo content...");

  await SiteSettings.findOneAndUpdate(
    {},
    {
      organizationName: { en: "Bharat Rojgar Seva", hi: "भारत रोजगार सेवा" },
      description: {
        en: "SAMPLE: Employment platform connecting candidates and employers across India.",
        hi: "नमूना: भारत भर में उम्मीदवारों और नियोक्ताओं को जोड़ने वाला रोजगार मंच।",
      },
      contact: {
        phones: ["9999999999"],
        whatsappNumber: "919999999999",
        email: "support@example.com",
        address: {
          en: "SAMPLE Office Address, Lucknow, Uttar Pradesh",
          hi: "नमूना कार्यालय पता, लखनऊ, उत्तर प्रदेश",
        },
        googleMapsUrl: "https://maps.google.com",
        contactPersons: [{ name: "Sample Coordinator", phone: "9999999999", role: "Support" }],
      },
      stats: {
        mode: "manual",
        lastUpdatedAt: new Date(),
        values: {
          conversations: 1000,
          candidates: 800,
          jobs: 120,
          connections: 1500,
          companies: 45,
          events: 12,
          cities: 20,
          placements: 90,
        },
      },
    },
    { upsert: true }
  );

  await Announcement.findOneAndUpdate(
    {},
    {
      text: {
        en: "SAMPLE: Free Rojgar Mahotsav registration is open. Call for support.",
        hi: "नमूना: निःशुल्क रोजगार महोत्सव पंजीकरण खुला है। सहायता के लिए कॉल करें।",
      },
      backgroundColor: "#EA580C",
      phoneNumbers: ["9999999999"],
      isVisible: true,
    },
    { upsert: true }
  );

  await Banner.findOneAndUpdate(
    { "title.en": "SAMPLE Bharat Rojgar Mahotsav" },
    {
      title: {
        en: "SAMPLE Bharat Rojgar Mahotsav – Employment opportunities across India and abroad",
        hi: "नमूना भारत रोजगार महोत्सव – देश-विदेश में रोजगार के अवसर",
      },
      description: {
        en: "SAMPLE hero content for local development only.",
        hi: "केवल स्थानीय विकास के लिए नमूना हीरो सामग्री।",
      },
      badge: { en: "Rojgar Mahotsav", hi: "रोजगार महोत्सव" },
      backgroundColor: "#FFFBF2",
      isActive: true,
      displayOrder: 1,
      ctaButtons: [],
    },
    { upsert: true }
  );

  const company =
    (await Company.findOne({ slug: "sample-motors" })) ||
    (await Company.create({
      name: { en: "SAMPLE Motors Pvt Ltd", hi: "नमूना मोटर्स प्रा. लि." },
      slug: "sample-motors",
      industry: "Manufacturing",
      description: {
        en: "SAMPLE company profile for demonstration.",
        hi: "प्रदर्शन के लिए नमूना कंपनी प्रोफ़ाइल।",
      },
      status: "published",
      isFeatured: true,
      opportunitiesCount: 2,
    }));

  const event =
    (await Event.findOne({ slug: "sample-lucknow-mahotsav" })) ||
    (await Event.create({
      title: {
        en: "SAMPLE Bharat Rojgar Mahotsav - Lucknow",
        hi: "नमूना भारत रोजगार महोत्सव - लखनऊ",
      },
      slug: "sample-lucknow-mahotsav",
      description: {
        en: "SAMPLE event. Dates, venue, and contacts are fictional demo data.",
        hi: "नमूना कार्यक्रम। तारीख, स्थान और संपर्क काल्पनिक डेमो डेटा हैं।",
      },
      eventType: "physical",
      status: "upcoming",
      startsAt: new Date(Date.now() + 7 * 86400000),
      venue: {
        name: { en: "SAMPLE Academy Hall", hi: "नमूना अकादमी हॉल" },
        address: {
          en: "SAMPLE Venue, Sector 2, Lucknow, Uttar Pradesh",
          hi: "नमूना स्थान, सेक्टर 2, लखनऊ, उत्तर प्रदेश",
        },
        city: "Lucknow",
        state: "Uttar Pradesh",
        googleMapsUrl: "https://maps.google.com",
      },
      contactPersons: [{ name: "Sample Host", phone: "9999999999", role: "Coordinator" }],
      registrationOpen: true,
      isFeatured: true,
      companyCount: 1,
      jobCount: 2,
      companies: [company._id],
      instructions: {
        en: "Bring original documents listed below. Arrive 30 minutes early.",
        hi: "नीचे सूचीबद्ध मूल दस्तावेज़ लाएँ। 30 मिनट पहले पहुँचें।",
      },
      requiredDocuments: {
        en: "Aadhaar/ID (as applicable), educational certificates, passport photos",
        hi: "आधार/पहचान (यदि लागू), शैक्षणिक प्रमाण पत्र, पासपोर्ट फोटो",
      },
      announcements: {
        en: "SAMPLE: Multiple desk interviews allowed based on eligibility.",
        hi: "नमूना: पात्रता के अनुसार कई डेस्क साक्षात्कार की अनुमति।",
      },
    }));

  const job1 =
    (await Job.findOne({ slug: "sample-trainee-mechatronics" })) ||
    (await Job.create({
      title: { en: "SAMPLE Trainee - Mechatronics", hi: "नमूना ट्रेनी - मेकाट्रॉनिक्स" },
      slug: "sample-trainee-mechatronics",
      company: company._id,
      event: event._id,
      description: {
        en: "SAMPLE job. Salary and eligibility are fictional.",
        hi: "नमूना नौकरी। वेतन और पात्रता काल्पनिक हैं।",
      },
      vacancies: 25,
      workLocation: { en: "SAMPLE Plant, Gujarat", hi: "नमूना प्लांट, गुजरात" },
      salaryMin: 14000,
      salaryMax: 17000,
      salaryType: "ctc",
      qualifications: ["ITI", "12th Pass"],
      skills: ["Basics of machines"],
      experienceMin: 0,
      employmentType: "apprenticeship",
      deskNumber: "1",
      hiringStatus: "open",
      status: "published",
      isFeatured: true,
      documentsRequired: ["Resume", "Education certificates"],
    }));

  const job2 =
    (await Job.findOne({ slug: "sample-junior-technician" })) ||
    (await Job.create({
      title: { en: "SAMPLE Junior Technician", hi: "नमूना जूनियर टेक्नीशियन" },
      slug: "sample-junior-technician",
      company: company._id,
      event: event._id,
      description: {
        en: "SAMPLE technician role for demo directory.",
        hi: "डेमो डायरेक्टरी के लिए नमूना टेक्नीशियन भूमिका।",
      },
      vacancies: 40,
      workLocation: { en: "SAMPLE Facility, Tamil Nadu", hi: "नमूना सुविधा, तमिलनाडु" },
      salaryMin: 18000,
      salaryMax: 20000,
      salaryType: "ctc",
      qualifications: ["10th", "12th", "ITI", "Diploma"],
      experienceMin: 0,
      employmentType: "full_time",
      deskNumber: "1",
      hiringStatus: "open",
      status: "published",
      isFeatured: true,
    }));

  await EmployerDesk.findOneAndUpdate(
    { event: event._id, deskNumber: "1" },
    {
      event: event._id,
      deskNumber: "1",
      name: { en: "Employer Desk 1", hi: "नियोक्ता डेस्क 1" },
      companies: [company._id],
      jobs: [job1._id, job2._id],
      status: "active",
    },
    { upsert: true }
  );

  const faqCount = await FAQ.countDocuments();
  if (faqCount === 0) {
    await FAQ.insertMany([
      {
        question: {
          en: "Is Mahotsav registration free?",
          hi: "क्या महोत्सव पंजीकरण निःशुल्क है?",
        },
        answer: {
          en: "SAMPLE: Event registration policy is configured by administrators.",
          hi: "नमूना: कार्यक्रम पंजीकरण नीति प्रशासक द्वारा कॉन्फ़िगर की जाती है।",
        },
        category: "registration",
        displayOrder: 1,
      },
      {
        question: {
          en: "How does WhatsApp registration work?",
          hi: "व्हाट्सएप पंजीकरण कैसे काम करता है?",
        },
        answer: {
          en: "Clicking WhatsApp opens a chat with a prefilled message. Website registration saves your profile in our database.",
          hi: "व्हाट्सएप क्लिक करने पर पूर्व-भरा संदेश खुलता है। वेबसाइट पंजीकरण आपकी प्रोफ़ाइल डेटाबेस में सहेजता है।",
        },
        category: "whatsapp",
        displayOrder: 2,
      },
    ]);
  }

  await Partner.findOneAndUpdate(
    { name: "SAMPLE Partner Corp" },
    {
      name: "SAMPLE Partner Corp",
      category: "Staffing",
      description: {
        en: "SAMPLE partner listing.",
        hi: "नमूना पार्टनर सूची।",
      },
      status: "published",
      isFeatured: true,
      displayOrder: 1,
    },
    { upsert: true }
  );

  await TrainingProgram.findOneAndUpdate(
    { slug: "sample-interview-prep" },
    {
      title: { en: "SAMPLE Interview Preparation", hi: "नमूना साक्षात्कार तैयारी" },
      slug: "sample-interview-prep",
      description: {
        en: "SAMPLE training program for demo.",
        hi: "डेमो के लिए नमूना प्रशिक्षण कार्यक्रम।",
      },
      duration: "2 weeks",
      status: "published",
      displayOrder: 1,
    },
    { upsert: true }
  );

  await HomepageSection.findOneAndUpdate(
    { key: "why_choose" },
    {
      key: "why_choose",
      title: { en: "Why Choose Us", hi: "हमें क्यों चुनें" },
      isEnabled: true,
      displayOrder: 8,
      status: "published",
      content: {
        items: [
          {
            title: { en: "Easy WhatsApp Registration", hi: "आसान व्हाट्सएप पंजीकरण" },
            description: {
              en: "Register via WhatsApp or website.",
              hi: "व्हाट्सएप या वेबसाइट से पंजीकरण करें।",
            },
          },
        ],
      },
    },
    { upsert: true }
  );

  await NavigationMenu.findOneAndUpdate(
    { location: "header" },
    {
      location: "header",
      items: [
        { label: { en: "Home", hi: "होम" }, href: "/", displayOrder: 1, isVisible: true },
        { label: { en: "About Us", hi: "हमारे बारे में" }, href: "/about", displayOrder: 2, isVisible: true },
        {
          label: { en: "Rojgar Mahotsav", hi: "रोजगार महोत्सव" },
          href: "/mahotsav",
          displayOrder: 3,
          isVisible: true,
          children: [
            { label: { en: "Upcoming Events", hi: "आगामी कार्यक्रम" }, href: "/events", displayOrder: 1, isVisible: true },
            { label: { en: "Mahotsav Full Details", hi: "महोत्सव पूर्ण विवरण" }, href: "/mahotsav-full-details", displayOrder: 2, isVisible: true },
          ],
        },
        { label: { en: "Jobs", hi: "नौकरियाँ" }, href: "/jobs", displayOrder: 4, isVisible: true },
        { label: { en: "Companies", hi: "कंपनियाँ" }, href: "/companies", displayOrder: 5, isVisible: true },
        { label: { en: "Contact Us", hi: "संपर्क" }, href: "/contact", displayOrder: 6, isVisible: true },
      ],
    },
    { upsert: true }
  );

  for (const [slug, titleEn, titleHi, content] of [
    ["about", "About Us", "हमारे बारे में", "SAMPLE about page content for Bharat Rojgar Seva."],
    ["privacy-policy", "Privacy Policy", "गोपनीयता नीति", "SAMPLE privacy policy. Replace before production."],
    ["terms-and-conditions", "Terms and Conditions", "नियम और शर्तें", "SAMPLE terms. Replace before production."],
    ["disclaimer", "Disclaimer", "अस्वीकरण", "SAMPLE disclaimer. Event and job details may change."],
  ] as const) {
    await ContentPage.findOneAndUpdate(
      { slug },
      {
        slug,
        title: { en: titleEn, hi: titleHi },
        content: { en: content, hi: content },
        status: "published",
        pageType: slug === "about" ? "about" : slug.includes("privacy") ? "privacy" : slug.includes("terms") ? "terms" : "disclaimer",
      },
      { upsert: true }
    );
  }

  console.log("Demo seed complete (SAMPLE-labeled content only; no fake candidates/applications).");
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
