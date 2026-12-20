# 宿舍灭虫行动 · Dorm Bug Hunt

**在线试玩 / Play online:** https://laithaiduong99-arch.github.io/dorm-bug-hunt/

[中文](#中文) · [English](#english)

---

## 中文

十月，臭大姐顺着纱窗进宿舍了。

一个 60 秒的网页小游戏：在**室内**和**阳台**两个场景里，用拖鞋、电蚊拍、透明胶对付蟑螂、蚊子、飞蛾和臭大姐。手机和电脑都能玩，支持中文和英文。

### 玩法

| 虫子 | 怎么对付 | 得分 |
| --- | --- | --- |
| 蟑螂 | 贴着地面乱窜，用**拖鞋**拍 | +10 |
| 蚊子 | 满屋乱飞，用**电蚊拍** | +8 |
| 飞蛾（阳台） | 绕着灯泡转，用**电蚊拍** | +6 |
| 臭大姐 | 用**透明胶**粘走，拍它、电它都会放臭气 | +15 |

- 没处理的虫会溜走扣分。
- 臭味值满 100，宿舍就被熏翻了。
- 电脑上可以按 `1` / `2` / `3` 切换工具。
- 每局结束会生成一张「宿舍卫生检查单」，最高分保存在浏览器本地。

### 语言

右上角的 `EN` / `中文` 按钮可以随时切换语言，选择会被记住。第一次打开时按浏览器语言自动选择，也可以用链接指定：`?lang=zh` 或 `?lang=en`。

---

## English

It's October, and stink bugs are slipping in through the window screens.

A 60-second browser game set in a Chinese university dorm. Clear the **room** and the **balcony** of cockroaches, mosquitoes, moths and stink bugs using a slipper, an electric fly zapper and a roll of tape. Works on phones and computers, in English and Chinese.

### How to play

| Bug | How to deal with it | Points |
| --- | --- | --- |
| Cockroach | Scurries along the floor. Use the **slipper** | +10 |
| Mosquito | Flies all over the room. Use the **zapper** | +8 |
| Moth (balcony) | Circles the light bulb. Use the **zapper** | +6 |
| Stink bug | Lift it off with **tape**. Swat or zap it and it lets off a stink | +15 |

- Bugs you don't deal with get away and cost you points.
- If the stink meter hits 100, the whole dorm is knocked out.
- On a computer, press `1` / `2` / `3` to switch tools.
- Each round ends with a "Dorm Inspection Sheet". Your best score is saved in your browser.

### Language

Use the `中文` / `EN` button in the top-right corner to switch at any time; your choice is remembered. On the first visit the game follows your browser's language, or you can pick one in the link: `?lang=en` or `?lang=zh`.

---

## 本地运行 / Run locally

不需要安装任何东西，直接用浏览器打开 `index.html` 就能玩。 / No install needed: open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## 文件结构 / Files

| 文件 / File | 内容 / Contents |
| --- | --- |
| `index.html` | 页面结构和样式 / Page layout and styles |
| `i18n.js` | 中英文文字和语言切换 / Chinese and English text, language switching |
| `scenes.js` | 室内、阳台场景和虫子的绘制 / Room and balcony scenes, bug drawings |
| `game.js` | 游戏逻辑：虫子、工具、计分、臭味值 / Game logic: bugs, tools, scoring, stink meter |
