import React, { useState, useImperativeHandle, forwardRef } from "react";
import * as yup from "yup";
import { Users } from "../../../models/Users";
import useValidation from "../../../hooks/validation/useValidation";

// Definirajte interface za props
interface AddUserFormProps {
  // submitForm je asinkrona funkcija
  submitForm: (userData: {
    first_name: string;
    last_name: string;
    username: string;
    password: string;
  }) => Promise<void>;
}

const AddUserForm = forwardRef<unknown, AddUserFormProps>(
  ({ submitForm }, ref) => {
    const { validationUser } = useValidation();

    const [newUser, setNewUser] = useState({
      first_name: "",
      last_name: "",
      username: "",
      password: "",
    });

    const [errors, setErrors] = useState<{ [key: string]: string }>({});

    // --- FUNKCIJE ZA RUKOVANJE PROMJENAMA ---

    const handleFirstNameChange = (value: string) => {
      const formattedValue =
        value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();

      setNewUser((prevState) => ({
        ...prevState,
        first_name: formattedValue,
      }));

      if (errors.first_name) {
        setErrors((prev) => {
          const { first_name, ...rest } = prev;
          return rest;
        });
      }
    };

    const handleLastNameChange = (value: string) => {
      const formattedValue =
        value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();

      setNewUser((prevState) => ({
        ...prevState,
        last_name: formattedValue,
      }));

      if (errors.last_name) {
        setErrors((prev) => {
          const { last_name, ...rest } = prev;
          return rest;
        });
      }
   };

    const handleNameChange = (value: string) => {
      const formattedValue =
        value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();

      setNewUser((prevState) => ({
        ...prevState,
        username: formattedValue,
      }));

      if (errors.username) {
        setErrors((prev) => {
          const { username, ...rest } = prev;
          return rest;
        });
      }
    };

    // --- GLAVNA FUNKCIJA ZA SLANJE FORME S YUP VALIDACIJOM ---
    const handleSubmit = async () => {
      const dataToValidate = {
        first_name: newUser.first_name,
        last_name: newUser.last_name,
        username: newUser.username,
        password: newUser.password,
      };

      try {
        await validationUser.validate(dataToValidate, {
          abortEarly: false,
        });

        // 2. VALIDACIJA USPJEŠNA
        setErrors({});

        // Čekamo da se izvrši submit (što uključuje addLocation i refreshLocation u roditelju)
        await submitForm(newUser);

        // Resetiraj formu tek nakon što je lista sigurno ažurirana
        setNewUser({
          first_name: "",
          last_name: "",
          username: "",
          password: "",
        });
      } catch (error) {
        // 3. VALIDACIJA NEUSPJEŠNA
        const newErrors: { [key: string]: string } = {};

        if (error instanceof yup.ValidationError) {
          error.inner.forEach((err) => {
            if (err.path) {
              newErrors[err.path] = err.message;
            }
          });
          setErrors(newErrors);
          console.error("Validacija nije uspjela:", newErrors);
        }
      }
    };

    // Izlaganje handleSubmit funkcije roditeljskoj komponenti
    useImperativeHandle(ref, () => ({
      submit: handleSubmit,
    }));

    // JSX RENDER (Nepromijenjen)
    return (
      <div className="container mt-2">
        <form id="addUser" onSubmit={(e) => e.preventDefault()}>
          {/* Polje Korisničko ime (username) */}
          <div className="mb-3">
            <label htmlFor="username" className="form-label">
              Ime
            </label>
            <input
              type="text"
              className={`form-control ${errors.first_name ? "is-invalid" : ""}`}
              name="first_name"
              id="first_name"
              placeholder="Unesite ime"
              value={newUser.first_name}
              onChange={(e) => setNewUser((prev) => ({ ...prev, first_name: e.target.value }))}
            />
            {errors.first_name && (
              <div className="invalid-feedback d-block">{errors.first_name}</div>
            )}
          </div>
          <div className="mb-3">
            <label htmlFor="last_name" className="form-label">
              Prezime
            </label>
            <input
              type="text"
              className={`form-control ${errors.last_name ? "is-invalid" : ""}`}
              name="last_name"
              id="last_name"
              placeholder="Unesite prezime"
              value={newUser.last_name}
              onChange={(e) => setNewUser((prev) => ({ ...prev, last_name: e.target.value }))}
            />
            {errors.last_name && (
              <div className="invalid-feedback d-block">{errors.last_name}</div>
            )}
          </div>
          <div className="mb-3">
            <label htmlFor="username" className="form-label">
              Korisničko ime
            </label>
            <input
              type="text"
              className={`form-control ${errors.username ? "is-invalid" : ""}`}
              name="username"
              id="username"
              placeholder="Unesite korisničko ime"
              value={newUser.username}
              onChange={(e) => setNewUser((prev) => ({ ...prev, username: e.target.value }))}
            />
            {errors.username && (
              <div className="invalid-feedback d-block">{errors.username}</div>
            )}
          </div>

          {/* Polje Lozinka (password) */}
          <div className="mb-3">
            <label htmlFor="password" className="form-label">
              Lozinka
            </label>
            <input
              type="password"
              className={`form-control ${errors.password ? "is-invalid" : ""}`}
              name="password"
              id="password"
              placeholder="Unesite lozinku"
              value={newUser.password}
              onChange={(e) =>
                setNewUser((prev) => ({ ...prev, password: e.target.value }))
              }
            />
            {errors.password && (
              <div className="invalid-feedback d-block">{errors.password}</div>
            )}
          </div>
        </form>
      </div>
    );
  },
);

export default AddUserForm;
