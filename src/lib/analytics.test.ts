import { expect, it } from "vitest";
import { linkEvent } from "./analytics";

it("recognises the links we count", () => {
  expect(linkEvent("tel:+919456040399")).toBe("call_click");
  expect(linkEvent("https://wa.me/919456040399")).toBe("whatsapp_click");
  expect(linkEvent("https://maps.app.goo.gl/abc")).toBe("directions_click");
  expect(linkEvent("https://www.google.com/maps/dir/?api=1")).toBe(
    "directions_click",
  );
  expect(linkEvent("/book-appointment")).toBeNull();
});
