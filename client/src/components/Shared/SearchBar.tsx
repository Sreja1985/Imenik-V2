import React, { useId, useState, ChangeEvent, KeyboardEvent } from "react";
import { FaSearch } from "react-icons/fa";
import { IoMdCloseCircle } from "react-icons/io";
import "../../styles/SearchBar.css";

interface SearchBarProps {
  placeholder: string;
  type: string;
  data?: any[]; // Adjust the type here according to the shape of your data
  onFilter: (searchTerm: string) => void; // New prop to pass filtered data to parent
  suggestions?: { id: string; label: string }[];
  onSelectSuggestion?: (id: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({
  placeholder,
  type,
  onFilter,
  suggestions,
  onSelectSuggestion,
}) => {
  const [search, setSearch] = useState<string>("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const listId = useId();
  const showSuggestions = isOpen && suggestions !== undefined;

  const handleFilter = (event: ChangeEvent<HTMLInputElement>) => {
    const enteredInput = event.target.value;
    setSearch(enteredInput);
    setActiveIndex(-1);
    setIsOpen(true);
    onFilter(enteredInput); // Call the onFilter function passed from the parent component
  };

  const clearInput = () => {
    setSearch("");
    setIsOpen(false);
    setActiveIndex(-1);
    onFilter(""); // Clear the filter when the input is cleared
  };

  const selectSuggestion = (index: number) => {
    const suggestion = suggestions?.[index];
    if (!suggestion || !onSelectSuggestion) return;
    setSearch(suggestion.label);
    setIsOpen(false);
    setActiveIndex(-1);
    onSelectSuggestion(suggestion.id);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (suggestions === undefined) return;
    if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
    } else if (event.key === "ArrowDown" && suggestions.length > 0) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) => (index + 1) % suggestions.length);
    } else if (event.key === "ArrowUp" && suggestions.length > 0) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) => (index <= 0 ? suggestions.length - 1 : index - 1));
    } else if (event.key === "Enter" && showSuggestions && activeIndex >= 0) {
      event.preventDefault();
      selectSuggestion(activeIndex);
    }
  };

  return (
    <div className={`row justify-content-center search-bar${onSelectSuggestion ? " search-autocomplete" : ""}`}>
      <div className={`input-container${showSuggestions ? " suggestions-open" : ""}`}>
        {search === "" && <FaSearch className="input-icon" />}
        <input
          type={type}
          placeholder={placeholder}
          value={search}
          onChange={handleFilter}
          className="form-control shearchbar"
          onFocus={() => setIsOpen(true)}
          onBlur={() => {
            setIsOpen(false);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          role={onSelectSuggestion ? "combobox" : undefined}
          aria-label={placeholder}
          aria-autocomplete={onSelectSuggestion ? "list" : undefined}
          aria-expanded={onSelectSuggestion ? showSuggestions : undefined}
          aria-controls={showSuggestions ? listId : undefined}
          aria-activedescendant={showSuggestions && suggestions && activeIndex >= 0 && activeIndex < suggestions.length ? `${listId}-${activeIndex}` : undefined}
          autoComplete={onSelectSuggestion ? "off" : undefined}
        />
        {search !== "" && (
          <button type="button" className="search-clear" onClick={clearInput} aria-label="Očisti pretragu">
            <IoMdCloseCircle />
          </button>
        )}
        {showSuggestions && suggestions && (
          <div className="search-suggestions">
            <ul id={listId} role="listbox" aria-label="Prijedlozi pretrage">
              {suggestions.map((suggestion, index) => (
                <li
                  id={`${listId}-${index}`}
                  key={suggestion.id}
                  role="option"
                  aria-selected={index === activeIndex}
                  className={`search-suggestion${index === activeIndex ? " is-active" : ""}`}
                  onMouseMove={() => setActiveIndex(index)}
                  onPointerDown={(event) => event.preventDefault()}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectSuggestion(index)}
                >
                  <FaSearch className="search-suggestion-icon" aria-hidden="true" />
                  <strong>{suggestion.label}</strong>
                </li>
              ))}
            </ul>
            {suggestions.length === 0 && <div className="search-no-results">Nema rezultata.</div>}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchBar;
