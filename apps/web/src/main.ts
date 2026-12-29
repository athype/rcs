import "@radix-ui/colors/red-dark.css";
import "@radix-ui/colors/red-dark-alpha.css";
import "@radix-ui/colors/green-dark.css";
import "@radix-ui/colors/amber-dark.css";
import "@fontsource-variable/sora";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./assets/tokens.css";
import "./assets/main.css";

import { createApp } from "vue";
import { createPinia } from "pinia";

import App from "./App.vue";
import router from "./router";

const app = createApp(App);

app.use(createPinia());
app.use(router);

app.mount("#app");
