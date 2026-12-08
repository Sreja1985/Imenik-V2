import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useUserContext } from "../../context/user.context";
import { Users } from "../../models/Users";
import "../../styles/Forms.css";

function UpdateUser() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, editUser, selectedUserId } = useUserContext();

  const [currentUser, setCurrentUser] = useState<Users | null>(null);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (!id) return;
    if (user.length > 0) {
      const selected = user.find((u) => u.id === (selectedUserId ?? id));
      if (selected) {
        // Lozinka se ne prikazuje; za spremanje se mora unijeti nova
        const withoutPassword = { ...selected, password: "" };
        setCurrentUser(withoutPassword);
        localStorage.setItem("currentUser", JSON.stringify(withoutPassword));
      }
    } else {
      const stored = localStorage.getItem("currentUser");
      if (stored) setCurrentUser(JSON.parse(stored));
    }
  }, [id, user, selectedUserId]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCurrentUser((prev) => (prev ? { ...prev, [name]: value } : prev));
  };

  const handleSubmit = async () => {
    if (!currentUser) return;
    if (
      !currentUser.first_name ||
      !currentUser.last_name ||
      !currentUser.password
    ) {
      setError("Ime, prezime i lozinka su obavezni.");
      return;
    }
    await editUser(currentUser);
    navigate(-1);
  };

  return (
    <div className="main-container">
      {currentUser ? (
        <div className="container d-flex justify-content-center">
          <div className="w-100 p-4 rounded form-admin">
            <form id="updateUser" onSubmit={(e) => e.preventDefault()}>
              <h4>Uredi korisnika</h4>
              <hr />
              <div className="mb-3">
                <label htmlFor="first_name" className="form-label">
                  Ime
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="first_name"
                  id="first_name"
                  value={currentUser.first_name}
                  onChange={handleInputChange}
                />
              </div>
              <div className="mb-3">
                <label htmlFor="last_name" className="form-label">
                  Prezime
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="last_name"
                  id="last_name"
                  value={currentUser.last_name}
                  onChange={handleInputChange}
                />
              </div>
              <div className="mb-3">
                <label htmlFor="username" className="form-label">
                  Korisničko ime
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="username"
                  value={currentUser.username}
                  disabled
                />
              </div>
              <div className="mb-3">
                <label htmlFor="password" className="form-label">
                  Nova lozinka
                </label>
                <input
                  type="password"
                  className="form-control"
                  name="password"
                  id="password"
                  placeholder="Unesite lozinku"
                  value={currentUser.password}
                  onChange={handleInputChange}
                />
              </div>
              {error && <div className="invalid-feedback d-block">{error}</div>}
              <div className="mt-5 d-flex justify-content-start">
                <button
                  type="button"
                  className="btn btn-secondary me-2"
                  onClick={() => navigate(-1)}
                >
                  Odustani
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSubmit}
                >
                  Ažuriraj
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <div className="d-flex justify-content-center align-items-center vh-100">
          <p className="text-center">
            <Link
              to="#"
              onClick={(e) => {
                e.preventDefault();
                navigate(-1);
              }}
            >
              <h4>Povratak</h4>
            </Link>
          </p>
        </div>
      )}
    </div>
  );
}

export default UpdateUser;
