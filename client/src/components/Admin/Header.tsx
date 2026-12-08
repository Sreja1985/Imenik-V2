import React from "react";
import {
  BsFillBellFill,
  BsFillEnvelopeFill,
  BsPersonCircle,
  BsJustify,
} from "react-icons/bs";
import { Link } from "react-router-dom";
import { RoutesEnum } from "../../routsEnum";

interface HeaderProps {
  OpenSidebar: () => void;
}

function Header({ OpenSidebar }: HeaderProps) {
  return (
    <header className="header">
      <div className="menu-icon">
        <BsJustify className="icon" onClick={OpenSidebar} />
      </div>
      <div className="header-left"></div>
      <div className="header-right">
        {/** 
            <BsFillBellFill className='icon'/>
            <BsFillEnvelopeFill className='icon'/>
          */}
        <Link
          to={RoutesEnum.ROOT}
          title="Početna"
          aria-label="Početna"
          className="login-link"
        >
          <BsPersonCircle className="icon" />
        </Link>
      </div>
    </header>
  );
}

export default Header;
