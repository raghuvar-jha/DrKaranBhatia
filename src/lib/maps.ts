import type { ClinicData } from "./validators";

type Place = Pick<ClinicData, "name" | "city" | "address">;

const query = ({ name, address, city }: Place) =>
  encodeURIComponent(`${name}, ${address}, ${city}`);

/** The clinic's Google Maps link, or a search for it. */
export function directionsHref(clinic: Place & Pick<ClinicData, "mapUrl">) {
  return (
    clinic.mapUrl ||
    `https://www.google.com/maps/search/?api=1&query=${query(clinic)}`
  );
}

/** Address for a map in an iframe. */
export function mapEmbedSrc(clinic: Place & Pick<ClinicData, "mapEmbedUrl">) {
  return (
    clinic.mapEmbedUrl ||
    `https://maps.google.com/maps?q=${query(clinic)}&z=15&output=embed`
  );
}
