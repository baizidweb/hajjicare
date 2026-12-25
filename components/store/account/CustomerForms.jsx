"use client";

import { useActionState } from "react";
import { useState } from "react";
import { saveCustomerAddressAction, updateCustomerProfileAction, deleteCustomerAddressAction, setDefaultCustomerAddressAction, changeCustomerPasswordAction } from "@/actions/customer-actions";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";

const inputClass = "h-11 w-full rounded-md border border-store-border bg-white px-3 text-sm text-store-foreground outline-none transition-colors placeholder:text-store-muted/70 focus:border-store-primary focus:ring-2 focus:ring-store-primary/10";

function Field({ label, name, defaultValue = "", required = false, type = "text", maxLength }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-store-text-secondary">
        {label}{required ? <span className="text-store-danger"> *</span> : null}
      </span>
      <input className={inputClass} name={name} type={type} defaultValue={defaultValue}
        required={required} maxLength={maxLength}
        autoComplete={type === "password" ? (name === "currentPassword" ? "current-password" : "new-password") : undefined} />
    </label>
  );
}

export function PasswordForm() {
  const [state, formAction, pending] = useActionState(changeCustomerPasswordAction, { success: false, message: "" });

  return (
    <form action={formAction} className="rounded-lg border border-store-border bg-white p-5 sm:p-6">
      <h2 className="text-base font-semibold text-store-foreground">Change password</h2>
      <p className="mt-1 text-xs leading-5 text-store-muted">Use a unique password with at least 10 characters.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Current password" name="currentPassword" type="password" required maxLength={128} />
        <span className="hidden sm:block" />
        <Field label="New password" name="newPassword" type="password" required maxLength={128} />
        <Field label="Confirm new password" name="confirmPassword" type="password" required maxLength={128} />
      </div>
      {state.message ? <p role="status" className={"mt-4 text-xs font-medium " + (state.success ? "text-store-success" : "text-store-danger")}>{state.message}</p> : null}
      <div className="mt-5 flex justify-end">
        <button disabled={pending} className="inline-flex h-10 cursor-pointer items-center justify-center rounded-md border border-store-border px-5 text-xs font-semibold text-store-foreground transition-colors hover:border-store-primary hover:text-store-primary disabled:cursor-not-allowed disabled:opacity-60">{pending ? "Updating..." : "Update password"}</button>
      </div>
    </form>
  );
}

