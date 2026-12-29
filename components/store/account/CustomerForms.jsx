"use client";

import Input from "@/components/ui/form/Input";
import Checkbox from "@/components/ui/form/Checkbox";
import Textarea from "@/components/ui/form/Textarea";

import { useActionState, useState } from "react";
import {
  saveCustomerAddressAction,
  updateCustomerProfileAction,
  deleteCustomerAddressAction,
  setDefaultCustomerAddressAction,
  changeCustomerPasswordAction,
} from "@/actions/customer-actions";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";

function Field({
  label,
  name,
  defaultValue = "",
  required = false,
  type = "text",
  minLength,
  maxLength,
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-small font-medium text-secondary">
        {label}
        {required ? <span className="text-danger"> *</span> : null}
      </span>
      <Input
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        pattern={type === "tel" ? "^(\\+?88)?01[3-9]\\d{8}$" : undefined}
        autoComplete={
          type === "password"
            ? name === "currentPassword"
              ? "current-password"
              : "new-password"
            : undefined
        }
      />
    </label>
  );
}

function FormMessage({ state }) {
  if (!state.message) return null;
  return (
    <p
      role="status"
      className={[
        "mt-4 text-small font-medium",
        state.success ? "text-success" : "text-danger",
      ].join(" ")}
    >
      {state.message}
    </p>
  );
}

export function PasswordForm() {
  const [state, formAction, pending] = useActionState(
    changeCustomerPasswordAction,
    { success: false, message: "" },
  );

  return (
    <form
      action={formAction}
      className="rounded-md border border-border bg-surface p-5 sm:p-6"
    >
      <h2 className="text-subtitle font-semibold text-foreground">
        Change password
      </h2>
      <p className="mt-2 text-small leading-5 text-muted">
        Use a unique password with at least 10 characters.
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field
          label="Current password"
          name="currentPassword"
          type="password"
          required
          maxLength={128}
        />
        <Field
          label="New password"
          name="newPassword"
          type="password"
          required
          minLength={10}
          maxLength={128}
        />
        <Field
          label="Confirm new password"
          name="confirmPassword"
          type="password"
          required
          minLength={10}
          maxLength={128}
        />
      </div>
      <FormMessage state={state} />
      <div className="mt-5 flex justify-end">
        <button
          disabled={pending}
          className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-md border border-border px-5 text-small font-semibold text-foreground transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Updating..." : "Update password"}
        </button>
      </div>
    </form>
  );
}

