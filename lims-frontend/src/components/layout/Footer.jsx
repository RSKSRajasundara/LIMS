import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer bg-dark text-white mt-auto">
      <div className="container py-5">
        <div className="row">
          {/* About Section */}
          <div className="col-lg-3 col-md-6 mb-4">
            <h5 className="text-uppercase mb-3">
              <i className="fas fa-flask me-2"></i>
              LIMS Laboratory
            </h5>
            <p className="small text-white-50">
              Your trusted partner in diagnostic excellence. We provide accurate, timely, and affordable laboratory testing services with a commitment to quality healthcare.
            </p>
            <div className="mt-3">
              <a href="#" className="text-white me-3" aria-label="Facebook">
                <i className="fab fa-facebook fa-lg"></i>
              </a>
              <a href="#" className="text-white me-3" aria-label="Twitter">
                <i className="fab fa-twitter fa-lg"></i>
              </a>
              <a href="#" className="text-white me-3" aria-label="Instagram">
                <i className="fab fa-instagram fa-lg"></i>
              </a>
              <a href="#" className="text-white" aria-label="LinkedIn">
                <i className="fab fa-linkedin fa-lg"></i>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-lg-3 col-md-6 mb-4">
            <h5 className="text-uppercase mb-3">Quick Links</h5>
            <ul className="list-unstyled">
              <li className="mb-2">
                <Link to="/patient/dashboard" className="text-white-50 text-decoration-none">
                  <i className="fas fa-chevron-right me-2"></i>Patient Portal
                </Link>
              </li>
              <li className="mb-2">
                <a href="#tests" className="text-white-50 text-decoration-none">
                  <i className="fas fa-chevron-right me-2"></i>Available Tests
                </a>
              </li>
              <li className="mb-2">
                <a href="#results" className="text-white-50 text-decoration-none">
                  <i className="fas fa-chevron-right me-2"></i>Test Results
                </a>
              </li>
              <li className="mb-2">
                <a href="#appointments" className="text-white-50 text-decoration-none">
                  <i className="fas fa-chevron-right me-2"></i>Book Appointment
                </a>
              </li>
              <li className="mb-2">
                <a href="#pricing" className="text-white-50 text-decoration-none">
                  <i className="fas fa-chevron-right me-2"></i>Test Pricing
                </a>
              </li>
            </ul>
          </div>

          {/* Patient Services */}
          <div className="col-lg-3 col-md-6 mb-4">
            <h5 className="text-uppercase mb-3">Patient Services</h5>
            <ul className="list-unstyled">
              <li className="mb-2">
                <a href="#preparation" className="text-white-50 text-decoration-none">
                  <i className="fas fa-chevron-right me-2"></i>Test Preparation
                </a>
              </li>
              <li className="mb-2">
                <a href="#understanding" className="text-white-50 text-decoration-none">
                  <i className="fas fa-chevron-right me-2"></i>Understanding Results
                </a>
              </li>
              <li className="mb-2">
                <a href="#billing" className="text-white-50 text-decoration-none">
                  <i className="fas fa-chevron-right me-2"></i>Billing & Insurance
                </a>
              </li>
              <li className="mb-2">
                <a href="#faq" className="text-white-50 text-decoration-none">
                  <i className="fas fa-chevron-right me-2"></i>FAQs
                </a>
              </li>
              <li className="mb-2">
                <a href="#privacy" className="text-white-50 text-decoration-none">
                  <i className="fas fa-chevron-right me-2"></i>Privacy & HIPAA
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div className="col-lg-3 col-md-6 mb-4">
            <h5 className="text-uppercase mb-3">Contact Us</h5>
            <ul className="list-unstyled">
              <li className="mb-3">
                <i className="fas fa-map-marker-alt me-2"></i>
                <span className="small text-white-50">
                  123 Medical Center Drive<br />
                  Suite 456, City, State 12345
                </span>
              </li>
              <li className="mb-3">
                <i className="fas fa-phone me-2"></i>
                <a href="tel:+1234567890" className="text-white-50 text-decoration-none">
                  (123) 456-7890
                </a>
              </li>
              <li className="mb-3">
                <i className="fas fa-envelope me-2"></i>
                <a href="mailto:support@limslab.com" className="text-white-50 text-decoration-none">
                  support@limslab.com
                </a>
              </li>
              <li className="mb-3">
                <i className="fas fa-clock me-2"></i>
                <span className="small text-white-50">
                  Mon-Fri: 7:00 AM - 7:00 PM<br />
                  Sat-Sun: 8:00 AM - 4:00 PM
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Emergency Notice */}
        <div className="row mt-3">
          <div className="col-12">
            <div className="alert alert-warning mb-3" role="alert">
              <i className="fas fa-exclamation-triangle me-2"></i>
              <strong>Medical Emergency:</strong> If you are experiencing a medical emergency, call 911 or go to your nearest emergency room immediately.
            </div>
          </div>
        </div>

        <hr className="border-secondary" />

        {/* Bottom Bar */}
        <div className="row mt-3">
          <div className="col-md-6 text-center text-md-start mb-3 mb-md-0">
            <p className="small text-white-50 mb-0">
              © {currentYear} LIMS Laboratory. All rights reserved.
            </p>
          </div>
          <div className="col-md-6 text-center text-md-end">
            <a href="#terms" className="text-white-50 text-decoration-none small me-3">
              Terms & Conditions
            </a>
            <a href="#privacy" className="text-white-50 text-decoration-none small me-3">
              Privacy Policy
            </a>
            <a href="#accessibility" className="text-white-50 text-decoration-none small me-3">
              Accessibility
            </a>
            <a href="#nondiscrimination" className="text-white-50 text-decoration-none small">
              Non-Discrimination Notice
            </a>
          </div>
        </div>

        {/* Accreditation */}
        <div className="row mt-3">
          <div className="col-12 text-center">
            <p className="small text-white-50 mb-0">
              <i className="fas fa-certificate me-2"></i>
              CLIA Certified Laboratory | CAP Accredited | HIPAA Compliant
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;