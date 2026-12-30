import { DEFAULT_LANGUAGE, LANGUAGES, LanguageProvider } from "../src/i18n/language.jsx";
import "../src/index.css";

export default {
  // Language selector of the toolbar.
  globalTypes: {
    lang: {
      description: "Language",
      toolbar: { icon: "globe", items: LANGUAGES, dynamicTitle: true },
    },
  },
  initialGlobals: { lang: DEFAULT_LANGUAGE },
  decorators: [
    (Story, { globals }) => (
      <LanguageProvider lang={globals.lang}>
        <Story />
      </LanguageProvider>
    ),
  ],
};
