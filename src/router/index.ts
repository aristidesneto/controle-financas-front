import { createRouter, createWebHistory } from "vue-router";
import { refreshSession } from "@/lib/axios";
import { getToken } from "@/lib/session";

declare module "vue-router" {
  interface RouteMeta {
    requiresAuth?: boolean;
    title?: string;
  }
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      component: () => import("../layouts/DashboardLayout.vue"),
      meta: { requiresAuth: true },
      children: [
        {
          path: "",
          name: "dashboard",
          component: () => import("../pages/DashboardPage.vue"),
          meta: { title: "Dashboard" },
        },
        {
          path: "transactions",
          name: "transactions",
          component: () => import("../pages/TransactionsPage.vue"),
          meta: { title: "Despesas" },
        },
        {
          path: "categories",
          name: "categories",
          component: () => import("../pages/CategoriesPage.vue"),
          meta: { title: "Categorias" },
        },
      ],
    },
    {
      path: "/login",
      component: () => import("../layouts/AuthLayout.vue"),
      children: [
        {
          path: "",
          name: "login",
          component: () => import("../pages/LoginPage.vue"),
        },
      ],
    },
  ],
});

router.beforeEach(async (to) => {
  if (to.meta.requiresAuth) {
    if (getToken() || (await refreshSession())) return;
    return { name: "login" };
  }
  if (to.name === "login" && getToken()) return { name: "dashboard" };
});

export default router;
