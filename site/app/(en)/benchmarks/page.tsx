import type { Metadata } from "next";
import { Benchmarks } from "@/components/Benchmarks";

export const metadata: Metadata = {
  title: "Airflow benchmarks: measured in the open",
  description: "Every full run of Airflow on 15 live tasks, the good and the bad, with recordings of real runs at real speed.",
};

export default function Page() {
  return <Benchmarks lang="en" />;
}
