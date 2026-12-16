import { render, screen, fireEvent } from "@testing-library/react";
import App from "./App";

describe("T&TEC Bill Calculator UI", () => {
  test("renders 2-month totals and monthly estimates side-by-side at default 2,500 kWh", () => {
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

    // 2-month totals: actual = $964.13, surcharge = +$425.00, proposed = $1,389.13
    expect(screen.getAllByText(/TT\$964\.13/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/TT\$1,389\.13/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/\+TT\$425\.00/).length).toBeGreaterThan(0);

    // Monthly estimates displayed automatically without needing a toggle
    expect(screen.getByText(/About TT\$482\.06 \/ month/i)).toBeInTheDocument();
    expect(screen.getByText(/About TT\$694\.56 \/ month/i)).toBeInTheDocument();
    expect(screen.getByText(/\+TT\$212\.50 extra per month/i)).toBeInTheDocument();
  });

  test("shows exempt status when user enters usage at or below 2,000 kWh", () => {
    render(<App />);
    const input = screen.getByLabelText(/Electricity used on your 2-month bill/i);
    fireEvent.change(input, { target: { value: "1500" } });

    expect(
      screen.getByText(/No extra surcharge \(TT\$0\.00 increase\)/i)
    ).toBeInTheDocument();
  });

  test("supports switching to 'I know my $ bill' mode", () => {
    render(<App />);
    const billTab = screen.getByRole("tab", { name: /I know my \$ bill/i });
    fireEvent.click(billTab);

    const billInput = screen.getByLabelText(
      /Amount on your current 2-month bill/i
    );
    fireEvent.change(billInput, { target: { value: "1047.38" } });

    expect(screen.getAllByText(/2,700 kWh/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/\+TT\$595\.00/).length).toBeGreaterThan(0);
  });

  test("switches progressive disclosure tabs between breakdown, rates, and guide", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { name: /Proposed surcharge by bracket/i })
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("tab", { name: /Current & proposed rates/i })
    );
    expect(
      screen.getByRole("heading", {
        name: /Proposed renewable energy surcharge \(2-month bill\)/i,
      })
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("tab", { name: /Where to find your kWh/i })
    );
    expect(
      screen.getByRole("heading", {
        name: /1\. Look for kWh Used on your bill/i,
      })
    ).toBeInTheDocument();
  });

  test("renders dotted rebate and surcharge markers and jumps to 889 kWh rebate cutoff when clicked", () => {
    render(<App />);
    expect(screen.getByTestId("rebate-threshold-marker")).toBeInTheDocument();
    expect(
      screen.getByTestId("surcharge-threshold-marker")
    ).toBeInTheDocument();

    const rebateButton = screen.getByRole("button", {
      name: /889 kWh 35% rebate/i,
    });
    fireEvent.click(rebateButton);

    expect(screen.getByText(/35% rebate active/i)).toBeInTheDocument();
    expect(screen.getAllByText(/TT\$194\.86/).length).toBeGreaterThan(0);
  });
});