export function ProfileForm({ profile }) {
  const [state, formAction, pending] = useActionState(
    updateCustomerProfileAction,
    { success: false, message: "" },
  );

  return (
    <form
      action={formAction}
      className="rounded-md border border-border bg-surface p-5 sm:p-6"
    >
      <div className="mb-5">
        <h2 className="text-subtitle font-semibold text-foreground">
          Personal information
        </h2>
        <p className="mt-2 text-small leading-5 text-muted">
          Keep your contact details up to date for a smoother delivery
          experience.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Full name"
          name="name"
          defaultValue={profile.name}
          required
          minLength={2}
          maxLength={80}
        />
        <Field
          label="Mobile number"
          name="phone"
          defaultValue={profile.phone}
          type="tel"
          maxLength={20}
        />
        <label className="block sm:col-span-2">
          <span className="mb-2 block text-small font-medium text-secondary">
            Email address
          </span>
          <Input
            className="cursor-not-allowed bg-background text-muted"
            value={profile.email}
            readOnly
          />
          <span className="mt-2 block text-small text-muted">
            Email is your account identity and cannot be edited here.
          </span>
        </label>
      </div>
      <FormMessage state={state} />
      <div className="mt-5 flex justify-end">
        <button
          disabled={pending}
          className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-md bg-primary px-5 text-small font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Saving..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}

const emptyAddress = {
  label: "Home",
  name: "",
  phone: "",
  email: "",
  division: "",
  district: "",
  area: "",
  address: "",
  isDefault: false,
};

export function AddressManager({ addresses }) {
  const [editing, setEditing] = useState(null);
  const [state, formAction, pending] = useActionState(
    saveCustomerAddressAction,
    { success: false, message: "" },
  );
  const current = editing || emptyAddress;

  function startEdit(address) {
    setEditing(address);
    document
      .getElementById("customer-address-form")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="space-y-5">
      <section className="rounded-md border border-border bg-surface p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-subtitle font-semibold text-foreground">
              Your delivery addresses
            </h2>
            <p className="mt-2 text-small text-muted">
              Save up to 10 addresses for faster checkout.
            </p>
          </div>
          <span className="shrink-0 text-small tabular-nums text-muted">
            {addresses.length}/10
          </span>
        </div>

        {addresses.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {addresses.map((address) => (
              <article
                key={address._id}
                className="rounded-md border border-border p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-primary">
                      <MapPin size={18} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-small font-semibold text-foreground">
                        {address.label}
                      </p>
                      {address.isDefault ? (
                        <span className="text-small font-medium text-success">
                          Default address
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => startEdit(address)}
                    aria-label={"Edit " + address.label}
                    className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-background hover:text-primary"
                  >
                    <Pencil size={16} />
                  </button>
                </div>
                <p className="mt-4 text-small font-semibold text-foreground">
                  {address.name}
                </p>
                <p className="mt-1 text-small text-muted">{address.phone}</p>
                <p className="mt-3 text-small leading-5 text-secondary">
                  {address.address}, {address.area}, {address.district},{" "}
                  {address.division}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  {!address.isDefault ? (
                    <form action={setDefaultCustomerAddressAction}>
                      <Input
                        type="hidden"
                        name="addressId"
                        value={address._id}
                      />
                      <button className="cursor-pointer text-small font-semibold text-primary hover:underline">
                        Make default
                      </button>
                    </form>
                  ) : null}
                  <form action={deleteCustomerAddressAction}>
                    <Input type="hidden" name="addressId" value={address._id} />
                    <button className="inline-flex cursor-pointer items-center gap-2 text-small font-medium text-danger hover:underline">
                      <Trash2 size={15} /> Remove
                    </button>
                  </form>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-md border border-dashed border-border bg-background px-5 py-9 text-center">
            <MapPin size={24} className="mx-auto text-muted" />
            <p className="mt-3 text-body font-semibold text-foreground">
              No saved addresses yet
            </p>
            <p className="mt-2 text-small text-muted">
              Add a delivery address below to make checkout faster.
            </p>
          </div>
        )}
      </section>

      <form
        key={editing?._id || "new-address"}
        id="customer-address-form"
        action={formAction}
        className="scroll-mt-24 rounded-md border border-border bg-surface p-5 sm:p-6"
      >
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-subtitle font-semibold text-foreground">
              {editing ? "Edit address" : "Add a new address"}
            </h2>
            <p className="mt-2 text-small text-muted">
              Enter a complete Bangladesh delivery address.
            </p>
          </div>
          {editing ? (
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="cursor-pointer text-small font-semibold text-muted hover:text-primary"
            >
              Cancel edit
            </button>
          ) : null}
        </div>
        <Input type="hidden" name="addressId" value={editing?._id || ""} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Address label"
            name="label"
            defaultValue={current.label}
            required
            maxLength={30}
          />
          <Field
            label="Recipient name"
            name="name"
            defaultValue={current.name}
            required
            maxLength={80}
          />
          <Field
            label="Mobile number"
            name="phone"
            defaultValue={current.phone}
            required
            type="tel"
            maxLength={20}
          />
          <Field
            label="Email (optional)"
            name="email"
            defaultValue={current.email}
            type="email"
            maxLength={254}
          />
          <Field
            label="Division"
            name="division"
            defaultValue={current.division}
            required
            maxLength={80}
          />
          <Field
            label="District"
            name="district"
            defaultValue={current.district}
            required
            maxLength={80}
          />
          <Field
            label="Area / Upazila"
            name="area"
            defaultValue={current.area}
            required
            maxLength={100}
          />
          <label className="block sm:col-span-2">
            <span className="mb-2 block text-small font-medium text-secondary">
              Full street address <span className="text-danger">*</span>
            </span>
            <Textarea
              name="address"
              required
              minLength={5}
              maxLength={500}
              defaultValue={current.address}
              rows={3}
              placeholder="House, road, block, landmark..."
              className="min-h-24"
            />
          </label>
        </div>
        <label className="mt-5 flex cursor-pointer items-center gap-3 text-small text-secondary">
          <Checkbox
            name="isDefault"
            value="true"
            defaultChecked={Boolean(current.isDefault)}
          />
          Set as my default delivery address
        </label>
        <FormMessage state={state} />
        <div className="mt-5 flex justify-end">
          <button
            disabled={pending}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-primary px-5 text-small font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus size={16} />{" "}
            {pending
              ? "Saving..."
              : editing
                ? "Update address"
                : "Save address"}
          </button>
        </div>
      </form>
    </div>
  );
}
