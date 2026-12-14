<p align="center">
  <img src="docs/shark.svg" alt="SharkBook" width="124">
</p>

<h1 align="center">小鲨记账 · SharkBook</h1>

<p align="center"><strong>Track everyday spending and investment returns separately.</strong><br>Offline Android expense tracker with recurring bill reminders and a manual investment journal.</p>
<p align="center"><a href="https://github.com/saixenlationusa3-stack/SharkBook/releases/download/v1.2.0/SharkBook-1.2.0.apk">Download v1.2.0 APK</a> · <a href="README.md">简体中文</a> · <a href="https://github.com/saixenlationusa3-stack/SharkBook/issues/new/choose">Feedback</a></p>

<p align="center">
  <img src="docs/screens/home.png" width="31%" alt="Monthly budget and spending">
  <img src="docs/screens/fixedDue.png" width="31%" alt="Enter rent when it is due">
  <img src="docs/screens/invest.png" width="31%" alt="Remaining cost and realized gains">
</p>

**Android 8.0 or newer.** The interface is in Simplified Chinese. Amounts are in Chinese yuan. Screenshots use fictional data.

## What makes it useful?

Buying ¥10,000 of a fund shouldn't use up your grocery budget. SharkBook keeps purchases, redemptions, fees and dividends in a separate journal. When you sell part of a position, it calculates the cost of the units sold using a moving weighted average. You enter market values manually.

- Swipe through expense and income categories. Frequently used categories move to the front.
- Set two daily reminders or individual monthly reminders for rent and utilities. A reminder opens a draft. You decide whether to save, defer or skip it.
- Review six months of spending, drill into a category, or filter trades by month and transaction type.

## Before you install

[Download the signed APK](https://github.com/saixenlationusa3-stack/SharkBook/releases/tag/v1.2.0) and check the [SHA-256 digest](docs/build.md#发布包校验). No account, ads or Internet permission. Notifications are optional, and Android power management may delay delivery. The UI and scheduling logic have automated tests. Physical device notification delivery is still unverified.

**Back up before switching phones or uninstalling.** Use 我的 → 导出备份 to save an unencrypted JSON file. Restoring replaces existing records. Reminder settings stay on the device.

For a local build, set `JAVA_HOME` and `ANDROID_HOME`, install JDK 17, Python 3.10+, Android Platform 35 and Build Tools 35.0.1, then run `python build.py`. Your local build uses a separate signing key.

The storage layer adapts [baifan-jizhang](https://github.com/SukiNya591/baifan-jizhang) by SukiNya591. See [attribution](NOTICE.md) and the [upstream MIT license](upstream/LICENSE).
