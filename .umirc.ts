import { defineConfig } from '@umijs/max';

export default defineConfig({
  antd: {},
  access: {},
  model: {},
  initialState: {},
  request: {},
  layout: {
    title: '@umijs/max',
  },
  dva:{},
  routes: [
    {
      path: '/',
      redirect: '/home',
    },
    {
      name: '首页',
      path: '/home',
      component: './Home',
    },
    {
      name: '权限演示',
      path: '/access',
      component: './Access',
    },
    {
      name: ' CRUD 示例',
      path: '/table',
      component: './Table',
    },
    {
      name:'用户',
      path:'/user',
      component:'./User'
    },
    {
      name:'列表',
      path:'/list',
      component:'./List'
    },
    {
      name:'Excel',
      path:'/excel',
      component:'./Excel'
    }
  ],
  npmClient: 'pnpm',
});

