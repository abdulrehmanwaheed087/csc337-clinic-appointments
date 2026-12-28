import { render, screen } from "@testing-library/react";
import { ResourceCard } from "@/components/resource-card";
import type { Slot } from "@/types/api";

const slot: Slot = {
  id: "slot-1", clinicName: "Eye Care Clinic", doctorName: "Dr. Sana Malik",
  date: "2030-01-15", startTime: "14:00", endTime: "14:30", availability: "AVAILABLE",
};

test("shows whether the clinic slot is available or booked", () => {
  const { rerender } = render(<ResourceCard slot={slot} />);
  expect(screen.getByText("Available")).toBeInTheDocument();
  expect(screen.getByText("2:00 PM to 2:30 PM")).toBeInTheDocument();
  expect(screen.getByRole("link")).toHaveAttribute("href", "/resources/slot-1");

  rerender(<ResourceCard slot={{ ...slot, availability: "BOOKED" }} />);
  expect(screen.getByText("Booked")).toBeInTheDocument();
  expect(screen.queryByText("Available")).not.toBeInTheDocument();
});
