const config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  corePlugins: { preflight: false },
  theme: { extend: {
    colors: {
      glacier: "#2F5D62", paper: "#F3EBDD", apricot: "#D98E43", slate: "#3E4A59", brick: "#A9553F",
      brand: { 50: "#eefbf7", 100: "#d6f5ec", 200: "#b0eadb", 300: "#7cd8c3", 400: "#46bfa8", 500: "#25a38f", 600: "#1a8374", 700: "#186860", 800: "#165350", 900: "#154544" },
      sand: { 50: "#faf8f4", 100: "#f3efe6" }
    },
    fontFamily: { sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"] },
    boxShadow: { card: "0 1px 2px rgba(16,24,40,.05), 0 1px 3px rgba(16,24,40,.08)" }
  } }, plugins: []
};
module.exports = config;
