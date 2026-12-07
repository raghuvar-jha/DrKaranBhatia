import { notFound } from "next/navigation";
import { EyeHero } from "@/components/eye/EyeHero";
import { Container } from "@/components/ui/Container";
import { EyePlayground } from "./EyePlayground";

export default function EyePlaygroundPage() {
  // The layout check alone would still ship this page's markup in the payload.
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <div className="min-h-dvh overflow-x-clip bg-hero">
      <EyePlayground />
      <Container data-hero className="pb-40">
        <h2 className="mb-28">EyeHero, as on the home page</h2>
        <EyeHero />
      </Container>
    </div>
  );
}
