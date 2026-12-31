import { watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { applySeo } from "./apply";
import { resolveRouteSeo } from "./route-seo";

export function useSeo(): void {
  const route = useRoute();
  const router = useRouter();

  const update = () => {
    if (route.matched.length === 0) {
      return;
    }
    applySeo(document, resolveRouteSeo(route.path, route.meta.title));
  };

  void router.isReady().then(update);
  watch(() => route.fullPath, update);
}
