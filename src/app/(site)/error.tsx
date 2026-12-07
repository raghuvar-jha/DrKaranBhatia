"use client";

import { RotateCw } from "lucide-react";
import { Message } from "@/components/sections/Message";
import { Button } from "@/components/ui/Button";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <Message
      title="Something went wrong"
      text="Please try again. If it keeps happening, call us and we'll help."
    >
      <Button icon={RotateCw} onClick={() => retry()}>
        Try again
      </Button>
    </Message>
  );
}
