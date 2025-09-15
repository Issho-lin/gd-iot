/*
 * @Author: linqibin
 * @Date: 2023-05-05 09:54:43
 * @LastEditors: linqibin
 * @LastEditTime: 2025-02-26 09:33:45
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
// import webWorkerLoader from 'rollup-plugin-web-worker-loader'
// import externalGlobals from 'rollup-plugin-external-globals'

// https://vitejs.dev/config/
export default ({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  return defineConfig({
    plugins: [react()],
    base: '/',
    resolve: {
      alias: [
        {
          find: '@routes',
          replacement: path.resolve(__dirname, 'routes'),
        },
        {
          find: '@api',
          replacement: path.resolve(__dirname, 'src', 'api'),
        },
        {
          find: '@store',
          replacement: path.resolve(__dirname, 'src', 'store'),
        },
        {
          find: '@components',
          replacement: path.resolve(__dirname, 'src', 'components'),
        },
        {
          find: '@hooks',
          replacement: path.resolve(__dirname, 'src', 'hooks'),
        },
        {
          find: '@',
          replacement: path.resolve(__dirname, 'src'),
        },
      ],
    },
    server: {
      proxy: {
        '/api': {
          target: env.VITE_APP_IP,
          changeOrigin: true,
          secure: false,
          // rewrite: (url: string) => {
          //   console.log(url, 'url')
          //   // return url

          //   return url.replace(/^\/api/, '')
          // },
          configure: (proxy) => {
            proxy.on('proxyRes', (proxyRes) => {
              proxyRes.headers['x-real-url'] = env.VITE_APP_IP
            })
          },
        },
      },
      hmr: {
        protocol: 'ws',
        host: 'localhost',
      },
    },
    build: {
      minify: 'esbuild',
      rollupOptions: {
        // input: {
        //   main: './index.html',
        //   worker: './src/workers/cronWorker.js'
        // },
        // output: {
        //   format: 'cjs'
        // }
        // external: ['AMap'],
        // output: {
        //   globals: {
        //     AMap: 'AMap',
        //     // AMapUI: 'AMapUI',
        //   }
        // }
        // plugins: [
        //   externalGlobals({
        //     AMap: 'AMap',
        //     AMapUI: 'true',
        //   }),
        // ],
      },
    },
    // esbuild: {
    //   target: 'es2015',
    // }
  })
}
