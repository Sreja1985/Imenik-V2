import { RoutesEnum } from "../../routsEnum";

export interface MenuItem {
  title: string;
  url: string;
  cName: string;
  requiresAuth?: boolean;
}

export const BaseMenuItems: MenuItem[] = [
  {
    title: "Pretraga po broju",
    url: `${RoutesEnum.ROOT}`,
    cName: "nav__links",
  },
  {
    title: "Pretraga po nazivu",
    url: `${RoutesEnum.SEARCH_DEPARTMENT_URL}`,
    cName: "nav__links",
  },
  {
    title: "Administrator",
    url: `${RoutesEnum.DASHBOARD_URL}`,
    cName: "nav__links",
    requiresAuth: true,
  },
];

export const getMenuItems = (isAuthenticated: boolean): MenuItem[] => {
  return BaseMenuItems.filter((item) => !item.requiresAuth || isAuthenticated);
};