/* ==========================================================================
   Email Management Template
   Authentication Logic (Login / Register) — demo/client-side only
   Credit: lautandigital.id
   ========================================================================== */

(function () {
  "use strict";

  var USERS_KEY = "emailapp_users";
  var SESSION_KEY = "emailapp_session";

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function setSession(user) {
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ name: user.name, email: user.email, loggedInAt: Date.now() })
    );
  }

  function getInitials(name) {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(function (part) {
        return part.charAt(0).toUpperCase();
      })
      .join("");
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function showFieldError(inputEl, errorEl, message) {
    if (message) {
      inputEl.classList.add("input-error");
      errorEl.textContent = message;
      return false;
    }
    inputEl.classList.remove("input-error");
    errorEl.textContent = "";
    return true;
  }

  function passwordStrength(pw) {
    var score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score; // 0-4
  }

  /* ---------------- Toggle password visibility ---------------- */
  document.querySelectorAll(".form-toggle-password").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var input = document.getElementById(btn.dataset.target);
      if (!input) return;
      input.type = input.type === "password" ? "text" : "password";
      btn.classList.toggle("showing");
    });
  });

  /* ---------------- Register form ---------------- */
  var registerForm = document.getElementById("registerForm");
  if (registerForm) {
    var pwInput = document.getElementById("regPassword");
    var strengthBar = document.getElementById("passwordStrengthBar");

    if (pwInput && strengthBar) {
      pwInput.addEventListener("input", function () {
        var score = passwordStrength(pwInput.value);
        var colors = ["#ef4444", "#ef4444", "#f59e0b", "#10b981", "#10b981"];
        var widths = ["8%", "28%", "55%", "80%", "100%"];
        strengthBar.style.width = pwInput.value ? widths[score] : "0%";
        strengthBar.style.background = colors[score];
      });
    }

    registerForm.addEventListener("submit", function (e) {
      e.preventDefault();

      var nameEl = document.getElementById("regName");
      var emailEl = document.getElementById("regEmail");
      var passEl = document.getElementById("regPassword");
      var confirmEl = document.getElementById("regConfirmPassword");
      var termsEl = document.getElementById("regTerms");

      var valid = true;
      valid = showFieldError(nameEl, document.getElementById("regNameError"),
        nameEl.value.trim().length < 2 ? "Nama lengkap minimal 2 karakter" : "") && valid;

      valid = showFieldError(emailEl, document.getElementById("regEmailError"),
        !isValidEmail(emailEl.value.trim()) ? "Format email tidak valid" : "") && valid;

      valid = showFieldError(passEl, document.getElementById("regPasswordError"),
        passEl.value.length < 6 ? "Password minimal 6 karakter" : "") && valid;

      valid = showFieldError(confirmEl, document.getElementById("regConfirmPasswordError"),
        confirmEl.value !== passEl.value ? "Konfirmasi password tidak cocok" : "") && valid;

      if (termsEl && !termsEl.checked) {
        document.getElementById("regTermsError").textContent = "Anda harus menyetujui syarat & ketentuan";
        valid = false;
      } else if (document.getElementById("regTermsError")) {
        document.getElementById("regTermsError").textContent = "";
      }

      if (!valid) return;

      var users = getUsers();
      var emailLower = emailEl.value.trim().toLowerCase();
      if (users.some(function (u) { return u.email === emailLower; })) {
        showFieldError(emailEl, document.getElementById("regEmailError"), "Email sudah terdaftar");
        return;
      }

      users.push({
        name: nameEl.value.trim(),
        email: emailLower,
        password: passEl.value,
        initials: getInitials(nameEl.value.trim())
      });
      saveUsers(users);

      showToast("Registrasi berhasil! Silakan login.", "success");
      setTimeout(function () {
        window.location.href = "login.html?registered=1";
      }, 900);
    });
  }

  /* ---------------- Login form ---------------- */
  var loginForm = document.getElementById("loginForm");
  if (loginForm) {
    var params = new URLSearchParams(window.location.search);
    if (params.get("registered") === "1") {
      showToast("Akun berhasil dibuat. Silakan masuk.", "success");
    }

    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();

      var emailEl = document.getElementById("loginEmail");
      var passEl = document.getElementById("loginPassword");

      var valid = true;
      valid = showFieldError(emailEl, document.getElementById("loginEmailError"),
        !isValidEmail(emailEl.value.trim()) ? "Format email tidak valid" : "") && valid;

      valid = showFieldError(passEl, document.getElementById("loginPasswordError"),
        passEl.value.length === 0 ? "Password wajib diisi" : "") && valid;

      if (!valid) return;

      var users = getUsers();
      var emailLower = emailEl.value.trim().toLowerCase();
      var match = users.find(function (u) { return u.email === emailLower; });

      // Demo mode: if no account exists yet, auto-provision one so the
      // template is explorable without forcing registration first.
      if (!match) {
        match = { name: emailLower.split("@")[0], email: emailLower, password: passEl.value, initials: getInitials(emailLower.split("@")[0]) };
        users.push(match);
        saveUsers(users);
      } else if (match.password !== passEl.value) {
        showFieldError(passEl, document.getElementById("loginPasswordError"), "Password salah");
        return;
      }

      setSession(match);
      showToast("Login berhasil, mengalihkan...", "success");
      setTimeout(function () {
        window.location.href = "dashboard.html";
      }, 600);
    });
  }

  /* ---------------- Toast helper (shared) ---------------- */
  function showToast(message, type) {
    var stack = document.querySelector(".toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.className = "toast-stack";
      document.body.appendChild(stack);
    }
    var toast = document.createElement("div");
    toast.className = "toast " + (type || "info");
    toast.textContent = message;
    stack.appendChild(toast);
    setTimeout(function () {
      toast.remove();
    }, 3200);
  }

  window.EmailAppAuth = {
    getUsers: getUsers,
    getSession: function () {
      try {
        return JSON.parse(localStorage.getItem(SESSION_KEY));
      } catch (e) {
        return null;
      }
    },
    clearSession: function () {
      localStorage.removeItem(SESSION_KEY);
    },
    showToast: showToast
  };
})();

/* ==========================================================================
   Template by lautandigital.id — https://lautandigital.id
   ========================================================================== */
