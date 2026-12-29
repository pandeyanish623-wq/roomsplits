import { useId, useState } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { motion } from "motion/react";
import { Check, ChevronDown, Clock, Sun, Sunset } from "lucide-react";
import { APPLE_EASE } from "./motionConfig";

export const VISIT_TIME_WINDOWS = [
  {
    value: "10:00 AM - 12:00 PM",
    label: "10:00 AM - 12:00 PM",
    icon: Sun,
  },
  {
    value: "12:00 PM - 02:00 PM",
    label: "12:00 PM - 02:00 PM",
    icon: Sun,
  },
  {
    value: "03:00 PM - 05:00 PM",
    label: "03:00 PM - 05:00 PM",
    icon: Clock,
  },
  {
    value: "05:00 PM - 07:00 PM",
    label: "05:00 PM - 07:00 PM",
    icon: Sunset,
  },
];

export default function TimeWindowSelect({
  id,
  value,
  onChange,
  options = VISIT_TIME_WINDOWS,
  className = "",
  "aria-describedby": ariaDescribedBy,
}) {
  const [open, setOpen] = useState(false);
  const valueId = `${useId()}-value`;

  const selectedOption =
    options.find((opt) => opt.value === value) || options[0];
  const SelectedIcon = selectedOption?.icon || Clock;
  const describedByIds = [valueId, ariaDescribedBy].filter(Boolean).join(" ");

  return (
    <div className="mt-1">
      <DropdownMenu.Root open={open} onOpenChange={setOpen}>
        <DropdownMenu.Trigger asChild>
          <button
            id={id}
            type="button"
            aria-describedby={describedByIds || undefined}
            className={`flex min-h-[44px] sm:min-h-[38px] w-full items-center justify-between gap-2 rounded-xl border border-[var(--rs-cream-beige)] bg-[var(--rs-warm-bg)] px-3 py-2 text-left text-xs font-medium text-[var(--rs-ink)] transition-colors hover:border-[var(--rs-burgundy)]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer ${className}`}
          >
            <span className="flex min-w-0 items-center gap-2">
              <SelectedIcon className="h-3.5 w-3.5 shrink-0 text-[var(--rs-burgundy)]" />
              <span id={valueId} className="truncate tabular-nums">
                {selectedOption?.label || value}
              </span>
            </span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-[var(--rs-muted)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                open ? "rotate-180" : ""
              }`}
            />
          </button>
        </DropdownMenu.Trigger>

        <DropdownMenu.Portal>
          <DropdownMenu.Content
            sideOffset={6}
            align="start"
            asChild
          >
            <motion.div
              initial={{ opacity: 0, y: -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.14, ease: APPLE_EASE }}
              className="z-[70] min-w-[var(--radix-dropdown-menu-trigger-width)] max-w-[calc(100vw-24px)] rounded-2xl border border-[var(--rs-cream-beige)] bg-white p-1.5 shadow-xl focus:outline-none"
            >
              <DropdownMenu.RadioGroup value={value} onValueChange={onChange}>
                {options.map((opt) => {
                  const Icon = opt.icon || Clock;
                  const isSelected = value === opt.value;
                  return (
                    <DropdownMenu.RadioItem
                      key={opt.value}
                      value={opt.value}
                      className={`flex min-h-[44px] sm:min-h-[40px] w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs font-medium outline-none transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[var(--rs-cream-beige)]/45 font-semibold text-[var(--rs-burgundy)]"
                          : "text-[var(--rs-ink)] data-[highlighted]:bg-[var(--rs-warm-bg)]"
                      }`}
                    >
                      <span className="flex items-center gap-2 tabular-nums">
                        <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--rs-burgundy)]" />
                        <span>{opt.label}</span>
                      </span>
                      <DropdownMenu.ItemIndicator>
                        <Check className="h-3.5 w-3.5 shrink-0 text-[var(--rs-burgundy)]" />
                      </DropdownMenu.ItemIndicator>
                    </DropdownMenu.RadioItem>
                  );
                })}
              </DropdownMenu.RadioGroup>
            </motion.div>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  );
}
