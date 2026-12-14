import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import PhoneNumbers from "./PhoneNumbers";
import { useNumberContext } from "../../context/number.context";
import { useLocationContext } from "../../context/location.context";
import { useHeadquarterContext } from "../../context/headquarter.context";
import { useDepartmentContext } from "../../context/department.context";
import { Numbers } from "../../models/Numbers";

jest.mock("../../context/number.context", () => ({
  useNumberContext: jest.fn(),
}));
jest.mock("../../context/location.context", () => ({
  useLocationContext: jest.fn(),
}));
jest.mock("../../context/headquarter.context", () => ({
  useHeadquarterContext: jest.fn(),
}));
jest.mock("../../context/department.context", () => ({
  useDepartmentContext: jest.fn(),
}));
jest.mock("react-router-dom", () => ({ useNavigate: () => jest.fn() }));
jest.mock("../../components/Admin/Forms/AddNumberForm", () => {
  const React = jest.requireActual("react") as typeof import("react");
  const numberData = {
    id_locality: "1",
    id_headquarters: "1",
    id_departments: "10",
    phone_name: "Nova linija",
    phone_number: 12347,
    vip_number: "091234",
  };

  return {
    __esModule: true,
    default: React.forwardRef<
      { submit: () => Promise<void> },
      { submitForm: (data: typeof numberData) => Promise<void> }
    >((props, ref) => {
      React.useImperativeHandle(ref, () => ({
        submit: () => props.submitForm(numberData),
      }));
      return React.createElement("div", { "data-testid": "add-number-form" });
    }),
  };
});

const inactiveNumber: Numbers = {
  id: "1",
  phone_name: "Neaktivni broj",
  phone_number: 12345,
  vip_number: null,
  id_locality: "1",
  id_headquarters: "1",
  id_departments: "10",
  is_deleted: false,
  to_delete: false,
  is_active: false,
  locality_name: "Zagreb",
  department_name: "Arhivski odjel",
  headquarters_name: "Bolnica Zagreb",
  short_name: "BZ",
};

const deletedNumber: Numbers = {
  ...inactiveNumber,
  id: "2",
  phone_name: "Obrisani broj",
  phone_number: 12346,
  to_delete: true,
  is_active: true,
};

const mockedUseNumberContext = useNumberContext as jest.Mock;
const mockedUseLocationContext = useLocationContext as jest.Mock;
const mockedUseHeadquarterContext = useHeadquarterContext as jest.Mock;
const mockedUseDepartmentContext = useDepartmentContext as jest.Mock;

const mockSetNumberActive = jest.fn();
const mockSetNumberReturned = jest.fn();
const mockAddNumber = jest.fn().mockResolvedValue(undefined);

beforeEach(() => {
  jest.clearAllMocks();
  mockedUseNumberContext.mockReturnValue({
    number: [inactiveNumber],
    deletedNumber: [deletedNumber],
    addNumber: mockAddNumber,
    setNumberInActive: jest.fn(),
    setNumberActive: mockSetNumberActive,
    setNumberDeleted: jest.fn(),
    setNumberReturned: mockSetNumberReturned,
    refreshNumber: jest.fn(),
    getDeletedNumbers: jest.fn(),
  });
  mockedUseLocationContext.mockReturnValue({
    location: [{ id: "1", locality_name: "Zagreb", locality_color: "#fff", is_deleted: false }],
  });
  mockedUseHeadquarterContext.mockReturnValue({
    headquarter: [{
      id: "1",
      headquarters_name: "Bolnica Zagreb",
      short_name: "BZ",
      headquarters_color: "#fff",
      is_deleted: false,
    }],
  });
  mockedUseDepartmentContext.mockReturnValue({
    department: [{
      id: "10",
      department_name: "Arhivski odjel",
      id_headquarters: "1",
      id_locality: "1",
      is_deleted: true,
      locality_name: "Zagreb",
      polinom: "BZ",
    }],
  });
});

test("pretražuje sjedišta, prikazuje obrisane odjele i aktivne, neaktivne i obrisane brojeve", () => {
  render(<PhoneNumbers />);
  expect(screen.getByRole("button", { name: "Novi Broj" })).toBeInTheDocument();

  const search = screen.getByRole("combobox");
  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: "bol" } });
  fireEvent.click(within(screen.getByRole("listbox")).getByText("Bolnica Zagreb"));

  const departmentAccordion = screen.getByRole("button", { name: /Arhivski odjel/ });
  expect(departmentAccordion).toHaveTextContent("Isključeno");
  expect(screen.getByRole("button", { name: /Bolnica Zagreb/ })).toHaveTextContent(
    "Aktivno"
  );
  fireEvent.click(departmentAccordion);

  expect(screen.getByText("Neaktivni broj")).toBeInTheDocument();
  expect(screen.getByText("Obrisani broj")).toBeInTheDocument();
  const numberCards = screen.getAllByRole("group", { name: "Kartica broja" });
  expect(numberCards).toHaveLength(2);
  numberCards.forEach((card) => {
    expect(within(card).queryByText("Arhivski odjel")).not.toBeInTheDocument();
  });
  expect(screen.getAllByRole("button", { name: "Uredi" })).toHaveLength(2);
  expect(screen.getByRole("button", { name: "Vrati" })).toBeDisabled();
  expect(mockSetNumberActive).not.toHaveBeenCalled();
  expect(mockSetNumberReturned).not.toHaveBeenCalled();
});

test("modal za dodavanje broja šalje podatke kroz AddNumberForm", async () => {
  render(<PhoneNumbers />);

  fireEvent.click(screen.getByText("Dodaj", { selector: "button" }));

  await waitFor(() =>
    expect(mockAddNumber).toHaveBeenCalledWith({
      id_locality: "1",
      id_headquarters: "1",
      id_departments: "10",
      phone_name: "Nova linija",
      phone_number: 12347,
      vip_number: "091234",
    })
  );
});
