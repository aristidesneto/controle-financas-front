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
          meta: { title: "Lançamentos" },
        },
        {
          path: "credit-cards",
          name: "credit-cards",
          component: () => import("../pages/CreditCardsPage.vue"),
          meta: { title: "Cartões" },
        },
        {
          path: "credit-cards/:id",
          name: "credit-card-detail",
          component: () => import("../pages/CreditCardDetailPage.vue"),
          meta: { title: "Fatura do cartão" },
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
          meta: { title: "Entrar" },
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

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} | FControl` : "FControl";
});

export default router;
