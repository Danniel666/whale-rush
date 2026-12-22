# 胖鲸破潮 · Whale Rush

[在线游玩](https://danniel666.github.io/whale-rush/)　·　[下载单文件离线版](https://github.com/Danniel666/whale-rush/releases/latest/download/WhaleRush.html)　·　[下载源码](https://github.com/Danniel666/whale-rush/archive/refs/heads/main.zip)

在月光下的港口躲过怪潮，收集晶体，搭配武器，撑到第 3 分钟迎战深海巨兽。击败它就能进入无尽模式。

![胖鲸破潮主菜单](assets/preview.png)

## 快速开始

下载仓库的 ZIP，解压后用浏览器打开 `index.html`，保留同级的 `src` 和 `assets` 文件夹。游戏不需要安装依赖，不连接游戏服务器。

| 操作 | 电脑 | 手机横屏 |
| --- | --- | --- |
| 移动 | WASD、方向键或鼠标拖动 | 左手拖动 |
| 冲刺 | 空格 | 右下角冲刺 |
| 选择强化 | 数字键 1、2、3 或点击 | 轻触卡片 |
| 暂停 | P、Esc | 右上角暂停 |
| 声音开关 | M | 右上角声音按钮 |

主角会自动瞄准和射击。每升 5 级，怪物获得额外生命、移速和伤害。15 级起注意远程怪身边的三道红线，弹幕即将沿这些方向射出。每局有 3 次机会刷新强化选项。

主菜单的「本地换装」接受不超过 8 MB 的 PNG、WebP 和 JPEG。推荐使用透明背景的方形图片。换装图片只在当前页面使用，刷新即可恢复蓝鲸。战绩保存在当前浏览器的本地存储中。

## 生成离线单文件

安装 Node.js 后，在仓库根目录运行以下命令。

```sh
node tools/pack.cjs
```

将生成的 `dist/WhaleRush.html` 直接发给朋友即可，内含脚本、样式、音乐和许可文本。用浏览器打开，聊天软件的文件预览可能无法运行游戏。

## 修改游戏

各脚本按 `index.html` 中的顺序加载，共用同一套游戏状态。

| 文件 | 内容 |
| --- | --- |
| `src/combat.js` | 技能、刷怪、涨潮、碰撞和伤害计算 |
| `src/art.js` | 蓝鲸、怪物、场景和本地换装 |
| `src/core.js` | 绘制函数和战绩读取 |
| `src/menu.js`、`src/view.js` | 主菜单、战斗画面、升级和结算 |
| `src/input.js`、`src/style.css` | 键盘、触摸、屏幕旋转和游戏循环 |
| `src/audio.js`、`assets/tide.mp3` | 音效和背景音乐 |

修改后可直接刷新网页。调整难度时，建议分别在第 5 级、第 15 级和 Boss 出现时测试。修改资源路径后，记得同步更新单文件打包脚本。

## 许可

本仓库的代码、原创像素画和原创音乐采用 [MIT 许可证](LICENSE)。玩家自行加载的图片由各自的权利人保留权利。
