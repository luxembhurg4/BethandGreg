/*
 * Beth & Greg — Wedding RSVP
 *
 * Paste your Google Form link below when you have it. The form will be embedded
 * in the bottommost RSVP section automatically, and the temporary built-in form
 * will be hidden.
 *
 * Your Google Sheet link is stored here for reference (it is not displayed on
 * the page). Link the Form to the Sheet in Google Forms: Responses > Link to Sheets.
 */
const CONFIG = {
  googleFormUrl: "",
  googleSheetUrl: "",
  storageKey: "beth-greg-rsvp-responses",
};

function toEmbedUrl(url) {
  try {
    const parsed = new URL(url);
    parsed.searchParams.set("embedded", "true");
    return parsed.toString();
  } catch {
    return url;
  }
}

function initGoogleForm() {
  const url = CONFIG.googleFormUrl.trim();
  if (!url) return false;

  const container = document.getElementById("google-form-container");
  const frame = document.getElementById("google-form-frame");
  const link = document.getElementById("google-form-link");

  frame.src = toEmbedUrl(url);
  link.href = url;
  container.hidden = false;
  document.getElementById("rsvp-form-wrap").hidden = true;
  return true;
}

function initRsvpForm() {
  const MAX_GUESTS = 20;
  const form = document.getElementById("rsvp-form");
  const wrap = document.getElementById("rsvp-form-wrap");
  const confirmation = document.getElementById("rsvp-confirmation");
  const guestsField = document.getElementById("guests-field");
  const guestNamesField = document.getElementById("guest-names-field");
  const guestNamesList = document.getElementById("guest-names-list");
  const dietaryField = document.getElementById("dietary-field");
  const guestsInput = document.getElementById("guests");
  const nameInput = document.getElementById("full-name");
  const emailInput = document.getElementById("email");

  function clearError(input, errorId) {
    if (input) input.removeAttribute("aria-invalid");
    const error = document.getElementById(errorId);
    if (error) error.textContent = "";
  }

  function setError(input, errorId, message) {
    if (input) input.setAttribute("aria-invalid", "true");
    const error = document.getElementById(errorId);
    if (error) error.textContent = message;
  }

  function isAttending() {
    const attending = form.querySelector('input[name="attending"]:checked');
    return !!attending && attending.value === "yes";
  }

  function guestCount() {
    const count = Number(guestsInput.value);
    return Number.isInteger(count) && count >= 1 ? count : 0;
  }

  function createGuestNameRow(index) {
    const id = `guest-name-${index}`;
    const errorId = `${id}-error`;

    const row = document.createElement("div");
    row.className = "field guest-name-row";
    row.dataset.guest = String(index);

    const label = document.createElement("label");
    label.htmlFor = id;
    label.append(`Guest ${index} name `);
    const req = document.createElement("span");
    req.className = "req";
    req.setAttribute("aria-hidden", "true");
    req.textContent = "*";
    label.append(req);

    const input = document.createElement("input");
    input.id = id;
    input.name = "guestNames[]";
    input.type = "text";
    input.className = "guest-name-input";
    input.autocomplete = "off";
    input.placeholder = `Full name of guest ${index}`;
    input.required = true;
    input.setAttribute("aria-describedby", errorId);
    input.addEventListener("input", () => clearError(input, errorId));

    const error = document.createElement("p");
    error.className = "field-error";
    error.id = errorId;
    error.setAttribute("role", "alert");

    row.append(label, input, error);
    return row;
  }

  function syncGuestNames() {
    const count = isAttending() ? Math.min(guestCount(), MAX_GUESTS) : 0;
    const show = count > 1;

    guestNamesField.hidden = !show;
    if (!show) {
      guestNamesList.replaceChildren();
      return;
    }

    [...guestNamesList.querySelectorAll(".guest-name-row")].forEach((row) => {
      if (Number(row.dataset.guest) > count) row.remove();
    });

    for (let index = 2; index <= count; index++) {
      if (guestNamesList.querySelector(`[data-guest="${index}"]`)) continue;
      guestNamesList.append(createGuestNameRow(index));
    }
  }

  function syncAttendanceFields() {
    const attending = form.querySelector('input[name="attending"]:checked');
    const canAttend = !attending || attending.value === "yes";
    guestsField.hidden = !canAttend;
    dietaryField.hidden = !canAttend;
    if (!canAttend) clearError(guestsInput, "guests-error");
    syncGuestNames();
  }

  form.querySelectorAll('input[name="attending"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      clearError(null, "attending-error");
      syncAttendanceFields();
    });
  });

  nameInput.addEventListener("input", () => clearError(nameInput, "full-name-error"));
  emailInput.addEventListener("input", () => clearError(emailInput, "email-error"));
  guestsInput.addEventListener("input", () => {
    clearError(guestsInput, "guests-error");
    syncGuestNames();
  });

  function validate() {
    let valid = true;
    let firstInvalid = null;

    if (!nameInput.value.trim()) {
      setError(nameInput, "full-name-error", "Please enter your name.");
      valid = false;
      firstInvalid = firstInvalid || nameInput;
    }

    if (!emailInput.value.trim() || !emailInput.checkValidity()) {
      setError(emailInput, "email-error", "Please enter a valid email address.");
      valid = false;
      firstInvalid = firstInvalid || emailInput;
    }

    const attending = form.querySelector('input[name="attending"]:checked');
    if (!attending) {
      setError(null, "attending-error", "Please let us know whether you can attend.");
      valid = false;
      firstInvalid = firstInvalid || form.querySelector('input[name="attending"]');
    }

    if (attending && attending.value === "yes") {
      const guests = Number(guestsInput.value);
      if (!Number.isInteger(guests) || guests < 1 || guests > MAX_GUESTS || !guestsInput.checkValidity()) {
        setError(guestsInput, "guests-error", `Please enter a number of guests between 1 and ${MAX_GUESTS}.`);
        valid = false;
        firstInvalid = firstInvalid || guestsInput;
      } else {
        guestNamesList.querySelectorAll(".guest-name-input").forEach((input) => {
          if (!input.value.trim()) {
            setError(input, `${input.id}-error`, "Please enter this guest's name.");
            valid = false;
            firstInvalid = firstInvalid || input;
          }
        });
      }
    }

    if (firstInvalid) firstInvalid.focus();
    return valid;
  }

  function saveResponse(entry) {
    try {
      const existing = JSON.parse(localStorage.getItem(CONFIG.storageKey) || "[]");
      existing.push(entry);
      localStorage.setItem(CONFIG.storageKey, JSON.stringify(existing));
    } catch {
      // Storage may be unavailable (private mode); the on-screen confirmation still shows.
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validate()) return;

    const attending = form.querySelector('input[name="attending"]:checked').value === "yes";
    const entry = {
      fullName: nameInput.value.trim(),
      email: emailInput.value.trim(),
      attending,
      guests: attending ? Number(guestsInput.value) : 0,
      guestNames: attending
        ? [...guestNamesList.querySelectorAll(".guest-name-input")].map((input) => input.value.trim())
        : [],
      dietary: attending ? document.getElementById("dietary").value.trim() : "",
      message: document.getElementById("message").value.trim(),
      submittedAt: new Date().toISOString(),
    };

    saveResponse(entry);

    document.getElementById("confirm-title").textContent = attending ? "We can't wait to see you!" : "Thank you for letting us know";
    document.getElementById("confirm-message").textContent = attending
      ? `Thank you, ${entry.fullName}. Your RSVP for ${entry.guests} ${entry.guests === 1 ? "guest" : "guests"} has been recorded.`
      : `Thank you, ${entry.fullName}. We'll miss you, and we appreciate you replying.`;

    form.hidden = true;
    document.getElementById("preview-note").hidden = true;
    confirmation.hidden = false;
  });

  document.getElementById("another-response").addEventListener("click", () => {
    form.reset();
    form.querySelectorAll(".field-error").forEach((error) => {
      error.textContent = "";
    });
    form.querySelectorAll("[aria-invalid]").forEach((input) => {
      input.removeAttribute("aria-invalid");
    });
    guestsInput.value = "1";
    syncAttendanceFields();
    confirmation.hidden = true;
    form.hidden = false;
    document.getElementById("preview-note").hidden = false;
    nameInput.focus();
  });

  syncAttendanceFields();
}

if (initGoogleForm()) {
  // Google Form is embedded; nothing else to initialize.
} else {
  initRsvpForm();
}
