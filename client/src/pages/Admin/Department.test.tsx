import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import Department from "./Department";
import { useDepartmentContext } from "../../context/department.context";
import { useHeadquarterContext } from "../../context/headquarter.context";
import { useLocationContext } from "../../context/location.context";
import { useNumberContext } from "../../context/number.context";

jest.mock("../../context/department.context", () => ({
  useDepartmentContext: jest.fn(),
}));
jest.mock("../../context/headquarter.context", () => ({
  useHeadquarterContext: jest.fn(),
}));
jest.mock("../../context/location.context", () => ({
  useLocationContext: jest.fn(),
}));
jest.mock("../../context/number.context", () => ({
  useNumberContext: jest.fn(),
}));
jest.mock("../../components/Admin/Modals/ModalComponent", () => () => null);
jest.mock("../../components/Admin/Forms/AddDepartmentForm", () => () => null);
jest.mock("react-router-dom", () => ({ useNavigate: () => jest.fn() }));

const mockedUseDepartmentContext = useDepartmentContext as jest.Mock;
const mockedUseHeadquarterContext = useHeadquarterContext as jest.Mock;
const mockedUseLocationContext = useLocationContext as jest.Mock;
const mockedUseNumberContext = useNumberContext as jest.Mock;

beforeEach(() => {
  mockedUseDepartmentContext.mockReturnValue({
    department: [
      {
        id: "10",
        department_name: "Kardiologija",
        id_headquarters: "1",
        id_locality: "2",
        is_deleted: false,
        locality_name: "Zagreb",
        polinom: "KBC",
      },
    ],
    addDepartment: jest.fn(),
    setDepartmentInActive: jest.fn(),
    setDepartmentActive: jest.fn(),
    setSelectedDepartmentId: jest.fn(),
    refreshDepartment: jest.fn(),
  });
  mockedUseHeadquarterContext.mockReturnValue({
    headquarter: [
      {
        id: "1",
        headquarters_name: "KBC Zagreb",
        short_name: "KBC",
        headquarters_color: "#fff",
        is_deleted: false,
      },
    ],
    refreshHeadquarter: jest.fn(),
  });
  mockedUseLocationContext.mockReturnValue({
    location: [
      {
        id: "2",
        locality_name: "Zagreb",
        locality_color: "#fff",
        is_deleted: false,
      },
    ],
    refreshLocation: jest.fn(),
  });
  mockedUseNumberContext.mockReturnValue({
    refreshNumber: jest.fn(),
  });
});

test("pretražuje sjedišta i prikazuje pripadajuće odjele u accordionu", () => {
  render(<Department />);

  const search = screen.getByRole("combobox");
  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: "kbc" } });
  fireEvent.click(within(screen.getByRole("listbox")).getByText("KBC Zagreb"));

  const headquartersAccordion = screen.getByRole("button", { name: /KBC Zagreb/ });
  expect(headquartersAccordion).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByRole("group", { name: "Kartica odjela" })).toHaveTextContent(
    "Kardiologija"
  );
  expect(screen.getByRole("button", { name: "Uredi" })).toBeInTheDocument();
});
