"use client";

import { useState } from "react";
import SidebarFilter from "@/components/store/catalog/SidebarFilter";
import Toolbar from "@/components/store/catalog/Toolbar";
import ProductGrid from "@/components/store/catalog/ProductGrid";
import Pagination from "@/components/shared/Pagination";

export default function CatalogExperience({ products, pagination, filters }) {
  const [view, setView] = useState("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[230px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)]">
      <SidebarFilter
        {...filters}
        mobileOpen={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
      />
      <section className="min-w-0">
        <Toolbar
          total={pagination.total}
          page={pagination.page}
          limit={pagination.limit}
          view={view}
          onViewChange={setView}
          onFilterClick={() => setMobileFiltersOpen(true)}
        />
        <div className="pt-5">
          <ProductGrid products={products} view={view} />
        </div>
        <div className="mt-8">
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
          />
        </div>
      </section>
    </div>
  );
}
