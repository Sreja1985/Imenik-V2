import React, { createContext, useContext, ReactNode } from "react";
import { useUser } from "../hooks/useUser";
import { Users } from "../models/Users";

interface UserContextType {
  user: Users[];
  setUser: (users: Users[]) => void;
  addUser: (newUser: Users) =>   Promise<boolean>;
  editUser: (updatedUser: Users) => Promise<void>;
  setUserInActive: (id: string) => Promise<void>;
  setUserActive: (id: string) => Promise<void>;
  refreshUser: () => Promise<void>;
  selectedUserId: string | null;
  setSelectedUserId: (id: string | null) => void;
  loading: boolean;
  error: string | null;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const useUserContext = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUserContext must be used within a UserProvider");
  }
  return context;
};

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const {
    user,
    setUser,
    addUser,
    editUser,
    selectedUserId,
    setSelectedUserId,
    setUserInActive,
    setUserActive,
    refreshUser,
    loading,
    error,
  } = useUser();

  return (
    <UserContext.Provider
      value={{
        user,
        setUser,
        addUser,
        editUser,
        selectedUserId,
        setSelectedUserId,
        setUserInActive,
        setUserActive,
        refreshUser,
        loading,
        error,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};
