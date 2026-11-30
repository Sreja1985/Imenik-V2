import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BsCart3,
  BsXCircleFill,
  BsGrid1X2Fill,
  BsFillGrid3X3GapFill,
  BsPeopleFill,
  BsGridFill,
  BsFillTelephoneFill,
  BsJournalBookmarkFill,
  BsGeoAltFill,
} from "react-icons/bs";
import { FaPowerOff } from "react-icons/fa";
import { RoutesEnum } from "../../routsEnum";
import { useLoginContext } from "../../context/login.context";

interface SidebarProps {
  openSidebarToggle: boolean;
  OpenSidebar: () => void;
}

function Sidebar({ openSidebarToggle, OpenSidebar }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logoutUser } = useLoginContext();
  const [loggingOut, setLoggingOut] = useState(false);

  const getActiveClass = (path: string) =>
    location.pathname === path ? "active" : "";

  const handleItemClick = (
    e: React.MouseEvent<HTMLLIElement>,
    path: string
  ) => {
    e.preventDefault();
    navigate(path);
  };

  const handleLogoutClick = async (
    e: React.MouseEvent<HTMLLIElement | HTMLAnchorElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (loggingOut) return;

    setLoggingOut(true);
    try {
      await logoutUser();
    } finally {
      setLoggingOut(false);
      navigate(RoutesEnum.ROOT, { replace: true });
    }
  };

  return (
    <aside
      id="sidebar"
      className={openSidebarToggle ? "sidebar-responsive" : ""}
    >
      <div className="sidebar-title">
        <div className="sidebar-brand">
          <BsCart3 className="icon_header" /> SHOP
        </div>
        <span className="icon close_icon" onClick={OpenSidebar}>
          <BsXCircleFill />
        </span>
      </div>

      <ul className="sidebar-list">
        <li
          className={`sidebar-list-item ${getActiveClass(
            RoutesEnum.DASHBOARD_URL
          )}`}
          onClick={(e) => handleItemClick(e, RoutesEnum.DASHBOARD_URL)}
        >
          <Link to={RoutesEnum.DASHBOARD_URL} onClick={(e) => e.preventDefault()}>
            <BsGrid1X2Fill className="icon" /> Dashboard
          </Link>
        </li>
        <li
          className={`sidebar-list-item ${getActiveClass(
            RoutesEnum.ADMIN_NUMBER_URL
          )}`}
          onClick={(e) => handleItemClick(e, RoutesEnum.ADMIN_NUMBER_URL)}
        >
          <Link
            to={RoutesEnum.ADMIN_NUMBER_URL}
            onClick={(e) => e.preventDefault()}
          >
            <BsFillTelephoneFill className="icon" /> Broj
          </Link>
        </li>
        <li
          className={`sidebar-list-item ${getActiveClass(
            RoutesEnum.ADMIN_PHONEBOOK_URL
          )}`}
          onClick={(e) => handleItemClick(e, RoutesEnum.ADMIN_PHONEBOOK_URL)}
        >
          <Link
            to={RoutesEnum.ADMIN_PHONEBOOK_URL}
            onClick={(e) => e.preventDefault()}
          >
            <BsJournalBookmarkFill className="icon" /> Imenik
          </Link>
        </li>
        <li
          className={`sidebar-list-item ${getActiveClass(
            RoutesEnum.ADMIN_DEPARTMENT_URL
          )}`}
          onClick={(e) => handleItemClick(e, RoutesEnum.ADMIN_DEPARTMENT_URL)}
        >
          <Link
            to={RoutesEnum.ADMIN_DEPARTMENT_URL}
            onClick={(e) => e.preventDefault()}
          >
            <BsFillGrid3X3GapFill className="icon" /> Odjeli
          </Link>
        </li>
        <li
          className={`sidebar-list-item ${getActiveClass(
            RoutesEnum.ADMIN_HEADQUOTERS_URL
          )}`}
          onClick={(e) => handleItemClick(e, RoutesEnum.ADMIN_HEADQUOTERS_URL)}
        >
          <Link
            to={RoutesEnum.ADMIN_HEADQUOTERS_URL}
            onClick={(e) => e.preventDefault()}
          >
            <BsGridFill className="icon" /> KZOS
          </Link>
        </li>
        <li
          className={`sidebar-list-item ${getActiveClass(
            RoutesEnum.ADMIN_LOCATION_URL
          )}`}
          onClick={(e) => handleItemClick(e, RoutesEnum.ADMIN_LOCATION_URL)}
        >
          <Link
            to={RoutesEnum.ADMIN_LOCATION_URL}
            onClick={(e) => e.preventDefault()}
          >
            <BsGeoAltFill className="icon" /> Lokaliteti
          </Link>
        </li>
        <li
          className={`sidebar-list-item ${getActiveClass(
            RoutesEnum.ADMIN_USERS_URL
          )}`}
          onClick={(e) => handleItemClick(e, RoutesEnum.ADMIN_USERS_URL)}
        >
          <Link
            to={RoutesEnum.ADMIN_USERS_URL}
            onClick={(e) => e.preventDefault()}
          >
            <BsPeopleFill className="icon" /> Korisnici
          </Link>
        </li>
        <li className="sidebar-list-item" onClick={handleLogoutClick}>
          <Link to={RoutesEnum.ROOT} onClick={handleLogoutClick}>
            <FaPowerOff className="icon" /> {loggingOut ? "Odjava..." : "Odjava"}
          </Link>
        </li>
      </ul>
    </aside>
  );
}

export default Sidebar;