import type { Metadata } from "next";
import { ManagerShell } from "@/components/manage/ManagerShell";

export const metadata: Metadata = {
  title: "দোকানের হিসাব",
  robots: { index: false, follow: false },
};

export default function ManageLayout({ children }: LayoutProps<"/manage">) {
  return <ManagerShell>{children}</ManagerShell>;
}
