// conversations.current_state, as the bot names its screens (server src/services/botService.js).
// Shared by the frozen sessions table and "Layar terakhir sebelum pergi".
export const SCREEN_NAMES = {
  main_menu: "Menu utama",
  service_menu: "Menu layanan",
  service_info: "Info layanan",
  faq_list: "Daftar FAQ",
};

// A screen the dashboard does not know yet (an old or new bot state) shows its raw name.
export const screenName = (state) => SCREEN_NAMES[state] ?? state;
