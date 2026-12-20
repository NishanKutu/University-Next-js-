import StudentSidebarLayout from "@/components/student/StudentSidebarLayout";

export const metadata = {
  title: {
    default: "Student Portal",
    template: "%s | Student Portal",
  },
  description:
    "Access your faculty courses, assignments, announcements, attendance, and semester grades.",
  robots: { index: false, follow: false },
};

export default function StudentPortalLayout({ children }) {
  return <StudentSidebarLayout>{children}</StudentSidebarLayout>;
}
