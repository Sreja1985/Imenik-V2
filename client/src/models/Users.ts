export type Users = {
  id: string;
  username: string;
  password: string;
  
};

export const EmptyUser: Partial<Users> = {
  id: "",
  username: "",
  password: "",
};