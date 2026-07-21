"use client";

import { FaLocationDot, FaMapLocationDot } from "react-icons/fa6";

export default function LocationMap() {
  return (
    <section className="location-section" style={{ padding: "4rem 1rem", background: "var(--background)" }}>
      <div className="container" style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div className="section-header" style={{ textAlign: "center", marginBottom: "3rem" }} data-aos="fade-up">
          <h2 style={{ 
            fontFamily: "var(--font-playfair)", 
            fontSize: "2.5rem", 
            color: "var(--foreground)",
            marginBottom: "1rem"
          }}>
            Visit Our Nursery
          </h2>
          <p style={{ color: "var(--text-secondary)", maxWidth: "600px", margin: "0 auto" }}>
            Come explore our wide collection of plants in person. We are located in the heart of Sivagangai.
          </p>
        </div>

        <div className="map-container grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Map Frame */}
          <div className="map-frame" style={{ 
            borderRadius: "1rem", 
            overflow: "hidden", 
            boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
            height: "400px",
            position: "relative",
            width: "100%"
          }} data-aos="fade-right">
            <iframe 
              src="https://maps.google.com/maps?q=Sethunaachi+Nursery+Garden,Sivagangai&t=&z=14&ie=UTF8&iwloc=&output=embed"
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              allowFullScreen 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              title="Sethunaachi Nursery Location"
            ></iframe>
          </div>

          {/* Location Details */}
          <div className="location-info p-4 md:p-8" data-aos="fade-left">
            <div style={{ marginBottom: "2rem" }}>
              <h3 style={{ 
                fontFamily: "var(--font-playfair)", 
                fontSize: "1.8rem", 
                marginBottom: "1rem",
                color: "var(--sage)"
              }}>
                Sethunaachi Nursery Garden
              </h3>
              <p style={{ lineHeight: "1.8", marginBottom: "1rem", display: "flex", gap: "10px", alignItems: "start" }}>
                <FaLocationDot style={{ marginTop: "5px", color: "var(--clay)" }} />
                <span>
                  Sivagangai Main Road,<br />
                  Thiruppathur, Madurai District,<br />
                  Tamil Nadu, India
                </span>
              </p>
            </div>

            <a 
              href="https://share.google/Jhjy91954YNklehjg" 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn-primary"
              style={{ 
                display: "inline-flex", 
                alignItems: "center", 
                gap: "10px",
                padding: "1rem 2rem",
                background: "var(--sage)",
                color: "white",
                borderRadius: "50px",
                textDecoration: "none",
                fontWeight: "600",
                transition: "transform 0.2s"
              }}
            >
              <FaMapLocationDot />
              Get Directions
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
