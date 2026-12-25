"use client";

import { useActionState, useEffect, useState } from "react";
import { placeOrderAction } from "@/actions/checkout-actions";
import bangladeshLocations from "@/data/bangladesh-locations.json";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  CreditCard,
  LockKeyhole,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react";
import { useCart } from "@/components/store/cart/CartProvider";

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

const inputClass =
  "h-11 w-full rounded-md border border-store-border bg-white px-3 text-sm text-store-foreground outline-none transition-colors placeholder:text-store-muted/70 focus:border-store-primary focus:ring-2 focus:ring-store-primary/10";

function SearchableLocationField({
  label,
  value,
  options,
  placeholder,
  disabled = false,
  onChange,
}) {
  const [query, setQuery] = useState(value || "");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) setQuery(value || "");
  }, [value, open]);

  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredOptions = options.filter((option) =>
    (option.name + " " + option.bnName).toLocaleLowerCase().includes(normalizedQuery)
  );

  function selectOption(option) {
    onChange(option.name);
    setQuery(option.name);
    setOpen(false);
  }

  return (
    <label className="relative block">
      <span className="mb-1.5 block text-xs font-medium text-store-text-secondary">
        {label}<span className="text-store-danger"> *</span>
      </span>
      <input
        className={inputClass}
        value={open ? query : value || query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
          if (!event.target.value) onChange("");
        }}
        onFocus={() => {
          setQuery("");
          setOpen(true);
        }}
        onBlur={() => window.setTimeout(() => {
          setOpen(false);
          setQuery(value || "");
        }, 120)}
        placeholder={placeholder}
        autoComplete="new-password"
        data-lpignore="true"
        data-1p-ignore="true"
        disabled={disabled}
        required
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
      />
      {open && !disabled ? (
        <div className="absolute inset-x-0 top-full z-30 mt-1 max-h-56 overflow-y-auto rounded-md border border-store-border bg-white py-1">
          {filteredOptions.length ? filteredOptions.map((option) => (
            <button
              key={option.name}
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => selectOption(option)}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-2 text-left text-xs text-store-foreground transition-colors hover:bg-store-background"
            >
              <span>{option.name}</span>
              <span className="text-[10px] text-store-muted">{option.bnName} · {option.type === "thana" ? "Thana" : "Upazila"}</span>
            </button>
          )) : (
            <p className="px-3 py-3 text-xs text-store-muted">No matching location found.</p>
          )}
        </div>
      ) : null}
    </label>
  );
}

