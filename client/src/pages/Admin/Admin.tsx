import React, { useState } from "react";
import Users from "./Users";
import UpdateUser from "./UpdateUser";
import { Route, Routes } from "react-router-dom";
import "../../styles/Admin.css";
import Header from "../../components/Admin/Header";
import Sidebar from "../../components/Admin/Sidebar";
import { RoutesEnum, toAdminRelativePath } from "../../routsEnum";
import Location from "./Location";
import Dashbord from "./Dashbord";
import Headquarter from "./Headquarter";
import Department from "./Department";
import UpdateLocation from "./UpdateLocation";
import UpdateHeadquarter from "./UpdateHeadquarter";
import UpdateDepartment from "./UpdateDepartment";
import SingleNumber from "./SingleNumber";
import PhoneNumbers from "./PhoneNumbers";
import UpdateNumber from "./UpdateNumber";
import DeletedNumbers from "./DeletedNumbers";
import UpdateDeletedNumber from "./UpdateDeletedNumber";

function Admin() {
  const [openSidebarToggle, setOpenSidebarToggle] = useState(false);

  const OpenSidebar = () => {
    setOpenSidebarToggle(!openSidebarToggle);
  };

  return (
    <div className="grid-container">
      <Header OpenSidebar={OpenSidebar} />
      <Sidebar
        openSidebarToggle={openSidebarToggle}
        OpenSidebar={OpenSidebar}
      />

      <Routes>
  <Route index element={<Dashbord />} />
  <Route path={toAdminRelativePath(RoutesEnum.ADMIN_NUMBER_URL)} element={<SingleNumber />} />
  <Route path={toAdminRelativePath(RoutesEnum.ADMIN_PHONEBOOK_URL)} element={<PhoneNumbers />} />
  <Route path={toAdminRelativePath(RoutesEnum.ADMIN_DEPARTMENT_URL)} element={<Department />} />
  <Route path={toAdminRelativePath(RoutesEnum.ADMIN_HEADQUOTERS_URL)} element={<Headquarter />} />  
  <Route path={toAdminRelativePath(RoutesEnum.ADMIN_LOCATION_URL)} element={<Location />} />
  <Route path={toAdminRelativePath(RoutesEnum.ADMIN_USERS_URL)} element={<Users />} />
  <Route path={`${toAdminRelativePath(RoutesEnum.ADMIN_UPDATE_USER_URL)}/:id`} element={<UpdateUser />} />
  <Route path={`${toAdminRelativePath(RoutesEnum.ADMIN_UPDATE_LOCATION_URL)}/:id`} element={<UpdateLocation />} />
  <Route path={`${toAdminRelativePath(RoutesEnum.ADMIN_UPDATE_HEADQUOTERS_URL)}/:id`} element={<UpdateHeadquarter />} />
  <Route path={`${toAdminRelativePath(RoutesEnum.ADMIN_UPDATE_DEPARTMENT_URL)}/:id`} element={<UpdateDepartment />} />
  <Route path={`${toAdminRelativePath(RoutesEnum.ADMIN_UPDATE_NUMBER_URL)}/:id`} element={<UpdateNumber />} />
  <Route path={toAdminRelativePath(RoutesEnum.ADMIN_DELETED_NUMBERS_URL)} element={<DeletedNumbers />} />
  <Route path={`${toAdminRelativePath(RoutesEnum.ADMIN_UPDATE_DELETED_NUMBER_URL)}/:id`} element={<UpdateDeletedNumber />} />
</Routes>
    </div>
  );
}

export default Admin;