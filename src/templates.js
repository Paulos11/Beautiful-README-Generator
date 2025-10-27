const baseSections = {
  installation: `## Installation\n\n1. Clone the repository\n2. Install dependencies with your package manager\n3. Start the project using the provided scripts`,
  usage: `## Usage\n\nProvide a few examples that highlight the primary value of your project. Screenshots and animated GIFs work great here!`,
  features: `## Features\n\n- ✨ Feature one that solves a real user problem\n- ⚙️ Feature two that eliminates a tedious workflow\n- 🚀 Feature three that makes people say "wow"`,
  contributing: `## Contributing\n\n1. Fork the repository\n2. Create a feature branch\n3. Commit your changes\n4. Push and open a pull request\n\nPlease read the contributing guidelines first if available.`,
  license: `## License\n\nDistributed under the MIT License. See \`LICENSE\` for more information.`,
  roadmap: `## Roadmap\n\n- [ ] Milestone one\n- [ ] Milestone two\n- [ ] Milestone three\n\nFeel free to open an issue if you have suggestions!`,
  acknowledgements: `## Acknowledgements\n\n- Inspiration from awesome creators\n- Libraries that make development joyful\n- Support from the community`
};

export const quickSectionPresets = [
  {
    id: "installation",
    title: "Installation",
    description: "Step-by-step guidance for getting started quickly",
    content: baseSections.installation
  },
  {
    id: "usage",
    title: "Usage",
    description: "Showcase commands, screenshots, or demos",
    content: baseSections.usage
  },
  {
    id: "features",
    title: "Features",
    description: "Highlight what makes your project shine",
    content: baseSections.features
  },
  {
    id: "contributing",
    title: "Contributing",
    description: "Invite collaborators with clear expectations",
    content: baseSections.contributing
  },
  {
    id: "license",
    title: "License",
    description: "Clarify how your project can be used",
    content: baseSections.license
  },
  {
    id: "roadmap",
    title: "Roadmap",
    description: "Share what's coming next and get people excited",
    content: baseSections.roadmap
  },
  {
    id: "acknowledgements",
    title: "Acknowledgements",
    description: "Give credit to the inspiration and tooling you love",
    content: baseSections.acknowledgements
  }
];

