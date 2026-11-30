import React from "react";
import { useState } from "react";
import { RoutesEnum } from "../../routsEnum";
import LoginForm from "../../components/Client/LoginForm";
import "../../styles/Client.css";
function Login() {
  return (
    <section className="page">
      <LoginForm />
    </section>
  );
}
export default Login;
