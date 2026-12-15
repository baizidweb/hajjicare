import StorefrontHeader from "@/components/storefront/StorefrontHeader";
import StorefrontFooter from "@/components/storefront/StorefrontFooter";
import { getHeaderNavigationItems } from "@/services/navigationService";
import { getFooterCategories } from "@/services/categoryService";
export default async function StorefrontShell({ children }) {
  const [navigationItems, categories] = await Promise.all([
    getHeaderNavigationItems(),
    getFooterCategories(8),
  ]);
  const safeItems = navigationItems.map((item) => ({
    _id: item._id.toString(),
    label: item.label,
    href: item.href,
    sortOrder: item.sortOrder,
    openInNewTab: item.openInNewTab,
  }));
  return (
    <>
      <StorefrontHeader navigationItems={safeItems} />
      {children}
      <StorefrontFooter categories={categories} />
    </>
  );
}