function AddressFields({ prefix = "shipping", values, onChange }) {
  const field = (name, label, placeholder, required = true, type = "text") => (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-store-text-secondary">
        {label}
        {required ? <span className="text-store-danger"> *</span> : null}
      </span>
      <input
        className={inputClass}
        type={type}
        name={prefix + name}
        value={values[name] || ""}
        onChange={(event) => onChange(name, event.target.value)}
        placeholder={placeholder}
        required={required}
        autoComplete={name === "name" ? "name" : name === "phone" ? "tel" : name === "email" ? "email" : "off"}
        pattern={name === "phone" ? "^(\\+?88)?01[3-9]\\d{8}$" : undefined}
        inputMode={name === "phone" ? "tel" : undefined}
      />
    </label>
  );

  const selectedDivision = bangladeshLocations.divisions.find(
    (division) => division.name === values.division
  );
  const districts = selectedDivision?.districts || [];
  const selectedDistrict = districts.find(
    (district) => district.name === values.district
  );
  const areas = selectedDistrict?.upazilas || [];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {field("name", "Full name", "Enter recipient name")}
      {field("phone", "Phone number", "01XXXXXXXXX", true, "tel")}
      {field("email", "Email address", "name@example.com", false, "email")}
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-store-text-secondary">
          Division<span className="text-store-danger"> *</span>
        </span>
        <select
          className={inputClass}
          value={values.division}
          onChange={(event) => {
            onChange("division", event.target.value);
            onChange("district", "");
            onChange("area", "");
          }}
          required
        >
          <option value="">Select division</option>
          {bangladeshLocations.divisions.map((division) => (
            <option key={division.name} value={division.name}>
              {division.name} — {division.bnName}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-store-text-secondary">
          District<span className="text-store-danger"> *</span>
        </span>
        <select
          className={inputClass}
          name={prefix + "district"}
          value={values.district}
          onChange={(event) => {
            onChange("district", event.target.value);
            onChange("area", "");
          }}
          disabled={!selectedDivision}
          required
          autoComplete="off"
        >
          <option value="">
            {selectedDivision ? "Select district" : "Select division first"}
          </option>
          {districts.map((district) => (
            <option key={district.name} value={district.name}>
              {district.name} — {district.bnName}
            </option>
          ))}
        </select>
      </label>
      <SearchableLocationField
        label="Area / Thana"
        value={values.area}
        options={areas}
        placeholder={values.district ? "Search area / thana..." : "Select district first"}
        disabled={!selectedDistrict}
        onChange={(value) => onChange("area", value)}
      />
      <label className="block sm:col-span-2">
        <span className="mb-1.5 block text-xs font-medium text-store-text-secondary">
          Street address <span className="text-store-danger">*</span>
        </span>
        <textarea
          className="min-h-[88px] w-full resize-y rounded-md border border-store-border bg-white px-3 py-2.5 text-sm text-store-foreground outline-none transition-colors placeholder:text-store-muted/70 focus:border-store-primary focus:ring-2 focus:ring-store-primary/10"
          name={prefix + "address"}
          value={values.address || ""}
          onChange={(event) => onChange("address", event.target.value)}
          placeholder="House, road, block, landmark..."
          required
          rows={3}
        />
      </label>
    </div>
  );
}

const emptyAddress = {
  name: "",
  phone: "",
  email: "",
  division: "",
  district: "",
  area: "",
  address: "",
};

export default function CheckoutForm({ savedAddresses = [], currentUser = null }) {
  const { items, subtotal, ready, clearCart } = useCart();
  const [orderState, formAction, pending] = useActionState(placeOrderAction, { success: false, message: "", orderNumber: "" });
  const defaultAddress = savedAddresses.find((address) => address.isDefault) || savedAddresses[0] || null;
  const [checkoutToken, setCheckoutToken] = useState("");
  const [shipping, setShipping] = useState(() => ({
    ...emptyAddress,
    name: defaultAddress?.name || currentUser?.name || "",
    phone: defaultAddress?.phone || currentUser?.phone || "",
    email: defaultAddress?.email || currentUser?.email || "",
    division: defaultAddress?.division || "",
    district: defaultAddress?.district || "",
    area: defaultAddress?.area || "",
    address: defaultAddress?.address || "",
  }));
  const [billing, setBilling] = useState(emptyAddress);
  const [billingOpen, setBillingOpen] = useState(false);
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [payment, setPayment] = useState("cod");
  const [notes, setNotes] = useState("");
  useEffect(() => {
    if (!ready || orderState.success || !items.length) return;

    const storageKey = "hajjicare_checkout_token";
    const fingerprintKey = "hajjicare_checkout_fingerprint";
    const fingerprint = JSON.stringify(
      items.map((item) => ({ productId: item.productId, quantity: item.quantity, expectedPrice: item.price }))
        .sort((a, b) => a.productId.localeCompare(b.productId)),
    );

    try {
      const savedToken = window.sessionStorage.getItem(storageKey);
      const savedFingerprint = window.sessionStorage.getItem(fingerprintKey);
      if (savedToken && savedFingerprint === fingerprint) {
        setCheckoutToken(savedToken);
        return;
      }

      const token = window.crypto?.randomUUID?.() || (
        Date.now().toString(16) + "-" + Math.random().toString(16).slice(2) + "-" + Math.random().toString(16).slice(2)
      );
      window.sessionStorage.setItem(storageKey, token);
      window.sessionStorage.setItem(fingerprintKey, fingerprint);
      setCheckoutToken(token);
    } catch {
      setCheckoutToken(window.crypto?.randomUUID?.() || "");
    }
  }, [ready, items, orderState.success]);

  useEffect(() => {
    if (orderState.success) {
      clearCart();
      try {
        window.sessionStorage.removeItem("hajjicare_checkout_token");
        window.sessionStorage.removeItem("hajjicare_checkout_fingerprint");
      } catch {
        // Storage may be unavailable in private browsing contexts.
      }
    }
  }, [orderState.success, clearCart]);

  function updateAddress(setter, field, value) {
    setter((current) => ({ ...current, [field]: value }));
  }


  if (!ready) {
    return (
      <main className="store-container py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 rounded-md bg-store-background" />
          <div className="h-56 rounded-md bg-store-background" />
        </div>
      </main>
    );
  }

  if (orderState.success) {
    return (
      <main className="store-container flex min-h-[65vh] items-center justify-center py-10 sm:py-16">
        <section className="w-full max-w-2xl overflow-hidden rounded-lg border border-store-border bg-white">
          <div className="px-5 pb-7 pt-9 text-center sm:px-10 sm:pb-9 sm:pt-12">
            <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-store-primary/10 text-store-primary ring-8 ring-store-primary/[0.04] sm:size-20">
              <Check size={34} strokeWidth={2.5} />
            </span>
            <p className="mt-7 text-[11px] font-bold uppercase tracking-[0.2em] text-store-primary">
              Thank you for shopping with HajjiCare
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-store-foreground sm:text-3xl">
              Your order is confirmed!
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-store-muted">
              We have received your order. Our team will contact you shortly to
              confirm your delivery details.
            </p>

            <div className="mx-auto mt-7 max-w-md rounded-lg border border-store-border bg-store-background/70 px-4 py-4 text-left sm:px-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-store-muted">
                Your order number
              </p>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <p className="break-all text-lg font-bold tracking-wide text-store-foreground sm:text-xl">
                  {orderState.orderNumber}
                </p>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-store-primary/10 px-2.5 py-1 text-[10px] font-semibold text-store-primary">
                  <span className="size-1.5 rounded-full bg-store-primary" />
                  Order received
                </span>
              </div>
              <p className="mt-2 text-[11px] leading-5 text-store-muted">
                Keep this number handy to track your order or contact our team.
              </p>
            </div>

            <div className="mx-auto mt-7 max-w-md text-left">
              <h2 className="text-sm font-semibold text-store-foreground">
                What happens next?
              </h2>
              <ol className="mt-4 grid gap-4 sm:grid-cols-3">
                <li className="flex gap-3 sm:block">
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-store-background text-store-primary">
                    <Check size={15} />
                  </span>
                  <span className="block">
                    <span className="mt-0.5 block text-xs font-semibold text-store-foreground sm:mt-3">
                      Order received
                    </span>
                    <span className="mt-1 block text-[11px] leading-4 text-store-muted">
                      Your order is safely submitted.
                    </span>
                  </span>
                </li>
                <li className="flex gap-3 sm:block">
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-store-border bg-white text-store-primary">
                    <span className="text-xs font-bold">2</span>
                  </span>
                  <span className="block">
                    <span className="mt-0.5 block text-xs font-semibold text-store-foreground sm:mt-3">
                      Confirmation call
                    </span>
                    <span className="mt-1 block text-[11px] leading-4 text-store-muted">
                      Our team will verify your order and address.
                    </span>
                  </span>
                </li>
                <li className="flex gap-3 sm:block">
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-store-border bg-white text-store-primary">
                    <span className="text-xs font-bold">3</span>
                  </span>
                  <span className="block">
                    <span className="mt-0.5 block text-xs font-semibold text-store-foreground sm:mt-3">
                      Delivery
                    </span>
                    <span className="mt-1 block text-[11px] leading-4 text-store-muted">
                      Pay on delivery when your parcel arrives.
                    </span>
                  </span>
                </li>
              </ol>
            </div>

            <div className="mt-8 flex flex-col justify-center gap-2 sm:flex-row">
              {currentUser ? (
                <Link
                  href={"/account/orders/" + orderState.orderNumber}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-store-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-deep-green"
                >
                  View order details <ArrowLeft size={15} className="rotate-180" />
                </Link>
              ) : (
                <Link
                  href="/track-order"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-store-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-deep-green"
                >
                  Track your order <ArrowLeft size={15} className="rotate-180" />
                </Link>
              )}
              <Link
                href="/shop"
                className="inline-flex h-11 items-center justify-center rounded-md border border-store-border bg-white px-6 text-sm font-semibold text-store-foreground transition-colors hover:bg-store-background"
              >
                Continue shopping
              </Link>
            </div>
            <p className="mt-5 text-[11px] leading-5 text-store-muted">
              Need help? Please keep your order number ready when contacting
              customer support.
            </p>
          </div>
          <div className="border-t border-store-border bg-store-background/50 px-5 py-3 text-center text-[10px] text-store-muted sm:px-8">
            Thank you for choosing HajjiCare for your Hajj and Umrah essentials.
          </div>
        </section>
      </main>
    );
  }

  if (!items.length) {
    return (
      <main className="store-container flex min-h-[55vh] flex-col items-center justify-center py-16 text-center">
        <span className="inline-flex size-16 items-center justify-center rounded-full bg-store-background text-store-primary">
          <PackageCheck size={28} />
        </span>
        <h1 className="mt-5 text-xl font-semibold text-store-foreground">
          Your cart is empty
        </h1>
        <p className="mt-2 max-w-sm text-sm leading-6 text-store-muted">
          Add products to your cart before continuing to checkout.
        </p>
        <Link
          href="/shop"
          className="mt-5 inline-flex h-11 items-center justify-center rounded-md bg-store-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-deep-green"
        >
          Continue shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="store-container py-7 sm:py-10">
      <div className="mb-7">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-store-muted transition-colors hover:text-store-primary"
        >
          <ArrowLeft size={14} /> Continue shopping
        </Link>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-store-primary">
              HajjiCare checkout
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-store-foreground sm:text-3xl">
              Complete your order
            </h1>
            <p className="mt-1.5 text-sm text-store-muted">
              A few details and your essentials will be on their way.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-md bg-store-background px-3 py-2 text-[11px] font-medium text-store-text-secondary">
            <LockKeyhole size={13} className="text-store-primary" /> Secure
            checkout
          </div>
        </div>
      </div>

      <form
        action={formAction}
        className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.85fr)]"
      >
        <input type="hidden" name="cartItems" value={JSON.stringify(items.map((item) => ({ productId: item.productId, quantity: item.quantity, expectedPrice: item.price })))} />
        <input type="hidden" name="shippingAddress" value={JSON.stringify(shipping)} />
        <input type="hidden" name="billingAddress" value={JSON.stringify(sameAsShipping ? shipping : billing)} />
        <input type="hidden" name="paymentMethod" value={payment} />
        <input type="hidden" name="notes" value={notes} />
        <input type="hidden" name="checkoutToken" value={checkoutToken} />
        <div className="min-w-0 space-y-5">
          <section className="rounded-md border border-store-border bg-white">
            <div className="flex items-center justify-between border-b border-store-border-muted px-4 py-4 sm:px-5">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-9 items-center justify-center rounded-md bg-store-background text-store-primary">
                  <PackageCheck size={18} />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-store-foreground">
                    Your products
                  </h2>
                  <p className="mt-0.5 text-[11px] text-store-muted">
                    {items.length} {items.length === 1 ? "product" : "products"}{" "}
                    · {items.reduce((sum, item) => sum + item.quantity, 0)}{" "}
                    items
                  </p>
                </div>
              </div>
              <Link
                href="/shop"
                className="text-xs font-semibold text-store-primary hover:underline"
              >
                Edit cart
              </Link>
            </div>
            <div className="divide-y divide-store-border-muted px-4 sm:px-5">
              {items.map((item) => (
                <article
                  key={item.productId}
                  className="flex items-center gap-3 py-4"
                >
                  <div className="relative size-[68px] shrink-0 overflow-hidden rounded-md bg-store-background">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        unoptimized
                        sizes="68px"
                        className="object-cover"
                      />
                    ) : null}
                    <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-store-primary text-[10px] font-semibold text-white">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-semibold leading-5 text-store-foreground">
                      {item.name}
                    </p>
                    <p className="mt-1 text-xs text-store-muted">
                      Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold tabular-nums text-store-foreground">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-md border border-store-border bg-white p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-3">
              <span className="inline-flex size-9 items-center justify-center rounded-md bg-store-background text-store-primary">
                <MapPin size={18} />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-store-foreground">
                  Shipping address
                </h2>
                <p className="mt-0.5 text-[11px] text-store-muted">
                  Where should we deliver your order?
                </p>
              </div>
            </div>
            {savedAddresses.length ? (
              <label className="mb-4 block">
                <span className="mb-1.5 block text-xs font-medium text-store-text-secondary">Use a saved address</span>
                <select
                  defaultValue={defaultAddress?._id || ""}
                  onChange={(event) => {
                    const address = savedAddresses.find((item) => item._id === event.target.value);
                    if (address) setShipping({ ...emptyAddress, ...address });
                    else setShipping({ ...emptyAddress, name: currentUser?.name || "", email: currentUser?.email || "", phone: currentUser?.phone || "" });
                  }}
                  className={inputClass}
                >
                  <option value="">Enter a new address</option>
                  {savedAddresses.map((address) => (
                    <option key={address._id} value={address._id}>{address.label} — {address.name}, {address.district}</option>
                  ))}
                </select>
              </label>
            ) : null}
            <AddressFields
              values={shipping}
              onChange={(field, value) =>
                updateAddress(setShipping, field, value)
              }
            />
            <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-xs text-store-text-secondary">
              <input
                type="checkbox"
                checked={sameAsShipping}
                onChange={(event) => { setSameAsShipping(event.target.checked); if (!event.target.checked) setBillingOpen(true); }}
                className="mt-0.5 size-4 cursor-pointer accent-store-primary"
              />
              Billing address is the same as shipping address
            </label>
          </section>

          <section className="overflow-hidden rounded-md border border-store-border bg-white">
            <button
              type="button"
              onClick={() => setBillingOpen((open) => !open)}
              aria-expanded={billingOpen}
              className="flex w-full cursor-pointer items-center justify-between gap-3 p-4 text-left transition-colors hover:bg-store-background/50 sm:px-5"
            >
              <span>
                <span className="block text-sm font-semibold text-store-foreground">
                  Billing address
                </span>
                <span className="mt-1 block text-[11px] text-store-muted">
                  {sameAsShipping
                    ? "Same as shipping address"
                    : "Use a different billing address"}
                </span>
              </span>
              <span className="inline-flex size-8 items-center justify-center rounded-md border border-store-border text-store-muted">
                {billingOpen ? (
                  <ChevronUp size={16} />
                ) : (
                  <ChevronDown size={16} />
                )}
              </span>
            </button>
            {billingOpen ? (
              <div className="border-t border-store-border-muted p-4 sm:p-5">
                <label className="mb-4 flex cursor-pointer items-center gap-2.5 text-xs text-store-text-secondary">
                  <input
                    type="checkbox"
                    checked={sameAsShipping}
                    onChange={(event) => {
                      setSameAsShipping(event.target.checked);
                      if (!event.target.checked) setBillingOpen(true);
                    }}
                    className="size-4 cursor-pointer accent-store-primary"
                  />
                  Same as shipping address
                </label>
                {!sameAsShipping ? (
                  <AddressFields
                    prefix="billing"
                    values={billing}
                    onChange={(field, value) =>
                      updateAddress(setBilling, field, value)
                    }
                  />
                ) : null}
              </div>
            ) : null}
          </section>

          <section className="rounded-md border border-store-border bg-white p-4 sm:p-5">
            <h2 className="text-sm font-semibold text-store-foreground">
              Order note{" "}
              <span className="font-normal text-store-muted">(optional)</span>
            </h2>
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              maxLength={500}
              rows={3}
              placeholder="Any delivery instructions? (e.g. landmark, preferred time)"
              className="mt-3 min-h-[82px] w-full resize-y rounded-md border border-store-border bg-white px-3 py-2.5 text-sm text-store-foreground outline-none transition-colors placeholder:text-store-muted/70 focus:border-store-primary focus:ring-2 focus:ring-store-primary/10"
            />
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24">
          <section className="rounded-md border border-store-border bg-white p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex size-9 items-center justify-center rounded-md bg-store-background text-store-primary">
                <Wallet size={18} />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-store-foreground">
                  Payment method
                </h2>
                <p className="mt-0.5 text-[11px] text-store-muted">
                  Choose how you would like to pay.
                </p>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors ${payment === "cod" ? "border-store-primary bg-store-primary/[0.04]" : "border-store-border hover:border-store-primary/40"}`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={payment === "cod"}
                  onChange={() => setPayment("cod")}
                  className="mt-0.5 size-4 cursor-pointer accent-store-primary"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-store-foreground">
                    Cash on Delivery
                  </span>
                  <span className="mt-1 block text-[11px] leading-4 text-store-muted">
                    Pay when your order arrives.
                  </span>
                </span>
                <Truck size={17} className="shrink-0 text-store-primary" />
              </label>
            
              <label className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors ${payment === "online" ? "border-store-primary bg-store-primary/[0.04]" : "border-store-border hover:border-store-primary/40"}`}>
                <input
                  type="radio"
                  name="payment"
                  value="online"
                  checked={payment === "online"}
                  onChange={() => setPayment("online")}
                  className="mt-0.5 size-4 cursor-pointer accent-store-primary"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-store-foreground">Online payment</span>
                  <span className="mt-1 block text-[11px] leading-4 text-store-muted">bKash, Nagad and cards via secure gateway.</span>
                  <span className="mt-2 flex flex-wrap gap-1.5">
                    <span className="rounded-sm bg-[#E2136E]/10 px-2 py-1 text-[10px] font-bold text-[#C2185B]">bKash</span>
                    <span className="rounded-sm bg-[#F58220]/10 px-2 py-1 text-[10px] font-bold text-[#C66A13]">Nagad</span>
                    <span className="rounded-sm bg-store-background px-2 py-1 text-[10px] font-semibold text-store-text-secondary">Cards</span>
                  </span>
                </span>
                <CreditCard size={17} className="shrink-0 text-store-muted" />
              </label>           
            {payment === "online" ? (
              <p className="mt-3 rounded-md bg-store-background p-3 text-[11px] leading-5 text-store-muted">
                Online payment gateway setup is required before this option can
                accept payments.
              </p>
            ) : null}
            </div>
          </section>

          <section className="rounded-md border border-store-border bg-white p-4 sm:p-5">
            <h2 className="text-sm font-semibold text-store-foreground">
              Order summary
            </h2>
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-3 text-store-text-secondary">
                <span>Subtotal</span>
                <span className="font-semibold tabular-nums text-store-foreground">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 text-store-text-secondary">
                <span>Shipping</span>
                <span className="text-right text-[11px] text-store-muted">
                  Confirmed after address
                </span>
              </div>
              <div className="border-t border-dashed border-store-border pt-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold text-store-foreground">
                    Estimated total
                  </span>
                  <span className="text-lg font-bold tabular-nums text-store-primary">
                    {formatPrice(subtotal)}+
                  </span>
                </div>
                <p className="mt-1 text-[10px] leading-4 text-store-muted">
                  Final total includes the delivery charge, confirmed by our
                  team.
                </p>
              </div>
            </div>
            <button
              type="submit"
              disabled={payment !== "cod" || pending || !checkoutToken}
              className="mt-5 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-store-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-deep-green disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending ? "Placing order..." : "Place order"} <span aria-hidden="true">→</span>
            </button>
            {payment === "online" ? (
              <p className="mt-2 text-center text-[10px] text-store-muted">
                Online checkout is not active yet.
              </p>
            ) : null}
            {orderState.message ? (
              <p role="alert" className="mt-3 rounded-md border border-store-border bg-store-background p-3 text-[11px] leading-5 text-store-text-secondary">
                {orderState.message}
              </p>
            ) : null}
            <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-store-muted">
              <ShieldCheck size={13} className="text-store-primary" /> Your
              information is kept secure.
            </div>
          </section>
        </aside>
      </form>
    </main>
  );
}
