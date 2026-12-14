import React from "react";
import { render, screen } from "@testing-library/react";
import Card from "./Card";
import DepartmentCard from "./DepartmentCard";
import NumberCard from "./NumberCard";

test("kartice brojeva čuvaju stupce i kada podaci nedostaju", () => {
  render(
    <>
      <NumberCard locality="Zagreb" department="Odjel" polinom="KZO" phone_name="Prvi" phone_number={12345} vip_number="091234" />
      <NumberCard locality="Split" department="Hitna" phone_name="Drugi" phone_number={54321} />
    </>
  );
  const cards = screen.getAllByRole("group", { name: "Kartica broja" });
  const content = cards.map((card) => card.querySelector(".card-content")!);
  expect(content[0].children).toHaveLength(6);
  expect(content[1].children).toHaveLength(6);
  expect(content[1].children[2]).toBeEmptyDOMElement();
  expect(content[1].children[3]).toHaveTextContent("Drugi");
  expect(content[1].children[4]).toHaveTextContent("54321");
  expect(content[1].children[5]).toBeEmptyDOMElement();
});

test("kartice odjela i opće kartice zadržavaju mjesta za neobavezne podatke", () => {
  render(
    <>
      <DepartmentCard department="Odjel" locality="Zagreb" />
      <Card locality="Split" />
    </>
  );
  const department = screen.getByRole("group", { name: "Kartica odjela" }).querySelector(".card-content")!;
  const general = screen.getByRole("group", { name: "Kartica" }).querySelector(".card-content")!;
  expect(department.children).toHaveLength(3);
  expect(department.children[1]).toBeEmptyDOMElement();
  expect(department.children[2]).toHaveTextContent("Zagreb");
  expect(general.children).toHaveLength(5);
  expect(general.children[0]).toBeEmptyDOMElement();
  expect(general.children[1]).toHaveTextContent("Split");
});

test("kartice KZO-a koriste poseban raspored i čuvaju stupce bez kratkog naziva", () => {
  render(
    <>
      <Card layout="headquarters" color="#ffffff" headquarters="Prvi KZO" polinom="KZO" />
      <Card layout="headquarters" color="#ffffff" headquarters="Drugi KZO" />
    </>
  );
  const cards = screen.getAllByRole("group", { name: "Kartica" });
  const content = cards.map((card) => card.querySelector(".card-content")!);
  expect(content[0]).toHaveClass("card-content--headquarters");
  expect(content[1]).toHaveClass("card-content--headquarters");
  expect(content[0].children[2]).toHaveTextContent("Prvi KZO");
  expect(content[1].children[2]).toHaveTextContent("Drugi KZO");
  expect(content[1].children[4]).toBeEmptyDOMElement();
});

test("kartica korisnika koristi kompaktni raspored za ime", () => {
  render(<Card layout="user" locality="Ana Horvat" />);
  const content = screen.getByRole("group", { name: "Kartica" }).querySelector(".card-content")!;
  expect(content).toHaveClass("card-content--user");
  expect(content.children[1]).toHaveTextContent("Ana Horvat");
});
