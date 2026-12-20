import { SITE_NAME } from "@/lib/constants/site";

export default function Footer() {
  return (
    <footer className="border-t border-store-border bg-store-surface">
      <div className="store-container py-6">
        <p className="text-sm text-store-muted">
          © {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
