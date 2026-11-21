import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { CarForm } from "@/components/admin/car-form";
import { refreshCars } from "@/lib/admin";

export const Route = createFileRoute("/_authenticated/admin/cars/new")({
  component: NewCarPage,
});

function NewCarPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  return (
    <>
      <h1 className="mb-6 text-5xl font-black uppercase">Add a car</h1>
      <CarForm
        onSaved={async () => {
          await refreshCars(queryClient);
          navigate({ to: "/admin", search: { tab: "cars" } });
        }}
      />
    </>
  );
}
