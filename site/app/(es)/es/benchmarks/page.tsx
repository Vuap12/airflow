import type { Metadata } from "next";
import { Benchmarks } from "@/components/Benchmarks";

export const metadata: Metadata = {
  title: "Benchmarks de Airflow: medidos a la vista",
  description: "Todas las corridas completas de Airflow en 15 tareas en vivo, las buenas y las malas, con grabaciones reales a velocidad real.",
};

export default function Pagina() {
  return <Benchmarks lang="es" />;
}
