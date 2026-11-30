import { useState } from "react";
import axios from "axios";
import { environment } from "../environment";

export interface LoginPayload {
  username: string;
  password: string;
}

interface LoginResponse {
  loginStatus: boolean;
  Error?: string;
}

const axiosInstance = axios.create({
  baseURL: environment.backendServer,
  withCredentials: true,
});

export const useLogin = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loginUser = async (payload: LoginPayload): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      const res = await axiosInstance.post<LoginResponse>(environment.login, payload);

      if (res.data.loginStatus) {
        localStorage.setItem("valid", "true");
        return true;
      }

      setError(res.data.Error ?? "Neuspješna prijava.");
      return false;
    } catch (err: unknown) {
      if (axios.isAxiosError<LoginResponse>(err)) {
        setError(err.response?.data?.Error ?? err.message);
      } else {
        setError("Došlo je do neočekivane greške pri prijavi.");
        console.log("Došlo je do neočekivane greške pri prijavi.", err);
      }
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { loginUser, loading, error };
};