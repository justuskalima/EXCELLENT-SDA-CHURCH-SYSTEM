
import { loginUser, logoutUser, resetUserPassword } from "./auth/login.js";
import { registerUser } from "./auth/register.js";
import { supabaseClient } from "./config/supabase.js";
import { getSystemOverview } from "./portals/admin.js";

const App = {
  currentLanguage: localStorage.getItem("church_language") || "sw",
  currentUser: null,
  profile: null,

  pages: [
    "homePage",
    "loginPage",
    "registerPage",
    "dashboardPage",
    "accountPage",
    "notificationsPage"
  ],

  showPage(pageId) {
    this.pages.forEach(id => {
      document.getElementById(id)?.classList.add("hidden");
    });

    document.getElementById(pageId)?.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  message(id, text, success = false) {
    const element = document.getElementById(id);
    if (!element) return;

    element.textContent = text;
    element.style.color = success ? "green" : "red";
  },

  async loadProfile(user) {
    const { data, error } = await supabaseClient
      .from("profiles")
      .select("id, full_name, role")
      .eq("id", user.id)
      .single();

    if (error) throw error;

    this.currentUser = user;
    this.profile = data;

    document.getElementById("userWelcome").textContent =
      `Karibu ${data.full_name || user.email}`;

    document.getElementById("userRole").textContent = data.role || "";

    this.showPage("dashboardPage");
    this.renderMenu();
if (this.profile.role === "admin") {
  try {
    const overview = await getSystemOverview();
    const content = document.getElementById("dashboardContent");

    content.innerHTML = `
      <h2>ADMIN DASHBOARD</h2>

      <div class="admin-stats">
        <p>Jumla ya waumini: ${overview.totalMembers}</p>
        <p>Usajili unaosubiri: ${overview.pending}</p>
        <p>Waumini active: ${overview.active}</p>
      </div>
    `;
  } catch (error) {
    console.error("Admin dashboard error:", error);
  }
}
  },

  async login(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    this.message("loginMessage", "Inaingia...");

    try {
      const result = await loginUser(email, password);
      await this.loadProfile(result.user);
      this.message("loginMessage", "", true);
    } catch (error) {
      this.message("loginMessage", error.message);
    }
  },

  async register(event) {
    event.preventDefault();

    const details = {
      fullName: document.getElementById("fullName").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      email: document.getElementById("registerEmail").value.trim(),
      password: document.getElementById("registerPassword").value,
      requestedRole: document.getElementById("requestedRole").value
    };

    this.message("registerMessage", "Inatuma usajili...");

    try {
      const result = await registerUser(details);

      if (result.session && result.user) {
        this.currentUser = result.user;
      }

      this.message(
        "registerMessage",
        "Usajili umepokelewa. Akaunti yako inasubiri uthibitisho.",
        true
      );
    } catch (error) {
      this.message("registerMessage", error.message);
    }
  },

  async forgotPassword() {
    const email = document.getElementById("loginEmail").value.trim();

    try {
      await resetUserPassword(email);
      this.message(
        "loginMessage",
        "Maelekezo ya kubadilisha password yametumwa kwenye email yako.",
        true
      );
    } catch (error) {
      this.message("loginMessage", error.message);
    }
  },

  async logout() {
    try {
      await logoutUser();
      this.currentUser = null;
      this.profile = null;
      this.showPage("homePage");
    } catch (error) {
      alert(error.message);
    }
  },

  setLanguage(language) {
    this.currentLanguage = language;
    localStorage.setItem("church_language", language);
    this.updateLanguage();
  },

  updateLanguage() {
    const words = {
      sw: {
        welcome: "Karibu EXCELLENT SDA CHURCH",
        description: "Mfumo wa usimamizi na mawasiliano ya kanisa.",
        subtitle: "Mfumo wa Usimamizi wa Kanisa",
        login: "INGIA",
        register: "JISAJILI",
        loginTitle: "Ingia kwenye akaunti",
        registerTitle: "Jisajili",
        logout: "TOKA",
        account: "Mipangilio ya Akaunti",
        notifications: "Taarifa",
        home: "Mwanzo"
      },
      en: {
        welcome: "Welcome to EXCELLENT SDA CHURCH",
        description: "Church management and communication system.",
        subtitle: "Church Management System",
        login: "LOGIN",
        register: "REGISTER",
        loginTitle: "Sign in to your account",
        registerTitle: "Register",
        logout: "LOGOUT",
        account: "Account Settings",
        notifications: "Notifications",
        home: "Home"
      }
    };

    const t = words[this.currentLanguage] || words.sw;

    const setText = (id, value) => {
      const element = document.getElementById(id);
      if (element) element.textContent = value;
    };

    setText("welcomeHeading", t.welcome);
    setText("welcomeDescription", t.description);
    setText("systemSubtitle", t.subtitle);
    setText("showLogin", t.login);
    setText("showRegister", t.register);
    setText("loginTitle", t.loginTitle);
    setText("registerTitle", t.registerTitle);
    setText("logoutButton", t.logout);
    setText("accountTitle", t.account);
    setText("notificationsTitle", t.notifications);

    const selector = document.getElementById("languageSelect");
    if (selector) selector.value = this.currentLanguage;
  },

  renderMenu() {
    const menu = document.getElementById("dashboardNavigation");
    if (!menu) return;

    const t = this.currentLanguage === "en"
      ? ["Home", "Account", "Notifications"]
      : ["Mwanzo", "Akaunti", "Taarifa"];

    menu.innerHTML = `
      <button type="button" data-page="dashboardPage">${t[0]}</button>
      <button type="button" data-page="accountPage">${t[1]}</button>
      <button type="button" data-page="notificationsPage">${t[2]}</button>
    `;

    menu.querySelectorAll("[data-page]").forEach(button => {
      button.addEventListener("click", () => {
        this.showPage(button.dataset.page);
      });
    });
  },

  toggleMenu() {
    const menu = document.getElementById("dashboardNavigation");
    if (!menu) return;

    menu.classList.toggle("hidden");
  },

  async init() {
    document.getElementById("showLogin").onclick =
      () => this.showPage("loginPage");

    document.getElementById("showRegister").onclick =
      () => this.showPage("registerPage");

    document.getElementById("backHomeFromLogin").onclick =
      () => this.showPage("homePage");

    document.getElementById("backHomeFromRegister").onclick =
      () => this.showPage("homePage");

    document.getElementById("loginForm").addEventListener(
      "submit",
      event => this.login(event)
    );

    document.getElementById("registerForm").addEventListener(
      "submit",
      event => this.register(event)
    );

    document.getElementById("forgotPassword").onclick =
      () => this.forgotPassword();

    document.getElementById("logoutButton").onclick =
      () => this.logout();

    document.getElementById("languageSelect").onchange =
      event => this.setLanguage(event.target.value);

    document.getElementById("menuButton").onclick =
      () => this.toggleMenu();

    this.updateLanguage();

    const { data, error } = await supabaseClient.auth.getSession();
    if (error) throw error;

    if (data.session) {
      try {
        await this.loadProfile(data.session.user);
      } catch (error) {
        console.error("Profile loading error:", error);
        this.showPage("homePage");
      }
    } else {
      this.showPage("homePage");
    }

    console.log("EXCELLENT SDA CHURCH SYSTEM initialized.");
  }
};

document.addEventListener("DOMContentLoaded", () => {
  App.init().catch(error => {
    console.error("Application error:", error);
    alert("Mfumo umepata hitilafu. Tafadhali jaribu tena.");
  });
});

window.ChurchApp = App;
