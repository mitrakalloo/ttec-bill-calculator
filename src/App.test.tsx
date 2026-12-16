import { render, screen, fireEvent } from "@testing-library/react";
import App from "./App";

describe("T&TEC Bill Calculator UI", () => {
  test("renders actual and proposed bill comparison above the fold at default 2,500 kWh", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { name: /T&TEC Bill Calculator/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Current T&TEC bill/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Proposed bill/i })
    ).toBeInTheDocument();

    // At 2,500 kWh bi-monthly: actual = $964.13, surcharge = +$425.00, proposed = $1,389.13
    expect(screen.getAllByText(/TT\$964\.13/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/TT\$1,389\.13/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/\+TT\$425\.00/).length).toBeGreaterThan(0);
  });

  test("shows exempt status when user enters usage at or below 2,000 kWh", () => {
    render(<App />);
    const input = screen.getByLabelText(/Bi-monthly electricity used/i);
    fireEvent.change(input, { target: { value: "1500" } });

    expect(
      screen.getByText(/No proposed surcharge applies/i)
    ).toBeInTheDocument();
  });

  test("supports switching to Enter current bill ($) mode", () => {
    render(<App />);
    const billTab = screen.getByRole("tab", { name: /Enter current bill/i });
    fireEvent.click(billTab);

    const billInput = screen.getByLabelText(
      /Current bi-monthly T&TEC bill/i
    );
    fireEvent.change(billInput, { target: { value: "1047.38" } });

    expect(screen.getAllByText(/2,700 kWh/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/\+TT\$595\.00/).length).toBeGreaterThan(0);
  });

  test("divides totals cleanly when switching from Bi-monthly to Monthly view", () => {
    render(<App />);
    const monthlyOption = screen.getByRole("radio", { name: /^Monthly$/i });
    fireEvent.click(monthlyOption);

    // 2,500 kWh monthly equivalent: actual = $482.06, surcharge = +$212.50, proposed = $694.56
    expect(screen.getAllByText(/TT\$482\.06/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/\+TT\$212\.50/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/TT\$694\.56/).length).toBeGreaterThan(0);
  });

  test("switches progressive disclosure tabs between math, schedule, and guide", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { name: /Proposed surcharge by tier/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Rate schedule/i }));
    expect(
      screen.getByRole("heading", {
        name: /Proposed renewable energy surcharge \(bi-monthly\)/i,
      })
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("tab", { name: /How to read your bill/i })
    );
    expect(
      screen.getByRole("heading", {
        name: /1\. Find your kWh on your T&TEC bill/i,
      })
    ).toBeInTheDocument();
  });
});
