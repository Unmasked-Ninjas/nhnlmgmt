import { render, screen, fireEvent } from "@testing-library/react";
import Input from "./Input";

describe("Input Component", () => {
  test("renders input with label", () => {
    render(<Input label="Username" name="username" />);
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
  });

  test("displays error message when error prop is provided", () => {
    render(<Input label="Email" name="email" error="Invalid email" />);
    expect(screen.getByText("Invalid email")).toBeInTheDocument();
  });

  test("calls onChange when input value changes", () => {
    const handleChange = jest.fn();
    render(<Input label="Name" name="name" onChange={handleChange} />);
    const input = screen.getByLabelText(/name/i);
    fireEvent.change(input, { target: { value: "John" } });
    expect(handleChange).toHaveBeenCalled();
  });
});
