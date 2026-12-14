import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import axios from "axios";
import SearchByName from "./SearchByName";
import { Numbers } from "../../models/Numbers";

jest.mock("axios", () => ({ get: jest.fn() }));

const mockNumbers: Numbers[] = [
  {
    id: "1",
    phone_name: "Prijem",
    phone_number: 12345,
    vip_number: null,
    id_locality: "1",
    id_headquarters: "1",
    id_departments: "10",
    is_deleted: false,
    to_delete: false,
    is_active: true,
    locality_name: "Zagreb",
    department_name: "Kardiologija",
    headquarters_name: "KBC Zagreb",
    short_name: "KBC",
  },
  {
    id: "2",
    phone_name: "Ambulanta",
    phone_number: 12346,
    vip_number: null,
    id_locality: "1",
    id_headquarters: "1",
    id_departments: "10",
    is_deleted: false,
    to_delete: false,
    is_active: true,
    locality_name: "Zagreb",
    department_name: "Kardiologija",
    headquarters_name: "KBC Zagreb",
    short_name: "KBC",
  },
  {
    id: "3",
    phone_name: "Laboratorij",
    phone_number: 12347,
    vip_number: null,
    id_locality: "1",
    id_headquarters: "1",
    id_departments: "11",
    is_deleted: false,
    to_delete: false,
    is_active: true,
    locality_name: "Zagreb",
    department_name: "Laboratorij",
    headquarters_name: "KBC Zagreb",
    short_name: "KBC",
  },
];

const mockedAxios = axios as jest.Mocked<typeof axios>;

beforeEach(() => {
  mockedAxios.get.mockReset();
  mockedAxios.get.mockResolvedValue({ data: mockNumbers });
});

test("pretražuje sjedišta, otvara odjele i prikazuje njihove aktivne brojeve", async () => {
  render(<SearchByName />);
  const search = await screen.findByRole("combobox");

  expect(mockedAxios.get).toHaveBeenCalledWith(
    "http://localhost:3001/number/client/by-name",
    expect.objectContaining({ signal: expect.any(AbortSignal) })
  );
  await waitFor(() =>
    expect(screen.queryByText("Učitavanje imenika...")).not.toBeInTheDocument()
  );

  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: "kb" } });
  fireEvent.click(within(screen.getByRole("listbox")).getByText("KBC Zagreb"));

  const headquartersAccordion = screen.getByRole("button", { name: /KBC Zagreb/ });
  expect(headquartersAccordion).toHaveAttribute("aria-expanded", "true");

  const departmentAccordion = screen.getByRole("button", { name: /Kardiologija/ });
  fireEvent.click(departmentAccordion);
  expect(departmentAccordion).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("Prijem")).toBeInTheDocument();
  expect(screen.getByText("Ambulanta")).toBeInTheDocument();
  expect(document.querySelector(".card-buttons")).not.toBeInTheDocument();
});

test("prikazuje aktivne odjele i kada nemaju aktivnih brojeva", async () => {
  mockedAxios.get.mockResolvedValueOnce({
    data: [
      {
        id: null,
        headquarters_id: "1",
        department_id: "12",
        id_locality: null,
        id_headquarters: null,
        id_departments: null,
        phone_name: null,
        phone_number: null,
        vip_number: null,
        is_deleted: null,
        to_delete: null,
        is_active: null,
        locality_name: "Zagreb",
        department_name: "Poliklinika",
        headquarters_name: "KBC Zagreb",
        short_name: "KBC",
      },
    ],
  });

  render(<SearchByName />);
  const search = await screen.findByRole("combobox");
  await waitFor(() =>
    expect(screen.queryByText("Učitavanje imenika...")).not.toBeInTheDocument()
  );
  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: "kb" } });
  fireEvent.click(within(screen.getByRole("listbox")).getByText("KBC Zagreb"));

  expect(
    screen.getByRole("button", { name: /Poliklinika/ })
  ).toHaveTextContent("0 brojeva");
});

test("prikazuje poruku kada imenik nije dostupan", async () => {
  mockedAxios.get.mockRejectedValueOnce(new Error("network error"));
  render(<SearchByName />);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Imenik trenutno nije moguće učitati."
  );
});
