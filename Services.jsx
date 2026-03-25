import React from 'react';
import { FaBriefcase, FaFileSignature, FaGraduationCap, FaArrowRight, FaRocket, FaShieldAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import './Services.css';

const Services = () => {
  const navigate = useNavigate();

  const userRoleRaw = sessionStorage.getItem('role') || 'Student';
  const userRole = userRoleRaw.toLowerCase();

  const serviceData = [
    {
      id: 'internship',
      title: 'Global Internships',
      description: 'Acquire cross-border expertise with pre-vetted roles from global tech giants and innovative startups.',
      icon: <FaBriefcase />,
      path: '/services/internships',
      accent: '#2563eb'
    },
    {
      id: 'resume',
      title: 'Resume Building',
      description: 'Craft a professional resume with expert review and guidance. Also receive referral based on your resume.',
      icon: <FaFileSignature />,
      path: '/services/resume-building',
      accent: '#7c3aed'
    },
    {
      id: 'placement',
      title: 'Placement Training',
      description: 'Intensive training, immersive simulations, and deep technical insights to secure roles in top-tier organizations.',
      icon: <FaGraduationCap />,
      path: '/services/knowledge-center',
      accent: '#0f172a'
    }
  ];

  return (
    <section className="services-section">
      <div className="services-container">
        <header className="services-header">
          <span className="subtitle">Curated Excellence</span>
          <h2 className="title">Scale Your Future with Expert Support</h2>
          <div className="underline"></div>
        </header>

        <div className="services-grid">
          {serviceData.map((service) => (
            <div
              key={service.id}
              className="service-card"
              onClick={() => navigate(service.path)}
            >
              <div className="icon-wrapper">
                {service.icon}
              </div>
              <div className="content-wrap">
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </div>
              <button className="learn-more">
                Explore Service <FaArrowRight size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;