import type { Metadata } from "next";
import { AuthLayout } from "@/features/auth/components/auth-layout";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

const Layout = ({ children }: { children: React.ReactNode }) => (
  <AuthLayout>{children}</AuthLayout>
);

export default Layout;