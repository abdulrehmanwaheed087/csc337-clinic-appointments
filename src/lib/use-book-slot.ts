"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Appointment, Slot } from "@/types/api";
import { createAppointment } from "./client";

export const appointmentsKey = ["appointments", "mine"] as const;
export const slotsKey = ["slots"] as const;
export const OPTIMISTIC_PREFIX = "optimistic-";

/** Books a slot, showing the appointment at once and rolling back on failure. */
export function useBookSlot() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (slot: Slot) => createAppointment(slot.id),
    onMutate: async (slot) => {
      await queryClient.cancelQueries({ queryKey: appointmentsKey });
      const previous = queryClient.getQueryData<Appointment[]>(appointmentsKey);
      const now = new Date().toISOString();
      const optimistic: Appointment = {
        id: `${OPTIMISTIC_PREFIX}${slot.id}`,
        status: "PENDING",
        createdAt: now,
        updatedAt: now,
        clinicSlot: { ...slot, availability: "BOOKED" },
      };
      // Only when the list is loaded: seeding it from here would hide older rows.
      if (previous) queryClient.setQueryData<Appointment[]>(appointmentsKey, [optimistic, ...previous]);
      return { previous };
    },
    onError: (_error, _slot, context) => {
      if (context?.previous) queryClient.setQueryData(appointmentsKey, context.previous);
    },
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: appointmentsKey }),
        queryClient.invalidateQueries({ queryKey: slotsKey }),
      ]),
  });
}
