import { House } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { TextLink } from "@/components/ui/TextLink";
import { Container } from "@/components/ui/Container";
import { Message } from "./Message";

const links = [
  { href: "/services", label: "Services" },
  { href: "/clinics", label: "Clinics" },
  { href: "/contact", label: "Contact" },
];

export function NotFoundMessage() {
  return (
    <div className="bg-primary-50">
      <Message
        title="We can't see that page"
        text="It may have moved. Try one of the links below, or call us."
      >
        <Button href="/" icon={House}>
          Go to the home page
        </Button>
      </Message>
      <Container>
        <ul className="flex flex-wrap justify-center gap-x-8 gap-y-2 pb-14">
          {links.map(({ href, label }) => (
            <li key={href}>
              <TextLink href={href}>{label}</TextLink>
            </li>
          ))}
        </ul>
      </Container>
    </div>
  );
}
