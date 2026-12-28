import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BookingForm } from "@/components/booking-form";

const slotsResponse = {
  data: [{
    id: "slot-1", clinicName: "Dental Care Clinic", doctorName: "Dr. Bilal Ahmed",
    date: "2030-01-15", startTime: "09:00", endTime: "09:30", availability: "AVAILABLE",
  }],
  meta: { page: 1, limit: 50, total: 1, totalPages: 1 },
};

test("shows a validation error and sends nothing when no slot is selected", async () => {
  const fetchMock = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => slotsResponse });
  global.fetch = fetchMock;
  render(
    <QueryClientProvider client={new QueryClient()}>
      <BookingForm />
    </QueryClientProvider>,
  );
  await screen.findByRole("option", { name: /Dental Care Clinic/ });

  await userEvent.click(screen.getByRole("button", { name: "Book appointment" }));

  expect(screen.getByRole("alert")).toHaveTextContent("Select a clinic slot to book.");
  expect(screen.getByLabelText("Clinic slot")).toBeInvalid();
  expect(fetchMock.mock.calls.filter(([, init]) => init?.method === "POST")).toHaveLength(0);
});
