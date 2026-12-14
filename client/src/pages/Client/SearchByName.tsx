import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { FaChevronDown } from "react-icons/fa";
import JumpTop from "../../components/Shared/JumpTop";
import NumberCard from "../../components/Shared/NumberCard";
import SearchBar from "../../components/Shared/SearchBar";
import { environment } from "../../environment";
import { Numbers } from "../../models/Numbers";
import "../../styles/Client.css";

type DepartmentGroup = {
  id: string;
  name: string;
  localityName: string;
  numbers: PublicNumberRow[];
};

type HeadquartersGroup = {
  id: string;
  name: string;
  shortName: string;
  departments: DepartmentGroup[];
};

type PublicNumberRow = Omit<Numbers, "id"> & {
  id: string | null;
  headquarters_id?: string | null;
  department_id?: string | null;
};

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

function SearchByName() {
  const [numbers, setNumbers] = useState<PublicNumberRow[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedHeadquartersId, setSelectedHeadquartersId] = useState<string | null>(null);
  const [isHeadquartersExpanded, setIsHeadquartersExpanded] = useState(false);
  const [expandedDepartmentId, setExpandedDepartmentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchNumbers = async () => {
      try {
        const response = await axios.get(
          `${environment.backendServer}${environment.getClientNumbersByName}`,
          { signal: controller.signal }
        );
        if (!Array.isArray(response.data)) {
          throw new Error("Poslužitelj nije vratio popis brojeva.");
        }
        setNumbers(response.data);
      } catch (fetchError) {
        if (controller.signal.aborted) return;
        console.error("Greška pri učitavanju imenika:", fetchError);
        setError("Imenik trenutno nije moguće učitati. Pokušajte ponovno kasnije.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchNumbers();
    return () => controller.abort();
  }, []);

  const headquarters = useMemo(() => {
    const headquartersById = new Map<string, HeadquartersGroup>();

    numbers.forEach((number) => {
      const headquartersId = String(
        number.headquarters_id ?? number.id_headquarters
      );
      let headquartersGroup = headquartersById.get(headquartersId);

      if (!headquartersGroup) {
        headquartersGroup = {
          id: headquartersId,
          name: number.headquarters_name,
          shortName: number.short_name,
          departments: [],
        };
        headquartersById.set(headquartersId, headquartersGroup);
      }

      const departmentIdValue = number.department_id ?? number.id_departments;
      if (departmentIdValue === null) return;
      const departmentId = String(departmentIdValue);
      let departmentGroup = headquartersGroup.departments.find(
        (department) => department.id === departmentId
      );

      if (!departmentGroup) {
        departmentGroup = {
          id: departmentId,
          name: number.department_name,
          localityName: number.locality_name,
          numbers: [],
        };
        headquartersGroup.departments.push(departmentGroup);
      }

      if (number.id !== null) {
        departmentGroup.numbers.push(number);
      }
    });

    return Array.from(headquartersById.values());
  }, [numbers]);

  const query = searchTerm.trim().toLocaleLowerCase("hr");
  const filteredHeadquarters =
    query.length < 2
      ? []
      : headquarters
          .filter((item) => item.name.toLocaleLowerCase("hr").includes(query))
          .slice(0, 5);
  const selectedHeadquarters = headquarters.find(
    (item) => item.id === selectedHeadquartersId
  );

  const handleFilter = (term: string) => {
    setSearchTerm(term);
    setSelectedHeadquartersId(null);
    setIsHeadquartersExpanded(false);
    setExpandedDepartmentId(null);
  };

  const handleSelectHeadquarters = (id: string) => {
    const selected = filteredHeadquarters.find((item) => item.id === id);
    if (!selected) return;
    setSelectedHeadquartersId(selected.id);
    setIsHeadquartersExpanded(true);
    setExpandedDepartmentId(null);
  };

  const headquartersAccordionId = "search-headquarters-departments";

  return (
    <section className="page search-name-page">
      <div className="search-name-content">
        

        <SearchBar
          placeholder="Pretraži sjedište..."
          type="text"
          onFilter={handleFilter}
          suggestions={
            query.length >= 2 && !loading && !error && !selectedHeadquarters
              ? filteredHeadquarters.map((item) => ({ id: item.id, label: item.name }))
              : undefined
          }
          onSelectSuggestion={handleSelectHeadquarters}
        />

        {loading && <p className="search-name-message">Učitavanje imenika...</p>}
        {error && (
          <p className="search-name-message search-name-error" role="alert">
            {error}
          </p>
        )}

        {selectedHeadquarters && (
          <div className="search-name-accordion">
            <button
              type="button"
              className="search-name-accordion-trigger search-name-headquarters-trigger"
              aria-expanded={isHeadquartersExpanded}
              aria-controls={headquartersAccordionId}
              onClick={() => setIsHeadquartersExpanded((expanded) => !expanded)}
            >
              <span className="search-name-accordion-label">
                <strong>{selectedHeadquarters.name}</strong>
                {selectedHeadquarters.shortName && (
                  <span className="search-name-short-name">
                    {selectedHeadquarters.shortName}
                  </span>
                )}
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
              {selectedHeadquarters.departments.map((department) => {
                const isDepartmentExpanded = expandedDepartmentId === department.id;
                const departmentAccordionId = `search-department-${department.id}`;

                return (
                  <section className="search-name-department" key={department.id}>
                    <button
                      type="button"
                      className="search-name-accordion-trigger search-name-department-trigger"
                      aria-expanded={isDepartmentExpanded}
                      aria-controls={departmentAccordionId}
                      onClick={() =>
                        setExpandedDepartmentId((currentId) =>
                          currentId === department.id ? null : department.id
                        )
                      }
                    >
                      <span className="search-name-accordion-label">
                        <strong>{department.name}</strong>
                        {department.localityName && (
                          <span className="search-name-locality">
                            {department.localityName}
                          </span>
                        )}
                        <span className="search-name-number-count">
                          {formatNumberCount(department.numbers.length)}
                        </span>
                      </span>
                      <FaChevronDown
                        className={`search-name-chevron${isDepartmentExpanded ? " is-expanded" : ""}`}
                        aria-hidden="true"
                      />
                    </button>

                    <div
                      id={departmentAccordionId}
                      className="search-name-numbers"
                      hidden={!isDepartmentExpanded}
                    >
                      {isDepartmentExpanded &&
                        department.numbers.map((number) => (
                          <NumberCard
                          key={String(number.id)}
                            readOnly
                            locality={number.locality_name}
                            department={number.department_name}
                            polinom={number.short_name}
                            phone_name={number.phone_name}
                            phone_number={number.phone_number}
                            vip_number={number.vip_number}
                            isDeleted={number.to_delete}
                            isActive={number.is_active}
                          />
                        ))}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <JumpTop />
    </section>
  );
}

export default SearchByName;
