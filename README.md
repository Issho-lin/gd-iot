<!--
 * @Author: liuyue
 * @Date: 2023-09-07 16:58:33
 * @LastEditors: liuyue
 * @LastEditTime: 2023-12-14 09:08:02
 * @Description: 
 * 
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved. 
-->
### 项目运行

- 安装依赖，约定使用 `yarn`
```bash
yarn install
```
- 启动项目
```bash
yarn dev
```
- dev环境
```bash
yarn build:dev
```
- test环境
```bash
yarn build:test
```
- 生产环境
```bash
yarn build:prod
```
- 指定后端服务IP
```bash
# 默认 http
yarn build:cmd --ip=10.245.3.128:8888
# 指定 https
yarn build:cmd --ip=https://10.245.1.71:9981
```
- 本地打包预览
```bash
yarn preview
```

### 代码提交规范

- 遵循 `gitflow` 工作流
    - feature：新功能迭代，从develop分支创建，结束合并到develop
    - release：发布版本，从develop创建，finish合并到master，自动打tag
    - hotfix：线上bug修复，从master创建，finish合并到develop和master，自动打tag

- 代码提交
```bash
# 使用该命令会触发 githooks，配置了代码自动格式化和日志规范
yarn commit
```


### 目录说明
- dist：构建产物
- public：不需要经过构建的静态资源
- routes：路由配置表
- src
    - api：统一管理后端api
    - assets：图片等资源文件
    - components：公共组件
    - constants：常量
    - hoc：高阶组件
    - hooks：自定义hook，状态逻辑复用
    - layouts：全局布局
    - pages：页面
    - router：路由配置表解析函数，不需要更改
    - store：全局状态仓库
    - style：公共样式，主题，函数等
    - utils：工具函数
    - wrappers：公共的页面逻辑处理，如权限、资源等
- .env.local：本地开发环境变量，指定后端服务IP等
- 其他配置文件：无特别需要请勿更改