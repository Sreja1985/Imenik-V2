import React, {
  createContext,
  useContext,
  ReactNode,
  useState,
  useEffect,
  useCallback,
} from "react";
import axios from "axios";
import { environment } from "../environment";
import { useLogin, LoginPayload } from "../hooks/useLogin";

interface LoginContextType {
  isAuthenticated: boolean;
  checkingAuth: boolean;
  loginUser: (payload: LoginPayload) => Promise<boolean>;
  logoutUser: () => Promise<void>;
  loading: boolean;
  error: string | null;
}

const LoginContext = createContext<LoginContextType | undefined>(undefined);

const authAxios = axios.create({
  baseURL: environment.backendServer,
  withCredentials: true,
});

export const useLoginContext = () => {
  const context = useContext(LoginContext);
  if (!context) {
    throw new Error("useLoginContext must be used within a LoginProvider");
  }
  return context;
};

export const LoginProvider = ({ children }: { children: ReactNode }) => {
  const { loginUser: performLogin, loading, error } = useLogin();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    () => localStorage.getItem("valid") === "true"
  );
  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      try {
        const res = await authAxios.get<{ Status?: boolean }>(environment.verify);
        if (!isMounted) return;

        if (res.data?.Status) {
          localStorage.setItem("valid", "true");
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem("valid");
          setIsAuthenticated(false);
        }
      } catch {
        if (!isMounted) return;
        localStorage.removeItem("valid");
        setIsAuthenticated(false);
      } finally {
        if (isMounted) {
          setCheckingAuth(false);
        }
      }
    };

    verifySession();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const syncAuthState = () => {
      setIsAuthenticated(localStorage.getItem("valid") === "true");
    };
    window.addEventListener("storage", syncAuthState);
    return () => window.removeEventListener("storage", syncAuthState);
  }, []);

  const loginUser = useCallback(
    async (payload: LoginPayload): Promise<boolean> => {
      const success = await performLogin(payload);
      if (success) {
        setIsAuthenticated(true);
      }
      return success;
    },
    [performLogin]
  );

  const logoutUser = useCallback(async (): Promise<void> => {
    try {
      await authAxios.get(environment.logout);
    } catch (err) {
      console.error("Error logging out on server:", err);
    } finally {
      localStorage.removeItem("valid");
      setIsAuthenticated(false);
    }
  }, []);

  return (
    <LoginContext.Provider
      value={{
        isAuthenticated,
        checkingAuth,
        loginUser,
        logoutUser,
        loading,
        error,
      }}
    >
      {children}
    </LoginContext.Provider>
  );
};