export type Users = {
  id: string;
  first_name: string;
  last_name: string;
  username: string;
  password: string;
  is_active: boolean;
};

export const EmptyUser: Partial<Users> = {
  id: "",
  first_name: "",
  last_name: "",
  username: "",
  password: "",
  is_active: true,
};