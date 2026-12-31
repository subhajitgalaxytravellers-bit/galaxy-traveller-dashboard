import { IconBrandWhatsapp, IconMail, IconPhone } from "@tabler/icons-react";

// Rows may arrive nested ({ payment: { totalAmount } }) or flattened ("payment.totalAmount").
const get = (row, path) => {
  if (!row) return undefined;
  if (row[path] !== undefined) return row[path];
  return path.split(".").reduce((acc, k) => (acc == null ? undefined : acc[k]), row);
};

const inr = (n) =>
  n == null || n === "" || Number.isNaN(Number(n))
    ? "—"
    : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(n));

const date = (d) => {
  if (!d) return "—";
  const dt = new Date(d);
  return Number.isNaN(dt.getTime())
    ? "—"
    : dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

const digits = (p = "") => String(p).replace(/\D/g, "");

const PAYMENT_TONE = {
  paid: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  partial: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  failed: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  refund_pending: "bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300",
  refunded: "bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300",
  cancelled: "bg-muted text-muted-foreground",
};

function Section({ title, children }) {
  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3>
      <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">{children}</dl>
    </section>
  );
}

function Item({ label, children, full = false }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 break-words text-sm font-medium text-foreground">{children ?? "—"}</dd>
    </div>
  );
}

export default function BookingSummary({ row }) {
  const name = get(row, "contactInfo.name");
  const email = get(row, "contactInfo.email");
  const phone = get(row, "contactInfo.phone");
  const phoneDigits = digits(phone);
  const waDigits = phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits;
  const adults = Number(get(row, "guests.adults") || 0);
  const children = Number(get(row, "guests.children") || 0);
  const paymentStatus = get(row, "payment.paymentStatus");
  const coupon = get(row, "appliedCoupon.code");
  const cancelReason = get(row, "cancellationReason") || get(row, "rejectionReason");

  return (
    <div className="grid gap-4">
      <Section title="Guest">
        <Item label="Name">{name}</Item>
        <Item label="Phone">
          {phone ? (
            <span className="flex flex-wrap items-center gap-3">
              <a href={`tel:+${waDigits}`} className="inline-flex items-center gap-1 text-primary hover:underline">
                <IconPhone className="h-4 w-4" /> {phone}
              </a>
              <a
                href={`https://wa.me/${waDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-emerald-700 hover:underline dark:text-emerald-400">
                <IconBrandWhatsapp className="h-4 w-4" /> WhatsApp
              </a>
            </span>
          ) : null}
        </Item>
        <Item label="Email">
          {email ? (
            <a href={`mailto:${email}`} className="inline-flex items-center gap-1 text-primary hover:underline">
              <IconMail className="h-4 w-4" /> {email}
            </a>
          ) : null}
        </Item>
        <Item label="State">{get(row, "contactInfo.state")}</Item>
        {get(row, "contactInfo.address") && <Item label="Address" full>{get(row, "contactInfo.address")}</Item>}
        {get(row, "contactInfo.gstin") && <Item label="GSTIN">{get(row, "contactInfo.gstin")}</Item>}
      </Section>

      <Section title="Trip">
        <Item label="Tour" full>{get(row, "tourName")}</Item>
        <Item label="Dates">
          {date(get(row, "startDate"))} – {date(get(row, "endDate"))}
        </Item>
        <Item label="Travellers">
          {get(row, "totalPersons") ?? adults + children} ({adults} adult{adults === 1 ? "" : "s"}
          {children ? `, ${children} child${children === 1 ? "" : "ren"}` : ""})
        </Item>
        <Item label="Booking ID">{get(row, "bookingId") || get(row, "customId")}</Item>
        <Item label="Invoice">{get(row, "invoiceId")}</Item>
      </Section>

      <Section title="Payment">
        <Item label="Total">{inr(get(row, "payment.totalAmount"))}</Item>
        <Item label="Paid">{inr(get(row, "payment.amountPaid"))}</Item>
        <Item label="Remaining">{inr(get(row, "payment.remainingAmount"))}</Item>
        <Item label="Status">
          {paymentStatus ? (
            <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${PAYMENT_TONE[paymentStatus] || "bg-muted text-foreground"}`}>
              {String(paymentStatus).replace(/_/g, " ")}
            </span>
          ) : null}
        </Item>
        <Item label="Mode">
          {get(row, "payment.paymentMode") === "partial" ? "Part payment" : get(row, "payment.paymentMode") ? "Full payment" : null}
        </Item>
        {Number(get(row, "payment.discountAmount")) > 0 && (
          <Item label={coupon ? `Discount (${coupon})` : "Discount"}>{inr(get(row, "payment.discountAmount"))}</Item>
        )}
        {Number(get(row, "payment.gstAmount")) > 0 && (
          <Item label={`GST (${get(row, "payment.gstRate") || 0}%)`}>{inr(get(row, "payment.gstAmount"))}</Item>
        )}
        <Item label="Razorpay payment ID" full>
          <span className="font-mono text-xs">{get(row, "payment.razorpay.paymentId")}</span>
        </Item>
      </Section>

      {cancelReason && (
        <Section title="Cancellation">
          <Item label="Reason" full>{cancelReason}</Item>
          {Number(get(row, "refundInfo.amount")) > 0 && (
            <Item label="Refund">{inr(get(row, "refundInfo.amount"))}</Item>
          )}
        </Section>
      )}
    </div>
  );
}
