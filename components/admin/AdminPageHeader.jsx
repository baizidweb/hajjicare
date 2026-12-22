"use client";

export default function AdminPageHeader({ title, description, action }) {
  return (
    <header className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold tracking-tight text-store-foreground sm:text-2xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 text-xs leading-5 text-store-muted sm:text-[13px]">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="flex shrink-0 items-center">{action}</div> : null}
    </header>
  );
}
