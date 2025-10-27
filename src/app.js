import { templates, quickSectionPresets, emojiOptions, badgeCatalog, badgeStyles } from "./templates.js";
import { markdownToHtml } from "./markdown.js";

const STORAGE_KEY = "beautiful-readme-generator";

const defaultState = () => ({
  title: "Beautiful Project",
  tagline: "Delightful documentation for modern makers",
  description: "Briefly explain what your project does, who it's for, and the value it delivers.",
  installation: "",
  usage: "",
  features: "",
  contributing: "",
  license: "",
  additional: "",
  selectedQuickSections: [],
  customSections: [],
  badges: [],
  templateId: templates[0].id
});

const normalizeState = current => {
  if (Array.isArray(current.sections)) {
    current.selectedQuickSections = current.sections.map(section =>
      typeof section === "string" ? section : section.id
    );
    delete current.sections;
  }

  current.selectedQuickSections = Array.isArray(current.selectedQuickSections)
    ? [...current.selectedQuickSections]
    : [];

  current.customSections = Array.isArray(current.customSections)
    ? [...current.customSections]
    : [];

  current.badges = Array.isArray(current.badges) ? [...current.badges] : [];
};

const state = {
  ...defaultState(),
  ...(JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || {})
};

normalizeState(state);

const elements = {
  title: document.querySelector("#projectTitle"),
  tagline: document.querySelector("#projectTagline"),
  description: document.querySelector("#projectDescription"),
  installation: document.querySelector("#installation"),
  usage: document.querySelector("#usage"),
  features: document.querySelector("#features"),
  contributing: document.querySelector("#contributing"),
  license: document.querySelector("#license"),
  additional: document.querySelector("#additional"),
  templateSelector: document.querySelector("#templateSelector"),
  quickSections: document.querySelector("#quickSections"),
  preview: document.querySelector("#preview"),
  markdownOutput: document.querySelector("#markdownOutput"),
  badgeGenerator: document.querySelector("#badgeGenerator"),
  themeToggle: document.querySelector("#themeToggle"),
  copyMarkdown: document.querySelector("#copyMarkdown"),
  downloadMarkdown: document.querySelector("#downloadMarkdown"),
  saveWorkspace: document.querySelector("#saveWorkspace"),
  loadWorkspace: document.querySelector("#loadWorkspace"),
  clearWorkspace: document.querySelector("#clearWorkspace"),
  customSectionTitle: document.querySelector("#customSectionTitle"),
  customSectionContent: document.querySelector("#customSectionContent"),
  customEmoji: document.querySelector("#customEmoji"),
  addCustomSection: document.querySelector("#addCustomSection"),
  emojiList: document.querySelector("#emojiList")
};

const themeState = localStorage.getItem("brg-theme") || "light";
document.querySelector(".app").dataset.theme = themeState;
elements.themeToggle.textContent = themeState === "dark" ? "☀️" : "🌙";

document.title = `${state.title} — Beautiful README Generator`;

const mapStateToInputs = () => {
  Object.entries(elements).forEach(([key, el]) => {
    if (!el || !el.dataset?.field) return;
    el.value = state[key] || "";
  });
};

templates.forEach(template => {
  const card = document.createElement("label");
  card.className = "template-card";
  card.dataset.selected = state.templateId === template.id;
  card.innerHTML = `
    <input type="radio" name="template" value="${template.id}" ${state.templateId === template.id ? "checked" : ""} />
    <div class="template-card__content">
      <span class="template-card__title">${template.name}</span>
      <span class="template-card__description">${template.description}</span>
    </div>
  `;
  card.addEventListener("change", () => {
    state.templateId = template.id;
    [...elements.templateSelector.children].forEach(child => {
      child.dataset.selected = child === card;
    });
    persistState();
    render();
  });
  elements.templateSelector.appendChild(card);
});

const quickSectionState = new Set(state.selectedQuickSections || []);

const resolveQuickSections = () =>
  (state.selectedQuickSections || [])
    .map(id => quickSectionPresets.find(preset => preset.id === id)?.content)
    .filter(Boolean);

