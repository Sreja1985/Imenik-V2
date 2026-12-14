import React from "react";
import "../../styles/Card.css";

interface CardProps {
  layout?: "headquarters" | "user";
  color?: string;
  locality?: string;
  headquarters?: string;
  polinom?: string;
  department?: string;
  editText?: string;
  visibleText?: string;
  deleteText?: string;
  undeleteText?: string; 
  update?: () => void;
  onInActive?: () => void; // Add onInActive function prop
  onActive?: () => void; // Add onActive function prop
  isDeleted?: boolean; // Accept is_deleted property as boolean
}

const Card: React.FC<CardProps> = ({
  layout,
  color,
  locality,
  headquarters,
  polinom,
  department,
  editText,
  visibleText,
  deleteText,
  undeleteText,
  update,
  onInActive,
  onActive,
  isDeleted, // is_deleted is a boolean
}) => {
  return (
    <div className="card-container">
      <div className={`card-row ${isDeleted ? "deleted" : ""}`} role="group" aria-label="Kartica">
        <div
          className={`card-content card-content--general${
            layout === "headquarters"
              ? " card-content--headquarters"
              : layout === "user"
                ? " card-content--user"
                : ""
          }`}
        >
          <div className="card-color" aria-hidden="true">
            {color && <div className="color-circle" style={{ backgroundColor: color }} />}
          </div>
          <div className="card-data data-locality">{locality}</div>
          <div className="card-data data-headquarters">{headquarters}</div>
          <div className="card-data data-department">{department}</div>
          <div className="card-data data-polinom">{polinom}</div>
        </div>

        <div className="card-buttons">
          {editText && <button className="btn btn-success" onClick={update}>{editText}</button>}
          {visibleText && (
            <button className="btn btn-warning">{visibleText}</button>
          )}

          {/* Conditionally render delete or undelete buttons based on isDeleted */}
          {!isDeleted ? (
            <button className="btn btn-warning" onClick={onInActive}>
              {deleteText}
            </button>
          ) : (
            <button className="btn btn-secondary" onClick={onActive}>
              {undeleteText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Card;
