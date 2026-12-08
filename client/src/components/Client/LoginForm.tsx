import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { RoutesEnum } from "../../routsEnum";
import { useLoginContext } from "../../context/login.context";
import "../../styles/Forms.css";

function LoginForm() {
  const [values, setValues] = useState({
    username: "",
    password: "",
  });

  const navigate = useNavigate();
  const { loginUser, isAuthenticated, loading, error } = useLoginContext();

  useEffect(() => {
    if (isAuthenticated) {
      navigate(RoutesEnum.DASHBOARD_URL, { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const success = await loginUser(values);
    if (success) {
      navigate(RoutesEnum.DASHBOARD_URL, { replace: true });
    }
  };

  return (
    <div className="container">
      <form className="form-admin" onSubmit={handleSubmit}>
        {error && (
          <div className="alert alert-danger mt-3" role="alert">
            {error}
          </div>
        )}

        <div className="col-sm-12 form-group mt-4">
          <label htmlFor="userName" className="form-label">
            Korisničko ime<span className="required">*</span>
          </label>
          <div className="input-group">
            <input
              type="text"
              className="form-control"
              name="username"
              id="userName"
              value={values.username}
              onChange={(e) =>
                setValues({ ...values, username: e.target.value })
              }
              required
            />
          </div>
        </div>

        <div className="col-sm-12 form-group">
          <label htmlFor="password" className="form-label">
            Lozinka<span className="required">*</span>
          </label>
          <div className="input-group">
            <input
              type="password"
              className="form-control"
              name="password"
              id="password"
              value={values.password}
              onChange={(e) =>
                setValues({ ...values, password: e.target.value })
              }
              required
            />
          </div>
        </div>

        <div className="col-sm-12 form-group mt-5">
          <div className="d-flex justify-content-between">
            <button
              type="submit"
              className="btn btn-primary "
              disabled={loading}
            >
              {loading ? "Prijava..." : "Prijava"}
            </button>
            <Link to={RoutesEnum.ROOT} className="btn btn-secondary btn-md link-button">
              Odustani
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
}

export default LoginForm;