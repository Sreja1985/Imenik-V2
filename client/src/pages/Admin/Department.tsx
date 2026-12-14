import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/Client.css";
import { useDepartmentContext } from "../../context/department.context";
import { useLocationContext } from "../../context/location.context";
import { useHeadquarterContext } from "../../context/headquarter.context";
import { useNumberContext } from "../../context/number.context";
import DepartmentCard from "../../components/Shared/DepartmentCard";
import ModalComponent from "../../components/Admin/Modals/ModalComponent";
import SearchBar from "../../components/Shared/SearchBar";
import { RoutesEnum } from "../../routsEnum";
import AddDepartmentForm from "../../components/Admin/Forms/AddDepartmentForm";
import { FaChevronDown } from "react-icons/fa";

function Department() {
  const {
    department,
    addDepartment,
    setDepartmentInActive,
    setDepartmentActive,
    setSelectedDepartmentId,
    refreshDepartment,
  } = useDepartmentContext();

  const { location, refreshLocation } = useLocationContext(); // Dodano: refreshLocation
  const { headquarter, refreshHeadquarter } = useHeadquarterContext(); // Dodano: refreshHeadquarter
  const { refreshNumber } = useNumberContext();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedHeadquartersId, setSelectedHeadquartersId] = useState<string | null>(null);
  const [isHeadquartersExpanded, setIsHeadquartersExpanded] = useState(false);
  const formRef = useRef<{ submit: () => void } | null>(null);
  const navigate = useNavigate();

  const query = searchTerm.trim().toLocaleLowerCase("hr");
  const filteredHeadquarters =
    query.length < 2
      ? []
      : headquarter
          .filter((item) =>
            (item.headquarters_name ?? "").toLocaleLowerCase("hr").includes(query)
          )
          .slice(0, 5);
  const selectedHeadquarters = headquarter.find(
    (item) => String(item.id) === selectedHeadquartersId
  );
  const selectedDepartments = useMemo(
    () =>
      selectedHeadquarters
        ? department.filter(
            (item) => String(item.id_headquarters) === selectedHeadquartersId
          )
        : [],
    [department, selectedHeadquarters, selectedHeadquartersId]
  );

  const updateDepartment = (id: string) => {
    setSelectedDepartmentId(id);
    navigate(`${RoutesEnum.ADMIN_UPDATE_DEPARTMENT_URL}/${id}`);
  };

  const handleSubmit = async (newDepartment: {
    department_name: string;
    id_headquarters: string;
    id_locality: string;
  }) => {
    await addDepartment({
      id: "",
      department_name: newDepartment.department_name,
      id_headquarters: newDepartment.id_headquarters,
      id_locality: newDepartment.id_locality,
      is_deleted: false,
      locality_name: "",
      polinom: "",
    });
    console.log("Department added:", newDepartment);
    await refreshDepartment();
  };

  const handleInActiveDepartment = async (id: any) => {
    console.log(`Attempting to deactivate department with ID: ${id}`);
    await setDepartmentInActive(id);
    await Promise.all([refreshDepartment(), refreshNumber()]);
  };

  const handleActiveDepartment = async (id: any, dep: any) => {
    const isRelatedEntityDeleted =
      location.some((loc) => loc.id === dep.id_locality && loc.is_deleted) ||
      headquarter.some((hq) => hq.id === dep.id_headquarters && hq.is_deleted);

    if (isRelatedEntityDeleted) {
      console.log("Cannot activate department due to deleted related entity");
      return;
    }

    console.log(`Attempting to activate department with ID: ${id}`);
    await setDepartmentActive(id);
    await refreshDepartment();
  };

  const handleFilter = (term: string) => {
    setSearchTerm(term);
    setSelectedHeadquartersId(null);
    setIsHeadquartersExpanded(false);
  };

  const handleSelectHeadquarters = (id: string) => {
    const selected = filteredHeadquarters.find((item) => String(item.id) === id);
    if (!selected) return;
    setSelectedHeadquartersId(String(selected.id));
    setIsHeadquartersExpanded(true);
  };

  useEffect(() => {
    const fetchInitialData = async () => {
      await refreshDepartment(); // DODANO: Ažuriraj i podatke o lokacijama i sjedištima
      await refreshLocation();
      await refreshHeadquarter();
    };
    fetchInitialData();

    const interval = setInterval(() => {
      refreshDepartment();
    }, 500);

    return () => clearInterval(interval);

  }, []);

  const headquartersAccordionId = "department-headquarters-departments";

  return (
    <div className="main-container">
      <ModalComponent
        addButton="Novi Odjel"
        title="Novi Odjel"
        bodyContent={
          <AddDepartmentForm ref={formRef} submitForm={handleSubmit} />
        }
        primaryButtonText="Dodaj"
        secondaryButtonText="Zatvori"
        onPrimaryButtonClick={() => {
          formRef.current?.submit();
        }}
      />

      <div className="display department-display">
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
          <div className="search-name-accordion department-headquarters-accordion">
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
              {selectedDepartments.map((dep) => {
                const isLocalityDeleted = location.some(
                  (loc) => loc.id === dep.id_locality && loc.is_deleted
                );
                const isHeadquarterDeleted = selectedHeadquarters.is_deleted;
                const isDisabled = isLocalityDeleted || isHeadquarterDeleted;

                return (
                  <DepartmentCard
                    key={dep.id}
                    department={dep.department_name}
                    locality={dep.locality_name}
                    polinom={dep.polinom}
                    editText="Uredi"
                    deleteText="Isključi"
                    undeleteText="Uključi"
                    isDeleted={dep.is_deleted}
                    isDisabled={isDisabled}
                    update={() => updateDepartment(dep.id)}
                    onInActive={() => handleInActiveDepartment(dep.id)}
                    onActive={() => handleActiveDepartment(dep.id, dep)}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Department;
