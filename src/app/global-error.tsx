"use client";

import { RotateCw } from "lucide-react";
import { Message } from "@/components/sections/Message";
import { Button } from "@/components/ui/Button";
import "./globals.css";

/** For when the layout itself fails, so it has to be a whole document. */
export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="en-IN">
      <body>
        <title>Something went wrong</title>
        <main>
          <Message
            title="Something went wrong"
            text="Please try again. If it keeps happening, call us and we'll help."
          >
            <Button icon={RotateCw} onClick={() => retry()}>
              Try again
            </Button>
          </Message>
        </main>
      </body>
    </html>
  );
}
