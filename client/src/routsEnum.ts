export const RoutesEnum = {
  ROOT: "/",
  /*SEARCH_NUMBER_URL: "/pretraga-po-broju",*/
  SEARCH_DEPARTMENT_URL: "/pretraga-po-nazivu",
  LOGIN_URL: "/prijava",
  ERRROR_400_URL: "/*",

  // Administratorski dio (pune putanje za Link / navigate)
  DASHBOARD_URL: "/dashboard",
  ADMIN_NUMBER_URL: "/dashboard/broj",
  ADMIN_PHONEBOOK_URL: "/dashboard/imenik",
  ADMIN_DEPARTMENT_URL: "/dashboard/odjeli",
  ADMIN_HEADQUOTERS_URL: "/dashboard/kzos",
  ADMIN_LOCATION_URL: "/dashboard/lokaliteti",
  ADMIN_UPDATE_LOCATION_URL: "/dashboard/promjena-lokaliteta",
  ADMIN_UPDATE_HEADQUOTERS_URL: "/dashboard/promjena-kzos",
  ADMIN_UPDATE_DEPARTMENT_URL: "/dashboard/promjena-odjela",
  ADMIN_UPDATE_NUMBER_URL: "/dashboard/promjena-broja",
  ADMIN_DELETED_NUMBERS_URL: "/dashboard/izbrisani-bojevi",
  ADMIN_UPDATE_DELETED_NUMBER_URL: "/dashboard/promjena-izbrisanog-broja",
  ADMIN_USERS_URL: "/dashboard/korisnici",
  ADMIN_UPDATE_USER_URL: "/dashboard/promjena-korisnika",

  // Stari nazivi zadržani zbog kompatibilnosti s klijentskim dijelom
  /*
  NUMBER_URL: "/broj",
  PHONEBOOK_URL: "/imenik",
  DEPARTMENT_URL: "/odjeli",
  HEADQUOTERS_URL: "/kzos",
  LOCATION_URL: "/lokaliteti",
  UPDATE_LOCATION_URL: "/promjena-lokaliteta",
  UPDATE_HEADQUOTERS_URL: "/promjena-kzos",
  UPDATE_DEPARTMENT_URL: "/promjena-odjela",
  UPDATE_NUMBER_URL: "/promjena-broja",
  DELETED_NUMBERS_URL: "/izbrisani-bojevi",
  UPDATE_DELETED_NUMBER_URL: "/promjena-izbrisanog-broja",
  USERS_URL: "/korisnici",
*/
  
} as const;

export const toAdminRelativePath = (fullAdminPath: string): string =>
  fullAdminPath.replace(/^\/dashboard\/?/, "");