quickSectionPresets.forEach(preset => {
  const wrapper = document.createElement("div");
  wrapper.className = "quick-section";
  wrapper.innerHTML = `
    <input type="checkbox" id="quick-${preset.id}" ${quickSectionState.has(preset.id) ? "checked" : ""} />
    <label for="quick-${preset.id}">
      <span class="quick-section__title">${preset.title}</span>
      <span class="quick-section__description">${preset.description}</span>
    </label>
  `;

  const checkbox = wrapper.querySelector("input");
  checkbox.addEventListener("change", event => {
    if (event.target.checked) {
      if (!state.selectedQuickSections.includes(preset.id)) {
        state.selectedQuickSections = [...state.selectedQuickSections, preset.id];
      }
    } else {
      state.selectedQuickSections = state.selectedQuickSections.filter(id => id !== preset.id);
    }
    persistState();
    render();
  });

  elements.quickSections.appendChild(wrapper);
});

const badgeForm = document.createElement("div");
badgeForm.className = "badge-form";
badgeForm.innerHTML = `
  <label class="field">
    <span class="field__label">Catalog</span>
    <select id="badgeCatalog">
      <option value="">Choose technology</option>
      ${badgeCatalog
        .map(badge => `<option value="${badge.label}|${badge.color}|${badge.logo}">${badge.label}</option>`)
        .join("")}
    </select>
  </label>
  <label class="field">
    <span class="field__label">Custom Label</span>
    <input id="badgeLabel" type="text" placeholder="My Framework" />
  </label>
  <label class="field">
    <span class="field__label">Color</span>
    <input id="badgeColor" type="text" placeholder="4f46e5" />
  </label>
  <label class="field">
    <span class="field__label">Logo</span>
    <input id="badgeLogo" type="text" placeholder="github" />
  </label>
  <label class="field">
    <span class="field__label">Style</span>
    <select id="badgeStyle">
      ${badgeStyles.map(style => `<option value="${style.id}">${style.label}</option>`).join("")}
    </select>
  </label>
  <button id="addBadge" class="button--primary" type="button">Add Badge</button>
`;

elements.badgeGenerator.appendChild(badgeForm);

const badgeList = document.createElement("div");
badgeList.className = "badge-list";
elements.badgeGenerator.appendChild(badgeList);

const updateBadgeList = () => {
  badgeList.innerHTML = "";
  state.badges.forEach((badge, index) => {
    const pill = document.createElement("span");
    pill.className = "badge-pill";
    pill.innerHTML = `${badge} <button type="button" aria-label="Remove badge">✕</button>`;
    pill.querySelector("button").addEventListener("click", () => {
      state.badges.splice(index, 1);
      updateBadgeList();
      persistState();
      render();
    });
    badgeList.appendChild(pill);
  });
};

const badgeCatalogSelect = badgeForm.querySelector("#badgeCatalog");
const badgeLabel = badgeForm.querySelector("#badgeLabel");
const badgeColor = badgeForm.querySelector("#badgeColor");
const badgeLogo = badgeForm.querySelector("#badgeLogo");
const badgeStyle = badgeForm.querySelector("#badgeStyle");

badgeCatalogSelect.addEventListener("change", event => {
  const [label, color, logo] = event.target.value.split("|");
  if (!label) return;
  badgeLabel.value = label;
  badgeColor.value = color;
  badgeLogo.value = logo;
});

badgeForm.querySelector("#addBadge").addEventListener("click", () => {
  if (!badgeLabel.value.trim()) return;
  const encodedLabel = encodeURIComponent(badgeLabel.value.trim());
  const encodedColor = encodeURIComponent(badgeColor.value.trim() || "4f46e5");
  const encodedLogo = encodeURIComponent(badgeLogo.value.trim());
  const style = badgeStyle.value;
  const url = `https://img.shields.io/badge/${encodedLabel}-${encodedColor}?style=${style}${
    encodedLogo ? `&logo=${encodedLogo}` : ""
  }`;
  const markdown = `![${badgeLabel.value.trim()}](${url})`;
  state.badges = [...state.badges, markdown];
  updateBadgeList();
  persistState();
  render();
  badgeLabel.value = "";
  badgeColor.value = "";
  badgeLogo.value = "";
  badgeCatalogSelect.value = "";
});

