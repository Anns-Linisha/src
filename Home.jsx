import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight, FaChevronDown, FaQuestionCircle, FaUsers, FaUserTie, FaBriefcase, FaHandshake, FaGraduationCap, FaConfluence, FaCampground, FaFreeCodeCamp, FaUserFriends, FaTimes } from 'react-icons/fa';
import './Home.css';

export function Home() {
    const [openFaq, setOpenFaq] = useState(null);
    const [selectedImg, setSelectedImg] = useState(null);
    const [collegePhotos, setCollegePhotos] = useState([]);

    useEffect(() => {
        const fetchGallery = async () => {
            try {
                const res = await fetch('/api/gallery');
                if (res.ok) {
                    const data = await res.json();
                    if (data && data.length > 0) {
                        const formatted = data.map(img => ({
                            id: img._id,
                            src: img.imageUrl,
                            alt: img.altText
                        }));
                        setCollegePhotos(formatted);
                    }
                }
            } catch (error) {
                console.error('Error fetching gallery images:', error);
            }
        };
        fetchGallery();
    }, []);

    const faqs = [
        {
            q: "How does the mentorship program work?",
            a: "Students can connect with Alumni based on their department to receive career guidance."
        },
        {
            q: "How do I request a job referral?",
            a: "Once registered, you can browse the alumni directory and send a formal request for a referral."
        },
        {
            q: "Is the networking open to all years?",
            a: "Absolutely. First-year students are encouraged to join to explore different career paths."
        },
        {
            q: "Are there any registration fees?",
            a: "No, the AURCT Alumni Hub is a free initiative dedicated to our university community."
        },
        {
            q: "Is my personal data secure on this platform?",
            a: "Yes, we prioritize member privacy; your contact details are only visible to verified members within the university community."
        },
        {
            q: "Are the internship opportunities updated regularly?",
            a: "Yes, our alumni frequently share new internship opportunities, so we recommend checking the platform regularly for updates."
        }
    ];

    const toggleFaq = (index) => {
        setOpenFaq(openFaq === index ? null : index);
    };

    return (
        <div className="home-page-wrapper">
            <header className="home-header-nav">
                <div className="nav-container">
                    <div className="nav-logo-side">
                        <img src="/logo2.png" alt="AURCT Logo" className="nav-logo-img" />
                        <span className="nav-brand-name">Connect Alumni - Alumni Referral & Student Engagement Portal</span>
                    </div>
                    <nav className="nav-links-side">
                        <Link to="/Login" className="nav-login-link">Login</Link>
                        <Link to="/Register" className="nav-join-btn">Join Now</Link>
                    </nav>
                </div>
            </header>

            <section className="hero-modern-centered">
                <div className="hero-top-branding">
                    <div className="logo-bento-box">
                        <img src="/logo2.png" alt="Alumni Hub Logo" className="bento-logo" />{/*&nbsp;&nbsp;
                        <img src="/badge3.png" alt="Alumni Hub Logo" className="bento-logo" />*/}
                    </div>
                </div>

                <div className="hero-main-content">
                    <h1 className="hero-headline">
                        Leverage&nbsp; the&nbsp; power&nbsp; of&nbsp; your&nbsp; Alumni

                        {/*Connecting &nbsp;the &nbsp;<br/>
                        <span className="text-gradient">Legacy &nbsp;</span>of &nbsp;Excellence*/}
                    </h1>
                    <p className="hero-subtext">
                        Join our platform to connect with alumni for direct mentorship, job referrals, and networking. Access valuable internship opportunities and placement training support!
                    </p>
                    <div className="hero-action-group">
                        <Link to="/Login"><button className="next-pill-btn">Member Login <FaArrowRight /></button></Link>
                        <Link to="/Register" style={{ marginLeft: '15px' }}>
                            <button className="next-pill-btn secondary-pill">Join the Network <FaArrowRight /></button>
                        </Link>
                    </div>
                </div>
            </section>

            <section className="impact-values-section">
                <div className="section-title">
                    <span className="pre-title">OUR CORE PILLARS</span>
                    <h2>How We Bridge The Gap</h2>
                </div>
                <div className="values-grid">
                    <div className="value-card">
                        <div className="value-icon-box"><FaUsers /></div>
                        <h3>Professional Networking</h3>
                        <p>Connect with successful graduates from your specific department to build a powerful professional circle.</p>
                    </div>
                    <div className="value-card">
                        <div className="value-icon-box"><FaUserTie /></div>
                        <h3>Direct Mentorship</h3>
                        <p>Receive 1-on-1 guidance from alumni who have already navigated the challenges you are currently facing.</p>
                    </div>
                    <div className="value-card">
                        <div className="value-icon-box"><FaBriefcase /></div>
                        <h3>Job Referrals</h3>
                        <p>Skip the resume pile. Get referred directly to top-tier companies through trusted alumni connections.</p>
                    </div>
                    <div className="value-card">
                        <div className="value-icon-box"><FaHandshake /></div>
                        <h3>Internship Opportunities</h3>
                        <p>Gain valuable hands-on experience through exclusive internship opportunities shared by alumni in your field.</p>
                    </div>
                    <div className="value-card">
                        <div className="value-icon-box"><FaGraduationCap /></div>
                        <h3>Placement Training Support</h3>
                        <p>Get comprehensive training and support to help you secure your dream job in your chosen field.</p>
                    </div>
                    <div className="value-card">
                        <div className="value-icon-box"><FaUserFriends /></div>
                        <h3>Stay Connected With Your Batch</h3>
                        <p>Reconnect with your batchmates and stay updated on alumni events and achievements.</p>
                    </div>
                </div>
            </section>

            <section className="college-gallery-section">
                <div className="section-title">
                    <h2>Campus gallery</h2>
                </div>

                <div className="thumbnail-grid">
                    {collegePhotos.map((photo) => (
                        <div
                            key={photo.id}
                            className="thumbnail-card"
                            onClick={() => setSelectedImg(photo)} // Touch to enlarge
                        >
                            <img src={photo.src} alt={photo.alt} className="thumb-img" />
                        </div>
                    ))}
                </div>
            </section>

            {selectedImg && (
                <div className="lightbox-overlay" onClick={() => setSelectedImg(null)}>
                    <button className="close-lightbox"><FaTimes /></button>
                    <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
                        <img src={selectedImg.src} alt={selectedImg.alt} />
                        <p className="lightbox-caption">{selectedImg.alt}</p>
                    </div>
                </div>
            )}


            <section className="faq-section-modern">
                <div className="faq-header-container">
                    <span className="faq-pre-title">SUPPORT CENTER</span>
                    <h2>Frequently Asked Questions</h2>
                </div>
                <div className="faq-accordion-container">
                    {faqs.map((faq, index) => (
                        <div key={index} className={`faq-row ${openFaq === index ? 'active' : ''}`}>
                            <div className="faq-question-trigger" onClick={() => toggleFaq(index)}>
                                <div className="q-text">
                                    <FaQuestionCircle className="q-icon-prefix" />
                                    <h3>{faq.q}</h3>
                                </div>
                                <FaChevronDown className={`chevron-icon ${openFaq === index ? 'rotate' : ''}`} />
                            </div>
                            <div className={`faq-answer-container ${openFaq === index ? 'open' : ''}`}>
                                <div className="faq-answer-content">
                                    <p>{faq.a}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <footer className="home-footer">
                <div className="footer-content">
                    <p>&copy; 2026 AURCT Alumni Relations. Professional Portal.</p>
                </div>
            </footer>
        </div>
    );
}