import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import SingleNumber from "./SingleNumber";
import { Numbers } from "../../models/Numbers";

const mockNumbers: Numbers[] = Array.from({ length: 6 }, (_, index) => ({
  id: String(index + 1),
  phone_number: 12340 + index,
  phone_name: `Ordinacija ${index + 1}`,
  vip_number: null,
  id_locality: "1",
  id_headquarters: "1",
  id_departments: "1",
  is_deleted: false,
  to_delete: false,
  is_active: true,
  locality_name: "Zagreb",
  department_name: "Odjel",
  headquarters_name: "KBC Zagreb",
  short_name: "KZO",
}));

jest.mock("../../context/number.context", () => ({
  useNumberContext: () => ({
    number: mockNumbers,
    addNumber: jest.fn(),
    setNumberInActive: jest.fn(),
    setNumberActive: jest.fn(),
    setNumberDeleted: jest.fn(),
    refreshNumber: jest.fn(),
  }),
}));

jest.mock("../../context/location.context", () => ({
  useLocationContext: () => ({ location: [], refreshLocation: jest.fn() }),
}));
jest.mock("../../context/headquarter.context", () => ({
  useHeadquarterContext: () => ({ headquarter: [], refreshHeadquarter: jest.fn() }),
}));
jest.mock("../../context/department.context", () => ({
  useDepartmentContext: () => ({ department: [], refreshDepartment: jest.fn() }),
}));
jest.mock("../../components/Admin/Modals/ModalComponent", () => () => null);
jest.mock("../../components/Admin/Forms/AddNumberForm", () => () => null);
jest.mock("react-router-dom", () => ({ useNavigate: () => jest.fn() }));

test("prikazuje najviše pet prijedloga nakon dva znaka i odabire kliknuti zapis", () => {
  render(<SingleNumber />);
  const search = screen.getByRole("combobox");
  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: "1" } });
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

  fireEvent.change(search, { target: { value: "12" } });
  const list = screen.getByRole("listbox");
  expect(within(list).getAllByRole("option")).toHaveLength(5);
  expect(within(list).getByText("12340")).toBeInTheDocument();
  expect(within(list).queryByText("Ordinacija 1")).not.toBeInTheDocument();

  fireEvent.mouseDown(within(list).getByText("12341"));
  fireEvent.click(within(list).getByText("12341"));
  expect(search).toHaveValue("12341");
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  expect(screen.getByText("Ordinacija 2")).toBeInTheDocument();
});

test("pretražuje samo telefonski broj i podržava tipkovnicu i čišćenje", () => {
  render(<SingleNumber />);
  const search = screen.getByRole("combobox");
  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: "ORDINACIJA" } });
  expect(screen.queryAllByRole("option")).toHaveLength(0);
  expect(screen.getByText("Nema rezultata.")).toBeInTheDocument();

  fireEvent.change(search, { target: { value: "12" } });
  fireEvent.keyDown(search, { key: "ArrowDown" });
  fireEvent.keyDown(search, { key: "ArrowDown" });
  expect(screen.getAllByRole("option")[1]).toHaveAttribute("aria-selected", "true");
  expect(screen.getAllByRole("option")[1]).toHaveClass("is-active");
  fireEvent.keyDown(search, { key: "Enter" });
  expect(search).toHaveValue("12341");
  expect(screen.getByText("Ordinacija 2")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Očisti pretragu" }));
  expect(search).toHaveValue("");
  expect(screen.queryByText("Ordinacija 2")).not.toBeInTheDocument();
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
});

test("označava prijedlog mišem i nastavlja navigaciju tipkovnicom", () => {
  render(<SingleNumber />);
  const search = screen.getByRole("combobox");
  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: "12" } });
  const options = screen.getAllByRole("option");

  fireEvent.mouseMove(options[2]);
  expect(options[2]).toHaveClass("is-active");
  expect(options[2]).toHaveAttribute("aria-selected", "true");
  fireEvent.keyDown(search, { key: "ArrowUp" });
  expect(options[2]).not.toHaveClass("is-active");
  expect(options[1]).toHaveClass("is-active");
  fireEvent.keyDown(search, { key: "Enter" });
  expect(search).toHaveValue("12341");
  expect(screen.getByText("Ordinacija 2")).toBeInTheDocument();
});

test("zatvara prijedloge na Escape i prikazuje poruku kada nema rezultata", () => {
  render(<SingleNumber />);
  const search = screen.getByRole("combobox");
  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: "nepostoji" } });
  expect(screen.getByText("Nema rezultata.")).toBeInTheDocument();
  fireEvent.keyDown(search, { key: "Escape" });
  expect(screen.queryByText("Nema rezultata.")).not.toBeInTheDocument();
  fireEvent.change(search, { target: { value: "12" } });
  fireEvent.blur(search);
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  fireEvent.change(search, { target: { value: "  " } });
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
});
