import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import './Navbar.css';

//menu items
const NAV_ITEMS = [
    { to: '/', label: '主页'},
    { to: '/calendar', label: '日历'},
    { to: '/activity', label: '活动'},
    { to: '/secret', label: '秘密'},
    { to: '/gallery', label: '相册'},
];

export default function Navbar() {
    // const { isLoggedIn, logout } = useAuth();
    const { session, signOut } = useAuth();
    const navigate = useNavigate();
  //  const [showInvite, setShowInvite] = useState(false);

    const handleLogout = async() => {
        await signOut();
        navigate('/');
    };

    return (
      <header className="navbar">
        <div className="container navbar__inner">
            <NavLink to="/" className="navbar__brand">
                <span className="navbar__heart" aria-hidden="true">
                    ♡
                </span>
                <span className="navbar__brand-text">我们的角落</span>
            </NavLink>

            <nav className="navbar__links" aria-label="主导航">
                {NAV_ITEMS.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        // without end, React Router may consider / to be active when at /calendar because / technically can bde considered as prefix of /calendar
                        // end controls how strictly React Router matches the URL
                        // end means : "Does this route need to match the entire URL, rather than just the beginning"
                        end={item.to === '/'}
                        // This is essentially
                        /* object destructuring
                            (info) => {
                            const isActive = info.isActive;
                            }

                            React router internally calls the function and gives it an obj containing info about the link
                            it compares the current URL with the to property of NavLink

                            //This is a callback function
                            is Active is not a variable I created. It is the info that NavLink gives to my className function after react Router
                            checks the currentURL against the link's to route, using matching rules (end).
                        */
                        className={({ isActive }) =>
                            'navbar__link' + (isActive ? ' navbar__link--active' : '')
                        }>
                            {item.label}
                    </NavLink>
                ))}
            </nav>

            {session && (
                <button className="navbar__logout" onClick={handleLogout} type="button">
                    退出
                </button>
            )}
        </div>
      </header>  
    );
}