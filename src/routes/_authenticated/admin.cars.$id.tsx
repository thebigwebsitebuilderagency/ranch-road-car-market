import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";

import { CarForm } from "@/components/admin/car-form";
import { Button } from "@/components/ui/button";
import { adminCarQuery, refreshCars } from "@/lib/admin";
import { carTitle } from "@/lib/cars";

export const Route = createFileRoute("/_authenticated/admin/cars/$id")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(adminCarQuery(params.id)),
  component: EditCarPage,
});

function EditCarPage() {
  const { id } = Route.useParams();
  const { data: car } = useSuspenseQuery(adminCarQuery(id));
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  if (!car) {
    return (
      <div className="py-16 text-center">
        <p className="font-display text-3xl font-black uppercase">Car not found</p>
        <Button asChild className="mt-4"><Link to="/admin" search={{ tab: "cars" }}>Back to cars</Link></Button>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-5xl font-black uppercase">Edit {carTitle(car)}</h1>
        <Button asChild variant="outline">
          <Link to="/cars/$slug" params={{ slug: car.slug }}>View on website</Link>
        </Button>
      </div>
      <CarForm
        key={car.id + car.updated_at}
        car={car}
        onSaved={async () => {
          await refreshCars(queryClient);
          navigate({ to: "/admin", search: { tab: "cars" } });
        }}
      />
    </>
  );
}