export function ProfileForm({ profile }) {
  const [state, formAction, pending] = useActionState(updateCustomerProfileAction, { success: false, message: "" });

  return (
    <form action={formAction} className="rounded-lg border border-store-border bg-white p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-store-foreground">Personal information</h2>
        <p className="mt-1 text-xs leading-5 text-store-muted">Keep your contact details up to date for a smoother delivery experience.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" name="name" defaultValue={profile.name} required maxLength={80} />
        <Field label="Mobile number" name="phone" defaultValue={profile.phone} type="tel" maxLength={20} />
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium text-store-text-secondary">Email address</span>
          <input className={inputClass + " cursor-not-allowed bg-store-background text-store-muted"} value={profile.email} readOnly />
          <span className="mt-1.5 block text-[11px] text-store-muted">Email is your account identity and cannot be edited here.</span>
        </label>
      </div>
      {state.message ? <p role="status" className={"mt-4 text-xs font-medium " + (state.success ? "text-store-success" : "text-store-danger")}>{state.message}</p> : null}
      <div className="mt-5 flex justify-end">
        <button disabled={pending} className="inline-flex h-10 cursor-pointer items-center justify-center rounded-md bg-store-primary px-5 text-xs font-semibold text-white transition-colors hover:bg-brand-deep-green disabled:cursor-not-allowed disabled:opacity-60">
          {pending ? "Saving..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}

const emptyAddress = { label: "Home", name: "", phone: "", email: "", division: "", district: "", area: "", address: "", isDefault: false };

export function AddressManager({ addresses }) {
  const [editing, setEditing] = useState(null);
  const [state, formAction, pending] = useActionState(saveCustomerAddressAction, { success: false, message: "" });
  const current = editing || emptyAddress;

  function startEdit(address) {
    setEditing(address);
    document.getElementById("customer-address-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-store-border bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-store-foreground">Your delivery addresses</h2>
            <p className="mt-1 text-xs text-store-muted">Save up to 10 addresses for faster checkout.</p>
          </div>
          <span className="text-xs tabular-nums text-store-muted">{addresses.length}/10</span>
        </div>
        {addresses.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {addresses.map((address) => (
              <article key={address._id} className="rounded-md border border-store-border p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-store-background text-store-primary"><MapPin size={16} /></span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-store-foreground">{address.label}</p>
                      {address.isDefault ? <span className="text-[10px] font-semibold text-store-success">Default address</span> : null}
                    </div>
                  </div>
                  <button type="button" onClick={() => startEdit(address)} aria-label={"Edit " + address.label} className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-store-muted hover:bg-store-background hover:text-store-primary"><Pencil size={14} /></button>
                </div>
                <p className="mt-3 text-xs font-semibold text-store-foreground">{address.name}</p>
                <p className="mt-1 text-xs text-store-muted">{address.phone}</p>
                <p className="mt-2 text-xs leading-5 text-store-text-secondary">{address.address}, {address.area}, {address.district}, {address.division}</p>
                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-store-border pt-3">
                  {!address.isDefault ? (
                    <form action={setDefaultCustomerAddressAction}>
                      <input type="hidden" name="addressId" value={address._id} />
                      <button className="cursor-pointer text-[11px] font-semibold text-store-primary hover:underline">Make default</button>
                    </form>
                  ) : null}
                  <form action={deleteCustomerAddressAction}>
                    <input type="hidden" name="addressId" value={address._id} />
                    <button className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-store-danger hover:underline"><Trash2 size={12} /> Remove</button>
                  </form>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-md border border-dashed border-store-border bg-store-background/50 px-5 py-8 text-center">
            <MapPin size={22} className="mx-auto text-store-muted" />
            <p className="mt-2 text-sm font-semibold text-store-foreground">No saved addresses yet</p>
            <p className="mt-1 text-xs text-store-muted">Add a delivery address below to make checkout faster.</p>
          </div>
        )}
      </section>

      <form key={editing?._id || "new-address"} id="customer-address-form" action={formAction} className="scroll-mt-24 rounded-lg border border-store-border bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-store-foreground">{editing ? "Edit address" : "Add a new address"}</h2>
            <p className="mt-1 text-xs text-store-muted">Enter a complete Bangladesh delivery address.</p>
          </div>
          {editing ? <button type="button" onClick={() => setEditing(null)} className="cursor-pointer text-xs font-semibold text-store-muted hover:text-store-primary">Cancel edit</button> : null}
        </div>
        <input type="hidden" name="addressId" value={editing?._id || ""} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Address label" name="label" defaultValue={current.label} required maxLength={30} />
          <Field label="Recipient name" name="name" defaultValue={current.name} required maxLength={80} />
          <Field label="Mobile number" name="phone" defaultValue={current.phone} required type="tel" maxLength={20} />
          <Field label="Email (optional)" name="email" defaultValue={current.email} type="email" maxLength={254} />
          <Field label="Division" name="division" defaultValue={current.division} required maxLength={80} />
          <Field label="District" name="district" defaultValue={current.district} required maxLength={80} />
          <Field label="Area / Upazila" name="area" defaultValue={current.area} required maxLength={100} />
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-xs font-medium text-store-text-secondary">Full street address <span className="text-store-danger">*</span></span>
            <textarea name="address" required minLength={5} maxLength={500} defaultValue={current.address} rows={3} placeholder="House, road, block, landmark..." className="min-h-24 w-full resize-y rounded-md border border-store-border bg-white px-3 py-2.5 text-sm text-store-foreground outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/10" />
          </label>
        </div>
        <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs text-store-text-secondary">
          <input type="checkbox" name="isDefault" value="true" defaultChecked={Boolean(current.isDefault)} className="size-4 cursor-pointer accent-store-primary" />
          Set as my default delivery address
        </label>
        {state.message ? <p role="status" className={"mt-4 text-xs font-medium " + (state.success ? "text-store-success" : "text-store-danger")}>{state.message}</p> : null}
        <div className="mt-5 flex justify-end">
          <button disabled={pending} className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md bg-store-primary px-5 text-xs font-semibold text-white hover:bg-brand-deep-green disabled:cursor-not-allowed disabled:opacity-60">
            <Plus size={14} /> {pending ? "Saving..." : editing ? "Update address" : "Save address"}
          </button>
        </div>
      </form>
    </div>
  );
}
