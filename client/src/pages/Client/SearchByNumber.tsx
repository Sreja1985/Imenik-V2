import React, { useEffect, useState } from "react";
import axios from "axios";
import SearchBar from "../../components/Shared/SearchBar";
import NumberCard from "../../components/Shared/NumberCard";
import { environment } from "../../environment";
import { Numbers } from "../../models/Numbers";

function SearchByNumber() {
  const [numbers, setNumbers] = useState<Numbers[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedNumber, setSelectedNumber] = useState<Numbers | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchNumbers = async () => {
      try {
        const response = await axios.get(
          `${environment.backendServer}${environment.getClientNumbers}`,
          { signal: controller.signal }
        );
        if (!Array.isArray(response.data)) {
          throw new Error("Poslužitelj nije vratio popis brojeva.");
        }
        setNumbers(response.data);
      } catch (fetchError) {
        if (controller.signal.aborted) return;
        console.error("Greška pri učitavanju brojeva:", fetchError);
        setError("Brojeve trenutno nije moguće učitati. Pokušajte ponovno kasnije.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchNumbers();
    return () => controller.abort();
  }, []);

  const query = searchTerm.trim();
  const filteredNumbers =
    query.length < 2
      ? []
      : numbers
          .filter((number) => String(number.phone_number).includes(query))
          .slice(0, 5);

  const handleFilter = (term: string) => {
    setSearchTerm(term);
    setSelectedNumber(null);
  };

  const handleSelectNumber = (id: string) => {
    const selected = filteredNumbers.find((number) => number.id === id);
    if (!selected) return;
    setSelectedNumber(selected);
    setSearchTerm(String(selected.phone_number));
  };

  return (
    <section className="page search-number-page">
      <div className="search-number-content">
        <SearchBar
          placeholder="Pretraži broj..."
          type="text"
          onFilter={handleFilter}
          suggestions={
            query.length >= 2 && !loading && !error && !selectedNumber
              ? filteredNumbers.map((number) => ({
                  id: number.id,
                  label: String(number.phone_number),
                }))
              : undefined
          }
          onSelectSuggestion={handleSelectNumber}
        />
        {loading && <p className="search-number-message">Učitavanje brojeva...</p>}
        {error && <p className="search-number-message search-number-error" role="alert">{error}</p>}
        {selectedNumber && (
          <NumberCard
            readOnly
            locality={selectedNumber.locality_name}
            department={selectedNumber.department_name}
            polinom={selectedNumber.short_name}
            phone_name={selectedNumber.phone_name}
            phone_number={selectedNumber.phone_number}
            vip_number={selectedNumber.vip_number}
            isDeleted={selectedNumber.is_deleted}
            isActive={selectedNumber.is_active}
          />
        )}
      </div>
    </section>
  );
}

export default SearchByNumber;
