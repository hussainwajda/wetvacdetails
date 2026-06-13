import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  MapPin,
  X,
} from "lucide-react";
import { toast } from "sonner";

type VehicleType = "coupe" | "suv";
type Step = 1 | 2 | 3 | 4 | 5;

type PackageTier = {
  id: "essential" | "signature" | "elite";
  eyebrow: string;
  name: string;
  description: string;
  duration: string;
  prices: Record<VehicleType, number>;
  bullets: string[];
  fullDetails: string[];
  popular?: boolean;
};

type AddOn = {
  id: string;
  name: string;
  price: number;
  description: string;
};

type CustomerDetails = {
  fullName: string;
  phone: string;
  email: string;
  vehicle: string;
  address: string;
  sameAsAddress: boolean;
  instructions: string;
};

type BookingState = {
  selectedPackage: string;
  vehicleType: VehicleType;
  addOns: string[];
  date: string;
  timeSlot: string;
  customerDetails: CustomerDetails;
};

const packages: PackageTier[] = [
  {
    id: "essential",
    eyebrow: "ESSENTIAL",
    name: "Essential Detail",
    description: "A maintenance detail for cars that need a clean reset inside and out.",
    duration: "2.5 hours",
    prices: { coupe: 99.99, suv: 129.99 },
    bullets: ["Foam wash and hand dry", "Interior vacuum and wipe-down", "Wheel and tire cleaning"],
    fullDetails: [
      "Exterior foam wash with soft mitt contact wash",
      "Interior vacuum for seats, mats, carpets, and trunk",
      "Dashboard, console, door panels, and cupholder wipe-down",
      "Wheel faces, tires, and basic glass cleaning",
    ],
  },
  {
    id: "signature",
    eyebrow: "SIGNATURE",
    name: "Signature Detail",
    description: "Our best-value deep clean for a sharper finish and fresher cabin.",
    duration: "4 hours",
    prices: { coupe: 199.99, suv: 239.99 },
    bullets: ["Deep interior cleaning", "Paint-safe exterior wash", "Light stain treatment", "Spray protection finish"],
    fullDetails: [
      "Everything in Essential Detail",
      "Deep interior brush work on panels, vents, seams, and touch points",
      "Light carpet and fabric stain treatment",
      "Paint-safe wash, wheel detail, exterior glass, and spray sealant",
    ],
    popular: true,
  },
  {
    id: "elite",
    eyebrow: "ELITE",
    name: "Elite Detail",
    description: "A full premium detail for maximum gloss, protection, and interior refinement.",
    duration: "6 hours",
    prices: { coupe: 299.99, suv: 349.99 },
    bullets: ["Full interior deep clean", "Gloss enhancement", "Premium protection", "Detail-focused finishing"],
    fullDetails: [
      "Everything in Signature Detail",
      "More intensive interior cleaning and conditioning",
      "Gloss-focused exterior detail with extra finishing time",
      "Premium protection layer for a sharper showroom-style finish",
    ],
  },
];

const addOns: AddOn[] = [
  { id: "engine", name: "Engine Bay Cleaning", price: 25, description: "Careful degrease and dressing for a cleaner engine bay." },
  { id: "headlights", name: "Headlight Restoration", price: 40, description: "Improves clarity on hazy or oxidized headlight lenses." },
  { id: "pet-hair", name: "Pet Hair Removal", price: 30, description: "Extra extraction time for embedded pet hair." },
  { id: "odor", name: "Odor Elimination Treatment", price: 35, description: "Targets lingering cabin smells at the source." },
  { id: "ceramic", name: "Ceramic Spray Sealant", price: 50, description: "Adds slickness, gloss, and short-term hydrophobic protection." },
];

const timeSlots = ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"];
const blockedWeekdays = [0]; // Sunday, mock blocked day.

const initialDetails: CustomerDetails = {
  fullName: "",
  phone: "",
  email: "",
  vehicle: "",
  address: "",
  sameAsAddress: true,
  instructions: "",
};

