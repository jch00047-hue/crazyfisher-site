import { describe, it, expect } from "vitest";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import * as RTL from "@testing-library/react";
const { render, screen } = RTL;
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AdminLogin } from "@/pages/AdminLogin";

function wrap(node: React.ReactNode) {
  const qc = new QueryClient();
  return (
    <QueryClientProvider client={qc}>
      <MemoryRouter>{node}</MemoryRouter>
    </QueryClientProvider>
  );
}

describe("AdminLogin", () => {
  it("renders email + password fields and submit", () => {
    render(wrap(<AdminLogin />));
    expect(screen.getByText(/admin/i)).toBeInTheDocument();
    expect(screen.getByText(/email/i)).toBeInTheDocument();
    expect(screen.getByText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
  });
});
