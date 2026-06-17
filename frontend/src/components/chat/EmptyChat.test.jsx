import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import EmptyChat from "./EmptyChat.jsx";

describe("EmptyChat", () => {
  it("renders onboarding copy", () => {
    render(<EmptyChat />);
    expect(screen.getByRole("heading", { name: /ask your documents/i })).toBeInTheDocument();
    expect(screen.getByText(/upload pdfs on the left/i)).toBeInTheDocument();
    expect(screen.getByText("12*9")).toBeInTheDocument();
  });
});