const initialBooking: BookingState = {
  selectedPackage: "signature",
  vehicleType: "coupe",
  addOns: [],
  date: "",
  timeSlot: "",
  customerDetails: initialDetails,
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

function toDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function getMonthDays(month: Date) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const first = new Date(year, monthIndex, 1);
  const last = new Date(year, monthIndex + 1, 0);
  const days: Array<Date | null> = [];

  for (let i = 0; i < first.getDay(); i += 1) days.push(null);
  for (let day = 1; day <= last.getDate(); day += 1) days.push(new Date(year, monthIndex, day));
  return days;
}

async function handleBookingSubmit(bookingState: BookingState) {
  await new Promise((resolve) => window.setTimeout(resolve, 500));
  console.log("Wet & Vac booking request", bookingState);
}

function createCalendarFile(booking: BookingState, selectedPackage: PackageTier) {
  if (!booking.date || !booking.timeSlot) return;

  const [hourText, minuteText] = booking.timeSlot.replace(" AM", "").replace(" PM", "").split(":");
  const isPm = booking.timeSlot.includes("PM");
  const startHour = (Number(hourText) % 12) + (isPm ? 12 : 0);
  const start = new Date(`${booking.date}T${String(startHour).padStart(2, "0")}:${minuteText}:00`);
  const end = new Date(start.getTime() + 2.5 * 60 * 60 * 1000);
  const stamp = (date: Date) => date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wet and Vac//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${crypto.randomUUID()}@wetandvac`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:Wet & Vac - ${selectedPackage.name}`,
    `DESCRIPTION:${selectedPackage.name} detailing appointment`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "wet-and-vac-booking.ics";
  link.click();
  URL.revokeObjectURL(url);
}

