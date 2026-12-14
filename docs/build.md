# 构建与验证

[返回首页](../README.md) · [v1.2.0 发布页](https://github.com/saixenlationusa3-stack/SharkBook/releases/tag/v1.2.0)

## 发布包校验

本次提供签名安装包 `SharkBook-1.2.0.apk`，包名 `cn.sharkbook.local`，版本号 3。最低 API 26，目标 API 35。

| 校验对象 | SHA-256 |
| --- | --- |
| APK 文件 | `75f6cd42e8fe8e0918602f46a437b90b7a61e4c2dfa714d297e66fef0c72559c` |
| 签名证书 | `ad74706f5fa8250b2523100e1f99ab308d7b59c1e8363cf1cba6cf96ad359f1c` |

Windows PowerShell 可使用 `Get-FileHash .\SharkBook-1.2.0.apk -Algorithm SHA256`。装好 Android Build Tools 后也可以执行 `apksigner verify --verbose --print-certs SharkBook-1.2.0.apk` 核对签名。

## 本地构建

安装 Python 3.10+、JDK 17、Android SDK Platform 35 和 Build Tools 35.0.1。设置 `JAVA_HOME` 与 `ANDROID_HOME` 后，在仓库根目录执行以下命令。

```sh
python build.py
```

生成 `build/SharkBook.apk`。脚本依次调用 AAPT2、javac、D8、zipalign 和 apksigner，无需 Gradle。自定义 SDK 安装位置时可设置 `BT_DIR` 和 `ANDROID_JAR`。

首次构建会在 `signing/` 生成自己的签名密钥和密码文件。请在仓库外安全保存，可通过 `SIGN_DIR` 指定已有签名目录。不要提交密钥或密码。自行构建的包与发布包签名不同，不能相互覆盖安装。先备份再换包。

## 测试

从仓库根目录运行。界面测试需要安装 Chrome 和 Node.js 的 Playwright 包，使用模拟的存储及通知接口。

```sh
node --test tests/finance.cjs
python tests/sqlite_check.py
javac --release 8 -d build/test java/DailyTime.java tests/DailyTimeTest.java
java -cp build/test cn.sharkbook.local.DailyTimeTest
node tests/ui.cjs
```

v1.2.0 已检查 APK 签名和对齐、理财计算、桌面 SQLite 约束和回滚、每日与每月时间计算，以及浏览器内的界面交互。**未在 Android 真机或模拟器上完成端到端验证**。安装、WebView 兼容性、系统文件选择器、实际通知送达和重启恢复仍需设备测试。

## 目录

- `java/` 包含 Android Activity、SQLite 模型、提醒调度和系统通知。
- `assets/` 包含本地界面、分类、投资计算和交互逻辑。
- `res/` 包含启动图标和主题。
- `tests/` 包含 Java、Node.js 和 Python 测试。
- `upstream/` 保留上游文件及授权，不参与编译。
