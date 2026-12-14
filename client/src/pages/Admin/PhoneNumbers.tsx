import React, { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/Client.css";
import { useDepartmentContext } from "../../context/department.context";
import { useHeadquarterContext } from "../../context/headquarter.context";
import { useLocationContext } from "../../context/location.context";
import { useNumberContext } from "../../context/number.context";
import ModalComponent from "../../components/Admin/Modals/ModalComponent";
import AddNumberForm from "../../components/Admin/Forms/AddNumberForm";
import NumberCard from "../../components/Shared/NumberCard";
import SearchBar from "../../components/Shared/SearchBar";
import { FaChevronDown } from "react-icons/fa";
import { Numbers } from "../../models/Numbers";
import { RoutesEnum } from "../../routsEnum";

function formatNumberCount(count: number) {
  const lastTwoDigits = count % 100;
  const lastDigit = count % 10;
  const unit =
    lastTwoDigits >= 11 && lastTwoDigits <= 14
      ? "brojeva"
      : lastDigit === 1
        ? "broj"
        : lastDigit >= 2 && lastDigit <= 4
          ? "broja"
          : "brojeva";
  return `${count} ${unit}`;
}

function PhoneNumbers() {
  const formRef = useRef<{ submit: () => void } | null>(null);
  const {
    number,
    deletedNumber,
    addNumber,
    setNumberInActive,
    setNumberActive,
    setNumberDeleted,
    setNumberReturned,
    refreshNumber,
    getDeletedNumbers,
  } = useNumberContext();
  const { location } = useLocationContext();
  const { headquarter } = useHeadquarterContext();
  const { department } = useDepartmentContext();
  const navigate = useNavigate();

  const handleSubmit = async (numberData: {
    id_locality: string;
    id_headquarters: string;
    id_departments: string;
    phone_name: string;
    phone_number: number;
    vip_number?: string | null;
  }) => {
    await addNumber(numberData);
  };

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedHeadquartersId, setSelectedHeadquartersId] = useState<string | null>(null);
  const [isHeadquartersExpanded, setIsHeadquartersExpanded] = useState(false);
  const [expandedDepartmentId, setExpandedDepartmentId] = useState<string | null>(null);

  const allNumbers = useMemo(() => {
    const numbersById = new Map<string, Numbers>();
    [...number, ...deletedNumber].forEach((item) => {
      numbersById.set(String(item.id), item);
    });
    return Array.from(numbersById.values());
  }, [number, deletedNumber]);

  const numbersByDepartment = useMemo(() => {
    const result = new Map<string, Numbers[]>();
    allNumbers.forEach((item) => {
      const departmentId = String(item.id_departments);
      const departmentNumbers = result.get(departmentId) ?? [];
      departmentNumbers.push(item);
      result.set(departmentId, departmentNumbers);
    });
    return result;
  }, [allNumbers]);

  const query = searchTerm.trim().toLocaleLowerCase("hr");
  const filteredHeadquarters =
    query.length < 2
      ? []
      : headquarter
          .filter((item) => item.headquarters_name.toLocaleLowerCase("hr").includes(query))
          .slice(0, 5);
  const selectedHeadquarters = headquarter.find(
    (item) => String(item.id) === selectedHeadquartersId
  );
  const selectedDepartments = selectedHeadquarters
    ? department.filter(
        (item) => String(item.id_headquarters) === selectedHeadquartersId
      )
    : [];

  const handleFilter = (term: string) => {
    setSearchTerm(term);
    setSelectedHeadquartersId(null);
    setIsHeadquartersExpanded(false);
    setExpandedDepartmentId(null);
  };

  const handleSelectHeadquarters = (id: string) => {
    const selected = filteredHeadquarters.find((item) => String(item.id) === id);
    if (!selected) return;
    setSelectedHeadquartersId(String(selected.id));
    setIsHeadquartersExpanded(true);
    setExpandedDepartmentId(null);
  };

  const getRelatedEntityError = (item: Numbers) => {
    if (location.some((loc) => loc.id === item.id_locality && loc.is_deleted)) {
      return "Povezani lokalitet je izbrisan";
    }
    if (
      headquarter.some(
        (hq) => hq.id === item.id_headquarters && hq.is_deleted
      )
    ) {
      return "Povezano sjedište je izbrisano";
    }
    if (
      department.some(
        (dep) => dep.id === item.id_departments && dep.is_deleted
      )
    ) {
      return "Povezani odjel je izbrisan";
    }
    return undefined;
  };

  const handleActivateNumber = async (item: Numbers) => {
    if (item.to_delete || getRelatedEntityError(item)) return;
    await setNumberActive(item.id);
    await refreshNumber();
  };

  const handleDeactivateNumber = async (id: string) => {
    await setNumberInActive(id);
    await refreshNumber();
  };

  const handleDeleteNumber = async (id: string) => {
    await setNumberDeleted(id);
    await refreshNumber();
    await getDeletedNumbers();
  };

  const handleReturnNumber = async (item: Numbers) => {
    if (getRelatedEntityError(item)) return;
    await setNumberReturned(item.id);
    await refreshNumber();
    await getDeletedNumbers();
  };

  const updateNumber = (item: Numbers) => {
    const updateRoute = item.to_delete
      ? RoutesEnum.ADMIN_UPDATE_DELETED_NUMBER_URL
      : RoutesEnum.ADMIN_UPDATE_NUMBER_URL;
    navigate(`${updateRoute}/${item.id}`);
  };

  const headquartersAccordionId = "phonebook-headquarters-departments";

  return (
    <div className="main-container">
      <ModalComponent
        addButton="Novi Broj"
        title="Novi Broj"
        bodyContent={<AddNumberForm ref={formRef} submitForm={handleSubmit} />}
        primaryButtonText="Dodaj"
        secondaryButtonText="Zatvori"
        onPrimaryButtonClick={() => formRef.current?.submit()}
      />

      <div className="display phone-numbers-display">
        <SearchBar
          placeholder="Pretraži sjedište..."
          type="text"
          onFilter={handleFilter}
          suggestions={
            query.length >= 2 && !selectedHeadquarters
              ? filteredHeadquarters.map((item) => ({
                  id: String(item.id),
                  label: item.headquarters_name,
                }))
              : undefined
          }
          onSelectSuggestion={handleSelectHeadquarters}
        />

        {selectedHeadquarters && (
          <div className="search-name-accordion phone-numbers-accordion">
            <button
              type="button"
              className="search-name-accordion-trigger search-name-headquarters-trigger"
              aria-expanded={isHeadquartersExpanded}
              aria-controls={headquartersAccordionId}
              onClick={() => setIsHeadquartersExpanded((expanded) => !expanded)}
            >
              <span className="search-name-accordion-label">
                <strong>{selectedHeadquarters.headquarters_name}</strong>
                {selectedHeadquarters.short_name && (
                  <span className="search-name-short-name">
                    {selectedHeadquarters.short_name}
                  </span>
                )}
                <span
                  className={`search-name-status-badge${selectedHeadquarters.is_deleted ? " is-disabled" : " is-active"}`}
                >
                  {selectedHeadquarters.is_deleted ? "Isključeno" : "Aktivno"}
                </span>
              </span>
              <FaChevronDown
                className={`search-name-chevron${isHeadquartersExpanded ? " is-expanded" : ""}`}
                aria-hidden="true"
              />
            </button>

            <div
              id={headquartersAccordionId}
              className="search-name-departments"
              hidden={!isHeadquartersExpanded}
            >
              {selectedDepartments.length === 0 && (
                <p className="phone-numbers-empty">Ovo sjedište nema odjela.</p>
              )}

              {selectedDepartments.map((item) => {
                const isDepartmentExpanded = expandedDepartmentId === item.id;
                const departmentAccordionId = `phonebook-department-${item.id}`;
                const departmentNumbers =
                  numbersByDepartment.get(String(item.id)) ?? [];

                return (
                  <section className="search-name-department" key={item.id}>
                    <button
                      type="button"
                      className="search-name-accordion-trigger search-name-department-trigger"
                      aria-expanded={isDepartmentExpanded}
                      aria-controls={departmentAccordionId}
                      onClick={() =>
                        setExpandedDepartmentId((currentId) =>
                          currentId === item.id ? null : item.id
                        )
                      }
                    >
                      <span className="search-name-accordion-label">
                        <strong>{item.department_name}</strong>
                        {item.locality_name && (
                          <span className="search-name-locality">
                            {item.locality_name}
                          </span>
                        )}
                        <span
                          className={`search-name-status-badge${item.is_deleted ? " is-disabled" : " is-active"}`}
                        >
                          {item.is_deleted ? "Isključeno" : "Aktivno"}
                        </span>
                        <span className="search-name-number-count">
                          {formatNumberCount(departmentNumbers.length)}
                        </span>
                      </span>
                      <FaChevronDown
                        className={`search-name-chevron${isDepartmentExpanded ? " is-expanded" : ""}`}
                        aria-hidden="true"
                      />
                    </button>

                    <div
                      id={departmentAccordionId}
                      className="search-name-numbers phone-numbers-cards"
                      hidden={!isDepartmentExpanded}
                    >
                      {departmentNumbers.length === 0 ? (
                        <p className="phone-numbers-empty">
                          Nema brojeva za ovaj odjel.
                        </p>
                      ) : (
                        isDepartmentExpanded &&
                        departmentNumbers.map((num) => {
                          const disabledReason = getRelatedEntityError(num);
                          return (
                            <NumberCard
                              key={num.id}
                              locality={num.locality_name}
                              department=""
                              polinom={num.short_name}
                              phone_name={num.phone_name}
                              phone_number={num.phone_number}
                              vip_number={num.vip_number}
                              editText="Uredi"
                              deleteText="Isključi"
                              undeleteText="Uključi"
                              toDeleteText={num.to_delete ? undefined : "Izbriši"}
                              returnText="Vrati"
                              toReturn={num.to_delete ? "Vrati" : undefined}
                              isDeleted={num.to_delete}
                              isActive={num.is_active}
                              isDisabled={Boolean(disabledReason)}
                              disabledReason={disabledReason}
                              update={() => updateNumber(num)}
                              onInActive={() => handleDeactivateNumber(num.id)}
                              onActive={() => handleActivateNumber(num)}
                              toDelete={() => handleDeleteNumber(num.id)}
                              onReturn={() => handleReturnNumber(num)}
                            />
                          );
                        })
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PhoneNumbers;
