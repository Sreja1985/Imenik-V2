import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import axios from "axios";
import SearchByNumber from "./SearchByNumber";
import { Numbers } from "../../models/Numbers";

jest.mock("axios", () => ({ get: jest.fn() }));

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

const mockedAxios = axios as jest.Mocked<typeof axios>;

beforeEach(() => {
  mockedAxios.get.mockReset();
  mockedAxios.get.mockResolvedValue({ data: mockNumbers });
});

test("učitava aktivne brojeve, predlaže do pet rezultata i prikazuje odabranu karticu bez gumba", async () => {
  render(<SearchByNumber />);
  const search = await screen.findByRole("combobox");
  expect(mockedAxios.get).toHaveBeenCalledWith(
    "http://localhost:3001/number/client",
    expect.objectContaining({ signal: expect.any(AbortSignal) })
  );
  await waitFor(() =>
    expect(screen.queryByText("Učitavanje brojeva...")).not.toBeInTheDocument()
  );

  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: "1" } });
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

  fireEvent.change(search, { target: { value: "12" } });
  const list = screen.getByRole("listbox");
  expect(within(list).getAllByRole("option")).toHaveLength(5);

  fireEvent.click(within(list).getByText("12341"));
  expect(screen.getByText("Ordinacija 2")).toBeInTheDocument();
  expect(search).toHaveValue("12341");
  expect(screen.getByRole("group", { name: "Kartica broja" })).toBeInTheDocument();
  expect(document.querySelector(".card-buttons")).not.toBeInTheDocument();
});

test("pretraga traži samo po broju i prikazuje grešku učitavanja", async () => {
  mockedAxios.get.mockRejectedValueOnce(new Error("network error"));
  render(<SearchByNumber />);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Brojeve trenutno nije moguće učitati."
  );
});

test("ne nudi rezultate ako pretraga sadrži naziv umjesto broja", async () => {
  render(<SearchByNumber />);
  const search = await screen.findByRole("combobox");
  await waitFor(() =>
    expect(screen.queryByText("Učitavanje brojeva...")).not.toBeInTheDocument()
  );

  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: "ordinacija" } });
  expect(screen.getByText("Nema rezultata.")).toBeInTheDocument();
  expect(screen.queryAllByRole("option")).toHaveLength(0);
});
