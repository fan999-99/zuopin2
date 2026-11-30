# 樊文财作品集

公开网站还是原来的样子：首页、作品、网站、关于。作品内容改由后台管理，不用再改代码。

后台地址是 `/admin`。只有一个管理员，用密码登录。可以添加、修改、排序、删除作品，也可以上传图片。

正式网站跑在阿里云香港轻量服务器上，域名是 [fanwc.work](https://fanwc.work)。

## 为什么用这套

服务器是 2 核、1GB 内存。所以选了很轻的组合，不装数据库软件，也不用现成的重型后台：

- **Node.js 22**：一个进程把网页和后台都跑起来，systemd 负责开机自启和崩溃重启。
- **Express**：登录、上传、接口都直接，依赖少。
- **SQLite（better-sqlite3）**：作品数据就是一个文件 `portfolio.sqlite`。没有 MySQL，也没有月费。
- **sharp**：上传时在服务器上把图转成 webp。大图最长边不超过 1600，缩略图不超过 720，和现在网站里的图同一档。
- 图片和数据库放在 `data/`（服务器上是 `/var/lib/fanwc`），和代码分开。以后 `git pull` 更新网站，不会把作品清掉。

原来写在 `data.js` 里的 15 件作品，第一次启动时会自动导入。网站上看得到的标题、说明、图片、视频、色彩和元素提取都还在。

## 在自己电脑上看

需要 [Node.js 22](https://nodejs.org/) 或更新的版本。

```bash
cd zuopin2
cp .env.example .env
```

打开 `.env`，把 `ADMIN_PASSWORD` 改成你自己的密码（至少 8 位），把 `SESSION_SECRET` 改成一长串随机字符。自己电脑上 `NODE_ENV` 保持 `development`，这样用 http 也能登录。

```bash
npm install
npm start
```

浏览器打开：

- 网站：http://127.0.0.1:3000
- 后台：http://127.0.0.1:3000/admin

停掉的话，在运行的窗口按 `Ctrl+C`。

## 登录后台，添加一件作品

1. 打开 `/admin`，输入 `.env` 里的密码，点「登录」。
2. 点「＋ 新作品」。
3. 填写标题，选分区：
   - **海报**、**插画**、**AI 电商产品** 出现在「作品」
   - **网站（品牌站 / H5）** 出现在「网站」
4. 「类型」会显示在名字下面，例如「音乐海报」。年份、说明、标签按需要填。
5. 有外链就填「外部链接」。互动页再填「互动链接」。宣传视频填「视频地址」，例如 `/video/xxx.mp4`。
6. 勾选「发布」，作品才会出现在网站上。不勾就是草稿，只有后台看得到。
7. 点「保存」。
8. 保存之后选择封面，需要的话再选更多画面，再点一次「保存」。单张图片请小于 8MB，jpg、png、webp 都可以。
9. 回到列表，用「上移 / 下移」或直接拖动一行来排序。
10. 点「看网站」刷新，确认作品已经出现。

改说明、改成草稿、删除，都在同一页完成。删掉的是网站上的这一条；`img/` 里原来的图片文件还留着，当作底稿。

原来那几件带「色彩搭配 / 元素提取 / 社媒发布」的作品，改文字或换封面不会把这三块删掉。新作品没有这三块，只显示你写的说明和图。

密码连续错 5 次会锁 10 分钟。

## 部署到阿里云（Ubuntu 22.04）

域名 `fanwc.work` 和 `www.fanwc.work` 的 A 记录指向这台轻量服务器。用 root 登录之后：

```bash
sudo bash deploy/setup.sh
```

脚本会做这些事，重复运行也安全：

- 安装 Node.js 22、Nginx、Certbot，以及编译 SQLite 需要的工具
- 建立系统用户 `fanwc`（网站不用 root 跑）
- 把代码放到 `/opt/fanwc`（目录是空的才会从 GitHub 克隆）
- 第一次运行时生成 `/opt/fanwc/.env`，后台密码写在 `/root/fanwc-admin-password.txt`
- 数据放在 `/var/lib/fanwc`（数据库 + `uploads/`）
- 注册 systemd 服务 `fanwc`，开机自启
- 写入 Nginx 配置：反代到本机 3000 端口，`/uploads`、图片、视频和字体由 Nginx 直接发，并带缓存

第一次不会覆盖已经存在的 `.env`，也不会覆盖已经改过的 Nginx 配置，避免把证书清掉。

DNS 已经指过来之后签发 HTTPS：

```bash
sudo certbot --nginx -d fanwc.work -d www.fanwc.work --redirect
```

然后打开 https://fanwc.work 和 https://fanwc.work/admin 。

## 以后更新代码

在服务器上：

```bash
sudo bash /opt/fanwc/deploy/update.sh
```

它会 `git pull`、安装依赖、重启服务。`.env`、数据库和上传的图片都不会动。

## 备份

作品文字在 SQLite 文件里，后来上传的图片在 `uploads/`。这两样要一起备份。原来的图片还在项目的 `img/` 里，跟着代码走。

不停网站也可以备份：

```bash
sudo bash /opt/fanwc/deploy/backup.sh
```

默认放到 `/root/fanwc-backups/日期时间/`，里面有 `portfolio.sqlite` 和 `uploads/`。

恢复时：

```bash
sudo systemctl stop fanwc
sudo cp 备份/portfolio.sqlite /var/lib/fanwc/portfolio.sqlite
sudo rsync -a 备份/uploads/ /var/lib/fanwc/uploads/
sudo chown -R fanwc:fanwc /var/lib/fanwc
sudo chmod 600 /var/lib/fanwc/portfolio.sqlite
sudo chmod 755 /var/lib/fanwc /var/lib/fanwc/uploads
sudo systemctl start fanwc
```

## 目录

- `index.html`、`app.js`、`site.js`：公开页面。关于页的简历还在 `site.js`。
- `data.js`：原来的作品数据，只在第一次启动时导入。
- `img/`、`video/`、`fonts/`、`interactive/`：原来的图片、视频、字体和 Bose 互动页。
- `admin/`：后台页面。
- `server/`：接口、数据库、上传压缩。
- `deploy/`：安装、更新、备份、Nginx 和 systemd。
- `data/`：本机运行时生成的数据库和上传图片，不要提交。

改了标题字体里没有的新字时，需要重新做 `fonts/hei.woff2` 子集，否则新字会用系统黑体。

检查接口可以运行 `npm test`。
