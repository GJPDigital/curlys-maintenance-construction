
/* ==========================================================
   CURLYS MAINTENANCE & CONSTRUCTION
   Main JavaScript
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  setupMobileNavigation();
  setupCopyrightYear();
  setupContactForm();
  loadSiteContent();
});

/* ==========================================================
   MOBILE NAVIGATION
   ========================================================== */

function setupMobileNavigation() {
  const toggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".primary-nav");

  if (!toggle || !navigation) return;

  function closeMenu() {
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation menu");
    navigation.classList.remove("is-open");
    document.body.classList.remove("menu-open");
  }

  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";

    toggle.setAttribute("aria-expanded", String(!isOpen));
    toggle.setAttribute(
      "aria-label",
      isOpen ? "Open navigation menu" : "Close navigation menu"
    );

    navigation.classList.toggle("is-open", !isOpen);
    document.body.classList.toggle("menu-open", !isOpen);
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 800) closeMenu();
  });
}

/* ==========================================================
   COPYRIGHT YEAR
   ========================================================== */

function setupCopyrightYear() {
  const yearElement = document.getElementById("current-year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
}

/* ==========================================================
   LOAD WEBSITE CONTENT
   ========================================================== */

async function loadSiteContent() {
  try {
    const response = await fetch("content/site.json", {
      cache: "no-cache"
    });

    if (!response.ok) {
      throw new Error("Could not load website content.");
    }

    const content = await response.json();

    updateTextContent(content);
    renderServices(content.services || []);
    renderProjects(content.projects || []);
    renderServiceAreas(content.serviceAreas || []);

  } catch (error) {
    console.error("Website content error:", error);

    showContentError(
      "services-list",
      "Services are temporarily unavailable. Please contact us to discuss your project."
    );

    showContentError(
      "projects-list",
      "Project photographs are temporarily unavailable."
    );
  }
}

/* ==========================================================
   EDITABLE TEXT
   ========================================================== */

function updateTextContent(content) {
  const textFields = {
    "hero-eyebrow": content.hero?.eyebrow,
    "hero-heading": content.hero?.heading,
    "hero-description": content.hero?.description,
    "about-lead": content.about?.lead,
    "about-description": content.about?.description
  };

  Object.entries(textFields).forEach(([id, value]) => {
    const element = document.getElementById(id);

    if (element && typeof value === "string") {
      element.textContent = value;
    }
  });
}

/* ==========================================================
   SERVICES
   ========================================================== */

function renderServices(services) {
  const container = document.getElementById("services-list");

  if (!container) return;

  container.replaceChildren();

  services.forEach((service) => {
    const card = document.createElement("article");
    card.className = "service-card";

    if (service.image) {
      const imageWrapper = document.createElement("div");
      imageWrapper.className = "service-card-image";

      const image = document.createElement("img");
      image.src = service.image;
      image.alt = service.alt || service.title || "";
      image.loading = "lazy";
      image.decoding = "async";

      imageWrapper.appendChild(image);
      card.appendChild(imageWrapper);
    }

    const content = document.createElement("div");
    content.className = "service-card-content";

    const heading = document.createElement("h3");
    heading.textContent = service.title || "";
    content.appendChild(heading);

    if (service.description) {
      const description = document.createElement("p");
      description.textContent = service.description;
      content.appendChild(description);
    }

    if (Array.isArray(service.items) && service.items.length) {
      const list = document.createElement("ul");

      service.items.forEach((item) => {
        const listItem = document.createElement("li");
        listItem.textContent = item;
        list.appendChild(listItem);
      });

      content.appendChild(list);
    }

    card.appendChild(content);
    container.appendChild(card);
  });
}

/* ==========================================================
   PROJECT GALLERY
   ========================================================== */

function renderProjects(projects) {
  const container = document.getElementById("projects-list");

  if (!container) return;

  container.replaceChildren();

  const validProjects = projects.filter((project) => project.image);

  if (!validProjects.length) {
    showContentError(
      "projects-list",
      "Project photographs will be added soon."
    );
    return;
  }

  const initialCount = 7;
  let expanded = false;

  validProjects.forEach((project, index) => {
    const figure = document.createElement("figure");
    figure.className = "project-item";

    if (index >= initialCount) {
      figure.hidden = true;
    }

    const button = document.createElement("button");
    button.type = "button";
    button.className = "project-image-button";
    button.setAttribute(
      "aria-label",
      `View larger photo: ${project.caption || project.alt || "Project"}`
    );

    const image = document.createElement("img");
    image.src = project.image;
    image.alt = project.alt || project.caption || "Project photograph";
    image.loading = "lazy";
    image.decoding = "async";

    button.appendChild(image);
    figure.appendChild(button);

    if (project.caption) {
      const caption = document.createElement("figcaption");
      caption.textContent = project.caption;
      figure.appendChild(caption);
    }

    button.addEventListener("click", () => {
      openLightbox(validProjects, index);
    });

    container.appendChild(figure);
  });

  if (validProjects.length > initialCount) {
    const moreButton = document.createElement("button");
    moreButton.type = "button";
    moreButton.className = "button button-dark gallery-more-button";
    moreButton.textContent = "View More Projects";
    moreButton.setAttribute("aria-expanded", "false");
    moreButton.setAttribute("aria-controls", "projects-list");

    moreButton.addEventListener("click", () => {
      expanded = !expanded;

      container.querySelectorAll(".project-item").forEach((item, index) => {
        item.hidden = !expanded && index >= initialCount;
      });

      moreButton.textContent = expanded
        ? "Show Fewer Projects"
        : "View More Projects";

      moreButton.setAttribute("aria-expanded", String(expanded));
    });

    container.insertAdjacentElement("afterend", moreButton);
  }
}

/* ==========================================================
   PHOTO LIGHTBOX
   ========================================================== */

function openLightbox(projects, startingIndex) {
  let currentIndex = startingIndex;
  const previouslyFocused = document.activeElement;

  const overlay = document.createElement("div");
  overlay.className = "gallery-lightbox";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", "Project photo viewer");

  const viewer = document.createElement("div");
  viewer.className = "gallery-lightbox-inner";

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "gallery-lightbox-close";
  closeButton.textContent = "×";
  closeButton.setAttribute("aria-label", "Close photo viewer");

  const previousButton = document.createElement("button");
  previousButton.type = "button";
  previousButton.className = "gallery-lightbox-prev";
  previousButton.textContent = "‹";
  previousButton.setAttribute("aria-label", "Previous photograph");

  const nextButton = document.createElement("button");
  nextButton.type = "button";
  nextButton.className = "gallery-lightbox-next";
  nextButton.textContent = "›";
  nextButton.setAttribute("aria-label", "Next photograph");

  const image = document.createElement("img");
  image.className = "gallery-lightbox-image";

  const caption = document.createElement("p");
  caption.className = "gallery-lightbox-caption";

  const counter = document.createElement("p");
  counter.className = "gallery-lightbox-counter";

  function updateImage() {
    const project = projects[currentIndex];

    image.src = project.image;
    image.alt = project.alt || project.caption || "Project photograph";

    caption.textContent = project.caption || "";
    counter.textContent = `${currentIndex + 1} of ${projects.length}`;
  }

  function showPrevious() {
    currentIndex = (currentIndex - 1 + projects.length) % projects.length;
    updateImage();
  }

  function showNext() {
    currentIndex = (currentIndex + 1) % projects.length;
    updateImage();
  }

  function closeLightbox() {
    document.removeEventListener("keydown", handleKeydown);
    overlay.remove();
    document.body.classList.remove("lightbox-open");

    if (previouslyFocused instanceof HTMLElement) {
      previouslyFocused.focus();
    }
  }

  function handleKeydown(event) {
    if (event.key === "Escape") {
      closeLightbox();
    } else if (event.key === "ArrowLeft") {
      showPrevious();
    } else if (event.key === "ArrowRight") {
      showNext();
    } else if (event.key === "Tab") {
      const focusable = [
        closeButton,
        previousButton,
        nextButton
      ];

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  closeButton.addEventListener("click", closeLightbox);
  previousButton.addEventListener("click", showPrevious);
  nextButton.addEventListener("click", showNext);

  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closeLightbox();
  });

  viewer.append(
    closeButton,
    previousButton,
    image,
    nextButton,
    caption,
    counter
  );

  overlay.appendChild(viewer);
  document.body.appendChild(overlay);
  document.body.classList.add("lightbox-open");

  updateImage();
  document.addEventListener("keydown", handleKeydown);
  closeButton.focus();
}

/* ==========================================================
   SERVICE AREAS
   ========================================================== */

function renderServiceAreas(areas) {
  const list = document.getElementById("service-areas-list");

  if (!list || !areas.length) return;

  list.replaceChildren();

  areas.forEach((area) => {
    const item = document.createElement("li");
    item.textContent = area;
    list.appendChild(item);
  });
}

/* ==========================================================
   CONTENT ERROR
   ========================================================== */

function showContentError(containerId, message) {
  const container = document.getElementById(containerId);

  if (!container) return;

  const paragraph = document.createElement("p");
  paragraph.className = "content-error";
  paragraph.textContent = message;

  container.replaceChildren(paragraph);
}


function setupContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const status = form.querySelector(".form-status");
  const submitButton = form.querySelector('button[type="submit"]');

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    if (status) {
      status.textContent = "";
      status.classList.remove("success", "error");
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending...";
    }

    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: {
          Accept: "application/json"
        }
      });

      if (!response.ok) {
        throw new Error("Form submission failed");
      }

      form.reset();

      if (status) {
        status.textContent =
          "Thanks for your enquiry. Your message has been sent successfully.";
        status.classList.add("success");
        status.setAttribute("role", "status");
      }
    } catch (error) {
      if (status) {
        status.textContent =
          "Sorry, your message couldn't be sent. Please try again or contact Nick directly by phone or email.";
        status.classList.add("error");
        status.setAttribute("role", "alert");
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Send Enquiry";
      }
    }
  });
}