const fieldElements = [
  elements.title,
  elements.tagline,
  elements.description,
  elements.installation,
  elements.usage,
  elements.features,
  elements.contributing,
  elements.license,
  elements.additional
];

fieldElements.forEach(input => {
  input.value = state[input.dataset.field] || "";
  input.addEventListener("input", event => {
    state[event.target.dataset.field] = event.target.value;
    persistState();
    render();
  });
});

const createCustomSectionMarkdown = ({ title, content, emoji }) => {
  const cleanTitle = title.trim();
  const heading = emoji ? `${emoji} ${cleanTitle}` : cleanTitle;
  return `## ${heading}\n\n${content.trim()}`;
};

elements.addCustomSection.addEventListener("click", () => {
  const title = elements.customSectionTitle.value.trim();
  const content = elements.customSectionContent.value.trim();
  const emoji = elements.customEmoji.value.trim();
  if (!title || !content) return;
  const markdown = createCustomSectionMarkdown({ title, content, emoji });
  state.customSections = [...state.customSections, markdown];
  elements.customSectionTitle.value = "";
  elements.customSectionContent.value = "";
  elements.customEmoji.value = "";
  persistState();
  render();
});

emojiOptions.forEach(emoji => {
  const option = document.createElement("option");
  option.value = emoji;
  elements.emojiList.appendChild(option);
});

const persistState = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

const render = () => {
  const template = templates.find(entry => entry.id === state.templateId) || templates[0];
  const quickSections = resolveQuickSections();
  const templateInput = {
    ...state,
    quickSections,
    customSections: state.customSections || [],
    badges: state.badges || []
  };
  const markdown = template.generate(templateInput);
  elements.markdownOutput.value = markdown;
  elements.preview.innerHTML = markdownToHtml(markdown);
  document.title = `${state.title || "Beautiful README"} — Beautiful README Generator`;
};

const syncQuickSectionInputs = () => {
  const selectedIds = new Set(state.selectedQuickSections || []);
  [...elements.quickSections.querySelectorAll("input[type='checkbox']")].forEach(input => {
    input.checked = selectedIds.has(input.id.replace("quick-", ""));
  });
};

syncQuickSectionInputs();

const themeToggler = () => {
  const app = document.querySelector(".app");
  const nextTheme = app.dataset.theme === "dark" ? "light" : "dark";
  app.dataset.theme = nextTheme;
  elements.themeToggle.textContent = nextTheme === "dark" ? "☀️" : "🌙";
  localStorage.setItem("brg-theme", nextTheme);
};

elements.themeToggle.addEventListener("click", themeToggler);

elements.copyMarkdown.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(elements.markdownOutput.value);
    elements.copyMarkdown.textContent = "Copied!";
    setTimeout(() => (elements.copyMarkdown.textContent = "Copy Markdown"), 1600);
  } catch (error) {
    console.error("Clipboard error", error);
  }
});

elements.downloadMarkdown.addEventListener("click", () => {
  const blob = new Blob([elements.markdownOutput.value], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${state.title.replace(/\s+/g, "-").toLowerCase() || "readme"}.md`;
  anchor.click();
  URL.revokeObjectURL(url);
});

const saveWorkspace = () => {
  persistState();
  elements.saveWorkspace.textContent = "Saved!";
  setTimeout(() => (elements.saveWorkspace.textContent = "Save Progress"), 1500);
};

elements.saveWorkspace.addEventListener("click", saveWorkspace);

elements.loadWorkspace.addEventListener("click", () => {
  const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  if (!stored) return;
  Object.assign(state, stored);
  normalizeState(state);
  mapStateToInputs();
  updateBadgeList();
  syncQuickSectionInputs();
  render();
});

elements.clearWorkspace.addEventListener("click", () => {
  const fresh = defaultState();
  Object.keys(fresh).forEach(key => {
    state[key] = Array.isArray(fresh[key]) ? [...fresh[key]] : fresh[key];
  });
  normalizeState(state);
  mapStateToInputs();
  updateBadgeList();
  syncQuickSectionInputs();
  render();
  persistState();
});

mapStateToInputs();
render();
updateBadgeList();
