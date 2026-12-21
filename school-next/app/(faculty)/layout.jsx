export const metadata = {
  title: {
    default: "Faculty Portal",
    template: "%s | Faculty Portal",
  },
  description:
    "Manage department assignments, student submissions, attendance, internal marks, and announcements.",
  robots: { index: false, follow: false },
};

export default function FacultyPortalLayout({ children }) {
  return children;
}
