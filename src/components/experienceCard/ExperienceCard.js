import React, { useState, useRef, useEffect } from "react";
import "./ExperienceCard.scss";
import ColorThief from "colorthief";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

export default function ExperienceCard({ experiences = [], isDark }) {
  const [colorArrays, setColorArrays] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0); // start index of visible window
  const imgRefs = useRef({});
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth <= 768 : true);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const cardsToShow = isMobile ? 1 : 3;

  function getColorArray(index) {
    const img = imgRefs.current[index];
    if (img) {
      try {
        const colorThief = new ColorThief();
        const color = colorThief.getColor(img);
        setColorArrays((prev) => ({ ...prev, [index]: color }));
      } catch (e) {
        // ColorThief can throw if image not loaded/cross-origin; ignore gracefully
      }
    }
  }

  function rgb(values) {
    return typeof values === "undefined"
      ? null
      : "rgb(" + values.join(", ") + ")";
  }

  const GetDescBullets = ({descBullets, isDark}) => {
    return descBullets
      ? descBullets.map((item, i) => (
          <li
            key={i}
            className={isDark ? "subTitle dark-mode-text" : "subTitle"}
          >
            {item}
          </li>
        ))
      : null;
  };

  const getVisibleCards = () => {
    const visible = [];
    const len = experiences.length;
    for (let i = 0; i < Math.min(cardsToShow, len); i++) {
      const idx = (currentIndex + i) % len;
      visible.push({ item: experiences[idx], idx });
    }
    return visible;
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (experiences.length === 0 ? 0 : (prev + 1) % experiences.length));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (experiences.length === 0 ? 0 : (prev - 1 + experiences.length) % experiences.length));
  };

  if (!experiences || experiences.length === 0) {
    return null;
  }

  return (
    <div className="experience-carousel-container">
      {experiences.length > cardsToShow && (
        <button 
          className={`carousel-button prev ${isDark ? 'dark' : ''}`} 
          onClick={prevSlide}
          aria-label="Previous experiences"
        >
          <FaChevronLeft />
        </button>
      )}

      <div className="experience-cards-group">
        {getVisibleCards().map(({ item: cardInfo, idx: realIdx }, i) => (
          <div 
            key={realIdx}
            className={`${isDark ? "experience-card-dark" : "experience-card"} ${isMobile ? "" : "desktop-card"}`}
          >
            <div style={{background: rgb(colorArrays[realIdx])}} className="experience-banner">
              <div className="experience-blurred_div"></div>
              <div className="experience-div-company">
                <h5 className="experience-text-company">{cardInfo.company}</h5>
              </div>
              <img
                crossOrigin={"anonymous"}
                ref={el => (imgRefs.current[realIdx] = el)}
                className="experience-roundedimg"
                src={cardInfo.companylogo}
                alt={cardInfo.company}
                onLoad={() => getColorArray(realIdx)}
              />
            </div>

            <div className="experience-text-details">
              <h5
                className={
                  isDark
                    ? "experience-text-role dark-mode-text"
                    : "experience-text-role"
                }
              >
                {cardInfo.role}
              </h5>
              <h5
                className={
                  isDark
                    ? "experience-text-date dark-mode-text"
                    : "experience-text-date"
                }
              >
                {cardInfo.date}
              </h5>
              <p
                className={
                  isDark
                    ? "subTitle experience-text-desc dark-mode-text"
                    : "subTitle experience-text-desc"
                }
              >
                {cardInfo.desc}
              </p>
              <ul>
                <GetDescBullets descBullets={cardInfo.descBullets} isDark={isDark} />
              </ul>
            </div>
          </div>
        ))}
      </div>

      {experiences.length > cardsToShow && (
        <button 
          className={`carousel-button next ${isDark ? 'dark' : ''}`} 
          onClick={nextSlide}
          aria-label="Next experiences"
        >
          <FaChevronRight />
        </button>
      )}
    </div>
  );
}