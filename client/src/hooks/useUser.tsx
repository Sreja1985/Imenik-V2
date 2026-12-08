import { useEffect, useState } from "react";
import axios from "axios";
import { environment } from "../environment";
import { Users } from "../models/Users";

export const useUser = () => {
  const [user, setUser] = useState<Users[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const axiosInstance = axios.create({
    baseURL: `${environment.backendServer}`,
    withCredentials: true,
  });

  const refreshUser = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axiosInstance.get(environment.getUsers);
      setUser(Array.isArray(res.data) ? res.data : []);
    } catch (err: any) {
      setError(err.message);
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const addUser = async (newUser: Users) => {
    setLoading(true);
    setError(null);
    try {
      await axiosInstance.post(environment.addUser, {
        first_name: newUser.first_name,
        last_name: newUser.last_name,
        username: newUser.username,
        password: newUser.password,
      });
      await refreshUser();
      console.log("User added successfully.");
      return true;
    } catch (err: any) {
      setError(err.response?.data?.Details || err.message);
      console.error("Error adding user:", err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const editUser = async (updatedUser: Users) => {
    setLoading(true);
    setError(null);
    try {
      await axiosInstance.put(
        `${environment.setUser}/${updatedUser.id}`,
        updatedUser
      );
      await refreshUser();
      console.log("User updated successfully:", updatedUser);
    } catch (err: any) {
      setError(err.response?.data?.Details || err.message);
      console.error("Error updating user:", err);
    } finally {
      setLoading(false);
    }
  };

  const setUserInActive = async (id: string) => {
    try {
      const response = await axiosInstance.put(
        `${environment.setUserUnVisible}/${id}`
      );
      if (response.status === 200) {
        setUser((prev) =>
          prev.map((u) => (u.id === id ? { ...u, is_active: false } : u))
        );
      }
    } catch (err: any) {
      setError(err.message);
      console.error("Error inactivating user:", err);
    }
  };

  const setUserActive = async (id: string) => {
    try {
      const response = await axiosInstance.put(
        `${environment.setUserVisible}/${id}`
      );
      if (response.status === 200) {
        setUser((prev) =>
          prev.map((u) => (u.id === id ? { ...u, is_active: true } : u))
        );
      }
    } catch (err: any) {
      setError(err.message);
      console.error("Error activating user:", err);
    }
  };

  return {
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
  };
};
