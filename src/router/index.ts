import { createRouter, createWebHistory } from "vue-router";
import { getToken } from "@/lib/session";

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
        },
        {
          path: "transactions",
          name: "transactions",
          component: () => import("../pages/TransactionsPage.vue"),
        },
        {
          path: "categories",
          name: "categories",
          component: () => import("../pages/CategoriesPage.vue"),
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

router.beforeEach((to) => {
  const isAuthenticated = Boolean(getToken());
  if (to.meta.requiresAuth && !isAuthenticated) return { name: "login" };
  if (to.name === "login" && isAuthenticated) return { name: "dashboard" };
});

export default router;