function StepShell({ step, children }: { step: Step; children: React.ReactNode }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={step}
        initial={{ opacity: 0, x: 36 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -36 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        className="min-h-[420px]"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export default function BookingForm() {
  const [booking, setBooking] = useState<BookingState>(initialBooking);
  const [modalOpen, setModalOpen] = useState(false);
  const [step, setStep] = useState<Step>(1);
  const [expandedPackage, setExpandedPackage] = useState<string | null>(null);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [reference, setReference] = useState("");
  const [summaryOpen, setSummaryOpen] = useState(false);

  const selectedPackage = packages.find((item) => item.id === booking.selectedPackage) ?? packages[1];
  const selectedAddOns = addOns.filter((item) => booking.addOns.includes(item.id));
  const total = selectedPackage.prices[booking.vehicleType] + selectedAddOns.reduce((sum, item) => sum + item.price, 0);

  const monthDays = useMemo(() => getMonthDays(calendarMonth), [calendarMonth]);

  useEffect(() => {
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;

    if (modalOpen) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
      window.__lenis?.stop();
    } else {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      window.__lenis?.start();
    }

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      window.__lenis?.start();
    };
  }, [modalOpen]);

  const updateBooking = (partial: Partial<BookingState>) => {
    setBooking((current) => ({ ...current, ...partial }));
  };

  const updateDetails = (partial: Partial<CustomerDetails>) => {
    setBooking((current) => ({
      ...current,
      customerDetails: { ...current.customerDetails, ...partial },
    }));
  };

  const openBooking = (packageId: string) => {
    updateBooking({ selectedPackage: packageId });
    setStep(1);
    setErrors({});
    setReference("");
    setModalOpen(true);
  };

  const toggleAddOn = (id: string) => {
    setBooking((current) => ({
      ...current,
      addOns: current.addOns.includes(id)
        ? current.addOns.filter((item) => item !== id)
        : [...current.addOns, id],
    }));
  };

  const validateStep = () => {
    const nextErrors: Record<string, string> = {};
    if (step === 3) {
      if (!booking.date) nextErrors.date = "Choose an appointment date.";
      if (!booking.timeSlot) nextErrors.timeSlot = "Choose a time slot.";
    }
    if (step === 4) {
      const details = booking.customerDetails;
      if (!details.fullName.trim()) nextErrors.fullName = "Full name is required.";
      if (!details.phone.trim()) nextErrors.phone = "Phone number is required.";
      if (!details.email.trim()) nextErrors.email = "Email is required.";
      if (!details.vehicle.trim()) nextErrors.vehicle = "Vehicle make, model, and year are required.";
      if (!details.address.trim()) nextErrors.address = "Service address is required.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const goNext = async () => {
    if (!validateStep()) return;
    if (step === 4) {
      await handleBookingSubmit(booking);
      setReference(`WVD-${Math.floor(100000 + Math.random() * 900000)}`);
      toast.success("Booking confirmed. Mock confirmation sent.");
      setStep(5);
      return;
    }
    setStep((current) => Math.min(5, current + 1) as Step);
  };

  const dateDisabled = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today || blockedWeekdays.includes(date.getDay());
  };

  return (
    <section id="pricing" className="relative overflow-hidden bg-background py-24 text-foreground">
      <span id="contact" className="absolute left-0 top-0 h-px w-px overflow-hidden" aria-hidden="true" />
      <div className="section-inner">
        <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="section-label">Book Now</span>
            <h2 className="mt-3">
              CHOOSE YOUR <span className="accent">DETAIL</span>
            </h2>
            <p className="mt-4 max-w-2xl text-muted-foreground">
              Pick a package, choose add-ons, select a time, and send a booking request in one flow.
            </p>
          </div>
          <div className="rounded-full border border-primary/25 bg-primary/10 px-5 py-2 text-sm text-primary">
            Mobile detailing by appointment
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-3">
          {packages.map((item) => {
            const activeVehicle = booking.selectedPackage === item.id ? booking.vehicleType : "coupe";
            const cardPrice = item.prices[activeVehicle];

            return (
              <motion.article
                key={item.id}
                layoutId={`booking-card-${item.id}`}
                whileHover={{ y: -6 }}
                className={`relative min-w-0 rounded-[24px] border bg-white/[0.035] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.28)] transition sm:p-6 ${
                  item.popular
                    ? "border-primary/60 ring-1 ring-primary/30 md:scale-[1.03]"
                    : "border-white/10 hover:border-primary/35"
                }`}
              >
                {item.popular && (
                  <span className="absolute right-5 top-5 rounded-full bg-primary px-3 py-1 text-xs font-bold text-black">
                    Most Popular
                  </span>
                )}
                <p className="text-xs font-bold uppercase tracking-[0.28em] text-primary">{item.eyebrow}</p>
                <h3 className="mt-3 text-2xl font-bold">{item.name}</h3>
                <p className="mt-3 min-h-[54px] text-sm text-muted-foreground">{item.description}</p>

                <div className="mt-6 flex min-w-0 flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="min-w-0 font-sans text-4xl font-black text-foreground">{formatCurrency(cardPrice)}</p>
                  <div className="flex w-full min-w-0 rounded-full border border-white/10 bg-black/35 p-1 text-[11px] sm:w-auto sm:text-xs">
                    {(["coupe", "suv"] as VehicleType[]).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => {
                          setBooking((current) => ({
                            ...current,
                            selectedPackage: item.id,
                            vehicleType: type,
                          }));
                        }}
                        className={`min-w-0 flex-1 whitespace-nowrap rounded-full px-2 py-1.5 text-center transition sm:flex-none sm:px-3 ${
                          activeVehicle === type && booking.selectedPackage === item.id
                            ? "bg-primary text-black"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {type === "coupe" ? "Coupe/Sedan" : "SUV/Truck"}
                      </button>
                    ))}
                  </div>
                </div>

                <ul className="mt-6 space-y-3 text-sm">
                  {item.bullets.map((bullet) => (
                    <li key={bullet} className="flex gap-3 text-muted-foreground">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      {bullet}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => setExpandedPackage(expandedPackage === item.id ? null : item.id)}
                  className="mt-5 flex items-center gap-2 text-sm font-semibold text-primary"
                >
                  View full details
                  <ChevronDown className={`h-4 w-4 transition ${expandedPackage === item.id ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence>
                  {expandedPackage === item.id && (
                    <motion.ul
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="mt-3 overflow-hidden space-y-2 text-sm text-muted-foreground"
                    >
                      {item.fullDetails.map((detail) => (
                        <li key={detail}>- {detail}</li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>

                <button
                  type="button"
                  onClick={() => openBooking(item.id)}
                  className="mt-7 w-full rounded-full bg-primary px-5 py-3 font-bold text-black transition hover:bg-[var(--accent-bright)]"
                >
                  Book This
                </button>
              </motion.article>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            className="fixed inset-0 z-[100] overflow-hidden overscroll-contain bg-black/80 p-0 backdrop-blur-xl md:p-6"
            onWheel={(event) => event.stopPropagation()}
            onTouchMove={(event) => event.stopPropagation()}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              layoutId={`booking-card-${booking.selectedPackage}`}
              className="mx-auto flex h-full max-w-6xl flex-col overflow-hidden overscroll-contain rounded-none border border-white/10 bg-[#090909] shadow-[0_40px_160px_rgba(0,0,0,0.75)] md:rounded-[28px]"
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
            >
              <header className="border-b border-white/10 p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.25em] text-primary">
                      {step < 5 ? `Step ${step} of 4` : "Confirmed"}
                    </p>
                    <h3 className="mt-1 text-2xl font-bold">Book Your Detail</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-full border border-white/10 p-2 text-muted-foreground hover:text-foreground"
                    aria-label="Close booking modal"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                {step < 5 && (
                  <div className="mt-5 grid grid-cols-4 gap-2">
                    {[1, 2, 3, 4].map((item) => (
                      <div
                        key={item}
                        className={`h-2 rounded-full ${
                          step > item ? "bg-primary" : step === item ? "bg-primary/70" : "bg-white/10"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </header>

              <div className="grid min-h-0 flex-1 overflow-y-auto overscroll-contain md:grid-cols-[1fr_320px]">
                <main className="p-5 md:p-8">
                  <StepShell step={step}>
                    {step === 1 && (
                      <div>
                        <h4 className="text-3xl font-bold">Confirm Package</h4>
                        <p className="mt-2 text-muted-foreground">Switch your package or vehicle type before continuing.</p>
                        <div className="mt-6 grid gap-4 lg:grid-cols-3">
                          {packages.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => updateBooking({ selectedPackage: item.id })}
                              className={`rounded-[20px] border p-5 text-left transition ${
                                booking.selectedPackage === item.id
                                  ? "border-primary bg-primary/10"
                                  : "border-white/10 bg-white/[0.03] hover:border-primary/35"
                              }`}
                            >
                              <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary">{item.eyebrow}</p>
                              <p className="mt-2 text-xl font-bold">{item.name}</p>
                              <p className="mt-3 text-2xl font-black">{formatCurrency(item.prices[booking.vehicleType])}</p>
                            </button>
                          ))}
                        </div>
                        <div className="mt-6 inline-flex rounded-full border border-white/10 bg-black/35 p-1">
                          {(["coupe", "suv"] as VehicleType[]).map((type) => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => updateBooking({ vehicleType: type })}
                              className={`rounded-full px-5 py-2 text-sm ${
                                booking.vehicleType === type ? "bg-primary text-black" : "text-muted-foreground"
                              }`}
                            >
                              {type === "coupe" ? "Coupe/Sedan" : "SUV/Truck"}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {step === 2 && (
                      <div>
                        <h4 className="text-3xl font-bold">Add-Ons</h4>
                        <p className="mt-2 text-muted-foreground">Select any extras you want included with your appointment.</p>
                        <div className="mt-6 grid gap-4 md:grid-cols-2">
                          {addOns.map((item) => {
                            const active = booking.addOns.includes(item.id);
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => toggleAddOn(item.id)}
                                className={`rounded-[20px] border p-5 text-left transition ${
                                  active ? "border-primary bg-primary/10" : "border-white/10 bg-white/[0.03] hover:border-primary/35"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-4">
                                  <div>
                                    <p className="font-bold">{item.name}</p>
                                    <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
                                  </div>
                                  <span className={`rounded-full border px-3 py-1 text-sm ${active ? "border-primary text-primary" : "border-white/10"}`}>
                                    +{formatCurrency(item.price)}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {step === 3 && (
                      <div>
                        <h4 className="text-3xl font-bold">Date & Time</h4>
                        <p className="mt-2 text-muted-foreground">Estimated duration: {selectedPackage.duration}</p>
                        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_280px]">
                          <div className="rounded-[22px] border border-white/10 bg-white/[0.03] p-5">
                            <div className="mb-5 flex items-center justify-between">
                              <button type="button" onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))}>
                                <ChevronLeft />
                              </button>
                              <p className="font-bold">
                                {calendarMonth.toLocaleString("default", { month: "long", year: "numeric" })}
                              </p>
                              <button type="button" onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))}>
                                <ChevronRight />
                              </button>
                            </div>
                            <div className="grid grid-cols-7 gap-2 text-center text-xs text-muted-foreground">
                              {["S", "M", "T", "W", "T", "F", "S"].map((day) => <span key={day}>{day}</span>)}
                            </div>
                            <div className="mt-2 grid grid-cols-7 gap-2">
                              {monthDays.map((date, index) => {
                                if (!date) return <span key={`empty-${index}`} />;
                                const disabled = dateDisabled(date);
                                const selected = booking.date === toDateKey(date);
                                return (
                                  <button
                                    key={date.toISOString()}
                                    type="button"
                                    disabled={disabled}
                                    onClick={() => updateBooking({ date: toDateKey(date) })}
                                    className={`aspect-square rounded-xl text-sm transition ${
                                      selected
                                        ? "bg-primary text-black"
                                        : disabled
                                          ? "cursor-not-allowed text-white/20"
                                          : isSameDay(date, new Date())
                                            ? "border border-primary/40 text-primary"
                                            : "bg-white/[0.04] hover:bg-primary/15"
                                    }`}
                                  >
                                    {date.getDate()}
                                  </button>
                                );
                              })}
                            </div>
                            {errors.date && <p className="mt-3 text-sm text-red-400">{errors.date}</p>}
                          </div>
                          <div>
                            <p className="mb-3 font-bold">Available Times</p>
                            <div className="grid gap-3">
                              {timeSlots.map((slot) => (
                                <button
                                  key={slot}
                                  type="button"
                                  onClick={() => updateBooking({ timeSlot: slot })}
                                  className={`rounded-full border px-5 py-3 ${
                                    booking.timeSlot === slot ? "border-primary bg-primary text-black" : "border-white/10 hover:border-primary/40"
                                  }`}
                                >
                                  {slot}
                                </button>
                              ))}
                            </div>
                            {errors.timeSlot && <p className="mt-3 text-sm text-red-400">{errors.timeSlot}</p>}
                          </div>
                        </div>
                      </div>
                    )}

                    {step === 4 && (
                      <div>
                        <h4 className="text-3xl font-bold">Customer Details</h4>
                        <div className="mt-6 grid gap-4 md:grid-cols-2">
                          {[
                            ["fullName", "Full Name"],
                            ["phone", "Phone"],
                            ["email", "Email"],
                            ["vehicle", "Vehicle Make / Model / Year"],
                            ["address", "Service Address"],
                          ].map(([field, label]) => (
                            <label key={field} className={field === "address" ? "md:col-span-2" : ""}>
                              <span className="mb-2 block text-sm font-semibold">{label}</span>
                              <input
                                value={booking.customerDetails[field as keyof CustomerDetails] as string}
                                onChange={(event) => updateDetails({ [field]: event.target.value } as Partial<CustomerDetails>)}
                                className={`w-full rounded-2xl border bg-white/[0.04] px-4 py-3 outline-none ${
                                  errors[field] ? "border-red-400" : "border-white/10 focus:border-primary"
                                }`}
                              />
                              {errors[field] && <span className="mt-1 block text-sm text-red-400">{errors[field]}</span>}
                            </label>
                          ))}
                          <label className="flex items-center gap-3 md:col-span-2">
                            <input
                              type="checkbox"
                              checked={booking.customerDetails.sameAsAddress}
                              onChange={(event) => updateDetails({ sameAsAddress: event.target.checked })}
                            />
                            Same as my address
                          </label>
                          <label className="md:col-span-2">
                            <span className="mb-2 block text-sm font-semibold">Special Instructions</span>
                            <textarea
                              rows={4}
                              value={booking.customerDetails.instructions}
                              onChange={(event) => updateDetails({ instructions: event.target.value })}
                              className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 outline-none focus:border-primary"
                            />
                          </label>
                        </div>
                      </div>
                    )}

                    {step === 5 && (
                      <div className="flex min-h-[440px] flex-col items-center justify-center text-center">
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-black"
                        >
                          <Check className="h-10 w-10" />
                        </motion.div>
                        <h4 className="mt-6 text-4xl font-bold">Booking Confirmed</h4>
                        <p className="mt-3 text-muted-foreground">Reference number: {reference}</p>
                        <p className="mt-2 max-w-xl text-muted-foreground">
                          A mock email/SMS confirmation has been sent. Backend persistence will be wired separately.
                        </p>
                        <button
                          type="button"
                          onClick={() => createCalendarFile(booking, selectedPackage)}
                          className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-black"
                        >
                          <Download className="h-4 w-4" />
                          Add to Calendar
                        </button>
                      </div>
                    )}
                  </StepShell>
                </main>

                <aside className="border-t border-white/10 bg-white/[0.025] p-5 md:border-l md:border-t-0">
                  <button
                    type="button"
                    onClick={() => setSummaryOpen(!summaryOpen)}
                    className="flex w-full items-center justify-between md:hidden"
                  >
                    <span className="font-bold">Order Summary</span>
                    <ChevronDown className={`transition ${summaryOpen ? "rotate-180" : ""}`} />
                  </button>
                  <div className={`${summaryOpen ? "block" : "hidden"} mt-5 md:block`}>
                    <p className="hidden font-bold md:block">Order Summary</p>
                    <div className="mt-4 space-y-4 text-sm">
                      <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
                        <p className="font-bold">{selectedPackage.name}</p>
                        <p className="mt-1 text-muted-foreground">{booking.vehicleType === "coupe" ? "Coupe/Sedan" : "SUV/Truck"}</p>
                        <p className="mt-2 font-bold">{formatCurrency(selectedPackage.prices[booking.vehicleType])}</p>
                      </div>
                      {selectedAddOns.map((item) => (
                        <div key={item.id} className="flex justify-between gap-4 text-muted-foreground">
                          <span>{item.name}</span>
                          <span>{formatCurrency(item.price)}</span>
                        </div>
                      ))}
                      {booking.date && (
                        <p className="flex items-center gap-2 text-muted-foreground">
                          <CalendarDays className="h-4 w-4 text-primary" />
                          {booking.date} {booking.timeSlot && `at ${booking.timeSlot}`}
                        </p>
                      )}
                      {booking.customerDetails.address && (
                        <p className="flex items-center gap-2 text-muted-foreground">
                          <MapPin className="h-4 w-4 text-primary" />
                          {booking.customerDetails.address}
                        </p>
                      )}
                      <p className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="h-4 w-4 text-primary" />
                        Estimated duration: {selectedPackage.duration}
                      </p>
                    </div>
                    <div className="mt-6 border-t border-white/10 pt-5">
                      <p className="text-sm text-muted-foreground">Total</p>
                      <p className="font-sans text-4xl font-black">{formatCurrency(total)}</p>
                    </div>
                  </div>
                </aside>
              </div>

              {step < 5 && (
                <footer className="sticky bottom-0 flex items-center justify-between gap-4 border-t border-white/10 bg-[#090909]/95 p-5 backdrop-blur">
                  <button
                    type="button"
                    onClick={() => setStep((current) => Math.max(1, current - 1) as Step)}
                    disabled={step === 1}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 px-5 py-3 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Back
                  </button>
                  <div className="text-right">
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Running Total</p>
                    <p className="text-xl font-bold text-primary">{formatCurrency(total)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={goNext}
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-black"
                  >
                    {step === 4 ? "Confirm Booking" : "Next"}
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </footer>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
