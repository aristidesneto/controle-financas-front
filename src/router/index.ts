import { createRouter, createWebHistory } from "vue-router";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      component: () => import("../layouts/DashboardLayout.vue"),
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

export default router;