const templateFactory = {
  minimal(state) {
    const sections = [
      ...(state.quickSections || []),
      state.installation,
      state.usage,
      state.features,
      state.contributing,
      state.license,
      state.additional
    ].filter(Boolean);

    const custom = (state.customSections || []).filter(Boolean);

    return `# ${state.title}\n\n${state.tagline ? `> ${state.tagline}\n\n` : ""}${state.description}\n\n${state.badges.length ? state.badges.join("\n") + "\n\n" : ""}${sections.join("\n\n")}${
      custom.length ? "\n\n" + custom.join("\n\n") : ""
    }`.trim();
  },
  modern(state) {
    const lines = [];
    lines.push(`# ${state.title}`);
    if (state.tagline) {
      lines.push(`_${state.tagline}_`);
    }
    if (state.description) {
      lines.push(state.description);
    }
    if (state.badges.length) {
      lines.push(state.badges.join("\n"));
    }
    const quickLinks = (state.quickSections || []).map(section => {
      const titleLine = section.split("\n")[0].replace(/^#+\s*/, "");
      const slug = titleLine.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      return `- [${titleLine}](#${slug})`;
    });

    const toc = [
      "## Table of Contents",
      "- [About the Project](#about-the-project)",
      state.installation ? "- [Installation](#installation)" : "",
      state.usage ? "- [Usage](#usage)" : "",
      state.features ? "- [Features](#features)" : "",
      state.contributing ? "- [Contributing](#contributing)" : "",
      state.license ? "- [License](#license)" : "",
      ...quickLinks,
      ...state.customSections.map(section => {
        const titleLine = section.split("\n")[0].replace(/^#+\s*/, "");
        const slug = titleLine.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
        return `- [${titleLine}](#${slug})`;
      })
    ].filter(Boolean);

    lines.push(...toc);
    lines.push("## About the Project");
    lines.push(state.description || "Tell the story behind your project.");

    const quick = (state.quickSections || []).filter(Boolean);
    lines.push(...quick);

    if (state.installation) lines.push(state.installation.startsWith("##") ? state.installation : `## Installation\n\n${state.installation}`);
    if (state.usage) lines.push(state.usage.startsWith("##") ? state.usage : `## Usage\n\n${state.usage}`);
    if (state.features) lines.push(state.features.startsWith("##") ? state.features : `## Features\n\n${state.features}`);
    if (state.contributing) lines.push(state.contributing.startsWith("##") ? state.contributing : `## Contributing\n\n${state.contributing}`);
    if (state.license) lines.push(state.license.startsWith("##") ? state.license : `## License\n\n${state.license}`);
    if (state.additional) lines.push(state.additional.startsWith("##") ? state.additional : `## Additional Resources\n\n${state.additional}`);

    lines.push(...state.customSections);

    return lines.filter(Boolean).join("\n\n");
  },
  portfolio(state) {
    const lines = [];
    lines.push(`# ${state.title}`);
    if (state.tagline) lines.push(`_${state.tagline}_`);
    if (state.badges.length) {
      lines.push("### Tech Stack");
      lines.push(state.badges.join("\n"));
    }
    if (state.description) lines.push(state.description);
    const quick = (state.quickSections || []).filter(Boolean);
    lines.push(...quick);

    if (state.features) lines.push(state.features.startsWith("##") ? state.features : `## Highlights\n\n${state.features}`);
    if (state.usage) lines.push(state.usage.startsWith("##") ? state.usage : `## Demo\n\n${state.usage}`);
    if (state.installation) lines.push(state.installation.startsWith("##") ? state.installation : `## Getting Started\n\n${state.installation}`);
    if (state.additional) lines.push(state.additional);
    lines.push(...state.customSections);

    return lines.filter(Boolean).join("\n\n");
  }
};

export const templates = [
  {
    id: "minimal",
    name: "Minimal",
    description: "Clean and structured. Perfect for most projects.",
    generate: templateFactory.minimal
  },
  {
    id: "modern",
    name: "Modern",
    description: "Adds a table of contents and rich section headings.",
    generate: templateFactory.modern
  },
  {
    id: "portfolio",
    name: "Portfolio",
    description: "Great for showcasing personal or client projects.",
    generate: templateFactory.portfolio
  }
];

export const emojiOptions = [
  "✨",
  "🚀",
  "🎯",
  "📦",
  "📚",
  "🛠️",
  "💡",
  "✅",
  "📈",
  "🤝",
  "🧪",
  "🧭"
];

export const badgeCatalog = [
  { label: "JavaScript", color: "F7DF1E", logo: "javascript" },
  { label: "TypeScript", color: "3178C6", logo: "typescript" },
  { label: "React", color: "61DAFB", logo: "react" },
  { label: "Vue", color: "42B883", logo: "vue.js" },
  { label: "Svelte", color: "FF3E00", logo: "svelte" },
  { label: "Node.js", color: "339933", logo: "nodedotjs" },
  { label: "Python", color: "3776AB", logo: "python" },
  { label: "Go", color: "00ADD8", logo: "go" },
  { label: "Docker", color: "2496ED", logo: "docker" },
  { label: "GitHub Actions", color: "2088FF", logo: "githubactions" },
  { label: "Vite", color: "646CFF", logo: "vite" },
  { label: "Next.js", color: "000000", logo: "next.js" }
];

export const badgeStyles = [
  { id: "for-the-badge", label: "For the Badge" },
  { id: "flat", label: "Flat" },
  { id: "flat-square", label: "Flat Square" },
  { id: "plastic", label: "Plastic" }
];
