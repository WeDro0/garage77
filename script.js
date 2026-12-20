document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".site-header");
  const burgerBtn = document.getElementById("burger-btn");
  const mainNav = document.getElementById("main-nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-list a"));

  // 1. Mobile burger menu
  const setMenuState = (isOpen) => {
    document.body.classList.toggle("menu-open", isOpen);
    if (mainNav) {
      mainNav.classList.toggle("menu-open", isOpen);
    }
    if (burgerBtn) {
      burgerBtn.setAttribute("aria-expanded", String(isOpen));
      burgerBtn.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
    }
  };

  if (burgerBtn && mainNav) {
    burgerBtn.addEventListener("click", () => {
      const isOpen = !document.body.classList.contains("menu-open");
      setMenuState(isOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuState(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && document.body.classList.contains("menu-open")) {
        setMenuState(false);
        burgerBtn.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768 && document.body.classList.contains("menu-open")) {
        setMenuState(false);
      }
    });
  }

  // 2. Smooth anchor scrolling with header offset
  const getHeaderHeight = () => (header ? header.getBoundingClientRect().height : 0);

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();
      const offsetTop =
        targetEl.getBoundingClientRect().top + window.scrollY - getHeaderHeight() - 8;

      window.scrollTo({
        top: Math.max(0, offsetTop),
        behavior: "smooth",
      });
    });
  });

  // 3. FAQ accordion with smooth height animation
  const faqItems = Array.from(document.querySelectorAll(".faq-item"));

  const syncFaqHeight = (item, open) => {
    const answer = item.querySelector(".faq-answer");
    const btn = item.querySelector(".faq-question");
    if (!answer) return;

    item.classList.toggle("active", open);
    item.classList.toggle("open", open);
    if (btn) {
      btn.setAttribute("aria-expanded", String(open));
    }

    answer.style.maxHeight = open ? `${answer.scrollHeight}px` : "0px";
  };

  faqItems.forEach((item) => {
    const isInitiallyOpen =
      item.classList.contains("active") || item.classList.contains("open");
    syncFaqHeight(item, isInitiallyOpen);

    const btn = item.querySelector(".faq-question");
    if (!btn) return;

    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open") || item.classList.contains("active");
      syncFaqHeight(item, !isOpen);
    });
  });

  const recalcOpenFaqs = () => {
    faqItems.forEach((item) => {
      if (item.classList.contains("open") || item.classList.contains("active")) {
        const answer = item.querySelector(".faq-answer");
        if (answer) {
          answer.style.maxHeight = `${answer.scrollHeight}px`;
        }
      }
    });
  };

  window.addEventListener("resize", recalcOpenFaqs);
  window.addEventListener("load", recalcOpenFaqs);

  // 4. Booking form validation
  const bookingForm = document.getElementById("booking-form");

  if (bookingForm) {
    const statusBox = bookingForm.querySelector(".form-status");
    const fields = {
      name: bookingForm.querySelector('[data-validate="name"]'),
      phone: bookingForm.querySelector('[data-validate="phone"]'),
      service: bookingForm.querySelector('[data-validate="service"]'),
      date: bookingForm.querySelector('[data-validate="date"]'),
    };

    if (fields.date) {
      const today = new Date().toISOString().split("T")[0];
      fields.date.min = today;
    }

    const setFieldError = (field, message) => {
      if (!field) return;
      const group = field.closest(".form-group");
      const errorEl = bookingForm.querySelector(`[data-error-for="${field.name}"]`);

      if (group) {
        group.classList.toggle("has-error", Boolean(message));
      }
      if (errorEl) {
        errorEl.textContent = message || "";
      }
    };

    const validateField = (key) => {
      const field = fields[key];
      if (!field) return true;

      const value = field.value.trim();

      if (key === "name") {
        if (!value) {
          setFieldError(field, "Введите ваше имя");
          return false;
        }
        if (value.length < 2) {
          setFieldError(field, "Имя должно содержать минимум 2 символа");
          return false;
        }
      }

      if (key === "phone") {
        const digits = value.replace(/\D/g, "");
        if (!value) {
          setFieldError(field, "Укажите номер телефона");
          return false;
        }
        if (digits.length < 10 || digits.length > 15) {
          setFieldError(field, "Введите корректный номер телефона (от 10 цифр)");
          return false;
        }
      }

      if (key === "service" && !value) {
        setFieldError(field, "Выберите услугу из списка");
        return false;
      }

      if (key === "date" && !value) {
        setFieldError(field, "Выберите желаемую дату визита");
        return false;
      }

      setFieldError(field, "");
      return true;
    };

    Object.entries(fields).forEach(([key, field]) => {
      if (!field) return;
      const eventName = field.tagName === "SELECT" || field.type === "date" ? "change" : "input";
      field.addEventListener(eventName, () => {
        validateField(key);
        if (statusBox) {
          statusBox.textContent = "";
          statusBox.className = "form-status";
        }
      });
    });

    bookingForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const results = Object.keys(fields).map((key) => validateField(key));
      const isValid = results.every(Boolean);

      if (!isValid) {
        if (statusBox) {
          statusBox.textContent = "Проверьте корректность заполнения полей.";
          statusBox.className = "form-status is-error";
        }
        return;
      }

      if (statusBox) {
        statusBox.textContent = "Заявка принята! Мастер-приёмщик свяжется с вами в течение 10 минут.";
        statusBox.className = "form-status is-success";
      }

      bookingForm.reset();
      Object.values(fields).forEach((field) => setFieldError(field, ""));
    });
  }

  // 5. Scroll reveal with IntersectionObserver
  const revealEls = Array.from(document.querySelectorAll(".reveal"));

  if ("IntersectionObserver" in window && revealEls.length > 0) {
    revealEls.forEach((el) => el.classList.add("is-hidden"));

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.remove("is-hidden");
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // 6. Active menu item highlight on scroll
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      const section = id && id.startsWith("#") ? document.querySelector(id) : null;
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  const setActiveNav = (activeId) => {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${activeId}`;
      link.classList.toggle("is-active", isMatch);
    });
  };

  if ("IntersectionObserver" in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0,
      }
    );

    sections.forEach(({ section }) => navObserver.observe(section));
  }

  // 7. Hero live boxes selection
  const boxButtons = Array.from(document.querySelectorAll(".box-card.is-free[data-box]"));
  const boxSelect = document.getElementById("client-box");

  const selectBox = (boxNumber) => {
    boxButtons.forEach((btn) => {
      const isMatch = btn.dataset.box === String(boxNumber);
      btn.classList.toggle("is-selected", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
      const stateEl = btn.querySelector(".box-state");
      if (stateEl) {
        stateEl.textContent = isMatch ? "Выбран" : "Свободен";
      }
    });

    if (boxSelect) {
      boxSelect.value = boxNumber ? String(boxNumber) : "";
    }
  };

  boxButtons.forEach((btn) => {
    btn.setAttribute("aria-pressed", "false");
    btn.addEventListener("click", () => {
      const alreadySelected = btn.classList.contains("is-selected");
      selectBox(alreadySelected ? "" : btn.dataset.box);
    });
  });

  if (boxSelect) {
    boxSelect.addEventListener("change", () => {
      selectBox(boxSelect.value);
    });
  }

  // 8. Service cards subtle 3D mouse tilt + click to preselect service
  const serviceCards = Array.from(document.querySelectorAll(".service-card"));
  const serviceSelect = document.getElementById("client-service");

  serviceCards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.setProperty("--rx", `${(-y * 5).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${(x * 5).toFixed(2)}deg`);
    });

    card.addEventListener("mouseleave", () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });

    card.addEventListener("click", (event) => {
      const key = card.dataset.serviceKey;
      if (serviceSelect && key) {
        serviceSelect.value = key;
      }
      if (event.target.closest("a")) return;
      const bookingSection = document.getElementById("booking");
      if (bookingSection) {
        const top =
          bookingSection.getBoundingClientRect().top + window.scrollY - getHeaderHeight() - 8;
        window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      }
    });
  });

  // 9. Price calculator: category tabs, selection & sticky estimate bar
  const priceTabs = Array.from(document.querySelectorAll(".price-tab"));
  const calcRows = Array.from(document.querySelectorAll(".calc-row"));
  const estimateBar = document.getElementById("estimate-bar");
  const estimateText = document.getElementById("estimate-text");
  const estimateClear = document.getElementById("estimate-clear");
  const estimateBook = document.getElementById("estimate-book");
  const estimateGroup = document.getElementById("estimate-summary-group");
  const estimateInput = document.getElementById("client-estimate");

  const formatServicesWord = (count) => {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return "услуга";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "услуги";
    return "услуг";
  };

  const formatDuration = (totalMinutes, daysList) => {
    const parts = [];
    if (totalMinutes > 0) {
      const hours = Math.floor(totalMinutes / 60);
      const mins = totalMinutes % 60;
      if (hours > 0 && mins > 0) parts.push(`~${hours} ч ${mins} мин`);
      else if (hours > 0) parts.push(`~${hours} ч`);
      else parts.push(`~${mins} мин`);
    }
    if (daysList.length > 0) {
      parts.push(`+ ${daysList[0]}`);
    }
    return parts.join(" ");
  };

  const updateEstimate = () => {
    const selected = calcRows.filter((row) => {
      const cb = row.querySelector(".calc-checkbox");
      return cb && cb.checked;
    });

    calcRows.forEach((row) => {
      const cb = row.querySelector(".calc-checkbox");
      row.classList.toggle("is-selected", Boolean(cb && cb.checked));
    });

    const count = selected.length;
    const totalPrice = selected.reduce((sum, row) => sum + Number(row.dataset.price || 0), 0);
    const totalMinutes = selected.reduce((sum, row) => sum + Number(row.dataset.time || 0), 0);
    const daysList = selected
      .map((row) => row.dataset.days)
      .filter(Boolean);

    if (estimateBar && estimateText) {
      const active = count > 0;
      estimateBar.classList.toggle("is-active", active);
      document.body.classList.toggle("has-estimate", active);

      if (active) {
        const timeStr = formatDuration(totalMinutes, daysList);
        const priceFormatted = totalPrice.toLocaleString("ru-RU");
        estimateText.textContent = `Выбрано: ${count} ${formatServicesWord(count)} · ${timeStr} · Итого: от ${priceFormatted} ₽`;
      }
    }

    return { selected, totalPrice };
  };

  calcRows.forEach((row) => {
    const cb = row.querySelector(".calc-checkbox");
    if (!cb) return;
    cb.addEventListener("change", updateEstimate);
  });

  priceTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.filter || "all";
      priceTabs.forEach((btn) => {
        const isCurrent = btn === tab;
        btn.classList.toggle("is-active", isCurrent);
        btn.setAttribute("aria-selected", String(isCurrent));
      });

      calcRows.forEach((row) => {
        const show = filter === "all" || row.dataset.category === filter;
        row.classList.toggle("is-filtered-out", !show);
      });
    });
  });

  if (estimateClear) {
    estimateClear.addEventListener("click", () => {
      calcRows.forEach((row) => {
        const cb = row.querySelector(".calc-checkbox");
        if (cb) cb.checked = false;
      });
      if (estimateGroup && estimateInput) {
        estimateGroup.hidden = true;
        estimateInput.value = "";
      }
      updateEstimate();
    });
  }

  if (estimateBook) {
    estimateBook.addEventListener("click", () => {
      const { selected, totalPrice } = updateEstimate();
      if (estimateGroup && estimateInput && selected.length > 0) {
        const titles = selected.map((row) => row.dataset.title).filter(Boolean);
        const boxPart = boxSelect && boxSelect.value ? ` · Бокс №${boxSelect.value}` : "";
        estimateInput.value = `${titles.join(", ")} (от ${totalPrice.toLocaleString("ru-RU")} ₽${boxPart})`;
        estimateGroup.hidden = false;
      }
      if (serviceSelect && selected.length > 0) {
        const firstCategory = selected[0].dataset.category;
        if (firstCategory && serviceSelect.querySelector(`option[value="${firstCategory}"]`)) {
          serviceSelect.value = firstCategory;
        }
      }
      const bookingSection = document.getElementById("booking");
      if (bookingSection) {
        const top =
          bookingSection.getBoundingClientRect().top + window.scrollY - getHeaderHeight() - 8;
        window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      }
    });
  }

  // 10. Reviews carousel + programmatic 3D 10-point extruded star gear (Canvas 2D)
  const reviewsViewport = document.getElementById("reviews-viewport");
  const reviewsTrack = document.getElementById("reviews-track");
  const reviewsWheel = document.getElementById("reviews-wheel");
  const starCanvas = document.getElementById("reviews-star-canvas");
  const starStage = document.querySelector(".star-gear-stage");
  const reviewsDots = document.getElementById("reviews-dots");
  const reviewsCounter = document.getElementById("reviews-counter");
  const reviewsPrev = document.getElementById("reviews-prev");
  const reviewsNext = document.getElementById("reviews-next");

  if (reviewsViewport && reviewsTrack && reviewsWheel && starCanvas) {
    const ctx = starCanvas.getContext("2d");
    const cards = Array.from(reviewsTrack.querySelectorAll(".review-card"));
    let currentPage = 0;

    // 3D Star Prism state (angles in radians)
    let currentAngle = 0.18;
    let targetAngle = 0.18;
    let isDraggingWheel = false;
    let isHoveringWheel = false;
    let rafId = null;

    const POINTS = 10;
    const TOTAL_VERTS = POINTS * 2;
    const OUTER_R = 106;
    const INNER_R = 70;
    const TILT_Y = 0.54;
    const EXTRUDE_H = 68;
    const CX = starCanvas.width / 2;
    const CY_TOP = 96;

    const lerp = (a, b, t) => a + (b - a) * t;

    const shadeFacet = (nx, nz, isOuterLeft, glowBoost) => {
      // Light coming from front-top-left
      const lx = -0.58;
      const lz = 0.81;
      const ndotl = Math.max(-1, Math.min(1, nx * lx + nz * lz));
      const t = (ndotl + 1) * 0.5;

      // Alternate contrast slightly like cel-shaded facets in reference
      const altBias = isOuterLeft ? 0.12 : -0.1;
      const lit = Math.max(0, Math.min(1, t + altBias));

      // Dark graphite/metallic base: #1c1f25 -> #5a616e
      let r = Math.round(lerp(28, 92, lit));
      let g = Math.round(lerp(31, 98, lit));
      let b = Math.round(lerp(37, 110, lit));

      // Warm orange metallic reflection on bright front-facing facets
      if (lit > 0.62) {
        const orangeMix = ((lit - 0.62) / 0.38) * (0.28 + glowBoost * 0.22);
        r = Math.round(lerp(r, 249, orangeMix));
        g = Math.round(lerp(g, 115, orangeMix));
        b = Math.round(lerp(b, 22, orangeMix));
      }

      return `rgb(${r}, ${g}, ${b})`;
    };

    const drawStarPrism = (angleRad) => {
      if (!ctx) return;
      ctx.clearRect(0, 0, starCanvas.width, starCanvas.height);

      const glowBoost = isDraggingWheel ? 1 : isHoveringWheel ? 0.65 : 0;

      // Generate 20 top and bottom projected vertices
      const topVerts = [];
      const botVerts = [];

      for (let i = 0; i < TOTAL_VERTS; i += 1) {
        const a = angleRad + (i * Math.PI * 2) / TOTAL_VERTS;
        const r = i % 2 === 0 ? OUTER_R : INNER_R;
        const x3d = Math.cos(a) * r;
        const z3d = Math.sin(a) * r;

        const sx = CX + x3d;
        const syTop = CY_TOP + z3d * TILT_Y;
        const syBot = syTop + EXTRUDE_H;

        topVerts.push({ x: sx, y: syTop, x3d, z3d });
        botVerts.push({ x: sx, y: syBot, x3d, z3d });
      }

      // Build 20 side quads and sort back-to-front (painter's algorithm)
      const faces = [];
      for (let i = 0; i < TOTAL_VERTS; i += 1) {
        const next = (i + 1) % TOTAL_VERTS;
        const v0 = topVerts[i];
        const v1 = topVerts[next];
        const b1 = botVerts[next];
        const b0 = botVerts[i];

        // Outward horizontal normal of edge (v0 -> v1)
        const dx = v1.x3d - v0.x3d;
        const dz = v1.z3d - v0.z3d;
        const len = Math.hypot(dx, dz) || 1;
        // For clockwise in x-z (y down), outward normal is (dz, -dx) or (-dz, dx); verify against midpoint
        let nx = dz / len;
        let nz = -dx / len;
        const mx = (v0.x3d + v1.x3d) * 0.5;
        const mz = (v0.z3d + v1.z3d) * 0.5;
        if (nx * mx + nz * mz < 0) {
          nx = -nx;
          nz = -nz;
        }

        // Cull back-facing quads (nz <= -0.05) and sort remaining by average z
        if (nz > -0.12) {
          faces.push({
            v0,
            v1,
            b1,
            b0,
            avgZ: mz,
            nx,
            nz,
            isOuterLeft: i % 2 === 0,
          });
        }
      }

      faces.sort((a, b) => a.avgZ - b.avgZ);

      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      // Draw extruded side facets
      faces.forEach((face) => {
        ctx.beginPath();
        ctx.moveTo(face.v0.x, face.v0.y);
        ctx.lineTo(face.v1.x, face.v1.y);
        ctx.lineTo(face.b1.x, face.b1.y);
        ctx.lineTo(face.b0.x, face.b0.y);
        ctx.closePath();

        ctx.fillStyle = shadeFacet(face.nx, face.nz, face.isOuterLeft, glowBoost);
        ctx.fill();

        ctx.strokeStyle = "#0b0c0e";
        ctx.lineWidth = 4.2;
        ctx.stroke();
      });

      // Draw top 10-pointed star face
      ctx.beginPath();
      topVerts.forEach((v, idx) => {
        if (idx === 0) ctx.moveTo(v.x, v.y);
        else ctx.lineTo(v.x, v.y);
      });
      ctx.closePath();

      const topGrad = ctx.createLinearGradient(
        CX - OUTER_R,
        CY_TOP - OUTER_R * TILT_Y,
        CX + OUTER_R,
        CY_TOP + OUTER_R * TILT_Y
      );
      topGrad.addColorStop(0, "#636b78");
      topGrad.addColorStop(0.55, "#424854");
      topGrad.addColorStop(1, "#2b3038");

      ctx.fillStyle = topGrad;
      ctx.fill();

      // Subtle orange specular inner rim on top star
      ctx.save();
      ctx.strokeStyle = glowBoost > 0 ? "rgba(249, 115, 22, 0.75)" : "rgba(249, 115, 22, 0.42)";
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();

      // Thick cel-shaded outer border on top star
      ctx.strokeStyle = "#0b0c0e";
      ctx.lineWidth = 4.4;
      ctx.stroke();
    };

    const startRenderLoop = () => {
      if (rafId !== null) return;
      const tick = () => {
        const diff = targetAngle - currentAngle;
        if (!isDraggingWheel && Math.abs(diff) > 0.001) {
          currentAngle += diff * 0.14;
          drawStarPrism(currentAngle);
          rafId = requestAnimationFrame(tick);
        } else {
          if (!isDraggingWheel) {
            currentAngle = targetAngle;
          }
          drawStarPrism(currentAngle);
          rafId = null;
        }
      };
      rafId = requestAnimationFrame(tick);
    };

    const getPerPage = () => (window.innerWidth <= 768 ? 1 : 2);
    const getTotalPages = () => Math.max(1, Math.ceil(cards.length / getPerPage()));

    const renderDots = (total) => {
      if (!reviewsDots) return;
      reviewsDots.innerHTML = "";
      for (let i = 0; i < total; i += 1) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "reviews-dot" + (i === currentPage ? " is-active" : "");
        dot.setAttribute("aria-label", `Страница отзывов ${i + 1}`);
        dot.addEventListener("click", () => goToPage(i));
        reviewsDots.appendChild(dot);
      }
    };

    const applySlide = () => {
      const total = getTotalPages();
      if (currentPage >= total) currentPage = total - 1;
      if (currentPage < 0) currentPage = 0;

      const viewportWidth = reviewsViewport.clientWidth;
      const gap = 20;
      const offset = currentPage * (viewportWidth + gap);
      reviewsTrack.style.transform = `translateX(-${offset}px)`;

      reviewsWheel.setAttribute("aria-valuemax", String(total));
      reviewsWheel.setAttribute("aria-valuenow", String(currentPage + 1));

      if (reviewsCounter) {
        reviewsCounter.textContent = `${currentPage + 1} / ${total}`;
      }
      if (reviewsDots) {
        Array.from(reviewsDots.children).forEach((dot, idx) => {
          dot.classList.toggle("is-active", idx === currentPage);
        });
      }

      startRenderLoop();
    };

    const STEP_RAD = (Math.PI * 2) / POINTS; // 36 deg per star tooth

    const goToPage = (targetPage) => {
      const total = getTotalPages();
      const diff = targetPage - currentPage;
      currentPage = ((targetPage % total) + total) % total;
      targetAngle += (diff === 0 ? 1 : diff) * STEP_RAD * 2;
      applySlide();
    };

    if (reviewsPrev) {
      reviewsPrev.addEventListener("click", () => goToPage(currentPage - 1));
    }
    if (reviewsNext) {
      reviewsNext.addEventListener("click", () => goToPage(currentPage + 1));
    }

    // Hover glow state
    reviewsWheel.addEventListener("mouseenter", () => {
      isHoveringWheel = true;
      drawStarPrism(currentAngle);
    });

    reviewsWheel.addEventListener("mouseleave", () => {
      isHoveringWheel = false;
      drawStarPrism(currentAngle);
    });

    // Dragging the 3D star gear
    let dragStartX = 0;
    let dragStartAngle = 0;
    let dragDelta = 0;

    reviewsWheel.addEventListener("pointerdown", (event) => {
      isDraggingWheel = true;
      dragStartX = event.clientX;
      dragStartAngle = currentAngle;
      dragDelta = 0;
      reviewsWheel.classList.add("is-dragging");
      if (starStage) starStage.classList.add("is-active");
      reviewsWheel.setPointerCapture(event.pointerId);
      drawStarPrism(currentAngle);
    });

    reviewsWheel.addEventListener("pointermove", (event) => {
      if (!isDraggingWheel) return;
      dragDelta = event.clientX - dragStartX;
      currentAngle = dragStartAngle + dragDelta * 0.014;
      targetAngle = currentAngle;
      drawStarPrism(currentAngle);
    });

    const finishWheelDrag = () => {
      if (!isDraggingWheel) return;
      isDraggingWheel = false;
      reviewsWheel.classList.remove("is-dragging");
      if (starStage) starStage.classList.remove("is-active");

      if (Math.abs(dragDelta) > 26) {
        const dir = dragDelta > 0 ? 1 : -1;
        // Snap smoothly forward/backward to nearest tooth step
        targetAngle = Math.round((currentAngle + dir * STEP_RAD) / STEP_RAD) * STEP_RAD;
        const total = getTotalPages();
        currentPage = (((currentPage + dir) % total) + total) % total;
        applySlide();
      } else {
        targetAngle = Math.round(currentAngle / STEP_RAD) * STEP_RAD;
        startRenderLoop();
      }
    };

    reviewsWheel.addEventListener("pointerup", finishWheelDrag);
    reviewsWheel.addEventListener("pointercancel", finishWheelDrag);

    // Horizontal wheel scroll (and wheel over the star)
    let wheelLock = false;
    reviewsWheel.addEventListener(
      "wheel",
      (event) => {
        const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
        if (Math.abs(delta) < 6) return;
        event.preventDefault();
        if (wheelLock) return;
        wheelLock = true;
        goToPage(delta > 0 ? currentPage + 1 : currentPage - 1);
        setTimeout(() => {
          wheelLock = false;
        }, 320);
      },
      { passive: false }
    );

    // Keyboard support
    reviewsWheel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToPage(currentPage + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToPage(currentPage - 1);
      }
    });

    // Horizontal swipe on reviews viewport without blocking vertical page scroll
    let touchStartX = 0;
    let touchStartY = 0;
    reviewsViewport.addEventListener(
      "touchstart",
      (event) => {
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
      },
      { passive: true }
    );

    reviewsViewport.addEventListener(
      "touchend",
      (event) => {
        const dx = event.changedTouches[0].clientX - touchStartX;
        const dy = event.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
          goToPage(dx < 0 ? currentPage + 1 : currentPage - 1);
        }
      },
      { passive: true }
    );

    const initCarousel = () => {
      renderDots(getTotalPages());
      applySlide();
      drawStarPrism(currentAngle);
    };

    initCarousel();
    window.addEventListener("resize", initCarousel);
  }
});
