export const environment = {
  LOGGING: {
    FULL: false,
    DEBUG: false,
    INFO: true,
    RENDERING: false,
    TEST: true,
  },

  ///*SERVERS*///
  frontServer: "http://localhost:3000",
  backendServer: "http://localhost:3001",

  ///METHODS///
  // AUTH
  login: "/auth/login",
  logout: "/auth/logout",
  verify: "/auth/verify",

  //GET
  getUsers: "/users",
  getLocation: "/location",
  getHeadquarter: "/headquarter",
  getDepartment: "/department",
  getNumber: "/number",
  getClientNumbers: "/number/client",
  getClientNumbersByName: "/number/client/by-name",
  getDeletedNumbers: "/number/deleted-numbers",
  //INSERT
  addLocation: "/location/add",
  addHeadquarter: "/headquarter/add",
  addDepartment: "/department/add",
  addNumber: "/number/add",
  addUser: "/users/add",

  //UPDATE
  setLocation: "/location/update",
  setHeadquarter: "/headquarter/update",
  setDepartment: "/department/update",
  setNumber: "/number/update",
  setUser: "/users/update",
 

  //UPDATE VISIBLE/INVISIBLE
  //Location
  setLocationUnVisible: "/location/invisible",
  setLocationVisible: "/location/visible",
  //Headquarter
  setHeadquarterUnVisible: "/headquarter/invisible",
  setHeadquarterVisible: "/headquarter/visible",
  //Department
  setDepartmentUnVisible: "/department/invisible",
  setDepartmentVisible: "/department/visible",
  //Number
  setNumberUnVisible: "/number/invisible",
  setNumberVisible: "/number/visible",
  setNumberDeleted: "/number/delete",
  setNumberReturned: "/number/return",
  //User
  setUserUnVisible: "/users/invisible",
  setUserVisible: "/users/visible",
 

  //COUNTERS
  getLocalityCounter: "/number/locality-count",
  getDeletedCounter: "/number/deleted-count",
  getVIPCounter: "/number/vip-count",
};
