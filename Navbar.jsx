import { Link, useNavigate } from "react-router-dom"
import './navbar.css'

export function Navbar() {
    const userRole = (sessionStorage.getItem('role') || 'student').toLowerCase().trim();
    const isAdmin = sessionStorage.getItem('isAdmin') === 'true';
    const navigate = useNavigate();

    const handleLogout = () => {
        sessionStorage.clear();
        navigate('/Login');
    };

    const links = isAdmin ? [
        { to: "/", label: "Home" },
        { to: "/Admin/Gallery", label: "Campus Gallery" },
        { to: "/Admin/Users", label: "Users" },
        { to: "/Admin/News", label: "News" },
        { to: "/Admin", label: "Dashboard" },
    ] : [
        { to: "/", label: "Home" },
        { to: "/Profile", label: "Profile" },
        { to: "/Jobs", label: "Jobs" },
        { to: "/Services", label: "Services" },
        { to: "/News", label: "News" },
        ...(userRole === 'student' ? [{ to: "/AI-Resume-Builder", label: "Resume Builder" }] : []),
        { to: "/AI-Job-Recommender", label: "Job Recommender" },
        { to: "/Spaces", label: "Spaces" },
    ];

    return (
        <nav className="navbar">
            <div className="nav-links">
                {links.map((link) => (
                    <Link key={link.to} to={link.to}>
                        <button className="navbutton">{link.label}</button>
                    </Link>
                ))}
                <button className="navbutton logout" onClick={handleLogout}>Logout</button>
            </div>
        </nav>
    );
}