import React, { useState } from 'react';
import { getMenuItems, MenuItem } from './MenuItems';
import { Link, NavLink } from 'react-router-dom';
import { FaBars, FaTimes } from 'react-icons/fa'; // Import the icons
import { useLoginContext } from '../../context/login.context';

function Navbar() {
    const [clicked, setClicked] = useState(false);   
    const { isAuthenticated } = useLoginContext();
const menuItems = getMenuItems(isAuthenticated);

    return (
        <nav className='NavbarItems'>
            <Link to='/'>
                {/*<img className='navbar__logo' alt='Životinjsko Carstvo' src={require('../Assets/logo.png')} />*/}
            </Link>

            <div className='menu__icons' onClick={() => {
                setClicked(!clicked);
            }}>
                {/* Use react-icons instead of <i> */}
                {clicked ? <FaTimes /> : <FaBars />}
            </div>

            <ul className={clicked ? 'nav__menu active' : 'nav__menu'}>
                {menuItems.map((item, index) => {
                    return(
                        <li key={index}>
                            <NavLink 
                                to={item.url} 
                                className={({ isActive }) => 
                                    'nav__links' + (isActive ? " activated" : "")
                                }
                                onClick={() => setClicked(false)} // Close menu after click
                            >
                                {item.title}
                            </NavLink>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}

export default Navbar;
